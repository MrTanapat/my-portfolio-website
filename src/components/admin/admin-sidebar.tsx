"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  Award,
  Briefcase,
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

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <div>
            <p className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
              TANAPAT CMS
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Personal Admin Observatory
            </p>
          </div>
          <ThemeToggle />
        </div>

        <div className="px-2">
          <Badge variant={storageMode === "GOOGLE_DRIVE" ? "success" : "default"}>
            Storage:{" "}
            {storageMode === "GOOGLE_DRIVE"
              ? "Google Drive 4TB"
              : "Local Disk (Dev)"}
          </Badge>
        </div>

        <nav className="space-y-1">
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
                  "flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition",
                  active
                    ? "bg-blue-600 text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white"
                )}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-xs font-bold",
                      active
                        ? "bg-white text-blue-700"
                        : "bg-red-500 text-white"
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

      <div className="space-y-3 border-t border-slate-200 dark:border-slate-800 pt-4">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <span>เปิดดูหน้าบ้าน (Public)</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>

        <div className="px-2">
          <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
            {adminName}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
            {adminEmail}
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40 cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          ออกจากระบบ
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur lg:hidden dark:border-slate-800 dark:bg-slate-900/90">
        <span className="text-sm font-bold text-slate-900 dark:text-white">
          TANAPAT CMS
        </span>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-lg p-2 text-slate-700 dark:text-slate-200"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-50 w-72 overflow-y-auto bg-white dark:bg-slate-900 shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-68 lg:flex-col lg:overflow-y-auto border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900/95">
        {sidebarContent}
      </aside>
    </>
  );
}
