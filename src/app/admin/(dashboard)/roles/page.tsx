import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { RoleLensManager } from "@/components/admin/role-lens-manager";

export const metadata: Metadata = {
  title: "Hiring Lens Roles | Tanapat CMS",
};

export default async function AdminRolesPage() {
  const roles = await prisma.roleLens.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });

  return <RoleLensManager initialRoles={roles} />;
}
