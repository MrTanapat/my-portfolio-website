import { prisma } from "@/lib/prisma";
import { LogsViewer } from "@/components/admin/logs-viewer";

export const dynamic = "force-dynamic";

export default async function AdminLogsPage() {
  const [auditLogs, analyticsEvents, systemLogs, config] = await Promise.all([
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 150,
    }),
    prisma.analyticsEvent.findMany({
      orderBy: { createdAt: "desc" },
      take: 150,
    }),
    prisma.systemLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 150,
    }),
    prisma.siteConfig.findUnique({
      where: { id: "default" },
      select: { logRetentionDays: true },
    }),
  ]);

  return (
    <LogsViewer
      auditLogs={auditLogs}
      analyticsEvents={analyticsEvents}
      systemLogs={systemLogs}
      retentionDays={config?.logRetentionDays ?? 90}
    />
  );
}
