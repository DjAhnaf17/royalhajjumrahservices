import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdminUser } from "@/lib/auth";
import { policies, readSettings, defaults } from "@/lib/website";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { publish } from "./actions";
const panel =
  "space-y-4 rounded-2xl border border-[#E0D3C0] bg-white p-5 sm:p-7 shadow-sm";
const area = "block w-full rounded-xl border p-3 mt-2 text-sm";
export default async function AdminWebsite({
  searchParams,
}: {
  searchParams: Promise<{ result?: string }>;
}) {
  if ((await requireAdminUser())?.role !== "ADMIN") notFound();
  const { result } = await searchParams;
  const [rows, faqs] = await Promise.all([
    prisma.siteContent.findMany({
      where: { key: { in: ["website", "hero_media", ...policies] } },
    }),
    prisma.faq.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  const web = rows.find((r) => r.key === "website");
  const settings = web
    ? readSettings(web.metadata)
    : {
        ...defaults,
        headline: rows.find((r) => r.key === "hero_media")?.title ?? "",
      };
  const labels = {
    firstName: "Primary contact",
    firstPhone: "Primary phone",
    secondName: "Second contact",
    secondPhone: "Second phone",
    supportEmail: "Support email",
    whatsappNumber: "WhatsApp with country code (digits only)",
    instagramHandle: "Instagram username without @",
    officeAddress: "Office address",
  } as const;
  return (
    <main className="mx-auto max-w-5xl px-4 py-10 space-y-6 text-[#241A13]">
      <header>
        <p className="uppercase tracking-widest text-xs text-[#886A21]">
          Administration
        </p>
        <h1 className="font-serif text-4xl mt-2">Website settings</h1>
        <p className="mt-2 text-sm">
          Published edits appear on the storefront. Each section saves
          separately.
        </p>
      </header>
      {result && (
        <p role="status" className="rounded-xl border bg-white p-4">
          {result === "saved"
            ? "Published successfully."
            : result === "invalid"
              ? "Check the field lengths, contact numbers and announcement lines. Changes were not saved."
              : "Could not publish. Please retry."}
        </p>
      )}
      <form className={panel} action={publish}>
        <input type="hidden" name="kind" value="website" />
        <h2 className="font-serif text-2xl">Storefront and contact details</h2>
        <label className="block text-sm">
          Homepage headline · leave blank for the original
          <Input
            name="headline"
            maxLength={125}
            defaultValue={settings.headline}
          />
        </label>
        <label className="block text-sm">
          Announcement bar · one message per line, up to 100 characters each.
          Leave blank to hide.
          <textarea
            className={area}
            name="announcements"
            maxLength={800}
            rows={4}
            defaultValue={settings.announcements}
          />
        </label>
        <div className="grid sm:grid-cols-2 gap-4">
          {(Object.keys(labels) as (keyof typeof labels)[]).map((k) => (
            <label className="text-sm" key={k}>
              {labels[k]}
              <Input
                required
                type={k === "supportEmail" ? "email" : "text"}
                pattern={
                  k === "whatsappNumber" ? "[1-9][0-9]{7,14}" : undefined
                }
                name={k}
                defaultValue={settings[k]}
              />
            </label>
          ))}
        </div>
        <Button type="submit">Publish website settings</Button>
      </form>
      <section className={panel}>
        <h2 className="font-serif text-2xl">Frequently asked questions</h2>
        {[undefined, ...faqs].map((f) => (
          <details className="border-t pt-3" key={f?.id ?? "new"}>
            <summary className="cursor-pointer font-medium">
              {f
                ? (f.isPublished ? "Published" : "Draft") + " · " + f.question
                : "+ Add a question"}
            </summary>
            <form className="mt-4 grid gap-4 text-sm" action={publish}>
              <input type="hidden" name="kind" value="faq" />
              {f && <input type="hidden" name="id" value={f.id} />}
              <label>
                Category
                <Input required name="category" defaultValue={f?.category} />
              </label>
              <label>
                Question
                <Input required name="question" defaultValue={f?.question} />
              </label>
              <label>
                Answer
                <textarea
                  required
                  className={area}
                  name="answer"
                  rows={4}
                  defaultValue={f?.answer}
                />
              </label>
              <label>
                Display order
                <Input
                  type="number"
                  min={0}
                  max={10000}
                  name="sortOrder"
                  defaultValue={f?.sortOrder ?? 0}
                />
              </label>
              <label>
                <input
                  name="isPublished"
                  type="checkbox"
                  defaultChecked={f?.isPublished}
                />{" "}
                Show on homepage
              </label>
              <Button type="submit">Save FAQ</Button>
            </form>
          </details>
        ))}
      </section>
      <section className={panel}>
        <h2 className="font-serif text-2xl">Policy pages</h2>
        <p className="text-sm">
          Enter approved plain text to replace a page. Clearing the text
          restores its original content.
        </p>
        {policies.map((k) => (
          <details key={k} className="border-t pt-3">
            <summary className="capitalize cursor-pointer">
              {k.replaceAll("-", " ")}
            </summary>
            <form action={publish} className="space-y-3">
              <input type="hidden" name="kind" value={k} />
              <textarea
                aria-label={k}
                name="body"
                rows={10}
                className={area}
                maxLength={20000}
                defaultValue={rows.find((r) => r.key === k)?.body ?? ""}
              />
              <Button type="submit">Publish page</Button>{" "}
              <a href={"/" + k} target="_blank" rel="noopener noreferrer">
                View current page ↗
              </a>
            </form>
          </details>
        ))}
      </section>
    </main>
  );
}
