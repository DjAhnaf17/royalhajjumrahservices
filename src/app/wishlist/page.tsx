import React from "react";
import type { Metadata } from "next";
import { getProducts } from "@/services/catalog.service";
import { WishlistClient } from "@/components/shop/wishlist-client";

export const metadata: Metadata = {
  title: "Saved Wishlist",
  description: "Review your saved Hajj and Umrah pilgrimage essentials.",
};

export default async function WishlistPage() {
  const products = await getProducts();

  return (
    <div className="bg-ivory py-14 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <WishlistClient allProducts={products} />
      </div>
    </div>
  );
}
