import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  createOAuthPkcePair,
  encryptPkceCookie,
  isGitHubOAuthConfigured,
  OAUTH_PKCE_COOKIE_NAME,
} from "@/lib/auth";

export async function GET(request: NextRequest) {
  if (!isGitHubOAuthConfigured()) {
    return NextResponse.redirect(
      new URL("/admin/login?error=GitHubNotConfigured", request.url)
    );
  }

  const { state, codeVerifier, codeChallenge } = await createOAuthPkcePair();
  const encryptedPkce = await encryptPkceCookie({ state, codeVerifier });

  const cookieStore = await cookies();
  cookieStore.set(OAUTH_PKCE_COOKIE_NAME, encryptedPkce, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600, // 10 minutes
  });

  const configuredAppUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  const baseUrl =
    configuredAppUrl &&
    !(process.env.NODE_ENV === "production" && configuredAppUrl.includes("localhost"))
      ? configuredAppUrl
      : request.nextUrl.origin;

  const redirectUri = new URL("/api/auth/callback/github", baseUrl).toString();

  const githubAuthUrl = new URL("https://github.com/login/oauth/authorize");
  githubAuthUrl.searchParams.set("client_id", process.env.GITHUB_CLIENT_ID!);
  githubAuthUrl.searchParams.set("redirect_uri", redirectUri);
  githubAuthUrl.searchParams.set("scope", "read:user user:email");
  githubAuthUrl.searchParams.set("state", state);
  githubAuthUrl.searchParams.set("code_challenge", codeChallenge);
  githubAuthUrl.searchParams.set("code_challenge_method", "S256");

  return NextResponse.redirect(githubAuthUrl);
}
