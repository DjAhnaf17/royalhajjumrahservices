import { requireAdminUser } from "@/lib/auth";
export async function GET() {
  return new Response(null, {
    status: (await requireAdminUser()) ? 204 : 403,
    headers: { "Cache-Control": "no-store" },
  });
}
