import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireAdminUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ManualForm from "./form";

export default async function Manual() {
  if ((await requireAdminUser())?.role !== "ADMIN") notFound();

  const products = await prisma.product.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    include: { variants: { where: { isActive: true } } },
  });
  const options = products.flatMap((p) =>
    (p.variants.length ? p.variants : [null]).map((v) => ({
      productId: p.id,
      slug: p.slug,
      variantId: v?.id ?? null,
      name: [p.name, v?.name, v?.sku].filter(Boolean).join(" · "),
      price: Number(p.price) + Number(v?.priceDelta ?? 0),
    }))
  );

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-10 lg:py-10 space-y-6">
      <div className="space-y-3 border-b border-[#E0D3C0] pb-5">
        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#9E7C22] transition-colors hover:text-[#241A13]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Orders
        </Link>
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#0D0B09]">
            New Guest Order
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#665848]">
            Create a manual Cash on Delivery order on behalf of a customer.
          </p>
        </div>
      </div>

      {options.length ? (
        <ManualForm options={options} />
      ) : (
        <div className="rounded-2xl border border-[#E0D3C0] bg-white p-8 text-center text-sm text-[#665848]">
          No active products available.
        </div>
      )}
    </main>
  );
}
