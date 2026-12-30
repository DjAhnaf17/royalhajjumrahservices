import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

// Only run the Supabase session check where the signed-in user is actually
// read. Public pages (home, shop, products, contact...) skip it entirely so
// they are served without waiting on Supabase Auth.
export const config = {
  matcher: [
    "/account/:path*",
    "/admin/:path*",
    "/api/admin/:path*",
    "/api/inquiries",
    "/api/orders/create",
    "/api/store",
  ],
};
