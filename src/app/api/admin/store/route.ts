import { requireAdminUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { command } from "@/lib/store";
import { manageStore, StoreConflict } from "@/lib/manage-store";
import { revalidateCatalog } from "@/lib/revalidate-catalog";
import { queueRestockEmails } from "@/lib/restock";
export async function POST(req: Request) {
  const actor = await requireAdminUser();
  if (actor?.role !== "ADMIN")
    return Response.json({ error: "Administrator required." }, { status: 403 });
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    return new Response(null, { status: 415 });
  const parsed = command.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    const i = parsed.error.issues[0];
    return Response.json(
      { error: i.path.join(" • ") + " — " + i.message },
      { status: 400 },
    );
  }
  try {
    await prisma.$transaction(
      (tx) => manageStore(tx, parsed.data, actor.email),
      { timeout: 30000, isolationLevel: "Serializable" },
    );
  } catch (e) {
    const duplicate =
      e && typeof e === "object" && "code" in e && e.code === "P2002";
    return Response.json(
      {
        error:
          e instanceof StoreConflict
            ? e.message
            : duplicate
              ? "That slug or SKU already exists. No changes saved."
              : "Could not save. Check the fields and reload if stock changed.",
      },
      { status: 409 },
    );
  }
  revalidateCatalog();
  if (["stock", "product", "retry"].includes(parsed.data.action))
    queueRestockEmails();
  return Response.json({ ok: true });
}
