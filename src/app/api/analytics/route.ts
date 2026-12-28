import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { trackAnalyticsEvent } from "@/lib/logger";
import { checkRateLimit } from "@/lib/rate-limit";
import { extractClientIp, hashIp } from "@/lib/utils";

const ANALYTICS_RATE_LIMIT_MAX = 60;
const ANALYTICS_RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute

const analyticsPayloadSchema = z.object({
  eventType: z.enum([
    "PAGE_VIEW",
    "PROJECT_CLICK",
    "BLOG_VIEW",
    "RESUME_DOWNLOAD",
  ]),
  path: z.string().min(1).max(300),
  targetId: z.string().max(160).optional().nullable(),
  targetLabel: z.string().max(200).optional().nullable(),
  referrer: z.string().max(300).optional().nullable(),
});

export async function POST(request: NextRequest) {
  try {
    const ipAddress = extractClientIp(request.headers);
    const ipHashVal = await hashIp(ipAddress);
    const limit = checkRateLimit(
      `analytics:${ipHashVal}`,
      ANALYTICS_RATE_LIMIT_MAX,
      ANALYTICS_RATE_LIMIT_WINDOW_MS
    );

    if (!limit.allowed) {
      return NextResponse.json(
        { ok: false },
        {
          status: 429,
          headers: { "Retry-After": String(limit.retryAfterSec) },
        }
      );
    }

    const body = await request.json();
    const parsed = analyticsPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const userAgent = request.headers.get("user-agent") || "";

    await trackAnalyticsEvent({
      ...parsed.data,
      ipAddress,
      userAgent,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
