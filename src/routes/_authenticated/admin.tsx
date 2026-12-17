import { Outlet, Link, createFileRoute } from "@tanstack/react-router";
import { LayoutDashboard, Package, Image as ImageIcon, Settings, Home, BookOpen, Users, LogOut } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import { Brand } from "@/components/brand";
import { supabase } from "@/integrations/supabase/client";
import { getSiteSettings } from "@/lib/admin-functions";

export const Route = createFileRoute("/_authenticated/admin")({
  component: AdminLayout,
});

function AdminLayout() {
  const { data: settings } = useQuery({
    queryKey: ["admin-settings"],
    queryFn: () => getSiteSettings(),
  });

  const handleSignOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error("Could not sign out");
      return;
    }
    window.location.href = "/";
  };

  const navigation = [
    { to: "/admin", icon: LayoutDashboard, label: "Dashboard" },
    { to: "/admin/categories", icon: Package, label: "Categories" },
    { to: "/admin/products", icon: Package, label: "Products" },
    { to: "/admin/gallery", icon: ImageIcon, label: "Gallery" },
    { to: "/admin/homepage", icon: Home, label: "Homepage" },
    { to: "/admin/about", icon: BookOpen, label: "About" },
    { to: "/admin/settings", icon: Settings, label: "Settings" },
    { to: "/admin/profiles", icon: Users, label: "Profiles" },
  ] as const;

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="w-64 border-r bg-card">
        <div className="p-6">
          <Brand />
        </div>
        <nav className="px-4">
          {navigation.map((item) => (
            <Link
              key={item.to}
              to={item.to as any}
              activeOptions={{ exact: item.to === "/admin" }}
              activeProps={{ className: "bg-primary text-primary-foreground" }}
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors hover:bg-secondary"
            >
              <item.icon className="size-4" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="absolute bottom-0 left-0 w-64 p-4 border-t">
          <button
            onClick={handleSignOut}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary"
          >
            <LogOut className="size-4" />
            Sign out
          </button>
        </div>
      </aside>
      <main className="flex-1">
        <header className="border-b bg-card px-8 py-4">
          <h1 className="text-xl font-semibold">Harena Coffee Admin</h1>
          {settings && (
            <p className="mt-1 text-sm text-muted-foreground">
              {settings.phone} · {settings.opening_hours_en}
            </p>
          )}
        </header>
        <div className="p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
