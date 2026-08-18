"use server";

import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { hashPassword } from "@/lib/auth/session";
import { audit } from "@/lib/audit";
import { ROLES } from "@/lib/constants";

export async function createUser(input: {
  email: string;
  displayName?: string;
  role: string;
  password: string;
}): Promise<{ ok: boolean; error?: string }> {
  const actor = await requirePermission("users.manage");
  const email = input.email.trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return { ok: false, error: "Enter a valid email address." };
  }
  if (!ROLES.includes(input.role as (typeof ROLES)[number])) {
    return { ok: false, error: "Invalid role." };
  }
  if (input.password.length < 8) {
    return { ok: false, error: "Password must be at least 8 characters." };
  }
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return { ok: false, error: "A user with this email already exists." };

  const user = await prisma.user.create({
    data: {
      email,
      displayName: input.displayName?.trim() || null,
      role: input.role,
      passwordHash: hashPassword(input.password),
    },
  });
  await audit({
    actorId: actor.id,
    action: "user.created",
    entityType: "user",
    entityId: user.id,
    metadata: { email, role: input.role },
  });
  return { ok: true };
}

export async function setUserActive(input: {
  userId: string;
  active: boolean;
}): Promise<{ ok: boolean; error?: string }> {
  const actor = await requirePermission("users.manage");
  if (input.userId === actor.id) {
    return { ok: false, error: "You cannot deactivate your own account." };
  }
  await prisma.user.update({
    where: { id: input.userId },
    data: { active: input.active },
  });
  await audit({
    actorId: actor.id,
    action: input.active ? "user.activated" : "user.deactivated",
    entityType: "user",
    entityId: input.userId,
  });
  return { ok: true };
}

export async function setUserRole(input: {
  userId: string;
  role: string;
}): Promise<{ ok: boolean; error?: string }> {
  const actor = await requirePermission("users.manage");
  if (!ROLES.includes(input.role as (typeof ROLES)[number])) {
    return { ok: false, error: "Invalid role." };
  }
  await prisma.user.update({
    where: { id: input.userId },
    data: { role: input.role },
  });
  // Invalidate all sessions for this user (except actor's own) to prevent
  // a downgraded user from retaining elevated permissions via an old session.
  const actorSessions = await prisma.session.findMany({
    where: { userId: actor.id },
    select: { id: true },
  });
  const actorSessionIds = actorSessions.map((s) => s.id);
  await prisma.session.deleteMany({
    where: {
      userId: input.userId,
      id: { notIn: actorSessionIds },
    },
  });
  await audit({
    actorId: actor.id,
    action: "user.role_changed",
    entityType: "user",
    entityId: input.userId,
    metadata: { role: input.role },
  });
  return { ok: true };
}

export async function resetUserPassword(input: {
  userId: string;
  password: string;
}): Promise<{ ok: boolean; error?: string }> {
  const actor = await requirePermission("users.manage");
  if (input.password.length < 8) {
    return { ok: false, error: "Password must be at least 8 characters." };
  }
  await prisma.user.update({
    where: { id: input.userId },
    data: { passwordHash: hashPassword(input.password) },
  });
  await prisma.session.deleteMany({ where: { userId: input.userId } });
  await audit({
    actorId: actor.id,
    action: "user.password_reset",
    entityType: "user",
    entityId: input.userId,
  });
  return { ok: true };
}
