import { prisma } from "@/lib/prisma";
import { isGoogleDriveConfigured } from "@/lib/storage";
import { MediaLibraryManager } from "@/components/admin/media-library-manager";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const assets = await prisma.mediaAsset.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <MediaLibraryManager
      initialAssets={assets}
      googleDriveEnabled={isGoogleDriveConfigured()}
    />
  );
}
