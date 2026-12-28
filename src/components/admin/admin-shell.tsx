"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  Award,
  Briefcase,
  ChevronRight,
  ExternalLink,
  FileText,
  FolderKanban,
  HardDrive,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  Target,
  UserCircle,
  X,
} from "lucide-react";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import {
  AdminCommandPalette,
  type CommandNavItem,
} from "@/components/admin/admin-command-palette";
import { cn } from "@/lib/utils";

const SIDEBAR_STORAGE_KEY = "admin-sidebar-collapsed";
const NAV_GROUPS = ["Overview", "Content", "System"] as const;

export function AdminShell({
  adminName,
  adminEmail,
  unreadCount,
  storageMode,
  children,
}: {
  adminName: string;
  adminEmail: string;
  unreadCount: number;
  storageMode: "GOOGLE_DRIVE" | "LOCAL";
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [paletteOpen, setPaletteOpen] = React.useState(false);
  const toggleBtnRef = React.useRef<HTMLButtonElement>(null);
  const drawerRef = React.useRef<HTMLElement>(null);

  const navItems = React.useMemo<CommandNavItem[]>(
    () => [
      {
        href: "/admin",
        label: "Dashboard",
        group: "Overview",
        icon: LayoutDashboard,
      },
      {
        href: "/admin/profile",
        label: "Profile",
        group: "Content",
        icon: UserCircle,
      },
      {
        href: "/admin/roles",
        label: "Roles",
        group: "Content",
        icon: Target,
      },
      {
        href: "/admin/projects",
        label: "Projects",
        group: "Content",
        icon: FolderKanban,
      },
      {
        href: "/admin/experience",
        label: "Experience",
        group: "Content",
        icon: Briefcase,
      },
      {
        href: "/admin/certificates",
        label: "Certificates",
        group: "Content",
        icon: Award,
      },
      {
        href: "/admin/blog",
        label: "Blog",
        group: "Content",
        icon: FileText,
      },
      {
        href: "/admin/media",
        label: "Media",
        group: "Content",
        icon: HardDrive,
      },
      {
        href: "/admin/inbox",
        label: "Inbox",
        group: "System",
        icon: Inbox,
        badge: unreadCount > 0 ? unreadCount : undefined,
      },
      {
        href: "/admin/logs",
        label: "Logs",
        group: "System",
        icon: Activity,
      },
      {
        href: "/admin/config",
        label: "Config",
        group: "System",
        icon: Settings,
      },
      {
        href: "/admin/design",
        label: "Design",
        group: "System",
        icon: Palette,
      },
    ],
    [unreadCount]
  );

  // Restore sidebar preference after mount to avoid hydration mismatch.
  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);
      if (saved === "1") setCollapsed(true);
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const toggleCollapsed = React.useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, next ? "1" : "0");
      } catch {
        // Ignore storage access errors
      }
      return next;
    });
  }, []);

  // Global Ctrl+K / Cmd+K shortcut for Command Palette
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const closeMobile = React.useCallback(() => {
    setMobileOpen(false);
    toggleBtnRef.current?.focus();
  }, []);

  React.useEffect(() => {
    if (!mobileOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeMobile();
        return;
      }

      if (e.key === "Tab" && drawerRef.current) {
        const focusable = drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    const rafId = requestAnimationFrame(() => {
      drawerRef.current
        ?.querySelector<HTMLElement>("button, a[href]")
        ?.focus({ preventScroll: true });
    });

    return () => {
      cancelAnimationFrame(rafId);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen, closeMobile]);

  const handleLogout = React.useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }, [router]);

  const activeNavItem = navItems.find((item) =>
    item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href)
  );

  const renderNavContent = (isCompact: boolean, onNavigate?: () => void) => (
    <div className="flex h-full flex-col justify-between p-3">
      <div className="space-y-4">
        {/* Brand Header */}
        <div
          className={cn(
            "flex h-9 items-center",
            isCompact ? "justify-center" : "justify-between px-2"
          )}
        >
          <Link
            href="/admin"
            onClick={onNavigate}
            title="Admin Dashboard"
            className="flex items-center gap-2.5 font-display text-small font-bold tracking-tight text-fg"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-control bg-primary-solid text-caption font-bold text-primary-solid-fg">
              T
            </span>
            {!isCompact && <span className="truncate">Portfolio CMS</span>}
          </Link>

          {onNavigate && (
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={closeMobile}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-control text-fg-muted hover:bg-surface-muted hover:text-fg lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Grouped Navigation */}
        <nav aria-label="Admin navigation" className="space-y-4">
          {NAV_GROUPS.map((group) => {
            const groupItems = navItems.filter((item) => item.group === group);
            return (
              <div key={group} className="space-y-1">
                {!isCompact && (
                  <p className="px-2.5 pb-1 text-caption font-semibold uppercase tracking-wider text-fg-subtle">
                    {group}
                  </p>
                )}
                {groupItems.map((item) => {
                  const Icon = item.icon;
                  const active =
                    item.href === "/admin"
                      ? pathname === "/admin"
                      : pathname.startsWith(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onNavigate}
                      title={isCompact ? item.label : undefined}
                      className={cn(
                        "relative flex h-9 items-center rounded-control text-small font-medium transition-colors duration-(--duration-fast) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
                        isCompact ? "justify-center px-0" : "justify-between px-2.5",
                        active
                          ? "bg-primary-solid text-primary-solid-fg shadow-raised"
                          : "text-fg-muted hover:bg-surface-muted hover:text-fg"
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        {!isCompact && <span className="truncate">{item.label}</span>}
                      </span>

                      {item.badge !== undefined &&
                        (isCompact ? (
                          <span
                            aria-label={`${item.badge} unread`}
                            className="absolute right-1.5 top-1.5 h-2 w-2 rounded-pill bg-danger"
                          />
                        ) : (
                          <span
                            className={cn(
                              "rounded-pill px-1.5 py-0.5 text-caption font-bold leading-none",
                              active
                                ? "bg-primary-solid-fg text-primary-solid"
                                : "bg-danger text-fg-inverse"
                            )}
                          >
                            {item.badge}
                          </span>
                        ))}
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </nav>
      </div>

      {/* Footer Info & Logout */}
      <div className="mt-4 space-y-2 border-t border-border pt-3">
        {onNavigate && (
          <div className="flex items-center justify-between gap-2 px-1 pb-1 sm:hidden">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              onClick={onNavigate}
              className="inline-flex h-9 items-center gap-2 rounded-control border border-border bg-canvas px-3 text-caption font-medium text-fg-muted hover:text-fg"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Public Site</span>
            </Link>
            <ThemeToggle />
          </div>
        )}

        <div
          title={
            storageMode === "GOOGLE_DRIVE"
              ? "Storage: Google Drive"
              : "Storage: Local Disk"
          }
          className={cn(
            "flex items-center gap-2 px-2 py-1 text-caption text-fg-muted",
            isCompact && "justify-center px-0"
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "h-2 w-2 shrink-0 rounded-pill",
              storageMode === "GOOGLE_DRIVE" ? "bg-success" : "bg-warning"
            )}
          />
          {!isCompact && (
            <span className="truncate">
              {storageMode === "GOOGLE_DRIVE" ? "Google Drive" : "Local Storage"}
            </span>
          )}
        </div>

        {!isCompact && (
          <div className="px-2">
            <p className="truncate text-caption font-semibold text-fg">
              {adminName}
            </p>
            <p className="truncate text-caption text-fg-muted">{adminEmail}</p>
          </div>
        )}

        <button
          type="button"
          onClick={handleLogout}
          title={isCompact ? "Sign out" : undefined}
          className={cn(
            "flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-control text-caption font-medium text-danger transition-colors duration-(--duration-fast) hover:bg-danger-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
            isCompact ? "justify-center px-0" : "px-2.5"
          )}
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          {!isCompact && <span>Sign out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div data-density="compact" className="min-h-screen bg-canvas text-fg">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={cn(
          "hidden overflow-y-auto border-r border-border bg-surface transition-[width] duration-200 ease-out motion-reduce:transition-none lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:flex-col",
          collapsed ? "lg:w-16" : "lg:w-60"
        )}
      >
        {renderNavContent(collapsed)}
      </aside>

      {/* Mobile Drawer (fast GPU-only slide + flat scrim, no full-screen backdrop-blur) */}
      <div
        aria-hidden={!mobileOpen}
        className={cn(
          "fixed inset-0 z-50 flex lg:hidden",
          mobileOpen ? "visible pointer-events-auto" : "invisible pointer-events-none"
        )}
      >
        <div
          aria-hidden="true"
          onClick={closeMobile}
          className={cn(
            "fixed inset-0 bg-surface-inverse/45 transition-opacity duration-200 ease-out motion-reduce:transition-none dark:bg-canvas/80",
            mobileOpen ? "opacity-100" : "opacity-0"
          )}
        />
        <aside
          ref={drawerRef}
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation drawer"
          className={cn(
            "relative z-10 w-64 max-w-[85vw] overflow-y-auto border-r border-border bg-surface shadow-overlay",
            "transition-transform duration-200 ease-out will-change-transform motion-reduce:transition-none",
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          {renderNavContent(false, () => setMobileOpen(false))}
        </aside>
      </div>

      {/* Main Column with Slim Sticky Top Navbar */}
      <div
        className={cn(
          "flex min-h-screen flex-col transition-[padding] duration-200 ease-out motion-reduce:transition-none",
          collapsed ? "lg:pl-16" : "lg:pl-60"
        )}
      >
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-border bg-surface/85 px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            {/* Mobile Drawer Trigger */}
            <button
              ref={toggleBtnRef}
              type="button"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-control border border-border bg-canvas text-fg hover:bg-surface-muted lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            {/* Desktop Collapse Toggle */}
            <button
              type="button"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              onClick={toggleCollapsed}
              className="hidden h-8 w-8 cursor-pointer items-center justify-center rounded-control text-fg-muted transition-colors duration-(--duration-fast) hover:bg-surface-muted hover:text-fg lg:inline-flex"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>

            {/* Breadcrumb */}
            <div className="flex min-w-0 items-center gap-1.5 text-small">
              <span className="hidden font-medium text-fg-muted sm:inline">
                CMS
              </span>
              {activeNavItem && (
                <>
                  <ChevronRight
                    className="hidden h-3.5 w-3.5 shrink-0 text-fg-subtle sm:inline"
                    aria-hidden="true"
                  />
                  <span className="truncate font-semibold text-fg">
                    {activeNavItem.label}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {/* Command Palette Trigger */}
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open command palette"
              className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-control border border-border bg-canvas px-2.5 text-caption text-fg-muted transition-colors duration-(--duration-fast) hover:border-border-strong hover:text-fg sm:w-48 sm:justify-between"
            >
              <span className="flex items-center gap-1.5">
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Search...</span>
              </span>
              <kbd className="hidden rounded border border-border bg-surface px-1 py-0.5 font-mono text-[10px] text-fg-subtle sm:inline">
                ⌘K
              </kbd>
            </button>

            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              title="Open public site"
              aria-label="Open public site"
              className="hidden h-9 w-9 items-center justify-center rounded-control border border-border bg-canvas text-fg-muted transition-colors duration-(--duration-fast) hover:border-border-strong hover:text-fg sm:inline-flex"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </Link>

            <div className="hidden sm:block">
              <ThemeToggle />
            </div>
          </div>
        </header>

        <main className="flex-1">
          <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </div>
        </main>
      </div>

      <AdminCommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        navItems={navItems}
        onLogout={handleLogout}
      />
    </div>
  );
}
