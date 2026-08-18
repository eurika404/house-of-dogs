"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { createSession, destroySession, verifyPassword } from "@/lib/auth/session";
import { audit } from "@/lib/audit";

// ---------------------------------------------------------------------------
// In-memory rate limiter (per-key, sliding window)
// ---------------------------------------------------------------------------

const attempts = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(
  key: string,
  maxAttempts: number,
  windowMs: number,
): boolean {
  const now = Date.now();
  const record = attempts.get(key);
  if (!record || now > record.resetAt) {
    attempts.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (record.count >= maxAttempts) return false;
  record.count++;
  return true;
}

function getRemainingMs(key: string): number {
  const record = attempts.get(key);
  if (!record) return 0;
  return Math.max(0, record.resetAt - Date.now());
}

// ---------------------------------------------------------------------------

export async function loginAction(
  _prev: { error?: string } | null,
  formData: FormData,
): Promise<{ error?: string }> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  // Rate limit: 5 attempts per email per 60 seconds
  const rateKey = `login:${email}`;
  if (!checkRateLimit(rateKey, 5, 60_000)) {
    const secs = Math.ceil(getRemainingMs(rateKey) / 1000);
    await audit({ action: "auth.login_rate_limited", entityType: "user", metadata: { email } });
    return { error: `Too many login attempts. Try again in ${secs} seconds.` };
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.active || !verifyPassword(password, user.passwordHash)) {
    await audit({ action: "auth.login_failed", entityType: "user", metadata: { email } });
    return { error: "Invalid email or password." };
  }

  await createSession(user.id);
  await audit({ actorId: user.id, action: "auth.login", entityType: "user", entityId: user.id });
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/admin/login");
}
