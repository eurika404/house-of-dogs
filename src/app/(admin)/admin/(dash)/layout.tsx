import { logoutAction } from "@/lib/actions/auth";
import { Sidebar, type NavItem } from "@/components/admin/Sidebar";
import { requireUser } from "@/lib/auth/session";
import { hasPermission } from "@/lib/auth/rbac";
import { getSettings } from "@/lib/settings";

export default async function DashLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  const settings = await getSettings();
  const siteLogoUrl = settings.site_logo ? "/api/site-logo" : undefined;

  const groups: { title: string; items: NavItem[] }[] = [
    {
      title: "Overview",
      items: [{ href: "/admin", label: "Dashboard", icon: "dashboard" }],
    },
  ];

  const contentItems: NavItem[] = [];
  if (hasPermission(user.role, "content.read")) {
    if (hasPermission(user.role, "content.create") || hasPermission(user.role, "content.edit")) {
      contentItems.push({ href: "/admin/articles", label: "Articles", icon: "articles" });
      contentItems.push({ href: "/admin/pages", label: "Pages", icon: "pages" });
      contentItems.push({ href: "/admin/categories", label: "Categories", icon: "categories" });
    }
    if (hasPermission(user.role, "listing.read")) {
      contentItems.push({ href: "/admin/listings", label: "Listings", icon: "listings" });
    }
  }
  if (contentItems.length) groups.push({ title: "Content", items: contentItems });

  if (hasPermission(user.role, "ai.generate")) {
    groups.push({ title: "AI Studio", items: [{ href: "/admin/ai", label: "Generate & Translate", icon: "ai" }] });
  }

  const settingsItems: NavItem[] = [];
  if (hasPermission(user.role, "languages.manage")) {
    settingsItems.push({ href: "/admin/languages", label: "Languages", icon: "languages" });
  }
  if (hasPermission(user.role, "settings.manage")) {
    settingsItems.push({ href: "/admin/settings", label: "Settings", icon: "settings" });
  }
  if (hasPermission(user.role, "users.manage")) {
    settingsItems.push({ href: "/admin/users", label: "Users", icon: "users" });
  }
  if (hasPermission(user.role, "audit.read")) {
    settingsItems.push({ href: "/admin/audit", label: "Audit log", icon: "audit" });
  }
  if (settingsItems.length) groups.push({ title: "Settings", items: settingsItems });

  return (
    <div className="flex min-h-screen">
      <Sidebar groups={groups} logo={siteLogoUrl} siteName={settings.site_name ?? "House of Dogs"} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 hidden h-16 items-center justify-between border-b border-stone-200 bg-white/95 px-6 backdrop-blur lg:flex">
          <p className="text-sm text-stone-500">
            Admin panel · <span className="font-medium text-stone-700">House of Dogs</span>
          </p>
          <div className="flex items-center gap-3">
            <a
              href="/en"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost text-sm"
            >
              View site ↗
            </a>
            <div className="text-right text-sm leading-tight">
              <p className="font-semibold">{user.displayName ?? user.email}</p>
              <p className="text-xs capitalize text-stone-500">{user.role.replace("_", " ")}</p>
            </div>
            <form action={logoutAction}>
              <button type="submit" className="btn-secondary text-sm">
                Sign out
              </button>
            </form>
          </div>
        </header>
        <div className="flex-1 p-4 sm:p-6 lg:p-8">{children}</div>
      </div>
    </div>
  );
}
