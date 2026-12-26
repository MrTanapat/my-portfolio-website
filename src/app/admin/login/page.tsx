import { redirect } from "next/navigation";
import { getAdminSession, isGitHubOAuthConfigured } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { LoginForm } from "@/components/admin/login-form";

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
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-12 text-fg">
      <LoginForm
        allowPasswordLogin={allowPasswordLogin}
        githubEnabled={githubEnabled}
        oauthError={params.error}
        redirectTo={params.from || "/admin"}
      />
    </div>
  );
}
