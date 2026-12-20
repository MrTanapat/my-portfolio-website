import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentStatus } from "@prisma/client";
import { ArrowLeft, ExternalLink, Github } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { getPublicSiteContext } from "@/lib/public-data";
import { getDictionary, localize } from "@/lib/i18n";
import { Badge, Card } from "@/components/ui/primitives";
import { MarkdownRenderer } from "@/components/shared/markdown-renderer";
import { AnalyticsBeacon } from "@/components/public/analytics-beacon";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await prisma.project.findUnique({ where: { slug } });
  if (!project) return { title: "Project Not Found" };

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
    prisma.project.findUnique({ where: { slug } }),
  ]);

  if (!project) notFound();
  if (project.status !== ContentStatus.PUBLISHED && !adminSession) {
    notFound();
  }

  const t = getDictionary(locale);
  const rec = project as unknown as Record<string, unknown>;
  const title = localize(rec, "title", locale);
  const summary = localize(rec, "summary", locale);
  const contentMd = localize(rec, "contentMd", locale);

  return (
    <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6 space-y-8">
      <AnalyticsBeacon
        eventType="PROJECT_CLICK"
        path={`/projects/${project.slug}`}
        targetId={project.slug}
        targetLabel={title}
      />

      <div className="space-y-4">
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.sections.backToProjects}
        </Link>

        {project.status === ContentStatus.DRAFT && (
          <div>
            <Badge variant="warning">DRAFT PREVIEW (เฉพาะ Admin ที่มองเห็น)</Badge>
          </div>
        )}

        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {title}
        </h1>

        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
          {summary}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex flex-wrap gap-1.5">
            {project.technologies.map((tech) => (
              <Badge key={tech} variant="default">
                {tech}
              </Badge>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-300 px-4 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Github className="h-4 w-4" />
                {t.sections.sourceCode}
              </a>
            )}
            {project.demoUrl && (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 text-xs font-semibold text-white hover:bg-blue-500"
              >
                <ExternalLink className="h-4 w-4" />
                {t.sections.liveDemo}
              </a>
            )}
          </div>
        </div>
      </div>

      {project.coverImageUrl && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={project.coverImageUrl}
            alt={title}
            className="max-h-[460px] w-full object-cover"
          />
        </div>
      )}

      <Card className="p-6 sm:p-10">
        <MarkdownRenderer content={contentMd} />
      </Card>
    </article>
  );
}
