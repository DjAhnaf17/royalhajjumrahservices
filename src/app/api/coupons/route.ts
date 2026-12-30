import { findCoupon } from "@/lib/store-server";
export async function POST(req: Request) {
  const data = await req.json().catch(() => null);
  if (typeof data?.code !== "string" || data.code.length > 40)
    return Response.json(null, { status: 400 });
  return Response.json(await findCoupon(data.code));
}
