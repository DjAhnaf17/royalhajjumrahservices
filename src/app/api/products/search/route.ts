import { NextResponse } from "next/server";
import { getProducts } from "@/services/catalog.service";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q")?.trim() || "";

  const products = await getProducts({
    search: query || undefined,
  });

  return NextResponse.json({
    products: products.slice(0, 6),
  });
}
