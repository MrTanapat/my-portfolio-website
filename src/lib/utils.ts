import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "caption",
            "small",
            "body",
            "lead",
            "h3",
            "h2",
            "h1",
            "display",
          ],
        },
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function formatBytes(bytes: number, decimals = 1): string {
  if (!bytes || bytes <= 0) return "0 B";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export function estimateReadingTime(markdown: string): number {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  // Average 180 words/min accounting for code blocks & mixed Thai/English
  return Math.max(1, Math.ceil(words / 180));
}

export function formatDate(
  date: Date | string | null | undefined,
  locale: "th" | "en" = "th",
  options?: Intl.DateTimeFormatOptions
): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat(
    locale === "th" ? "th-TH" : "en-US",
    options ?? { year: "numeric", month: "short", day: "numeric" }
  ).format(d);
}

export function formatMonthYear(
  date: Date | string | null | undefined,
  locale: "th" | "en" = "th"
): string {
  return formatDate(date, locale, { year: "numeric", month: "short" });
}

export async function hashIp(ip: string): Promise<string> {
  const authSecret = process.env.AUTH_SECRET;
  if (!authSecret && process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET must be set in production for IP hashing.");
  }
  const salt = authSecret?.slice(0, 16) || "dev-only-portfolio-salt";
  const encoder = new TextEncoder();
  const data = encoder.encode(`${ip}:${salt}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .slice(0, 8)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function safeRedirectPath(
  raw: string | undefined | null,
  fallback = "/admin"
): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  // Allow only single-slash relative internal paths (block //evil.com, /\evil.com, https://...)
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.startsWith("/\\") ||
    trimmed.includes("\r") ||
    trimmed.includes("\n")
  ) {
    return fallback;
  }
  return trimmed;
}

export function extractClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return headers.get("x-real-ip") || "127.0.0.1";
}
