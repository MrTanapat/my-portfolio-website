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
import { Badge, Card, SectionHeader } from "@/components/ui/primitives";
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
      color: "text-primary",
    },
    {
      label: "ดาวน์โหลด Resume (30 วัน)",
      value: resumeDownloads30d,
      icon: Download,
      color: "text-success",
    },
    {
      label: "ผลงานที่เผยแพร่",
      value: publishedProjectsCount,
      icon: FolderKanban,
      color: "text-primary",
    },
    {
      label: "บทความที่เผยแพร่",
      value: publishedBlogsCount,
      icon: FileText,
      color: "text-warning",
    },
    {
      label: "ข้อความใหม่ยังไม่อ่าน",
      value: unreadMessagesCount,
      icon: Inbox,
      color: unreadMessagesCount > 0 ? "text-danger" : "text-fg-muted",
    },
  ];

  return (
    <div className="min-w-0 space-y-6">
      <SectionHeader
        as="h1"
        eyebrow="Overview"
        title="ภาพรวมระบบ & สถิติผู้เข้าชม"
        description="จัดการข้อมูลหน้าเว็บและตรวจสอบ Logs ทั้งหมดได้จากที่นี่"
        action={
          <div className="flex flex-wrap items-center gap-2">
            {siteConfig?.maintenanceMode && (
              <Badge variant="warning">Maintenance ON</Badge>
            )}
            <Link
              href="/admin/projects"
              className="inline-flex h-(--button-height-md) items-center gap-1.5 rounded-control bg-primary-solid px-3.5 text-caption font-medium text-primary-solid-fg shadow-raised transition-colors duration-(--duration-fast) hover:bg-primary-solid-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              จัดการผลงาน
            </Link>
            <Link
              href="/admin/blog"
              className="inline-flex h-(--button-height-md) items-center gap-1.5 rounded-control border border-border-strong bg-surface px-3.5 text-caption font-medium text-fg transition-colors duration-(--duration-fast) hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              เขียนบทความ
            </Link>
            <Link
              href="/admin/config"
              className="inline-flex h-(--button-height-md) items-center gap-1.5 rounded-control border border-border-strong bg-surface px-3 text-caption font-medium text-fg-muted transition-colors duration-(--duration-fast) hover:bg-surface-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              <Settings className="h-4 w-4" aria-hidden="true" />
              Config
            </Link>
          </div>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label} className="min-w-0 space-y-2 p-(--panel-padding)">
              <div className="flex items-start justify-between gap-2">
                <span className="text-caption font-medium text-fg-muted">
                  {item.label}
                </span>
                <Icon className={`h-4 w-4 shrink-0 ${item.color}`} aria-hidden="true" />
              </div>
              <p className="font-display text-h3 font-bold text-fg">
                {item.value.toLocaleString()}
              </p>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* 7-Day Visitor Analytics Chart */}
        <Card className="min-w-0 space-y-4 p-(--panel-padding) lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="font-display text-body font-semibold text-fg">
                สถิติการเข้าชมย้อนหลัง 7 วัน (คัดกรอง Bot ออกแล้ว)
              </h2>
              <p className="text-caption text-fg-muted">
                สีหลัก = Pageviews · สีเขียว = คลิกโปรเจกต์/บทความ/ดาวน์โหลด
              </p>
            </div>
            <Link
              href="/admin/logs"
              className="text-caption font-medium text-primary hover:underline"
            >
              ดู Log ละเอียด →
            </Link>
          </div>

          <div className="grid h-48 grid-cols-7 items-end gap-2 pt-4 sm:gap-3">
            {dailyBuckets.map((b) => {
              const total = b.views + b.interactions;
              const totalHeightPct =
                total > 0 ? Math.max(8, Math.round((total / maxDailyTotal) * 100)) : 0;
              const viewShare = total > 0 ? (b.views / total) * 100 : 0;
              const interShare = total > 0 ? (b.interactions / total) * 100 : 0;

              return (
                <div
                  key={b.key}
                  className="flex h-full min-w-0 flex-col items-center justify-end gap-2"
                >
                  <span className="text-caption font-semibold text-fg-muted">
                    {total}
                  </span>
                  <div className="flex w-full max-w-10 flex-1 flex-col justify-end overflow-hidden rounded-t-control bg-surface-muted p-0.5">
                    {total > 0 && (
                      <div
                        style={{ height: `${totalHeightPct}%` }}
                        className="flex w-full flex-col justify-end overflow-hidden rounded-t-xs"
                      >
                        {b.interactions > 0 && (
                          <div
                            style={{ height: `${interShare}%` }}
                            className="w-full bg-success"
                            title={`Interactions: ${b.interactions}`}
                          />
                        )}
                        {b.views > 0 && (
                          <div
                            style={{ height: `${viewShare}%` }}
                            className="w-full bg-primary"
                            title={`Pageviews: ${b.views}`}
                          />
                        )}
                      </div>
                    )}
                  </div>
                  <span className="truncate text-caption text-fg-muted">
                    {b.label}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Top Viewed Projects */}
        <Card className="min-w-0 space-y-4 p-(--panel-padding)">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-body font-semibold text-fg">
              ผลงานยอดนิยม
            </h2>
            <Link
              href="/admin/projects"
              className="text-caption font-medium text-primary hover:underline"
            >
              จัดการ →
            </Link>
          </div>

          <div className="space-y-2.5">
            {topProjects.map((proj) => (
              <div
                key={proj.id}
                className="flex items-center justify-between gap-2 rounded-control border border-border bg-canvas px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="truncate text-small font-medium text-fg">
                    {proj.titleTh}
                  </p>
                  <p className="truncate text-caption text-fg-muted">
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
      <Card className="min-w-0 space-y-4 p-(--panel-padding)">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 shrink-0 text-success" aria-hidden="true" />
            <h2 className="font-display text-body font-semibold text-fg">
              กิจกรรมและความปลอดภัยล่าสุด (Audit Logs)
            </h2>
          </div>
          <Link
            href="/admin/logs"
            className="inline-flex items-center gap-1 text-caption font-medium text-primary hover:underline"
          >
            <Activity className="h-3.5 w-3.5" aria-hidden="true" />
            เปิดศูนย์รวม Logs
          </Link>
        </div>

        {recentAuditLogs.length === 0 ? (
          <p className="text-small text-fg-muted">ยังไม่มีประวัติกิจกรรม</p>
        ) : (
          <div className="divide-y divide-border">
            {recentAuditLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-col gap-1 py-2.5 text-caption sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 flex-wrap items-center gap-2">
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
                  <span className="min-w-0 break-words font-medium text-fg">{log.summary}</span>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-3 text-fg-muted">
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
