import { NextRequest, NextResponse } from "next/server";
import { LogLevel } from "@prisma/client";
import { authenticateWithPassword } from "@/lib/auth";
import { loginSchema } from "@/lib/validations";
import { checkRateLimit } from "@/lib/rate-limit";
import { logSystem } from "@/lib/logger";
import { extractClientIp, hashIp } from "@/lib/utils";

const LOGIN_RATE_LIMIT_MAX = 10;
const LOGIN_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

export async function POST(request: NextRequest) {
  try {
    const ipAddress = extractClientIp(request.headers);
    const ipHashVal = await hashIp(ipAddress);
    const limit = checkRateLimit(
      `login:${ipHashVal}`,
      LOGIN_RATE_LIMIT_MAX,
      LOGIN_RATE_LIMIT_WINDOW_MS
    );

    if (!limit.allowed) {
      await logSystem({
        level: LogLevel.WARN,
        source: "api.auth.login.ratelimit",
        message: "บล็อกการพยายามเข้าสู่ระบบถี่เกินกำหนดจาก IP เดียวกัน",
        metadata: { ipHash: ipHashVal },
      });
      return NextResponse.json(
        {
          ok: false,
          error: "คุณพยายามเข้าสู่ระบบถี่เกินกำหนด กรุณารอสักครู่แล้วลองใหม่อีกครั้ง",
        },
        {
          status: 429,
          headers: { "Retry-After": String(limit.retryAfterSec) },
        }
      );
    }

    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "ข้อมูลไม่ถูกต้อง",
        },
        { status: 400 }
      );
    }

    const userAgent = request.headers.get("user-agent") || "unknown";

    const result = await authenticateWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
      ipAddress,
      userAgent,
    });

    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: result.error },
        { status: 401 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[Login API Error]", err);
    return NextResponse.json(
      { ok: false, error: "เกิดข้อผิดพลาดในระบบ กรุณาลองใหม่อีกครั้ง" },
      { status: 500 }
    );
  }
}
