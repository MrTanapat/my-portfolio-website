import Link from "next/link";
import { ContentStatus } from "@prisma/client";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getPublicSiteContext } from "@/lib/public-data";
import { isHiringRole } from "@/lib/hiring-lens";
import { getDictionary } from "@/lib/i18n";
import { ProjectsShowcase } from "@/components/public/projects-showcase";
import { AnalyticsBeacon } from "@/components/public/analytics-beacon";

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

      <div className="flex flex-col items-center space-y-4 text-center">
        <Link
          href={activeRole ? `/?role=${activeRole}` : "/"}
          className="inline-flex min-h-9 items-center gap-1.5 self-start text-caption font-medium text-fg-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          {t.sections.backToHome}
        </Link>
        <div className="space-y-1">
          <p className="text-caption font-semibold uppercase tracking-wider text-primary">
            {locale === "en" ? "Portfolio" : "ผลงาน"}
          </p>
          <h1 className="font-display text-h2 font-bold tracking-tight text-fg">
            {t.sections.allProjectsTitle}
          </h1>
        </div>
      </div>

      <ProjectsShowcase
        projects={projects}
        locale={locale}
        activeRole={activeRole}
      />
    </div>
  );
}
