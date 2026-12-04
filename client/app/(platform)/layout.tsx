"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { Providers } from "@/components/providers";
import {
  LayoutDashboard,
  Package,
  Boxes,
  GitCompareArrows,
  CheckSquare,
  ArrowLeftRight,
  Leaf,
  BarChart3,
  Building2,
  Shield,
  Menu,
  X,
  Recycle,
  Bell,
  LogOut,
  ChevronDown,
  Search,
  Sparkles,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/marketplace/request", label: "Marketplace", icon: Package },
  { href: "/materials", label: "My Materials", icon: Boxes },
  { href: "/matches", label: "Matches", icon: GitCompareArrows },
  { href: "/approvals", label: "Approvals", icon: CheckSquare },
  { href: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { href: "/carbon", label: "Carbon Optimizer", icon: Leaf },
  { href: "/impact", label: "Impact", icon: BarChart3 },
  { href: "/company", label: "Company", icon: Building2 },
  { href: "/onboarding", label: "Onboarding", icon: Sparkles },
  { href: "/admin", label: "Admin", icon: Shield },
];

function SidebarContent({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === "ADMIN";

  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-4 border-b border-border">
        <Link href="/dashboard" className="flex items-center gap-2.5" onClick={onNavigate}>
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <Recycle className="w-5 h-5 text-white" />
          </div>
          <span className="text-base font-bold text-foreground">LoopForge AI</span>
        </Link>
      </div>

      {/* AI Mode indicator */}
      <div className="px-4 py-2">
        <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-md bg-amber-50 text-amber-700 text-xs font-medium">
          <Sparkles className="w-3.5 h-3.5 animate-subtle-pulse" />
          AI Demo Mode
        </div>
      </div>

      {/* Nav items */}
      <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto">
        {NAV_ITEMS.filter((item) => {
          if (item.href === "/admin" && !isAdmin) return false;
          return true;
        }).map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <item.icon className="w-4.5 h-4.5" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* User info */}
      {session?.user && (
        <div className="p-3 border-t border-border">
          <div className="flex items-center gap-3 px-2 py-1.5">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary">
              {session.user.name?.charAt(0) || "U"}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-foreground truncate">
                {session.user.name}
              </div>
              <div className="text-xs text-muted-foreground truncate">
                {(session.user as any).companyName || "Admin"}
              </div>
            </div>
            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function PlatformLayoutInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:w-60 lg:flex-col lg:fixed lg:inset-y-0 border-r border-border bg-white z-30">
        <SidebarContent pathname={pathname} />
      </aside>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-black/30"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 w-64 bg-white shadow-xl z-50">
            <SidebarContent pathname={pathname} onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 lg:pl-60">
        {/* Top bar */}
        <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-border">
          <div className="flex items-center justify-between px-4 lg:px-6 h-14">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted"
              >
                <Menu className="w-5 h-5" />
              </button>
              {/* Breadcrumb / page title placeholder */}
            </div>

            <div className="flex items-center gap-2">
              {/* Search */}
              <Link
                href="/search"
                className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                <Search className="w-4.5 h-4.5" />
              </Link>
              {/* Notifications */}
              <Link
                href="/notifications"
                className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors relative"
              >
                <Bell className="w-4.5 h-4.5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full" />
              </Link>
              {/* Company name */}
              {session?.user && (
                <div className="hidden sm:flex items-center gap-1.5 pl-2 ml-1 border-l border-border">
                  <Building2 className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-foreground">
                    {(session.user as any).companyName || "Admin"}
                  </span>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}

export default function PlatformLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Providers>
      <PlatformLayoutInner>{children}</PlatformLayoutInner>
    </Providers>
  );
}
