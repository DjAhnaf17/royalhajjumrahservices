"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { slugify, type ProductForm } from "@/lib/store";
import { useSave } from "./controls";
type Category = { id: string; name: string };
function Photos({
  uploading,
  images,
  change,
}: {
  uploading: (busy: boolean) => void;
  images: string[];
  change: (urls: string[]) => void;
}) {
  const [message, set] = useState(""),
    [url, input] = useState("");
  return (
    <div className="stack">
      <div className="line">
        {images.map((src, i) => (
          <div key={src + i} className="rounded-xl border p-2">
            <Image
              unoptimized
              src={src}
              width={100}
              height={100}
              className="size-24 object-contain"
              alt={"Product photo " + (i + 1)}
            />
            <div className="line">
              {i ? (
                <button
                  className="secondary"
                  type="button"
                  onClick={() =>
                    change([src, ...images.filter((_, n) => n !== i)])
                  }
                >
                  Use first
                </button>
              ) : (
                <small>Primary</small>
              )}
              <button
                type="button"
                className="danger"
                aria-label={"Remove photo " + (i + 1)}
                onClick={() => change(images.filter((_, n) => n !== i))}
              >
                ×
              </button>
            </div>
          </div>
        ))}
      </div>
      <div className="line">
        <label>
          Upload photos · 4 MB each
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/avif"
            multiple
            onChange={async (e) => {
              const files = Array.from(e.target.files ?? []);
              e.target.value = "";
              if (files.length + images.length > 12)
                return set("Maximum 12 images.");
              const uploaded: string[] = [];
              set("Uploading…");
              uploading(true);
              try {
                for (const file of files) {
                  if (file.size > 4_200_000) {
                    throw new Error(
                      `"${file.name}" is over 4 MB. Please resize or compress it first.`
                    );
                  }
                  const res = await fetch("/api/admin/photos", {
                    method: "POST",
                    headers: { "Content-Type": file.type || "image/jpeg" },
                    body: file,
                  });
                  if (!res.ok) {
                    const data = await res.json().catch(() => null);
                    throw new Error(
                      data?.error || "Upload failed. Check image size and format."
                    );
                  }
                  uploaded.push((await res.json()).url);
                }
                set(
                  uploaded.length === 1
                    ? "Photo uploaded."
                    : `${uploaded.length} photos uploaded.`
                );
              } catch (err) {
                set(
                  err instanceof Error
                    ? err.message
                    : "Upload failed. Check image size and format."
                );
              }
              uploading(false);
              if (uploaded.length) change([...images, ...uploaded]);
            }}
          />
        </label>
        <label className="flex-1">
          Or existing product image path
          <input
            value={url}
            onChange={(e) => input(e.target.value)}
            placeholder="/images/products/…"
          />
        </label>
        <button
          className="secondary self-end"
          type="button"
          disabled={!url.startsWith("/images/products/") || url.includes("..")}
          onClick={() => {
            change([...images, url]);
            input("");
          }}
        >
          Add path
        </button>
      </div>
      <small role="status">{message}</small>
    </div>
  );
}
const option = () => ({
  name: "Standard",
  sku: "",
  size: "",
  color: "",
  price: 0,
  quantity: 0,
  threshold: 5,
  active: true,
  cost: null,
  gallery: [],
});
export function Editor({
  initial,
  categories,
}: {
  initial?: ProductForm;
  categories: Category[];
}) {
  const [sending, uploading] = useState(false);
  const [p, set] = useState<ProductForm>(
    initial ?? {
      name: "",
      slug: "",
      subtitle: "",
      description: "",
      categoryId: categories[0]?.id ?? "",
      gallery: [],
      status: "Draft",
      featured: false,
      bestseller: false,
      mrp: null,
      reason: "Opening stock",
      variants: [option()],
    },
  );
  const { busy, save, feedback } = useSave(),
    router = useRouter();
  const patch = (changes: Partial<ProductForm>) =>
    set((old) => ({ ...old, ...changes }));
  const edit = (i: number, changes: Partial<ProductForm["variants"][number]>) =>
    set((old) => ({
      ...old,
      variants: old.variants.map((v, n) =>
        n === i ? { ...v, ...changes } : v,
      ),
    }));
  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        if (sending || busy) return;
        save({ action: "product", product: p }, () =>
          router.push("/admin/store"),
        );
      }}
    >
      <fieldset className="stack min-w-0" disabled={sending || busy}>
        <div className="line justify-between">
          <h2>{initial ? "Edit product" : "New product"}</h2>
          <Link className="underline" href="/admin/store">
            Back to products
          </Link>
        </div>
        <section className="sheet stack">
          <div className="fields">
            <label>
              Product name
              <input
                required
                value={p.name}
                onChange={(e) =>
                  patch({
                    name: e.target.value,
                    ...(!p.id && p.slug === slugify(p.name)
                      ? { slug: slugify(e.target.value) }
                      : {}),
                  })
                }
              />
            </label>
            <label>
              Page slug
              <input
                required
                value={p.slug}
                onChange={(e) => patch({ slug: e.target.value })}
              />
            </label>
            <label>
              Category
              <select
                required
                value={p.categoryId}
                onChange={(e) => patch({ categoryId: e.target.value })}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              MRP ₹ (optional)
              <input
                type="number"
                step=".01"
                min=".01"
                value={p.mrp ?? ""}
                onChange={(e) =>
                  patch({ mrp: e.target.value ? Number(e.target.value) : null })
                }
              />
            </label>
          </div>
          <label>
            Subtitle
            <input
              value={p.subtitle}
              onChange={(e) => patch({ subtitle: e.target.value })}
            />
          </label>
          <label>
            Description{" "}
            <small className="font-normal text-muted-foreground">
              (required to publish)
            </small>
            <textarea
              rows={4}
              placeholder="Material, dimensions, care instructions, and what is included…"
              value={p.description}
              onChange={(e) => patch({ description: e.target.value })}
            />
          </label>
          <div className="line">
            <label>
              Visibility
              <select
                value={p.status}
                onChange={(e) =>
                  patch({ status: e.target.value as ProductForm["status"] })
                }
              >
                {["Draft", "Published", "Archived"].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label className="line">
              <input
                type="checkbox"
                checked={p.featured}
                onChange={(e) => patch({ featured: e.target.checked })}
              />
              Featured
            </label>
            <label className="line">
              <input
                type="checkbox"
                checked={p.bestseller}
                onChange={(e) => patch({ bestseller: e.target.checked })}
              />
              Bestseller
            </label>
          </div>
          <h3>Shared photos</h3>
          <Photos
            uploading={uploading}
            images={p.gallery}
            change={(gallery) => patch({ gallery })}
          />
        </section>
        {p.variants.map((v, i) => (
          <section key={v.id ?? i} className="sheet stack">
            <div className="line justify-between">
              <h3>
                Option {i + 1} · {v.name}
              </h3>
              <label className="line">
                <input
                  type="checkbox"
                  checked={v.active}
                  onChange={(e) => edit(i, { active: e.target.checked })}
                />
                Visible option
              </label>
              {!v.id && p.variants.length > 1 && (
                <button
                  type="button"
                  className="danger"
                  onClick={() =>
                    patch({ variants: p.variants.filter((_, n) => i !== n) })
                  }
                >
                  Remove
                </button>
              )}
            </div>
            <div className="fields">
              {(["name", "sku", "color", "size"] as const).map((k, j) => (
                <label key={k}>
                  {["Option name", "SKU", "Color", "Size"][j]}
                  <input
                    required={j < 2}
                    value={v[k]}
                    onChange={(e) => edit(i, { [k]: e.target.value })}
                  />
                </label>
              ))}
            </div>
            <div className="fields">
              {(["price", "cost", "quantity", "threshold"] as const).map(
                (k, j) => (
                  <label key={k}>
                    {
                      [
                        "Selling price ₹",
                        "Private unit cost ₹",
                        "Online stock",
                        "Low stock alert at",
                      ][j]
                    }
                    <input
                      type="number"
                      required={j !== 1}
                      min={j === 0 ? 0.01 : 0}
                      step={j < 2 ? ".01" : 1}
                      value={v[k] ?? ""}
                      onChange={(e) =>
                        edit(i, {
                          [k]:
                            e.target.value === ""
                              ? null
                              : Number(e.target.value),
                        })
                      }
                    />
                  </label>
                ),
              )}
            </div>
            <details open={!!v.gallery.length}>
              <summary className="cursor-pointer font-semibold">
                Option photos · overrides shared photos
              </summary>
              <Photos
                uploading={uploading}
                images={v.gallery}
                change={(gallery) => edit(i, { gallery })}
              />
            </details>
          </section>
        ))}
        <div className="line">
          <button
            type="button"
            className="secondary"
            onClick={() =>
              patch({
                variants: [
                  ...p.variants,
                  { ...option(), price: p.variants[0].price, name: "" },
                ],
              })
            }
          >
            + Add color or size
          </button>
          {!initial && (
            <button
              type="button"
              className="secondary"
              onClick={() => {
                if (
                  confirm(
                    "Replace the unsaved options with seven Tasbih colors and photos? Stock starts at zero.",
                  )
                )
                  patch({
                    variants: [
                      "White",
                      "Purple",
                      "Black",
                      "Pink",
                      "Green",
                      "Red",
                      "Cyan",
                    ].map((color) => {
                      const file =
                        "/images/products/pearl-tasbih-gift-set" +
                        (color === "White" ? "" : "-" + color.toLowerCase());
                      return {
                        ...option(),
                        color,
                        name: color,
                        price: p.variants[0].price,
                        sku: "TAS-PEARL-" + color.toUpperCase(),
                        gallery: [file + ".webp", file + "-angled.webp"],
                      };
                    }),
                  });
              }}
            >
              Load Tasbih colors & photos
            </button>
          )}
        </div>
        <label>
          Reason for stock change
          <input
            required
            value={p.reason}
            onChange={(e) => patch({ reason: e.target.value })}
          />
        </label>
        <div className="line">
          <button disabled={busy}>{busy ? "Saving…" : "Save product"}</button>
          {initial && initial.status !== "Published" && (
            <button
              disabled={busy}
              type="button"
              className="danger"
              onClick={() => {
                if (confirm("Permanently delete this empty product?"))
                  save(
                    {
                      action: "delete",
                      id: initial.id,
                      updatedAt: initial.updatedAt,
                    },
                    () => router.push("/admin/store"),
                  );
              }}
            >
              Delete product
            </button>
          )}
          {feedback}
        </div>
      </fieldset>
    </form>
  );
}
