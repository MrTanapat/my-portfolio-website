"use client";

import * as React from "react";
import Link from "next/link";
import type { Project } from "@prisma/client";
import { ArrowUpRight, ExternalLink, Github, Sparkles } from "lucide-react";
import { Badge, Card } from "@/components/ui/primitives";
import { getDictionary, localize, type Locale } from "@/lib/i18n";

export function ProjectsShowcase({
  projects,
  locale,
  showFilter = true,
}: {
  projects: Project[];
  locale: Locale;
  showFilter?: boolean;
}) {
  const t = getDictionary(locale);
  const [activeTech, setActiveTech] = React.useState<string>("ALL");

  const allTechs = React.useMemo(() => {
    const set = new Set<string>();
    for (const p of projects) {
      for (const tech of p.technologies) set.add(tech);
    }
    return Array.from(set);
  }, [projects]);

  const filtered =
    activeTech === "ALL"
      ? projects
      : projects.filter((p) => p.technologies.includes(activeTech));

  return (
    <div className="space-y-8">
      {showFilter && allTechs.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTech("ALL")}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
              activeTech === "ALL"
                ? "bg-blue-600 text-white shadow-xs"
                : "bg-slate-200/70 text-slate-700 hover:bg-slate-200 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-800"
            }`}
          >
            {t.sections.filterAll} ({projects.length})
          </button>
          {allTechs.map((tech) => (
            <button
              key={tech}
              type="button"
              onClick={() => setActiveTech(tech)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                activeTech === tech
                  ? "bg-blue-600 text-white shadow-xs"
                  : "bg-slate-200/70 text-slate-700 hover:bg-slate-200 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-800"
              }`}
            >
              {tech}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((project) => {
          const title = localize(project, "title", locale);
          const summary = localize(project, "summary", locale);

          return (
            <Card
              key={project.id}
              className="group overflow-hidden flex flex-col justify-between transition duration-300 hover:-translate-y-1 hover:border-blue-500/50 hover:shadow-lg dark:hover:border-blue-500/40"
            >
              <div>
                <Link
                  href={`/projects/${project.slug}`}
                  className="block relative h-48 overflow-hidden bg-slate-100 dark:bg-slate-800/80"
                >
                  {project.coverImageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={project.coverImageUrl}
                      alt={title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm font-semibold text-slate-400">
                      {title}
                    </div>
                  )}

                  {project.featured && (
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-slate-900/85 px-2.5 py-1 text-[11px] font-semibold text-amber-300 backdrop-blur">
                      <Sparkles className="h-3 w-3" />
                      Featured
                    </span>
                  )}
                </Link>

                <div className="p-5 space-y-3">
                  <Link
                    href={`/projects/${project.slug}`}
                    className="inline-flex items-center gap-1 text-lg font-bold text-slate-900 group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400"
                  >
                    <span>{title}</span>
                    <ArrowUpRight className="h-4 w-4 opacity-0 transition group-hover:opacity-100" />
                  </Link>

                  <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed">
                    {summary}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {project.technologies.map((tech) => (
                      <Badge key={tech} variant="outline">
                        {tech}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800/80 px-5 py-3.5 text-xs font-semibold">
                <Link
                  href={`/projects/${project.slug}`}
                  className="text-blue-600 hover:text-blue-500 dark:text-blue-400"
                >
                  {t.sections.readCaseStudy} →
                </Link>

                <div className="flex items-center gap-3">
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                    >
                      <Github className="h-3.5 w-3.5" />
                      {t.sections.sourceCode}
                    </a>
                  )}
                  {project.demoUrl && (
                    <a
                      href={project.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      {t.sections.liveDemo}
                    </a>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
