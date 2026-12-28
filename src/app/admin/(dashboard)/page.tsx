import Link from "next/link";
import { ContentStatus, MessageStatus } from "@prisma/client";
import {
  ArrowUpRight,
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
import {
  OverviewChart,
  type DailyMetricPoint,
} from "@/components/admin/overview-chart";
import { cn, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 29 * 24 * 60 * 60 * 1000);
  thirtyDaysAgo.setHours(0, 0, 0, 0);

  const [
    pageViews30d,
    resumeDownloads30d,
    publishedProjectsCount,
    publishedBlogsCount,
    unreadMessagesCount,
    recentEvents30d,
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
      where: { createdAt: { gte: thirtyDaysAgo } },
      select: { createdAt: true, eventType: true },
    }),
    prisma.project.findMany({
      orderBy: { viewCount: "desc" },
      take: 5,
      select: {
        id: true,
        titleTh: true,
        slug: true,
        viewCount: true,
        status: true,
      },
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    prisma.siteConfig.findUnique({ where: { id: "default" } }),
  ]);

  const dailyBuckets: DailyMetricPoint[] = Array.from(
    { length: 30 },
    (_, idx) => {
      const d = new Date(thirtyDaysAgo.getTime() + idx * 24 * 60 * 60 * 1000);
      const key = d.toISOString().slice(0, 10);
      const label = new Intl.DateTimeFormat("en-US", {
        weekday: "short",
      }).format(d);
      const dateLabel = new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
      }).format(d);
      return { key, label, dateLabel, views: 0, interactions: 0 };
    }
  );

  const bucketMap = new Map(dailyBuckets.map((b) => [b.key, b]));
  for (const ev of recentEvents30d) {
    const key = ev.createdAt.toISOString().slice(0, 10);
    const bucket = bucketMap.get(key);
    if (bucket) {
      if (ev.eventType === "PAGE_VIEW") bucket.views += 1;
      else bucket.interactions += 1;
    }
  }

  const maxProjectViews = Math.max(
    1,
    ...topProjects.map((p) => p.viewCount)
  );

  const kpis = [
    {
      label: "Views (30d)",
      value: pageViews30d,
      sub: `${resumeDownloads30d.toLocaleString()} resume downloads`,
      icon: Eye,
      href: "/admin/logs",
    },
    {
      label: "Projects",
      value: publishedProjectsCount,
      sub: "Published",
      icon: FolderKanban,
      href: "/admin/projects",
    },
    {
      label: "Blog Posts",
      value: publishedBlogsCount,
      sub: "Published",
      icon: FileText,
      href: "/admin/blog",
    },
    {
      label: "Unread Inbox",
      value: unreadMessagesCount,
      sub: unreadMessagesCount > 0 ? "Needs reply" : "All caught up",
      icon: Inbox,
      href: "/admin/inbox",
      highlight: unreadMessagesCount > 0,
    },
  ];

  return (
    <div className="min-w-0 space-y-6">
      {/* Compact Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h1 className="font-display text-h3 font-bold tracking-tight text-fg">
            Dashboard
          </h1>
          {siteConfig?.maintenanceMode && (
            <Badge variant="warning">Maintenance</Badge>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/projects"
            className="inline-flex h-9 items-center gap-1.5 rounded-control bg-primary-solid px-3.5 text-caption font-semibold text-primary-solid-fg shadow-raised transition-[background-color,transform] duration-(--duration-fast) hover:bg-primary-solid-hover active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Project</span>
          </Link>
          <Link
            href="/admin/blog"
            className="inline-flex h-9 items-center gap-1.5 rounded-control border border-border-strong bg-surface px-3.5 text-caption font-medium text-fg transition-colors duration-(--duration-fast) hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Post</span>
          </Link>
          <Link
            href="/admin/config"
            title="Config"
            aria-label="Config"
            className="inline-flex h-9 w-9 items-center justify-center rounded-control border border-border bg-surface text-fg-muted transition-colors duration-(--duration-fast) hover:border-border-strong hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
          >
            <Settings className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* 4-Card KPI Strip (shadcn/ui style) */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              className="group block rounded-panel focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              <Card className="flex h-full min-w-0 flex-col justify-between gap-3 p-5 transition-colors duration-(--duration-fast) group-hover:border-border-strong">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-caption font-medium text-fg-muted">
                    {item.label}
                  </span>
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0",
                      item.highlight ? "text-danger" : "text-fg-subtle"
                    )}
                    aria-hidden="true"
                  />
                </div>
                <div className="space-y-0.5">
                  <p className="font-display text-h2 font-bold leading-none tabular-nums text-fg">
                    {item.value.toLocaleString()}
                  </p>
                  <p
                    className={cn(
                      "inline-flex items-center gap-1 pt-1 text-caption",
                      item.highlight ? "font-medium text-danger" : "text-fg-muted"
                    )}
                  >
                    {item.label === "Views (30d)" && (
                      <Download className="h-3 w-3 shrink-0" aria-hidden="true" />
                    )}
                    <span className="truncate">{item.sub}</span>
                  </p>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Bento 2:1 Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Interactive Traffic Chart (7D/30D + Area/Bar) */}
        <Card className="min-w-0 p-5 sm:p-6 lg:col-span-2">
          <OverviewChart data30d={dailyBuckets} />
        </Card>

        {/* Top Projects */}
        <Card className="flex min-w-0 flex-col p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-body font-semibold text-fg">
              Top Projects
            </h2>
            <Link
              href="/admin/projects"
              className="inline-flex items-center gap-0.5 text-caption font-medium text-fg-muted hover:text-fg"
            >
              View all
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-5 flex-1 divide-y divide-border">
            {topProjects.length === 0 ? (
              <p className="py-8 text-center text-small text-fg-muted">
                No projects yet.
              </p>
            ) : (
              topProjects.map((proj) => {
                const widthPct = Math.max(
                  6,
                  Math.round((proj.viewCount / maxProjectViews) * 100)
                );
                return (
                  <div key={proj.id} className="space-y-1.5 py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-3">
                      <Link
                        href={`/projects/${proj.slug}`}
                        target="_blank"
                        className="truncate text-small font-medium text-fg hover:text-primary"
                      >
                        {proj.titleTh}
                      </Link>
                      <span className="shrink-0 font-mono text-caption font-semibold tabular-nums text-fg-muted">
                        {proj.viewCount}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-pill bg-surface-muted">
                      <div
                        className="h-full rounded-pill bg-primary-solid/80"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card className="min-w-0 overflow-hidden">
        <div className="flex items-center justify-between gap-2 border-b border-border px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2">
            <ShieldCheck
              className="h-4 w-4 shrink-0 text-success"
              aria-hidden="true"
            />
            <h2 className="font-display text-body font-semibold text-fg">
              Recent Activity
            </h2>
          </div>
          <Link
            href="/admin/logs"
            className="inline-flex items-center gap-0.5 text-caption font-medium text-fg-muted hover:text-fg"
          >
            All logs
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {recentAuditLogs.length === 0 ? (
          <p className="px-5 py-8 text-center text-small text-fg-muted">
            No activity recorded yet.
          </p>
        ) : (
          <div className="divide-y divide-border">
            {recentAuditLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-col gap-1 px-5 py-3 text-caption transition-colors duration-(--duration-fast) hover:bg-surface-muted/50 sm:flex-row sm:items-center sm:justify-between sm:px-6"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <Badge
                    variant={
                      log.action.includes("FAIL") ||
                      log.action.includes("DENIED") ||
                      log.action.includes("LOCK")
                        ? "danger"
                        : log.action === "DELETE"
                          ? "warning"
                          : "outline"
                    }
                  >
                    {log.action}
                  </Badge>
                  <span className="truncate font-medium text-fg">
                    {log.summary}
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-3 font-mono text-fg-subtle">
                  {log.ipAddress && (
                    <span className="hidden md:inline">{log.ipAddress}</span>
                  )}
                  <span className="tabular-nums">
                    {formatDate(log.createdAt, "en", {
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
