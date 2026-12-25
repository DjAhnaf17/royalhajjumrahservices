import { cache } from "react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import type { UserRole } from "@prisma/client";

export interface AuthenticatedUser {
  id: string;
  supabaseId: string;
  email: string;
  role: UserRole;
  fullName: string | null;
}

/**
 * Resolves the current authenticated user from Supabase Auth and syncs/fetches
 * their PostgreSQL `users` record for server-side RBAC enforcement.
 */
export const getCurrentUser = cache(
  async function getCurrentUser(): Promise<AuthenticatedUser | null> {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return null;

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user || !user.email) {
      return null;
    }

    try {
      let dbUser = await prisma.user.findUnique({
        where: { supabaseId: user.id },
        include: { profile: true },
      });

      if (!dbUser) {
        dbUser = await prisma.user.upsert({
          where: { supabaseId: user.id },
          update: {},
          create: {
            supabaseId: user.id,
            email: user.email,
            role: "CUSTOMER",
            profile: {
              create: {
                fullName:
                  (user.user_metadata?.full_name as string | undefined) ||
                  user.email.split("@")[0],
              },
            },
          },
          include: { profile: true },
        });
      }

      if (!dbUser.isActive) return null;

      return {
        id: dbUser.id,
        supabaseId: user.id,
        email: dbUser.email,
        role: dbUser.role,
        fullName: dbUser.profile?.fullName ?? null,
      };
    } catch {
      return null;
    }
  },
);

export async function requireAdminUser(): Promise<AuthenticatedUser | null> {
  const user = await getCurrentUser();
  if (!user) return null;
  if (user.role !== "ADMIN" && user.role !== "STAFF") return null;
  return user;
}
