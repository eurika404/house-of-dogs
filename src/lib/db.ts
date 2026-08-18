import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

/** Retry a Prisma query once on transient Supabase pooler connection errors. */
export async function withRetry<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    const isTransient =
      msg.includes("ConnectionReset") ||
      msg.includes("connection was forcibly closed") ||
      msg.includes("ECONNRESET") ||
      msg.includes("Can't reach database server");
    if (!isTransient) throw err;
    await new Promise((r) => setTimeout(r, 500));
    return fn();
  }
}
