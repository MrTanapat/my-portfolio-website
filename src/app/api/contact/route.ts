import { NextRequest, NextResponse } from "next/server";
import { LogLevel } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { contactFormSchema } from "@/lib/validations";
import { logSystem, trackAnalyticsEvent } from "@/lib/logger";
import { sendContactNotifications } from "@/lib/notifications";
import { extractClientIp, hashIp } from "@/lib/utils";

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_SUBMISSIONS_PER_WINDOW = 3;

export async function POST(request: NextRequest) {
  try {
    const ipAddress = extractClientIp(request.headers);
    const userAgent = request.headers.get("user-agent") || "unknown";
    const ipHashVal = await hashIp(ipAddress);

    const body = await request.json();
    const parsed = contactFormSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "ข้อมูลไม่ครบถ้วน",
        },
        { status: 400 }
      );
    }

    // 1. Anti-Spam Honeypot trap (bots fill hidden fields; silently succeed without storing)
    if (parsed.data.website_hp && parsed.data.website_hp.trim().length > 0) {
      await logSystem({
        level: LogLevel.WARN,
        source: "api.contact.honeypot",
        message: "บล็อก Bot ที่กรอกช่อง Honeypot ในฟอร์มติดต่อ",
        metadata: { ipHash: ipHashVal, email: parsed.data.email },
      });
      return NextResponse.json({ ok: true });
    }

    // 2. Database-backed Rate Limit across serverless instances
    const windowStart = new Date(Date.now() - RATE_LIMIT_WINDOW_MS);
    const recentCount = await prisma.contactMessage.count({
      where: {
        ipHash: ipHashVal,
        createdAt: { gte: windowStart },
      },
    });

    if (recentCount >= MAX_SUBMISSIONS_PER_WINDOW) {
      await logSystem({
        level: LogLevel.WARN,
        source: "api.contact.ratelimit",
        message: `บล็อกการส่งข้อความถี่เกินกำหนด (${recentCount} ครั้งใน 15 นาที)`,
        metadata: { ipHash: ipHashVal },
      });
      return NextResponse.json(
        {
          ok: false,
          error: "คุณส่งข้อความถี่เกินกำหนด กรุณารอสักครู่แล้วลองใหม่อีกครั้งครับ",
        },
        { status: 429 }
      );
    }

    // 3. Persist to PostgreSQL first (guaranteed zero data loss)
    const created = await prisma.contactMessage.create({
      data: {
        name: parsed.data.name.trim(),
        email: parsed.data.email.trim(),
        subject: parsed.data.subject?.trim() || null,
        message: parsed.data.message.trim(),
        ipHash: ipHashVal,
        userAgent: userAgent.slice(0, 300),
      },
    });

    // 4. Send external notifications (Discord Webhook / Resend Email) non-fatally
    const notifyResult = await sendContactNotifications({
      name: created.name,
      email: created.email,
      subject: created.subject,
      message: created.message,
    });

    if (notifyResult.discordSent || notifyResult.emailSent) {
      await prisma.contactMessage.update({
        where: { id: created.id },
        data: { notifySent: true },
      });
    }

    await trackAnalyticsEvent({
      eventType: "CONTACT_SUBMIT",
      path: "/#contact",
      targetId: created.id,
      userAgent,
      ipAddress,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[Contact API Error]", err);
    await logSystem({
      level: LogLevel.ERROR,
      source: "api.contact",
      message: `เกิดข้อผิดพลาดขณะบันทึกข้อความติดต่อ: ${String(err)}`,
    });
    return NextResponse.json(
      { ok: false, error: "ไม่สามารถส่งข้อความได้ในขณะนี้" },
      { status: 500 }
    );
  }
}
