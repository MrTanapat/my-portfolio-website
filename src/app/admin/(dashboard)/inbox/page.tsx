import { prisma } from "@/lib/prisma";
import { InboxManager } from "@/components/admin/inbox-manager";

export const dynamic = "force-dynamic";

export default async function AdminInboxPage() {
  const messages = await prisma.contactMessage.findMany({
    orderBy: { createdAt: "desc" },
  });

  return <InboxManager initialMessages={messages} />;
}
