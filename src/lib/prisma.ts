import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// A persistent development server can reuse a small session pool.
function localSessionUrl() {
  if (
    process.env.NODE_ENV !== "development" ||
    process.env.DEV_SESSION_POOL !== "1" ||
    !process.env.DIRECT_URL ||
    !process.env.DATABASE_URL
  )
    return;
  const session = new URL(process.env.DIRECT_URL);
  const pooled = new URL(process.env.DATABASE_URL);
  if (
    session.hostname !== pooled.hostname ||
    session.username !== pooled.username ||
    session.pathname !== pooled.pathname ||
    session.port !== "5432" ||
    pooled.port !== "6543"
  )
    return;
  session.searchParams.set("connection_limit", "3");
  return session.toString();
}
const datasourceUrl = localSessionUrl();

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(datasourceUrl ? { datasourceUrl } : {}),
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
