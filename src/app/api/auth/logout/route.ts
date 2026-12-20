import { NextRequest, NextResponse } from "next/server";
import { clearAdminSessionCookie, getAdminSession } from "@/lib/auth";
import { logAudit } from "@/lib/logger";
import { extractClientIp } from "@/lib/utils";

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (session) {
    await logAudit({
      adminId: session.sub,
      action: "LOGOUT",
      entityType: "AdminUser",
      entityId: session.sub,
      summary: "ออกจากระบบหลังบ้าน",
      ipAddress: extractClientIp(request.headers),
      userAgent: request.headers.get("user-agent") || "unknown",
    });
  }

  await clearAdminSessionCookie();
  return NextResponse.json({ ok: true });
}
