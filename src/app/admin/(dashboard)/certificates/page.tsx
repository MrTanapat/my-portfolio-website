import { prisma } from "@/lib/prisma";
import { CertificatesManager } from "@/components/admin/certificates-manager";

export const dynamic = "force-dynamic";

export default async function AdminCertificatesPage() {
  const items = await prisma.certificate.findMany({
    orderBy: [{ sortOrder: "asc" }, { issueDate: "desc" }],
  });

  return <CertificatesManager initialItems={items} />;
}
