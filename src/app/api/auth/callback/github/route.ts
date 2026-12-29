import { timingSafeEqual } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  decryptPkceCookie,
  OAUTH_PKCE_COOKIE_NAME,
  setAdminSessionCookie,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/logger";
import { extractClientIp } from "@/lib/utils";

interface GitHubUserResponse {
  id: number;
  login: string;
  name?: string;
  email?: string | null;
}

interface GitHubEmailResponse {
  email: string;
  primary: boolean;
  verified: boolean;
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const ipAddress = extractClientIp(request.headers);
  const userAgent = request.headers.get("user-agent") || "unknown";

  const cookieStore = await cookies();
  const pkceToken = cookieStore.get(OAUTH_PKCE_COOKIE_NAME)?.value;
  cookieStore.delete(OAUTH_PKCE_COOKIE_NAME);

  const pkceData = await decryptPkceCookie(pkceToken);

  if (!code || !state || !pkceData || !safeEqual(pkceData.state, state)) {
    return NextResponse.redirect(
      new URL("/admin/login?error=InvalidOAuthState", request.url)
    );
  }

  try {
    const configuredAppUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
    const baseUrl =
      configuredAppUrl &&
      !(process.env.NODE_ENV === "production" && configuredAppUrl.includes("localhost"))
        ? configuredAppUrl
        : request.nextUrl.origin;

    const redirectUri = new URL("/api/auth/callback/github", baseUrl).toString();

    const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: redirectUri,
        code_verifier: pkceData.codeVerifier,
      }),
    });

    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) {
      return NextResponse.redirect(
        new URL("/admin/login?error=OAuthTokenFailed", request.url)
      );
    }

    const [userRes, emailsRes] = await Promise.all([
      fetch("https://api.github.com/user", {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
          Accept: "application/vnd.github+json",
        },
      }),
      fetch("https://api.github.com/user/emails", {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
          Accept: "application/vnd.github+json",
        },
      }),
    ]);

    const ghUser = (await userRes.json()) as GitHubUserResponse;
    const ghEmails = emailsRes.ok
      ? ((await emailsRes.json()) as GitHubEmailResponse[])
      : [];

    const verifiedEmails = ghEmails
      .filter((e) => e.verified)
      .map((e) => e.email.toLowerCase());

    const admin = await prisma.adminUser.findFirst();
    if (!admin) {
      return NextResponse.redirect(
        new URL("/admin/login?error=NoAdminSeeded", request.url)
      );
    }

    const allowedGithubUser = (
      admin.githubUsername ||
      process.env.ADMIN_GITHUB_USERNAME ||
      ""
    )
      .toLowerCase()
      .trim();

    const emailMatches = verifiedEmails.includes(admin.email.toLowerCase());
    const idMatches = Boolean(
      admin.githubId && admin.githubId === String(ghUser.id)
    );
    const usernameMatches = Boolean(
      allowedGithubUser &&
        ghUser.login &&
        ghUser.login.toLowerCase() === allowedGithubUser
    );

    // Strict Single-Admin Allowlist check:
    // Once githubId is bound, rely strictly on the immutable numeric ID.
    const isAuthorized = admin.githubId
      ? idMatches
      : emailMatches || usernameMatches;

    if (!isAuthorized) {
      await logAudit({
        action: "LOGIN_OAUTH_DENIED",
        entityType: "AdminUser",
        summary: `ปฏิเสธการเข้าสู่ระบบผ่าน GitHub จากบัญชีที่ไม่อยู่ใน Allowlist (@${ghUser.login})`,
        metadata: {
          githubId: ghUser.id,
          githubLogin: ghUser.login,
          verifiedEmails,
        },
        ipAddress,
        userAgent,
      });

      return NextResponse.redirect(
        new URL("/admin/login?error=AccessDenied", request.url)
      );
    }

    await prisma.adminUser.update({
      where: { id: admin.id },
      data: {
        githubId: String(ghUser.id),
        githubUsername: ghUser.login,
        failedAttempts: 0,
        lockedUntil: null,
        lastLoginAt: new Date(),
        lastLoginIp: ipAddress,
      },
    });

    await setAdminSessionCookie({
      sub: admin.id,
      email: admin.email,
      name: admin.name,
      provider: "github",
    });

    await logAudit({
      adminId: admin.id,
      action: "LOGIN_OAUTH_SUCCESS",
      entityType: "AdminUser",
      entityId: admin.id,
      summary: `เข้าสู่ระบบหลังบ้านสำเร็จผ่าน GitHub (@${ghUser.login})`,
      ipAddress,
      userAgent,
    });

    return NextResponse.redirect(new URL("/admin", request.url));
  } catch (err) {
    console.error("[GitHub OAuth Callback Error]", err);
    return NextResponse.redirect(
      new URL("/admin/login?error=OAuthCallbackError", request.url)
    );
  }
}
