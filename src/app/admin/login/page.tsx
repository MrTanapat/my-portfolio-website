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
  const config = await prisma.siteConfig.findUnique({
    where: { id: "default" },
    select: { allowPasswordLogin: true },
  });

  const allowPasswordLogin = config?.allowPasswordLogin ?? true;
  const githubEnabled = isGitHubOAuthConfigured();

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-slate-950 px-4 py-12">
      <LoginForm
        allowPasswordLogin={allowPasswordLogin}
        githubEnabled={githubEnabled}
        oauthError={params.error}
        redirectTo={params.from || "/admin"}
      />
    </div>
  );
}
