import type { Role } from "@/lib/constants";

export const PERMISSIONS = [
  "content.read",
  "content.create",
  "content.edit",
  "content.submit",
  "content.review",
  "content.publish",
  "listing.read",
  "listing.create",
  "listing.edit",
  "listing.publish",
  "ai.generate",
  "languages.manage",
  "settings.manage",
  "users.manage",
  "audit.read",
] as const;
export type Permission = (typeof PERMISSIONS)[number];

const ROLE_PERMISSIONS: Record<Role, Permission[] | "*"> = {
  owner: "*",
  admin: "*",
  editor: [
    "content.read",
    "content.create",
    "content.edit",
    "content.submit",
    "listing.read",
    "ai.generate",
  ],
  reviewer: [
    "content.read",
    "content.edit",
    "content.review",
    "content.publish",
    "listing.read",
  ],
  listing_manager: [
    "listing.read",
    "listing.create",
    "listing.edit",
    "listing.publish",
    "content.read",
  ],
};

export function hasPermission(
  role: string | undefined | null,
  permission: Permission,
): boolean {
  if (!role) return false;
  const perms = ROLE_PERMISSIONS[role as Role];
  if (!perms) return false;
  return perms === "*" || perms.includes(permission);
}

export function permissionsFor(role: string): Permission[] {
  const perms = ROLE_PERMISSIONS[role as Role];
  if (!perms) return [];
  return perms === "*" ? [...PERMISSIONS] : perms;
}
