import { redirect } from "next/navigation";
import { MessageStatus } from "@prisma/client";
import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isGoogleDriveConfigured } from "@/lib/storage";
import { AdminSidebar } from "@/components/admin/admin-sidebar";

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
    <div
      data-density="compact"
      className="min-h-screen bg-canvas text-fg"
    >
      <AdminSidebar
        adminName={session.name}
        adminEmail={session.email}
        unreadCount={unreadCount}
        storageMode={storageMode}
      />
      <main className="lg:pl-(--sidebar-width)">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>
    </div>
  );
}
