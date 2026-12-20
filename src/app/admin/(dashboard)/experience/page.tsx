import { prisma } from "@/lib/prisma";
import { ExperienceManager } from "@/components/admin/experience-manager";

export const dynamic = "force-dynamic";

export default async function AdminExperiencePage() {
  const items = await prisma.experience.findMany({
    orderBy: [{ sortOrder: "asc" }, { startDate: "desc" }],
  });

  return <ExperienceManager initialItems={items} />;
}
