import { prisma } from "@/lib/prisma";
import { isGitHubOAuthConfigured } from "@/lib/auth";
import { isGoogleDriveConfigured } from "@/lib/storage";
import { ConfigManager } from "@/components/admin/config-manager";

export const dynamic = "force-dynamic";

export default async function AdminConfigPage() {
  const config = await prisma.siteConfig.findUnique({
    where: { id: "default" },
  });

  return (
    <ConfigManager
      initialConfig={config}
      githubOAuthReady={isGitHubOAuthConfigured()}
      googleDriveReady={isGoogleDriveConfigured()}
    />
  );
}
