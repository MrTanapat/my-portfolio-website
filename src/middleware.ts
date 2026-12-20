import { NextRequest, NextResponse } from "next/server";
import { decryptSessionToken, SESSION_COOKIE_NAME } from "@/lib/session-token";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow login page and public auth routes
  if (pathname === "/admin/login" || pathname.startsWith("/api/auth/")) {
    // If already logged in and visiting /admin/login, redirect to /admin
    if (pathname === "/admin/login") {
      const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
      const session = await decryptSessionToken(token);
      if (session) {
        return NextResponse.redirect(new URL("/admin", request.url));
      }
    }
    return NextResponse.next();
  }

  // Protect all /admin/* and /api/admin/* and /api/upload routes
  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/api/admin") ||
    pathname.startsWith("/api/upload")
  ) {
    const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    const session = await decryptSessionToken(token);

    if (!session) {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      const loginUrl = new URL("/admin/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*", "/api/upload/:path*"],
};
