-- Child records must follow storefront visibility, including hidden categories.
ALTER POLICY "Public read active products" ON public.products
  USING (is_active AND archived_at IS NULL AND EXISTS (
    SELECT 1 FROM public.product_categories c
    WHERE c.id = products.category_id AND c.is_active
  ));

ALTER POLICY "Public read active variants" ON public.product_variants
  USING (is_active AND EXISTS (
    SELECT 1 FROM public.products p WHERE p.id = product_variants.product_id
  ));

ALTER POLICY "Public read product images" ON public.product_images
  USING (EXISTS (
    SELECT 1 FROM public.products p WHERE p.id = product_images.product_id
  ));

ALTER POLICY "Public read inventory" ON public.inventory
  USING (EXISTS (
    SELECT 1 FROM public.products p WHERE p.id = inventory.product_id
  ) AND (variant_id IS NULL OR EXISTS (
    SELECT 1 FROM public.product_variants v
    WHERE v.id = inventory.variant_id AND v.product_id = inventory.product_id
  )));

