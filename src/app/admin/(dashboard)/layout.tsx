import { redirect } from "next/navigation";
import { MessageStatus } from "@prisma/client";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isGoogleDriveConfigured } from "@/lib/storage";
import { AdminShell } from "@/components/admin/admin-shell";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const unreadCount = await prisma.contactMessage.count({
    where: { status: MessageStatus.UNREAD },
  });

  const storageMode = isGoogleDriveConfigured() ? "GOOGLE_DRIVE" : "LOCAL";

  return (
    <AdminShell
      adminName={session.name}
      adminEmail={session.email}
      unreadCount={unreadCount}
      storageMode={storageMode}
    >
      {children}
    </AdminShell>
  );
}
