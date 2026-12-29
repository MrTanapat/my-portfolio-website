"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowUpRight,
  ChevronDown,
  ExternalLink,
  Github,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { HIRING_ROLE_LABELS, type HiringRole } from "@/lib/hiring-lens";
import { getDictionary, localize, type Locale } from "@/lib/i18n";
import { isUnoptimizedImageUrl } from "@/lib/image";
import type { PublicProjectCard } from "@/lib/public-data";
import { useOptionalLocale } from "@/components/providers/locale-provider";
import { useOptionalHiringLens } from "@/components/public/hiring-lens-provider";
import { Badge, Card, Tag } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

export function ProjectsShowcase({
  projects,
  locale: initialLocale,
  activeRole: initialActiveRole = null,
  showFilter = true,
  maxItems,
}: {
  projects: PublicProjectCard[];
  locale: Locale;
  activeRole?: HiringRole | null;
  showFilter?: boolean;
  maxItems?: number;
}) {
  const locale = useOptionalLocale()?.locale ?? initialLocale;
  const lensCtx = useOptionalHiringLens();
  const activeRole = lensCtx ? lensCtx.activeRole : initialActiveRole;
  const t = getDictionary(locale);
  const [activeTech, setActiveTech] = React.useState<string>("ALL");
  const [filtersOpen, setFiltersOpen] = React.useState<boolean>(false);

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

    if (!activeRole) return maxItems ? base.slice(0, maxItems) : base;

    // Stable sort: matching projects come first, preserving DB sort order within each group.
    const sorted = [...base].sort((a, b) => {
      const aMatch = a.roles.includes(activeRole) ? 1 : 0;
      const bMatch = b.roles.includes(activeRole) ? 1 : 0;
      return bMatch - aMatch;
    });
    return maxItems ? sorted.slice(0, maxItems) : sorted;
  }, [projects, activeTech, activeRole, maxItems]);

  return (
    <div className="space-y-4 sm:space-y-5">
      {showFilter && allTechs.length > 1 && (
        <div className="flex flex-col items-start">
          <div className="flex flex-wrap items-center justify-start gap-2">
            <button
              type="button"
              aria-expanded={filtersOpen}
              aria-controls="project-tech-filter-tray"
              onClick={() => setFiltersOpen((prev) => !prev)}
              className={cn(
                "inline-flex h-9 cursor-pointer items-center gap-2 rounded-pill border px-3.5 text-caption font-semibold transition-colors duration-(--duration-fast) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
                filtersOpen || activeTech !== "ALL"
                  ? "border-primary bg-primary-soft text-primary-soft-fg"
                  : "border-border-strong bg-surface text-fg-muted hover:bg-surface-muted hover:text-fg"
              )}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {activeTech === "ALL" ? t.sections.filterAll : activeTech}
              </span>
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 transition-transform duration-(--duration-fast) ease-emphasized",
                  filtersOpen && "rotate-180"
                )}
                aria-hidden="true"
              />
            </button>

            {activeTech !== "ALL" && (
              <button
                type="button"
                onClick={() => setActiveTech("ALL")}
                className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-pill border border-border bg-surface px-3 text-caption font-medium text-fg-muted transition-colors duration-(--duration-fast) hover:bg-surface-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
              >
                <X className="h-3 w-3" aria-hidden="true" />
                {locale === "en" ? "Clear" : "ล้าง"}
              </button>
            )}
          </div>

          <div
            id="project-tech-filter-tray"
            className={cn(
              "grid w-full transition-[grid-template-rows,opacity] duration-150 ease-emphasized motion-reduce:transition-none",
              filtersOpen
                ? "grid-rows-[1fr] opacity-100"
                : "grid-rows-[0fr] opacity-0"
            )}
          >
            <div className="overflow-hidden">
              <div
                role="group"
                aria-label={
                  locale === "en" ? "Filter by technology" : "กรองตามเทคโนโลยี"
                }
                className="flex flex-wrap items-center justify-start gap-1.5 pt-3"
              >
                <button
                  type="button"
                  aria-pressed={activeTech === "ALL"}
                  tabIndex={filtersOpen ? 0 : -1}
                  onClick={() => setActiveTech("ALL")}
                  className={cn(
                    "inline-flex h-8 cursor-pointer items-center rounded-pill border px-3 text-caption font-semibold transition-colors duration-(--duration-fast) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
                    activeTech === "ALL"
                      ? "border-transparent bg-primary-solid text-primary-solid-fg"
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
                    tabIndex={filtersOpen ? 0 : -1}
                    onClick={() => setActiveTech(tech)}
                    className={cn(
                      "inline-flex h-8 cursor-pointer items-center rounded-pill border px-2.5 text-caption font-medium transition-colors duration-(--duration-fast) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
                      activeTech === tech
                        ? "border-transparent bg-primary-solid text-primary-solid-fg"
                        : "border-border-strong bg-surface text-fg-muted hover:bg-surface-muted hover:text-fg"
                    )}
                  >
                    {tech}
                  </button>
                ))}
              </div>
            </div>
          </div>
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
        <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
          {sortedAndFiltered.map((project) => {
            const title = localize(project, "title", locale);
            const summary = localize(project, "summary", locale);
            const isMatch = activeRole ? project.roles.includes(activeRole) : false;
            const visibleTechs = project.technologies.slice(0, 3);
            const extraTechCount = project.technologies.length - visibleTechs.length;

            return (
              <Card
                key={project.id}
                className={cn(
                  "group flex w-[78%] min-w-0 shrink-0 snap-start flex-col justify-between overflow-hidden transition-[border-color,transform] duration-(--duration-base) ease-emphasized hover:-translate-y-0.5 hover:border-border-strong sm:w-auto sm:shrink",
                  isMatch && "border-border-strong"
                )}
              >
                <div>
                  <Link
                    href={`/projects/${project.slug}`}
                    className="relative block h-36 overflow-hidden bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                  >
                    {project.coverImageUrl ? (
                      <Image
                        src={project.coverImageUrl}
                        alt={title}
                        fill
                        sizes="(max-width: 640px) 78vw, (max-width: 1024px) 50vw, 33vw"
                        unoptimized={isUnoptimizedImageUrl(project.coverImageUrl)}
                        className="object-cover transition-transform duration-(--duration-slow) ease-emphasized group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center px-4 text-center font-display text-small font-semibold text-fg-muted">
                        <span className="line-clamp-2">{title}</span>
                      </div>
                    )}

                    <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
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

                  <div className="p-3.5 sm:p-4">
                    <Link
                      href={`/projects/${project.slug}`}
                      className="inline-flex w-full items-start gap-1 font-display text-body font-bold leading-snug text-fg transition-colors duration-(--duration-fast) group-hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                    >
                      <span className="line-clamp-2">{title}</span>
                      <ArrowUpRight
                        className="mt-0.5 hidden h-4 w-4 shrink-0 opacity-0 transition-opacity duration-(--duration-fast) group-hover:opacity-100 sm:block"
                        aria-hidden="true"
                      />
                    </Link>

                    <p className="mt-1.5 line-clamp-2 text-small leading-relaxed text-fg-muted">
                      {summary}
                    </p>

                    {visibleTechs.length > 0 && (
                      <div className="mt-3.5 flex flex-wrap items-center gap-1.5 sm:mt-4">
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

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-3.5 py-2.5 text-caption font-semibold sm:px-4">
                  <Link
                    href={`/projects/${project.slug}`}
                    className="inline-flex min-h-9 items-center text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                  >
                    {t.sections.readCaseStudy} →
                  </Link>

                  <div className="flex items-center gap-3">
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-9 items-center gap-1 text-fg-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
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
                        className="inline-flex min-h-9 items-center gap-1 text-fg-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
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
