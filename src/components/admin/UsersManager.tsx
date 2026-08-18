"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  createUser,
  resetUserPassword,
  setUserActive,
  setUserRole,
} from "@/lib/actions/users";

const ROLE_OPTIONS = [
  { value: "owner", label: "Owner — full access" },
  { value: "admin", label: "Admin — full access" },
  { value: "editor", label: "Editor — write & submit content" },
  { value: "reviewer", label: "Reviewer — approve & publish content" },
  { value: "listing_manager", label: "Listing manager — manage shelters" },
];

export type UserRow = {
  id: string;
  email: string;
  displayName: string | null;
  role: string;
  active: boolean;
  createdAt: string;
};

export function UsersManager({
  users,
  currentUserId,
}: {
  users: UserRow[];
  currentUserId: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [form, setForm] = useState({ email: "", displayName: "", role: "editor", password: "" });

  function run(fn: () => Promise<{ ok: boolean; error?: string }>, okText: string) {
    startTransition(async () => {
      const result = await fn();
      setMessage(
        result.ok
          ? { kind: "ok", text: okText }
          : { kind: "error", text: result.error ?? "Something went wrong." },
      );
      router.refresh();
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {message && (
        <div className="lg:col-span-3">
          <p
            role="status"
            className={`rounded-lg px-3.5 py-2.5 text-sm ${
              message.kind === "ok" ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-800"
            }`}
          >
            {message.text}
          </p>
        </div>
      )}

      <div className="card overflow-x-auto lg:col-span-2">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-stone-200 text-left text-xs uppercase tracking-wide text-stone-500">
              <th className="px-4 py-3 font-semibold">User</th>
              <th className="px-4 py-3 font-semibold">Role</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {users.map((user) => (
              <tr key={user.id}>
                <td className="px-4 py-3">
                  <p className="font-medium">{user.displayName ?? user.email}</p>
                  {user.displayName && <p className="text-xs text-stone-500">{user.email}</p>}
                </td>
                <td className="px-4 py-3">
                  <select
                    className="input w-auto py-1.5 text-sm"
                    value={user.role}
                    disabled={pending}
                    onChange={(e) => run(() => setUserRole({ userId: user.id, role: e.target.value }), "Role updated.")}
                  >
                    {ROLE_OPTIONS.map((r) => (
                      <option key={r.value} value={r.value}>{r.value}</option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3">
                  {user.id === currentUserId ? (
                    <span className="badge bg-brand-100 text-brand-800">you</span>
                  ) : user.active ? (
                    <span className="badge bg-emerald-100 text-emerald-800">active</span>
                  ) : (
                    <span className="badge bg-stone-200 text-stone-600">deactivated</span>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  {user.id !== currentUserId && (
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        disabled={pending}
                        className="btn-ghost px-2.5 text-xs"
                        onClick={() => run(() => setUserActive({ userId: user.id, active: !user.active }), user.active ? "Deactivated." : "Activated.")}
                      >
                        {user.active ? "Deactivate" : "Activate"}
                      </button>
                      <button
                        type="button"
                        disabled={pending}
                        className="btn-ghost px-2.5 text-xs"
                        onClick={() => {
                          const password = prompt(`New password for ${user.email} (min 8 chars):`);
                          if (password) run(() => resetUserPassword({ userId: user.id, password }), "Password reset.");
                        }}
                      >
                        Reset password
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <form
        className="card h-fit space-y-4 p-5"
        onSubmit={(e) => {
          e.preventDefault();
          run(async () => {
            const result = await createUser(form);
            if (result.ok) setForm({ email: "", displayName: "", role: "editor", password: "" });
            return result;
          }, "User created.");
        }}
      >
        <h2 className="font-semibold">Add user</h2>
        <div>
          <label className="label" htmlFor="u-email">Email</label>
          <input
            id="u-email"
            type="email"
            required
            className="input"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>
        <div>
          <label className="label" htmlFor="u-name">Display name</label>
          <input
            id="u-name"
            className="input"
            value={form.displayName}
            onChange={(e) => setForm({ ...form, displayName: e.target.value })}
          />
        </div>
        <div>
          <label className="label" htmlFor="u-role">Role</label>
          <select
            id="u-role"
            className="input"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
          >
            {ROLE_OPTIONS.map((r) => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="u-pass">Password (min 8 chars)</label>
          <input
            id="u-pass"
            type="password"
            required
            minLength={8}
            className="input"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </div>
        <button type="submit" disabled={pending} className="btn-primary w-full">
          {pending ? "Creating…" : "Create user"}
        </button>
      </form>
    </div>
  );
}
