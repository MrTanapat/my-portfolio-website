"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { HiringRole } from "@/lib/hiring-lens";
import { getDictionary, type Locale } from "@/lib/i18n";
import type { PublicProjectCard } from "@/lib/public-data";
import { useOptionalLocale } from "@/components/providers/locale-provider";
import { ProjectsShowcase } from "@/components/public/projects-showcase";
import { SectionHeader } from "@/components/ui/primitives";

export function ProjectsSection({
  projects,
  locale: initialLocale,
  activeRole,
  maxItems = 3,
}: {
  projects: PublicProjectCard[];
  locale: Locale;
  activeRole: HiringRole | null;
  maxItems?: number;
}) {
  const locale = useOptionalLocale()?.locale ?? initialLocale;
  const t = getDictionary(locale);

  if (projects.length === 0) return null;

  return (
    <section
      id="projects"
      className="flex min-h-[calc(100svh-var(--nav-height))] flex-col justify-center border-b border-border bg-canvas py-10 sm:py-12"
    >
      <div className="mx-auto w-full max-w-6xl space-y-5 px-4 sm:space-y-6 sm:px-6">
        <SectionHeader
          eyebrow={locale === "en" ? "Work" : "งานที่เคยทำ"}
          title={t.sections.projectsTitle}
          align="center"
        />

        <ProjectsShowcase
          projects={projects}
          locale={locale}
          activeRole={activeRole}
          maxItems={maxItems}
        />

        <div className="flex justify-center">
          <Link
            href="/projects"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-pill border border-border bg-surface px-4 text-caption font-semibold text-primary transition-colors duration-(--duration-fast) hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:min-h-10 sm:text-small"
          >
            {t.sections.viewAllProjects}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
