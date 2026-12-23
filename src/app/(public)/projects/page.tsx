import Link from "next/link";
import { ContentStatus } from "@prisma/client";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getPublicSiteContext } from "@/lib/public-data";
import { isHiringRole } from "@/lib/hiring-lens";
import { getDictionary } from "@/lib/i18n";
import { ProjectsShowcase } from "@/components/public/projects-showcase";
import { AnalyticsBeacon } from "@/components/public/analytics-beacon";
import { SectionHeader } from "@/components/ui/primitives";

export default async function AllProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const [{ locale }, params, projects] = await Promise.all([
    getPublicSiteContext(),
    searchParams,
    prisma.project.findMany({
      where: { status: ContentStatus.PUBLISHED },
      orderBy: [
        { featured: "desc" },
        { sortOrder: "asc" },
        { updatedAt: "desc" },
      ],
    }),
  ]);

  const t = getDictionary(locale);
  const activeRole =
    params.role && isHiringRole(params.role) ? params.role : null;

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-12 sm:px-6 sm:py-16">
      <AnalyticsBeacon eventType="PAGE_VIEW" path="/projects" />

      <div className="space-y-4">
        <Link
          href={activeRole ? `/?role=${activeRole}` : "/"}
          className="inline-flex min-h-11 items-center gap-1.5 text-small font-medium text-fg-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:min-h-10"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t.sections.backToHome}
        </Link>
        <SectionHeader
          as="h1"
          eyebrow={locale === "en" ? "Portfolio" : "ผลงาน"}
          title={t.sections.allProjectsTitle}
          description={t.sections.projectsSubtitle}
        />
      </div>

      <ProjectsShowcase
        projects={projects}
        locale={locale}
        activeRole={activeRole}
      />
    </div>
  );
}
