-- AlterTable
ALTER TABLE "products" ADD COLUMN     "archived_at" TIMESTAMP(3),
ADD COLUMN     "is_bestseller" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "product_variants" ADD COLUMN     "gallery" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "orders" ADD COLUMN     "promo_code" TEXT;

-- CreateTable
CREATE TABLE "variant_costs" (
    "variant_id" TEXT NOT NULL,
    "amount" DECIMAL(10,2) NOT NULL,

    CONSTRAINT "variant_costs_pkey" PRIMARY KEY ("variant_id")
);

-- CreateTable
CREATE TABLE "sale_costs" (
    "order_id" TEXT NOT NULL,
    "amount" DECIMAL(12,2) NOT NULL,

    CONSTRAINT "sale_costs_pkey" PRIMARY KEY ("order_id")
);

-- CreateTable
CREATE TABLE "stock_movements" (
    "id" TEXT NOT NULL DEFAULT gen_random_uuid()::text,
    "inventory_id" TEXT NOT NULL,
    "item" TEXT NOT NULL,
    "sku" TEXT,
    "actor" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "before" INTEGER NOT NULL,
    "after" INTEGER NOT NULL,
    "alert" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "stock_movements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "restock_requests" (
    "id" TEXT NOT NULL,
    "variant_id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "restock_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "store_coupons" (
    "code" TEXT NOT NULL,
    "percent" BOOLEAN NOT NULL,
    "value" DECIMAL(10,2) NOT NULL,
    "minimum" DECIMAL(10,2) NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "expires_at" TIMESTAMP(3),

    CONSTRAINT "store_coupons_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "store_photos" (
    "id" TEXT NOT NULL,
    "content" BYTEA NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "store_photos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "stock_movements_created_at_idx" ON "stock_movements"("created_at");

-- CreateIndex
CREATE INDEX "stock_movements_inventory_id_created_at_idx" ON "stock_movements"("inventory_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "restock_requests_variant_id_email_key" ON "restock_requests"("variant_id", "email");

-- AddForeignKey
ALTER TABLE "variant_costs" ADD CONSTRAINT "variant_costs_variant_id_fkey" FOREIGN KEY ("variant_id") REFERENCES "product_variants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sale_costs" ADD CONSTRAINT "sale_costs_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "restock_requests" ADD CONSTRAINT "restock_requests_variant_id_fkey" FOREIGN KEY ("variant_id") REFERENCES "product_variants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Server-only tables. Prisma runs as the database owner.
ALTER TABLE variant_costs ENABLE ROW LEVEL SECURITY;
ALTER TABLE sale_costs ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE restock_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_photos ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON variant_costs,sale_costs,stock_movements,restock_requests,store_coupons,store_photos FROM PUBLIC,anon,authenticated;

INSERT INTO store_coupons(code,percent,value,minimum)
VALUES ('UMRAH10',true,10,0),('PILGRIM500',false,500,3000);

-- Capture all inventory writers (including checkout and cancellation) atomically.
CREATE FUNCTION public.log_online_stock() RETURNS trigger LANGUAGE plpgsql
SECURITY INVOKER SET search_path = '' AS $$
DECLARE
  previous int := coalesce(old.quantity,0);
  available int := new.quantity-new.reserved_quantity;
  prior int := previous-coalesce(old.reserved_quantity,0);
BEGIN
  IF tg_op='UPDATE' AND previous=new.quantity AND prior=available THEN RETURN new; END IF;
  INSERT INTO public.stock_movements(inventory_id,item,sku,actor,reason,"before","after",alert)
  SELECT new.id,concat_ws(' · ',p.name,v.name),v.sku,
    coalesce(nullif(current_setting('store.actor',true),''),'System'),
    coalesce(nullif(current_setting('store.reason',true),''),'Stock update'),
    previous,new.quantity,
    CASE WHEN available<=0 THEN 'Sold out'
         WHEN available>prior AND tg_op='UPDATE' THEN 'Restocked'
         WHEN available<=new.low_stock_threshold THEN 'Low stock' END
  FROM public.products p LEFT JOIN public.product_variants v ON v.id=new.variant_id WHERE p.id=new.product_id;
  RETURN new;
END;
$$;
REVOKE ALL ON FUNCTION public.log_online_stock() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER online_stock_history AFTER INSERT OR UPDATE OF quantity,reserved_quantity ON public.inventory
FOR EACH ROW EXECUTE FUNCTION public.log_online_stock();
