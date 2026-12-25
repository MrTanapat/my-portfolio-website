"use client";

import * as React from "react";
import Link from "next/link";
import type { Project } from "@prisma/client";
import { ArrowUpRight, ExternalLink, Github, Sparkles } from "lucide-react";
import { HIRING_ROLE_LABELS, type HiringRole } from "@/lib/hiring-lens";
import { getDictionary, localize, type Locale } from "@/lib/i18n";
import { Badge, Card, Tag } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

export function ProjectsShowcase({
  projects,
  locale,
  activeRole = null,
  showFilter = true,
}: {
  projects: Project[];
  locale: Locale;
  activeRole?: HiringRole | null;
  showFilter?: boolean;
}) {
  const t = getDictionary(locale);
  const [activeTech, setActiveTech] = React.useState<string>("ALL");

  const activeRoleLabel = activeRole
    ? HIRING_ROLE_LABELS[activeRole][locale]
    : null;

  const allTechs = React.useMemo(() => {
    const set = new Set<string>();
    for (const p of projects) {
      for (const tech of p.technologies) set.add(tech);
    }
    return Array.from(set);
  }, [projects]);

  const sortedAndFiltered = React.useMemo(() => {
    const base =
      activeTech === "ALL"
        ? projects
        : projects.filter((p) => p.technologies.includes(activeTech));

    if (!activeRole) return base;

    // Stable sort: matching projects come first, preserving DB sort order within each group.
    return [...base].sort((a, b) => {
      const aMatch = a.roles.includes(activeRole) ? 1 : 0;
      const bMatch = b.roles.includes(activeRole) ? 1 : 0;
      return bMatch - aMatch;
    });
  }, [projects, activeTech, activeRole]);

  return (
    <div className="space-y-10">
      {showFilter && allTechs.length > 1 && (
        <div
          role="group"
          aria-label={locale === "en" ? "Filter by technology" : "กรองตามเทคโนโลยี"}
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            aria-pressed={activeTech === "ALL"}
            onClick={() => setActiveTech("ALL")}
            className={cn(
              "inline-flex min-h-11 cursor-pointer items-center rounded-pill border px-4 text-caption font-semibold transition-colors duration-(--duration-fast) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:min-h-10",
              activeTech === "ALL"
                ? "border-transparent bg-primary text-primary-fg"
                : "border-border-strong bg-surface text-fg-muted hover:bg-surface-muted hover:text-fg"
            )}
          >
            {t.sections.filterAll} ({projects.length})
          </button>
          {allTechs.map((tech) => (
            <button
              key={tech}
              type="button"
              aria-pressed={activeTech === tech}
              onClick={() => setActiveTech(tech)}
              className={cn(
                "inline-flex min-h-11 cursor-pointer items-center rounded-pill border px-3.5 text-caption font-medium transition-colors duration-(--duration-fast) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:min-h-10",
                activeTech === tech
                  ? "border-transparent bg-primary text-primary-fg"
                  : "border-border-strong bg-surface text-fg-muted hover:bg-surface-muted hover:text-fg"
              )}
            >
              {tech}
            </button>
          ))}
        </div>
      )}

      {sortedAndFiltered.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-small text-fg-muted">
            {locale === "en"
              ? "No projects found for the selected filter."
              : "ยังไม่มีโปรเจกต์ที่ตรงกับตัวกรองนี้"}
          </p>
        </Card>
      ) : (
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
        {sortedAndFiltered.map((project) => {
          const title = localize(project, "title", locale);
          const summary = localize(project, "summary", locale);
          const isMatch = activeRole ? project.roles.includes(activeRole) : false;
          const visibleTechs = project.technologies.slice(0, 4);
          const extraTechCount = project.technologies.length - visibleTechs.length;

          return (
            <Card
              key={project.id}
              className={cn(
                "group flex min-w-0 flex-col justify-between overflow-hidden transition-[border-color,transform] duration-(--duration-base) ease-emphasized hover:-translate-y-0.5 hover:border-border-strong",
                isMatch && "border-border-strong"
              )}
            >
              <div>
                <Link
                  href={`/projects/${project.slug}`}
                  className="relative block h-48 overflow-hidden bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                >
                  {project.coverImageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={project.coverImageUrl}
                      alt={title}
                      className="h-full w-full object-cover transition-transform duration-(--duration-slow) ease-emphasized group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center px-4 text-center font-display text-small font-semibold text-fg-muted">
                      {title}
                    </div>
                  )}

                  <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                    {isMatch && activeRoleLabel && (
                      <Tag variant="match" size="sm">
                        {locale === "en"
                          ? `Matches ${activeRoleLabel}`
                          : `ตรงกับ ${activeRoleLabel}`}
                      </Tag>
                    )}
                    {project.featured && (
                      <span className="inline-flex items-center gap-1 rounded-pill bg-surface-inverse/90 px-2.5 py-0.5 text-caption font-semibold text-fg-inverse">
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        Featured
                      </span>
                    )}
                  </div>
                </Link>

                <div className="p-6">
                  <Link
                    href={`/projects/${project.slug}`}
                    className="inline-flex items-center gap-1 font-display text-lead font-bold text-fg transition-colors duration-(--duration-fast) group-hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                  >
                    <span>{title}</span>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 opacity-0 transition-opacity duration-(--duration-fast) group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  </Link>

                  <p className="mt-2 line-clamp-2 text-small leading-relaxed text-fg-muted">
                    {summary}
                  </p>

                  {visibleTechs.length > 0 && (
                    <div className="mt-5 flex flex-wrap items-center gap-1.5">
                      {visibleTechs.map((tech) => (
                        <Badge key={tech} variant="outline">
                          {tech}
                        </Badge>
                      ))}
                      {extraTechCount > 0 && (
                        <span className="px-1 text-caption font-medium text-fg-muted">
                          +{extraTechCount}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-6 py-3.5 text-caption font-semibold">
                <Link
                  href={`/projects/${project.slug}`}
                  className="inline-flex min-h-11 items-center text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:min-h-9"
                >
                  {t.sections.readCaseStudy} →
                </Link>

                <div className="flex items-center gap-3">
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1 text-fg-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:min-h-9"
                    >
                      <Github className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.sections.sourceCode}
                    </a>
                  )}
                  {project.demoUrl && (
                    <a
                      href={project.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1 text-fg-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:min-h-9"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.sections.liveDemo}
                    </a>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
      )}
    </div>
  );
}
