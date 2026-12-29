import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentStatus } from "@prisma/client";
import { getAdminSession } from "@/lib/auth";
import {
  getCachedProjectBySlug,
  getPublicSiteContext,
} from "@/lib/public-data";
import { localize } from "@/lib/i18n";
import { AnalyticsBeacon } from "@/components/public/analytics-beacon";
import { ProjectDetailView } from "@/components/public/project-detail-view";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getCachedProjectBySlug(slug);
  if (
    !project ||
    (project.status !== ContentStatus.PUBLISHED && !(await getAdminSession()))
  ) {
    return { title: "Project Not Found" };
  }

  return {
    title: project.titleEn || project.titleTh,
    description: project.summaryEn || project.summaryTh,
    openGraph: {
      title: project.titleEn || project.titleTh,
      description: project.summaryEn || project.summaryTh,
      images: project.coverImageUrl ? [project.coverImageUrl] : undefined,
    },
  };
}

export default async function ProjectCaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ locale }, adminSession, project] = await Promise.all([
    getPublicSiteContext(),
    getAdminSession(),
    getCachedProjectBySlug(slug),
  ]);

  if (!project) notFound();
  if (project.status !== ContentStatus.PUBLISHED && !adminSession) {
    notFound();
  }

  const title = localize(
    project as unknown as Record<string, unknown>,
    "title",
    locale
  );

  return (
    <>
      <AnalyticsBeacon
        eventType="PROJECT_CLICK"
        path={`/projects/${project.slug}`}
        targetId={project.slug}
        targetLabel={title}
      />
      <ProjectDetailView project={project} initialLocale={locale} />
    </>
  );
}
