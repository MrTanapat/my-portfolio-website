import { NextRequest, NextResponse } from "next/server";
import { authenticateWithPassword } from "@/lib/auth";
import { loginSchema } from "@/lib/validations";
import { extractClientIp } from "@/lib/utils";

export async function POST(request: NextRequest) {
  try {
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

    const ipAddress = extractClientIp(request.headers);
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
