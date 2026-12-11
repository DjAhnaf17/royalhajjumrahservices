import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ChevronRight } from "lucide-react";
import { getProducts } from "@/services/catalog.service";
import { ProductDetailClient } from "@/components/products/product-detail-client";
import { ProductCard } from "@/components/products/product-card";
import { RecentlyViewedStrip } from "@/components/shop/recently-viewed-strip";
import { siteConfig } from "@/config/site";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const products = await getProducts();
  const product = products.find((p) => p.slug === slug);
  if (!product) return { title: "Product Not Found" };

  return {
    title: product.name,
    description: product.subtitle || product.name,
    openGraph: {
      title: product.name,
      description: product.subtitle || product.name,
      images: [product.primaryImage],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const products = await getProducts();
  const product = products.find((p) => p.slug === slug);

  if (!product) {
    notFound();
  }

  const related = products
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: `${siteConfig.url}${product.primaryImage}`,
    description: product.subtitle || product.name,
    offers: {
      "@type": "Offer",
      priceCurrency: product.currency,
      price: product.price,
      availability:
        product.stockQuantity > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
  };

  return (
    <div className="bg-ivory py-12 lg:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-muted-foreground">
          <Link href="/" className="hover:text-forest">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href="/shop" className="hover:text-forest">
            Shop
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-medium text-forest">{product.name}</span>
        </nav>

        <ProductDetailClient
          product={product}
          description={`${
            product.subtitle ?? product.name
          }. Carefully selected for comfort, breathability, and long-walking reliability during Hajj and Umrah travel.`}
          highlights={[
            "Crafted for extended hours in Makkah and Madinah climates",
            "Quality inspected prior to sealed dispatch",
            "Packaged cleanly for cabin or check-in pilgrimage luggage",
          ]}
        />

        {/* Related Products */}
        {related.length > 0 && (
          <section className="border-t border-border pt-14">
            <h2 className="font-serif text-2xl font-bold text-forest sm:text-3xl">
              Complete Your Packing List
            </h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}

        <RecentlyViewedStrip allProducts={products} excludeId={product.id} />
      </div>
    </div>
  );
}
