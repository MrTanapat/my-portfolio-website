import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ContentStatus } from "@prisma/client";
import { ArrowLeft, ExternalLink, Github } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { getPublicSiteContext } from "@/lib/public-data";
import { HIRING_ROLE_LABELS, isHiringRole } from "@/lib/hiring-lens";
import { getDictionary, localize } from "@/lib/i18n";
import { isUnoptimizedImageUrl } from "@/lib/image";
import { Badge, Card, Tag } from "@/components/ui/primitives";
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
  const matchedRoles = project.roles.filter(isHiringRole);

  return (
    <article className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6 sm:py-16">
      <AnalyticsBeacon
        eventType="PROJECT_CLICK"
        path={`/projects/${project.slug}`}
        targetId={project.slug}
        targetLabel={title}
      />

      <div className="space-y-4">
        <Link
          href="/projects"
          className="inline-flex min-h-11 items-center gap-1.5 text-small font-medium text-fg-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:min-h-10"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t.sections.backToProjects}
        </Link>

        {project.status === ContentStatus.DRAFT && (
          <div>
            <Badge variant="warning">
              {locale === "en"
                ? "DRAFT PREVIEW (Admin only)"
                : "DRAFT PREVIEW (เฉพาะ Admin ที่มองเห็น)"}
            </Badge>
          </div>
        )}

        {matchedRoles.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {matchedRoles.map((role) => (
              <Tag key={role} variant="match" size="sm">
                {HIRING_ROLE_LABELS[role][locale]}
              </Tag>
            ))}
          </div>
        )}

        <h1 className="font-display text-h1 font-bold tracking-tight text-fg">
          {title}
        </h1>

        <p className="max-w-(--container-content) text-lead text-fg-muted">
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

          <div className="flex flex-wrap items-center gap-3">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-(--button-height-md) items-center gap-2 rounded-control border border-border-strong bg-surface px-4 text-small font-semibold text-fg transition-colors duration-(--duration-fast) hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
              >
                <Github className="h-4 w-4" aria-hidden="true" />
                {t.sections.sourceCode}
              </a>
            )}
            {project.demoUrl && (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-(--button-height-md) items-center gap-2 rounded-control bg-primary-solid px-4 text-small font-semibold text-primary-solid-fg shadow-raised transition-colors duration-(--duration-fast) hover:bg-primary-solid-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                {t.sections.liveDemo}
              </a>
            )}
          </div>
        </div>
      </div>

      {project.coverImageUrl && (
        <div className="overflow-hidden rounded-panel border border-border bg-surface-muted shadow-raised">
          <Image
            src={project.coverImageUrl}
            alt={title}
            width={1200}
            height={675}
            priority
            sizes="(max-width: 768px) 100vw, 960px"
            unoptimized={isUnoptimizedImageUrl(project.coverImageUrl)}
            className="max-h-[460px] w-full object-cover"
          />
        </div>
      )}

      <Card className="p-(--panel-padding) sm:p-10">
        <MarkdownRenderer content={contentMd} />
      </Card>
    </article>
  );
}
