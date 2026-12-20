import { cookies, headers } from "next/headers";
import { hash, verify } from "@node-rs/argon2";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/logger";
import { extractClientIp } from "@/lib/utils";
import {
  type AdminSessionPayload,
  decryptPkceCookie,
  decryptSessionToken,
  encryptPkceCookie,
  encryptSessionToken,
  OAUTH_PKCE_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  SESSION_DURATION_SEC,
} from "@/lib/session-token";

export {
  type AdminSessionPayload,
  decryptPkceCookie,
  decryptSessionToken,
  encryptPkceCookie,
  encryptSessionToken,
  OAUTH_PKCE_COOKIE_NAME,
  SESSION_COOKIE_NAME,
};

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes

export const ARGON2_OPTIONS = {
  memoryCost: 19456,
  timeCost: 2,
  outputLen: 32,
  parallelism: 1,
};

let cachedDummyHash: string | null = null;

export async function setAdminSessionCookie(payload: AdminSessionPayload) {
  const token = await encryptSessionToken(payload);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION_SEC,
  });
}

export async function clearAdminSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

/**
 * Reads and verifies the encrypted JWE session cookie AND confirms the AdminUser exists in DB.
 */
export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const payload = await decryptSessionToken(token);
  if (!payload) return null;

  const admin = await prisma.adminUser.findUnique({
    where: { id: payload.sub },
    select: { id: true, email: true, name: true },
  });
  if (!admin) return null;

  return {
    sub: admin.id,
    email: admin.email,
    name: admin.name,
    provider: payload.provider,
  };
}

/**
 * Defense-in-Depth DAL guard: call inside EVERY Admin Server Action & API Route.
 */
export async function requireAdmin() {
  const session = await getAdminSession();
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }
  const hdrs = await headers();
  return {
    session,
    ipAddress: extractClientIp(hdrs),
    userAgent: hdrs.get("user-agent") || "unknown",
  };
}

export async function authenticateWithPassword(params: {
  email: string;
  password: string;
  ipAddress: string;
  userAgent: string;
}): Promise<{ ok: true; session: AdminSessionPayload } | { ok: false; error: string }> {
  const config = await prisma.siteConfig.findUnique({
    where: { id: "default" },
    select: { allowPasswordLogin: true },
  });

  if (config && !config.allowPasswordLogin) {
    await logAudit({
      action: "LOGIN_BLOCKED_POLICY",
      entityType: "AdminUser",
      summary: "พยายามเข้าสู่ระบบด้วยรหัสผ่านขณะที่ปิดการใช้งาน Password Login",
      ipAddress: params.ipAddress,
      userAgent: params.userAgent,
    });
    return {
      ok: false,
      error: "การเข้าสู่ระบบด้วยรหัสผ่านถูกปิดไว้ กรุณาเข้าสู่ระบบผ่าน GitHub OAuth",
    };
  }

  const normalizedEmail = params.email.toLowerCase().trim();
  const admin = await prisma.adminUser.findUnique({
    where: { email: normalizedEmail },
  });

  // Constant-time protection against user enumeration timing attacks
  if (!admin) {
    if (!cachedDummyHash) {
      cachedDummyHash = await hash("dummy-constant-time-password-guard", ARGON2_OPTIONS);
    }
    await verify(cachedDummyHash, params.password).catch(() => false);
    await logAudit({
      action: "LOGIN_FAILED",
      entityType: "AdminUser",
      summary: `พยายามเข้าสู่ระบบด้วยอีเมลที่ไม่ถูกต้อง (${normalizedEmail})`,
      ipAddress: params.ipAddress,
      userAgent: params.userAgent,
    });
    return { ok: false, error: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" };
  }

  if (admin.lockedUntil && admin.lockedUntil.getTime() > Date.now()) {
    const remainingMin = Math.ceil(
      (admin.lockedUntil.getTime() - Date.now()) / 60000
    );
    await logAudit({
      adminId: admin.id,
      action: "LOGIN_LOCKED_ATTEMPT",
      entityType: "AdminUser",
      entityId: admin.id,
      summary: `พยายามเข้าสู่ระบบระหว่างถูกล็อกชั่วคราว (เหลือ ${remainingMin} นาที)`,
      ipAddress: params.ipAddress,
      userAgent: params.userAgent,
    });
    return {
      ok: false,
      error: `บัญชีถูกล็อกชั่วคราวเพื่อความปลอดภัย กรุณารออีก ${remainingMin} นาที`,
    };
  }

  const valid = await verify(admin.passwordHash, params.password).catch(
    () => false
  );

  if (!valid) {
    const nextAttempts = admin.failedAttempts + 1;
    const shouldLock = nextAttempts >= MAX_FAILED_ATTEMPTS;
    const lockedUntil = shouldLock
      ? new Date(Date.now() + LOCKOUT_DURATION_MS)
      : null;

    await prisma.adminUser.update({
      where: { id: admin.id },
      data: {
        failedAttempts: shouldLock ? 0 : nextAttempts,
        lockedUntil,
      },
    });

    await logAudit({
      adminId: admin.id,
      action: shouldLock ? "LOGIN_LOCKOUT_TRIGGERED" : "LOGIN_FAILED",
      entityType: "AdminUser",
      entityId: admin.id,
      summary: shouldLock
        ? `ใส่รหัสผ่านผิดครบ ${MAX_FAILED_ATTEMPTS} ครั้ง ระบบล็อกชั่วคราว 15 นาที`
        : `ใส่รหัสผ่านผิด (ครั้งที่ ${nextAttempts}/${MAX_FAILED_ATTEMPTS})`,
      ipAddress: params.ipAddress,
      userAgent: params.userAgent,
    });

    return {
      ok: false,
      error: shouldLock
        ? "ใส่รหัสผ่านผิดเกินกำหนด บัญชีถูกล็อกชั่วคราว 15 นาที"
        : "อีเมลหรือรหัสผ่านไม่ถูกต้อง",
    };
  }

  await prisma.adminUser.update({
    where: { id: admin.id },
    data: {
      failedAttempts: 0,
      lockedUntil: null,
      lastLoginAt: new Date(),
      lastLoginIp: params.ipAddress,
    },
  });

  const sessionPayload: AdminSessionPayload = {
    sub: admin.id,
    email: admin.email,
    name: admin.name,
    provider: "password",
  };

  await setAdminSessionCookie(sessionPayload);

  await logAudit({
    adminId: admin.id,
    action: "LOGIN_SUCCESS",
    entityType: "AdminUser",
    entityId: admin.id,
    summary: "เข้าสู่ระบบหลังบ้านสำเร็จ (Password)",
    ipAddress: params.ipAddress,
    userAgent: params.userAgent,
  });

  return { ok: true, session: sessionPayload };
}

function base64UrlEncode(bytes: Uint8Array): string {
  return Buffer.from(bytes)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export async function createOAuthPkcePair() {
  const stateBytes = crypto.getRandomValues(new Uint8Array(24));
  const verifierBytes = crypto.getRandomValues(new Uint8Array(32));
  const state = base64UrlEncode(stateBytes);
  const codeVerifier = base64UrlEncode(verifierBytes);

  const challengeDigest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(codeVerifier)
  );
  const codeChallenge = base64UrlEncode(new Uint8Array(challengeDigest));

  return { state, codeVerifier, codeChallenge };
}

export function isGitHubOAuthConfigured(): boolean {
  return Boolean(
    process.env.GITHUB_CLIENT_ID?.trim() &&
      process.env.GITHUB_CLIENT_SECRET?.trim()
  );
}
