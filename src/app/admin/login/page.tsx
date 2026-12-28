import { redirect } from "next/navigation";
import { getAdminSession, isGitHubOAuthConfigured } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { LoginForm } from "@/components/admin/login-form";
import { safeRedirectPath } from "@/lib/utils";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; from?: string }>;
}) {
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }

  const params = await searchParams;
  const githubEnabled = isGitHubOAuthConfigured();
  let allowPasswordLogin = !githubEnabled;

  try {
    const config = await prisma.siteConfig.findUnique({
      where: { id: "default" },
      select: { allowPasswordLogin: true },
    });
    if (config && githubEnabled) {
      allowPasswordLogin = config.allowPasswordLogin;
    }
  } catch (err) {
    console.error("Failed to load siteConfig on /admin/login:", err);
  }

  return (
    <div className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-canvas px-4 py-8 text-fg">
      <div
        aria-hidden="true"
        className="hero-dot-grid-base pointer-events-none absolute inset-0"
      />
      <div className="relative z-10 w-full max-w-sm sm:max-w-md">
        <LoginForm
          allowPasswordLogin={allowPasswordLogin}
          githubEnabled={githubEnabled}
          oauthError={params.error}
          redirectTo={safeRedirectPath(params.from, "/admin")}
        />
      </div>
    </div>
  );
}
