import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, LogOut, Menu } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AdminSidebarNav } from "@/components/admin/admin-nav";
import { StatusPill } from "@/components/admin/status-pill";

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
    <div className="min-h-[calc(100vh-80px)] bg-[#F7F2EA] lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)] print:block print:bg-white">
      <aside className="relative border-b border-[#D4AF37]/20 bg-gradient-to-b from-[#0D0B09] via-[#17110C] to-[#0D0B09] text-[#F5EFE6] lg:border-b-0 lg:border-r print:hidden">
        <div className="lg:sticky lg:top-[84px] lg:flex lg:max-h-[calc(100vh-84px)] lg:flex-col lg:justify-between lg:overflow-y-auto p-4 sm:p-5">
          <details open className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between rounded-xl border border-[#D4AF37]/25 bg-[#241A13]/75 px-3.5 py-2.5 lg:cursor-default">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#D4AF37]">
                  Royal Console
                </p>
                <p className="font-serif text-lg font-bold text-[#F3E3B6] leading-tight">
                  Operations
                </p>
              </div>
              <Menu className="h-4 w-4 text-[#D4AF37] lg:hidden" />
            </summary>

            <div className="mt-5 space-y-6">
              <AdminSidebarNav isAdmin={actor.role === "ADMIN"} />

              <div className="space-y-3 border-t border-[#D4AF37]/18 pt-4">
                <div className="rounded-xl border border-[#D4AF37]/20 bg-[#241A13]/65 p-3 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] uppercase tracking-[0.18em] text-[#C9B8A3]/70">
                      Signed in
                    </span>
                    <StatusPill status={actor.role} />
                  </div>
                  <p className="truncate text-xs font-medium text-[#F5EFE6]">
                    {actor.email}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 px-1">
                  <Link
                    href="/"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#C9B8A3] transition-colors hover:text-[#F3E3B6]"
                  >
                    Storefront
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                  <form action={logout}>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#D4AF37] transition-colors hover:bg-[#D4AF37]/12 hover:text-[#F3E3B6] cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign out
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </details>
        </div>
      </aside>

      <div className="min-w-0 bg-[radial-gradient(ellipse_at_top_right,rgba(212,175,55,0.06),transparent_45%)] print:bg-white">
        {children}
      </div>
    </div>
  );
}
