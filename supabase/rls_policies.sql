-- =============================================================================
-- Supabase Row Level Security (RLS) Policies for Royal Hajj & Umrah
-- Run this script in the Supabase SQL Editor after pushing the Prisma schema.
-- =============================================================================

-- Enable RLS on customer-sensitive tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY; -- no policies: server-only access
ALTER TABLE public.product_reviews ENABLE ROW LEVEL SECURITY;

-- Public catalog & CMS tables (Read-only for anonymous/authenticated users)
ALTER TABLE public.product_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.travel_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.package_features ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_contents ENABLE ROW LEVEL SECURITY;

-- Public read policies for active catalog & published CMS records
CREATE POLICY "Public read active categories" ON public.product_categories
  FOR SELECT USING (is_active = true);

-- Child records must follow storefront visibility, including hidden categories.
CREATE POLICY "Public read active products" ON public.products
  FOR SELECT USING (is_active AND archived_at IS NULL AND EXISTS (
    SELECT 1 FROM public.product_categories c
    WHERE c.id = products.category_id AND c.is_active
  ));

CREATE POLICY "Public read active variants" ON public.product_variants
  FOR SELECT USING (is_active AND EXISTS (
    SELECT 1 FROM public.products p WHERE p.id = product_variants.product_id
  ));

CREATE POLICY "Public read product images" ON public.product_images
  FOR SELECT USING (EXISTS (
    SELECT 1 FROM public.products p WHERE p.id = product_images.product_id
  ));

CREATE POLICY "Public read inventory" ON public.inventory
  FOR SELECT USING (EXISTS (
    SELECT 1 FROM public.products p WHERE p.id = inventory.product_id
  ) AND (variant_id IS NULL OR EXISTS (
    SELECT 1 FROM public.product_variants v
    WHERE v.id = inventory.variant_id AND v.product_id = inventory.product_id
  )));


CREATE POLICY "Public read active travel packages" ON public.travel_packages
  FOR SELECT USING (is_active = true);

CREATE POLICY "Public read package features" ON public.package_features
  FOR SELECT USING (true);

CREATE POLICY "Public read published testimonials" ON public.testimonials
  FOR SELECT USING (is_published = true);

CREATE POLICY "Public read published faqs" ON public.faqs
  FOR SELECT USING (is_published = true);

CREATE POLICY "Public read active site contents" ON public.site_contents
  FOR SELECT USING (is_active = true);

CREATE POLICY "Public read approved reviews" ON public.product_reviews
  FOR SELECT USING (is_approved = true);

-- Customer self-access policies (linked via supabase_id = auth.uid()::text)
CREATE POLICY "Users read own record" ON public.users
  FOR SELECT USING (supabase_id = auth.uid()::text);

CREATE POLICY "Users manage own profile" ON public.profiles
  FOR ALL USING (
    user_id IN (SELECT id FROM public.users WHERE supabase_id = auth.uid()::text)
  );

CREATE POLICY "Users manage own addresses" ON public.addresses
  FOR ALL USING (
    user_id IN (SELECT id FROM public.users WHERE supabase_id = auth.uid()::text)
  );

CREATE POLICY "Users manage own wishlist" ON public.wishlists
  FOR ALL USING (
    user_id IN (SELECT id FROM public.users WHERE supabase_id = auth.uid()::text)
  );

CREATE POLICY "Users read own orders" ON public.orders
  FOR SELECT USING (
    user_id IN (SELECT id FROM public.users WHERE supabase_id = auth.uid()::text)
  );

CREATE POLICY "Users read own booking inquiries" ON public.booking_inquiries
  FOR SELECT USING (
    user_id IN (SELECT id FROM public.users WHERE supabase_id = auth.uid()::text)
  );
