import Link from "next/link";
import { ContentStatus } from "@prisma/client";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getPublicSiteContext } from "@/lib/public-data";
import { getDictionary } from "@/lib/i18n";
import { ProjectsShowcase } from "@/components/public/projects-showcase";
import { AnalyticsBeacon } from "@/components/public/analytics-beacon";

export default async function AllProjectsPage() {
  const { locale } = await getPublicSiteContext();
  const t = getDictionary(locale);

  const projects = await prisma.project.findMany({
    where: { status: ContentStatus.PUBLISHED },
    orderBy: [
      { featured: "desc" },
      { sortOrder: "asc" },
      { updatedAt: "desc" },
    ],
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 space-y-10">
      <AnalyticsBeacon eventType="PAGE_VIEW" path="/projects" />

      <div className="space-y-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.sections.backToHome}
        </Link>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {t.sections.allProjectsTitle}
        </h1>
        <p className="text-slate-600 dark:text-slate-400 max-w-2xl">
          {t.sections.projectsSubtitle}
        </p>
      </div>

      <ProjectsShowcase projects={projects} locale={locale} />
    </div>
  );
}
