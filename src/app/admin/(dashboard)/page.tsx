import Link from "next/link";
import { ContentStatus, MessageStatus } from "@prisma/client";
import {
  Activity,
  Download,
  Eye,
  FileText,
  FolderKanban,
  Inbox,
  Plus,
  Settings,
  ShieldCheck,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Badge, Card } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const [
    pageViews30d,
    resumeDownloads30d,
    publishedProjectsCount,
    publishedBlogsCount,
    unreadMessagesCount,
    recentEvents7d,
    topProjects,
    recentAuditLogs,
    siteConfig,
  ] = await Promise.all([
    prisma.analyticsEvent.count({
      where: { eventType: "PAGE_VIEW", createdAt: { gte: thirtyDaysAgo } },
    }),
    prisma.analyticsEvent.count({
      where: {
        eventType: "RESUME_DOWNLOAD",
        createdAt: { gte: thirtyDaysAgo },
      },
    }),
    prisma.project.count({ where: { status: ContentStatus.PUBLISHED } }),
    prisma.blogPost.count({ where: { status: ContentStatus.PUBLISHED } }),
    prisma.contactMessage.count({ where: { status: MessageStatus.UNREAD } }),
    prisma.analyticsEvent.findMany({
      where: { createdAt: { gte: sevenDaysAgo } },
      select: { createdAt: true, eventType: true },
    }),
    prisma.project.findMany({
      orderBy: { viewCount: "desc" },
      take: 5,
      select: { id: true, titleTh: true, slug: true, viewCount: true, status: true },
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    prisma.siteConfig.findUnique({ where: { id: "default" } }),
  ]);

  // Build 7-day daily chart buckets
  const dailyBuckets = Array.from({ length: 7 }, (_, idx) => {
    const d = new Date(sevenDaysAgo.getTime() + idx * 24 * 60 * 60 * 1000);
    const key = d.toISOString().slice(0, 10);
    const label = new Intl.DateTimeFormat("th-TH", {
      weekday: "short",
      day: "numeric",
    }).format(d);
    return { key, label, views: 0, interactions: 0 };
  });

  const bucketMap = new Map(dailyBuckets.map((b) => [b.key, b]));
  for (const ev of recentEvents7d) {
    const key = ev.createdAt.toISOString().slice(0, 10);
    const bucket = bucketMap.get(key);
    if (bucket) {
      if (ev.eventType === "PAGE_VIEW") bucket.views += 1;
      else bucket.interactions += 1;
    }
  }

  const maxDailyTotal = Math.max(
    1,
    ...dailyBuckets.map((b) => b.views + b.interactions)
  );

  const kpis = [
    {
      label: "ยอดเข้าชม (30 วัน)",
      value: pageViews30d,
      icon: Eye,
      color: "text-blue-600 dark:text-blue-400",
    },
    {
      label: "ดาวน์โหลด Resume (30 วัน)",
      value: resumeDownloads30d,
      icon: Download,
      color: "text-emerald-600 dark:text-emerald-400",
    },
    {
      label: "ผลงานที่เผยแพร่",
      value: publishedProjectsCount,
      icon: FolderKanban,
      color: "text-indigo-600 dark:text-indigo-400",
    },
    {
      label: "บทความที่เผยแพร่",
      value: publishedBlogsCount,
      icon: FileText,
      color: "text-amber-600 dark:text-amber-400",
    },
    {
      label: "ข้อความใหม่ยังไม่อ่าน",
      value: unreadMessagesCount,
      icon: Inbox,
      color:
        unreadMessagesCount > 0
          ? "text-red-600 dark:text-red-400"
          : "text-slate-600 dark:text-slate-400",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            ภาพรวมระบบ & สถิติผู้เข้าชม
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            ยินดีต้อนรับครับเจ้านาย — จัดการข้อมูลหน้าเว็บและตรวจสอบ Logs ทั้งหมดได้จากที่นี่
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {siteConfig?.maintenanceMode && (
            <Badge variant="warning">โหมดปิดปรับปรุง (Maintenance ON)</Badge>
          )}
          <Link
            href="/admin/projects"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-500"
          >
            <Plus className="h-4 w-4" />
            จัดการผลงาน
          </Link>
          <Link
            href="/admin/blog"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            เขียนบทความ
          </Link>
          <Link
            href="/admin/config"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Settings className="h-4 w-4" />
            Config
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label} className="p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {item.label}
                </span>
                <Icon className={`h-4 w-4 ${item.color}`} />
              </div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">
                {item.value.toLocaleString()}
              </p>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 7-Day Visitor Analytics Chart */}
        <Card className="p-5 lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                สถิติการเข้าชมย้อนหลัง 7 วัน (คัดกรอง Bot ออกแล้ว)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                สีน้ำเงิน = เปิดหน้าเว็บ (Pageviews) · สีเขียว = คลิกโปรเจกต์/บทความ/ดาวน์โหลด
              </p>
            </div>
            <Link
              href="/admin/logs"
              className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
            >
              ดู Log ละเอียด →
            </Link>
          </div>

          <div className="grid grid-cols-7 gap-3 pt-4 h-48 items-end">
            {dailyBuckets.map((b) => {
              const total = b.views + b.interactions;
              const viewHeightPct = Math.round((b.views / maxDailyTotal) * 100);
              const interHeightPct = Math.round(
                (b.interactions / maxDailyTotal) * 100
              );

              return (
                <div
                  key={b.key}
                  className="flex flex-col items-center justify-end h-full gap-2"
                >
                  <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    {total}
                  </span>
                  <div className="w-full max-w-[38px] flex-1 flex flex-col justify-end rounded-t-lg bg-slate-100 dark:bg-slate-800/70 overflow-hidden p-0.5">
                    {b.interactions > 0 && (
                      <div
                        style={{ height: `${Math.max(8, interHeightPct)}%` }}
                        className="w-full bg-emerald-500 rounded-t-sm transition-all"
                        title={`Interactions: ${b.interactions}`}
                      />
                    )}
                    {b.views > 0 && (
                      <div
                        style={{ height: `${Math.max(8, viewHeightPct)}%` }}
                        className="w-full bg-blue-600 rounded-t-sm transition-all"
                        title={`Pageviews: ${b.views}`}
                      />
                    )}
                  </div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {b.label}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Top Viewed Projects */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              ผลงานยอดนิยม
            </h2>
            <Link
              href="/admin/projects"
              className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
            >
              จัดการ →
            </Link>
          </div>

          <div className="space-y-3">
            {topProjects.map((proj) => (
              <div
                key={proj.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 dark:border-slate-800/80 px-3 py-2.5"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                    {proj.titleTh}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    /projects/{proj.slug}
                  </p>
                </div>
                <Badge variant="outline">{proj.viewCount} views</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent Audit Logs */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-500" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              กิจกรรมและความปลอดภัยล่าสุด (Audit Logs)
            </h2>
          </div>
          <Link
            href="/admin/logs"
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
          >
            <Activity className="h-3.5 w-3.5" />
            เปิดศูนย์รวม Logs
          </Link>
        </div>

        {recentAuditLogs.length === 0 ? (
          <p className="text-sm text-slate-500">ยังไม่มีประวัติกิจกรรม</p>
        ) : (
          <div className="divide-y divide-slate-200/70 dark:divide-slate-800">
            {recentAuditLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 py-2.5 text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <Badge
                    variant={
                      log.action.includes("FAIL") ||
                      log.action.includes("DENIED") ||
                      log.action.includes("LOCK")
                        ? "danger"
                        : log.action === "DELETE"
                          ? "warning"
                          : "default"
                    }
                  >
                    {log.action}
                  </Badge>
                  <span className="text-slate-800 dark:text-slate-200 font-medium">
                    {log.summary}
                  </span>
                </div>
                <div className="text-slate-500 dark:text-slate-400 flex items-center gap-3">
                  {log.ipAddress && <span>IP: {log.ipAddress}</span>}
                  <span>
                    {formatDate(log.createdAt, "th", {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
