import { UsersManager, type UserRow } from "@/components/admin/UsersManager";
import { requirePermission } from "@/lib/auth/session";
import { prisma } from "@/lib/db";

export default async function UsersPage() {
  const current = await requirePermission("users.manage");

  const users = await prisma.user.findMany({ orderBy: { createdAt: "asc" } });

  return (
    <div>
      <h1 className="font-display text-2xl font-bold">Users & roles</h1>
      <p className="mt-1 text-sm text-stone-500">
        Roles control what each team member can do. All sensitive actions are audit-logged.
      </p>
      <div className="mt-6">
        <UsersManager
          users={users.map(
            (u): UserRow => ({
              id: u.id,
              email: u.email,
              displayName: u.displayName,
              role: u.role,
              active: u.active,
              createdAt: u.createdAt.toISOString(),
            }),
          )}
          currentUserId={current.id}
        />
      </div>
    </div>
  );
}
