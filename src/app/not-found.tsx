import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="bg-ivory py-24 text-center">
      <div className="mx-auto max-w-lg px-4 space-y-5">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
          Page Not Found
        </span>
        <h1 className="font-serif text-4xl font-bold text-forest">
          We Could Not Locate That Page
        </h1>
        <p className="text-sm text-muted-foreground">
          The link you followed may have moved. Explore our curated Hajj &amp;
          Umrah packages or browse pilgrimage essentials.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Button asChild>
            <Link href="/">Return Home</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/shop">Visit Store</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
