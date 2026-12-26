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
  Settings,
  Target,
  UserCircle,
  X,
} from "lucide-react";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Badge } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

export function AdminSidebar({
  adminName,
  adminEmail,
  unreadCount,
  storageMode,
}: {
  adminName: string;
  adminEmail: string;
  unreadCount: number;
  storageMode: "GOOGLE_DRIVE" | "LOCAL";
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const toggleBtnRef = React.useRef<HTMLButtonElement>(null);
  const drawerRef = React.useRef<HTMLElement>(null);

  const navItems = [
    { href: "/admin", label: "ภาพรวม & สถิติ", icon: LayoutDashboard },
    { href: "/admin/profile", label: "โปรไฟล์ & ทักษะ", icon: UserCircle },
    { href: "/admin/roles", label: "Hiring Lens Roles", icon: Target },
    { href: "/admin/projects", label: "ผลงาน (Projects)", icon: FolderKanban },
    { href: "/admin/experience", label: "ประสบการณ์ & การศึกษา", icon: Briefcase },
    { href: "/admin/certificates", label: "ใบรับรอง & รางวัล", icon: Award },
    { href: "/admin/blog", label: "บทความ (Dev Notes)", icon: FileText },
    {
      href: "/admin/inbox",
      label: "กล่องข้อความติดต่อ",
      icon: Inbox,
      badge: unreadCount > 0 ? unreadCount : undefined,
    },
    { href: "/admin/media", label: "คลังไฟล์อัปโหลด", icon: HardDrive },
    { href: "/admin/logs", label: "ระบบ Logs ทั้งหมด", icon: Activity },
    { href: "/admin/config", label: "ตั้งค่าเว็บ (Config)", icon: Settings },
    { href: "/admin/design", label: "Design System", icon: Palette },
  ];

  const activeNavItem = navItems.find((item) =>
    item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href)
  );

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
    drawerRef.current?.querySelector<HTMLElement>("button, a[href]")?.focus();

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen, closeMobile]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="min-w-0">
            <p className="truncate font-display text-small font-bold tracking-tight text-fg">
              TANAPAT CMS
            </p>
            <p className="truncate text-caption text-fg-muted">
              Admin Observatory
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <ThemeToggle />
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={closeMobile}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-control border border-border text-fg hover:bg-surface-muted lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="px-1">
          <Badge variant={storageMode === "GOOGLE_DRIVE" ? "success" : "default"}>
            Storage:{" "}
            {storageMode === "GOOGLE_DRIVE"
              ? "Google Drive 4TB"
              : "Local Disk (Dev)"}
          </Badge>
        </div>

        <nav aria-label="Admin navigation" className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex min-h-10 items-center justify-between rounded-control px-3 py-2 text-small font-medium transition-colors duration-(--duration-fast) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
                  active
                    ? "bg-primary-solid text-primary-solid-fg shadow-raised"
                    : "text-fg-muted hover:bg-surface-muted hover:text-fg"
                )}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span
                    className={cn(
                      "rounded-pill px-2 py-0.5 text-caption font-bold",
                      active
                        ? "bg-primary-fg text-primary"
                        : "bg-danger text-fg-inverse"
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-6 space-y-3 border-t border-border pt-4">
        <Link
          href="/"
          target="_blank"
          className="flex min-h-10 items-center justify-between rounded-control border border-border bg-surface px-3 py-2 text-caption font-medium text-fg-muted transition-colors duration-(--duration-fast) hover:bg-surface-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
        >
          <span>เปิดดูหน้าบ้าน (Public)</span>
          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </Link>

        <div className="px-1">
          <p className="truncate text-caption font-semibold text-fg">
            {adminName}
          </p>
          <p className="truncate text-caption text-fg-muted">{adminEmail}</p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-control px-3 py-2 text-caption font-medium text-danger transition-colors duration-(--duration-fast) hover:bg-danger-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          ออกจากระบบ
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile / Tablet Top Bar with Breadcrumb */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-border bg-surface/95 px-4 py-2.5 backdrop-blur-md lg:hidden">
        <div className="flex min-w-0 items-center gap-1.5 text-small">
          <span className="shrink-0 font-display font-bold text-fg">CMS</span>
          {activeNavItem && (
            <>
              <ChevronRight className="h-4 w-4 shrink-0 text-fg-subtle" aria-hidden="true" />
              <span className="truncate font-medium text-fg-muted">
                {activeNavItem.label}
              </span>
            </>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
          <button
            ref={toggleBtnRef}
            type="button"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-control border border-border bg-surface text-fg hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer (rendered outside <header> so backdrop-blur doesn't clip fixed positioning) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            aria-hidden="true"
            className="fixed inset-0 bg-surface-inverse/40 backdrop-blur-xs dark:bg-canvas/70"
            onClick={closeMobile}
          />
          <aside
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Admin navigation drawer"
            className="relative z-10 w-full max-w-xs overflow-y-auto border-r border-border bg-surface shadow-overlay"
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden overflow-y-auto border-r border-border bg-surface lg:fixed lg:inset-y-0 lg:flex lg:w-(--sidebar-width) lg:flex-col">
        {sidebarContent}
      </aside>
    </>
  );
}
