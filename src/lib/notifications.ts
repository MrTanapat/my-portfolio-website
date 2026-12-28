import { LogLevel } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { logSystem } from "@/lib/logger";
import { isValidDiscordWebhookUrl } from "@/lib/validations";

export async function sendContactNotifications(params: {
  name: string;
  email: string;
  subject?: string | null;
  message: string;
}): Promise<{ discordSent: boolean; emailSent: boolean }> {
  const config = await prisma.siteConfig.findUnique({
    where: { id: "default" },
  });

  const discordUrl =
    config?.discordWebhookUrl?.trim() ||
    process.env.DISCORD_WEBHOOK_URL?.trim() ||
    "";
  const notifyEmail =
    config?.notifyEmail?.trim() || process.env.NOTIFY_EMAIL?.trim() || "";
  const resendFrom =
    config?.resendFromEmail?.trim() ||
    process.env.RESEND_FROM_EMAIL?.trim() ||
    "Portfolio <onboarding@resend.dev>";
  const resendApiKey = process.env.RESEND_API_KEY?.trim() || "";

  let discordSent = false;
  let emailSent = false;

  // 1. Discord Webhook Notification (defense-in-depth host allowlist)
  if (discordUrl && !isValidDiscordWebhookUrl(discordUrl)) {
    await logSystem({
      level: LogLevel.WARN,
      source: "notifications.discord.blocked",
      message: "ข้ามการส่ง Discord Webhook เนื่องจาก URL ไม่อยู่ใน allowlist ที่อนุญาต",
    });
  } else if (discordUrl) {
    try {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      const res = await fetch(discordUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: "Portfolio Contact Bot",
          embeds: [
            {
              title: `📬 ข้อความใหม่จากหน้าเว็บ: ${params.subject || "(ไม่ระบุหัวข้อ)"}`,
              color: 0x3b82f6,
              fields: [
                { name: "ผู้ส่ง", value: params.name, inline: true },
                { name: "อีเมล", value: params.email, inline: true },
                {
                  name: "ข้อความ",
                  value:
                    params.message.length > 900
                      ? `${params.message.slice(0, 900)}...`
                      : params.message,
                },
              ],
              footer: { text: `เปิดอ่านต่อใน ${appUrl}/admin/inbox` },
              timestamp: new Date().toISOString(),
            },
          ],
        }),
      });

      if (!res.ok) {
        throw new Error(`Discord HTTP ${res.status}`);
      }
      discordSent = true;
    } catch (err) {
      await logSystem({
        level: LogLevel.WARN,
        source: "notifications.discord",
        message: `ส่งแจ้งเตือน Discord Webhook ไม่สำเร็จ: ${String(err)}`,
      });
    }
  }

  // 2. Resend Email Notification
  if (resendApiKey && notifyEmail) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: resendFrom,
          to: [notifyEmail],
          reply_to: params.email,
          subject: `[Portfolio Contact] ${params.subject || `ข้อความใหม่จาก ${params.name}`}`,
          text: `ผู้ส่ง: ${params.name} (${params.email})\nหัวข้อ: ${params.subject || "-"}\n\nข้อความ:\n${params.message}`,
        }),
      });

      if (!res.ok) {
        throw new Error(`Resend HTTP ${res.status}`);
      }
      emailSent = true;
    } catch (err) {
      await logSystem({
        level: LogLevel.WARN,
        source: "notifications.resend",
        message: `ส่งอีเมลแจ้งเตือนผ่าน Resend ไม่สำเร็จ: ${String(err)}`,
      });
    }
  }

  return { discordSent, emailSent };
}
