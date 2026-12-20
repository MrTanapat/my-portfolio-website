import { LogLevel, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { hashIp } from "@/lib/utils";

const BOT_UA_REGEX =
  /bot|crawler|spider|slurp|bingpreview|facebookexternalhit|mediapartners|headlesschrome|lighthouse|curl|wget|python-requests|go-http-client|axios|postmanruntime|uptimerobot/i;

export function isBotUserAgent(ua: string | null | undefined): boolean {
  if (!ua || ua.trim().length < 8) return true;
  return BOT_UA_REGEX.test(ua);
}

export function detectDeviceType(ua: string | null | undefined): string {
  if (!ua) return "unknown";
  if (/ipad|tablet|playbook|silk/i.test(ua)) return "tablet";
  if (/mobile|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(ua)) {
    return "mobile";
  }
  return "desktop";
}

export async function logAudit(params: {
  adminId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  summary: string;
  metadata?: Record<string, unknown>;
  ipAddress?: string | null;
  userAgent?: string | null;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        adminId: params.adminId ?? null,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId ?? null,
        summary: params.summary,
        metadata: (params.metadata as Prisma.InputJsonValue) ?? Prisma.JsonNull,
        ipAddress: params.ipAddress ?? null,
        userAgent: params.userAgent?.slice(0, 300) ?? null,
      },
    });
  } catch (err) {
    console.error("[AuditLog Error]", err);
  }
}

export async function logSystem(params: {
  level?: LogLevel;
  source: string;
  message: string;
  metadata?: Record<string, unknown>;
}) {
  try {
    await prisma.systemLog.create({
      data: {
        level: params.level ?? LogLevel.INFO,
        source: params.source,
        message: params.message,
        metadata: (params.metadata as Prisma.InputJsonValue) ?? Prisma.JsonNull,
      },
    });
  } catch (err) {
    console.error("[SystemLog Error]", err);
  }
}

export async function trackAnalyticsEvent(params: {
  eventType:
    | "PAGE_VIEW"
    | "PROJECT_CLICK"
    | "BLOG_VIEW"
    | "RESUME_DOWNLOAD"
    | "CONTACT_SUBMIT";
  path: string;
  targetId?: string | null;
  targetLabel?: string | null;
  referrer?: string | null;
  userAgent?: string | null;
  ipAddress?: string | null;
}) {
  try {
    if (isBotUserAgent(params.userAgent)) {
      return { recorded: false, reason: "bot_filtered" };
    }

    const config = await prisma.siteConfig.findUnique({
      where: { id: "default" },
      select: { enableVisitorTracking: true, logRetentionDays: true },
    });

    if (config && !config.enableVisitorTracking) {
      return { recorded: false, reason: "tracking_disabled" };
    }

    const ipHashVal = params.ipAddress ? await hashIp(params.ipAddress) : null;
    const deviceType = detectDeviceType(params.userAgent);

    await prisma.analyticsEvent.create({
      data: {
        eventType: params.eventType,
        path: params.path.slice(0, 300),
        targetId: params.targetId ?? null,
        targetLabel: params.targetLabel?.slice(0, 200) ?? null,
        referrer: params.referrer?.slice(0, 300) ?? null,
        deviceType,
        ipHash: ipHashVal,
      },
    });

    if (params.eventType === "PROJECT_CLICK" && params.targetId) {
      await prisma.project
        .update({
          where: { slug: params.targetId },
          data: { viewCount: { increment: 1 } },
        })
        .catch(() => null);
    } else if (params.eventType === "BLOG_VIEW" && params.targetId) {
      await prisma.blogPost
        .update({
          where: { slug: params.targetId },
          data: { viewCount: { increment: 1 } },
        })
        .catch(() => null);
    }

    // Lightweight opportunistic retention cleanup (~1% of events)
    if (Math.random() < 0.01 && config?.logRetentionDays) {
      pruneOldLogs(config.logRetentionDays).catch(() => null);
    }

    return { recorded: true };
  } catch (err) {
    console.error("[Analytics Error]", err);
    return { recorded: false, reason: "error" };
  }
}

export async function pruneOldLogs(retentionDays: number) {
  const cutoff = new Date(Date.now() - retentionDays * 24 * 60 * 60 * 1000);
  const [analyticsDeleted, systemDeleted, auditDeleted] = await Promise.all([
    prisma.analyticsEvent.deleteMany({ where: { createdAt: { lt: cutoff } } }),
    prisma.systemLog.deleteMany({ where: { createdAt: { lt: cutoff } } }),
    prisma.auditLog.deleteMany({ where: { createdAt: { lt: cutoff } } }),
  ]);

  return {
    cutoff,
    analyticsDeleted: analyticsDeleted.count,
    systemDeleted: systemDeleted.count,
    auditDeleted: auditDeleted.count,
  };
}
