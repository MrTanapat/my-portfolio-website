import { prisma } from "@/lib/prisma";
import { ProfileSkillsManager } from "@/components/admin/profile-skills-manager";

export const dynamic = "force-dynamic";

export default async function AdminProfilePage() {
  const [profile, categories] = await Promise.all([
    prisma.profile.findUnique({ where: { id: "default" } }),
    prisma.skillCategory.findMany({
      orderBy: { sortOrder: "asc" },
      include: {
        skills: { orderBy: { sortOrder: "asc" } },
      },
    }),
  ]);

  return (
    <ProfileSkillsManager
      initialProfile={profile}
      initialCategories={categories}
    />
  );
}
