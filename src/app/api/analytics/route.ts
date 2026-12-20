import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { trackAnalyticsEvent } from "@/lib/logger";
import { extractClientIp } from "@/lib/utils";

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
    const body = await request.json();
    const parsed = analyticsPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const ipAddress = extractClientIp(request.headers);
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
