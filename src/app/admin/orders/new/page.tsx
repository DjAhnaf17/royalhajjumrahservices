import { notFound } from "next/navigation";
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
    })),
  );
  return (
    <main className="p-8 max-w-3xl mx-auto">
      <h1 className="font-serif text-3xl mb-5">New guest order</h1>
      {options.length ? (
        <ManualForm options={options} />
      ) : (
        <p>No active products available.</p>
      )}
    </main>
  );
}
