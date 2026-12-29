"use client";

import Image from "next/image";
import type { Experience } from "@prisma/client";
import { Briefcase, Calendar, GraduationCap } from "lucide-react";
import { HIRING_ROLE_LABELS, type HiringRole } from "@/lib/hiring-lens";
import { getDictionary, localize, type Locale } from "@/lib/i18n";
import { isUnoptimizedImageUrl } from "@/lib/image";
import { formatMonthYear, cn } from "@/lib/utils";
import { MarkdownRenderer } from "@/components/shared/markdown-renderer";
import { useOptionalLocale } from "@/components/providers/locale-provider";
import { useOptionalHiringLens } from "@/components/public/hiring-lens-provider";
import { Badge, Card, SectionHeader, Tag } from "@/components/ui/primitives";

export function ExperienceSection({
  experiences,
  locale: initialLocale,
  activeRole: initialActiveRole,
}: {
  experiences: Experience[];
  locale: Locale;
  activeRole: HiringRole | null;
}) {
  const locale = useOptionalLocale()?.locale ?? initialLocale;
  const lensCtx = useOptionalHiringLens();
  const activeRole = lensCtx ? lensCtx.activeRole : initialActiveRole;
  if (experiences.length === 0) return null;
  const t = getDictionary(locale);
  const activeRoleLabel = activeRole
    ? HIRING_ROLE_LABELS[activeRole][locale]
    : null;

  return (
    <section
      id="experience"
      className="border-b border-border bg-surface py-(--spacing-section)"
    >
      <div className="mx-auto max-w-4xl space-y-10 px-4 sm:space-y-12 sm:px-6">
        <SectionHeader
          eyebrow={locale === "en" ? "Background" : "ประสบการณ์"}
          title={t.sections.experienceTitle}
          align="center"
        />

        <div className="relative space-y-5 before:pointer-events-none before:absolute before:inset-y-5 before:left-[22px] before:w-px before:bg-border sm:space-y-6 sm:before:left-6">
          {experiences.map((exp) => {
            const expRec = exp as unknown as Record<string, unknown>;
            const role = localize(expRec, "role", locale);
            const org = localize(expRec, "orgName", locale);
            const loc = localize(expRec, "location", locale);
            const descMd = localize(expRec, "descriptionMd", locale);
            const isMatch = activeRole ? exp.roles.includes(activeRole) : false;
            const visibleTechs = exp.technologies.slice(0, 5);
            const extraTechCount = exp.technologies.length - visibleTechs.length;

            const typeLabel =
              exp.type === "EDUCATION"
                ? t.sections.education
                : exp.type === "INTERNSHIP"
                  ? t.sections.internship
                  : t.sections.work;

            return (
              <div
                key={exp.id}
                className="relative flex items-start gap-3.5 sm:gap-5"
              >
                {/* Timeline Node = Dedicated Company / University Logo Slot */}
                <div
                  className={cn(
                    "relative z-10 flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-panel border bg-surface p-1.5 shadow-raised sm:h-12 sm:w-12",
                    isMatch ? "border-border-strong" : "border-border"
                  )}
                >
                  {exp.logoUrl ? (
                    <Image
                      src={exp.logoUrl}
                      alt={org}
                      width={48}
                      height={48}
                      unoptimized={isUnoptimizedImageUrl(exp.logoUrl)}
                      className="h-full w-full object-contain"
                    />
                  ) : exp.type === "EDUCATION" ? (
                    <GraduationCap
                      className="h-5 w-5 text-primary"
                      aria-hidden="true"
                    />
                  ) : (
                    <Briefcase
                      className="h-5 w-5 text-primary"
                      aria-hidden="true"
                    />
                  )}
                </div>

                {/* Card Content */}
                <Card
                  className={cn(
                    "min-w-0 flex-1 bg-canvas p-4 sm:p-6",
                    isMatch && "border-border-strong"
                  )}
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-body font-bold leading-snug text-fg sm:text-lead">
                          {role}
                        </h3>
                        {isMatch && activeRoleLabel && (
                          <Tag variant="match" size="sm">
                            {locale === "en"
                              ? `Matches ${activeRoleLabel}`
                              : `ตรงกับ ${activeRoleLabel}`}
                          </Tag>
                        )}
                      </div>

                      <p className="text-small font-medium text-primary">
                        {org}
                        {loc && (
                          <span className="hidden text-fg-muted sm:inline">
                            {" "}
                            · {loc}
                          </span>
                        )}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:shrink-0 sm:flex-col sm:items-end sm:gap-1.5">
                      <span className="inline-flex items-center gap-1.5 text-caption font-medium text-fg-muted">
                        <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        {formatMonthYear(exp.startDate, locale)} –{" "}
                        {exp.isCurrent
                          ? t.sections.present
                          : formatMonthYear(exp.endDate, locale)}
                      </span>
                      <Badge
                        variant={
                          exp.type === "EDUCATION" ? "outline" : "default"
                        }
                        className="hidden sm:inline-flex"
                      >
                        {typeLabel}
                      </Badge>
                    </div>
                  </div>

                  {/* Desktop-only details for clean mobile readability */}
                  {descMd && (
                    <div className="mt-4 hidden max-w-(--container-content) sm:block">
                      <MarkdownRenderer
                        content={descMd}
                        className="text-small leading-relaxed"
                      />
                    </div>
                  )}

                  {visibleTechs.length > 0 && (
                    <div className="mt-4 hidden flex-wrap items-center gap-1.5 sm:flex">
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
                </Card>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
