import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
export const metadata = { robots: { index: false, follow: false } };
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const actor = await getCurrentUser();
  if (!actor) redirect("/admin-login");
  if (actor.role === "CUSTOMER") redirect("/account");
  async function logout() {
    "use server";
    const client = await createSupabaseServerClient();
    if (!client || (await client.auth.signOut({ scope: "local" })).error)
      throw new Error("Sign out failed");
    redirect("/admin-login");
  }
  return (
    <div className="mx-auto max-w-[1600px] lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] print:block">
      <aside className="bg-forest text-ivory p-5 print:hidden">
        <details open className="sticky top-24">
          <summary className="cursor-pointer font-serif text-xl text-gold">
            Operations
          </summary>
          <nav className="mt-5 flex gap-1 flex-wrap lg:flex-col text-sm">
            {Object.entries({
              "": "Dashboard",
              orders: "Orders",
              inquiries: "Booking inquiries",
              reports: "Reports",
              activity: "Order activity",
              ...(actor.role === "ADMIN"
                ? {
                    customers: "Customers",
                    inventory: "Inventory",
                    categories: "Categories",
                    hajj: "Hajj packages",
                    umrah: "Umrah packages",
                    team: "Admin users",
                  }
                : {}),
            }).map(([path, label]) => (
              <Link
                key={path}
                href={path ? "/admin/" + path : "/admin"}
                className="rounded-md p-2 hover:bg-white/15"
              >
                {label}
              </Link>
            ))}
            <form action={logout}>
              <button className="p-2 text-gold">Sign out</button>
            </form>
          </nav>
        </details>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
