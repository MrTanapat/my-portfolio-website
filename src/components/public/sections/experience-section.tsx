import type { Experience } from "@prisma/client";
import { Briefcase, Calendar, GraduationCap } from "lucide-react";
import { HIRING_ROLE_LABELS, type HiringRole } from "@/lib/hiring-lens";
import { getDictionary, localize, type Locale } from "@/lib/i18n";
import { formatMonthYear, cn } from "@/lib/utils";
import { MarkdownRenderer } from "@/components/shared/markdown-renderer";
import { Badge, Card, SectionHeader, Tag } from "@/components/ui/primitives";

export function ExperienceSection({
  experiences,
  locale,
  activeRole,
}: {
  experiences: Experience[];
  locale: Locale;
  activeRole: HiringRole | null;
}) {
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
      <div className="mx-auto max-w-6xl space-y-12 px-4 sm:space-y-14 sm:px-6">
        <SectionHeader
          eyebrow={locale === "en" ? "Background" : "ประสบการณ์"}
          title={t.sections.experienceTitle}
          description={t.sections.experienceSubtitle}
        />

        <div className="relative space-y-8 before:absolute before:inset-y-2 before:left-4 before:w-px before:bg-border sm:before:left-5">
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
              <div key={exp.id} className="relative pl-11 sm:pl-14">
                <div
                  aria-hidden="true"
                  className={cn(
                    "absolute left-0.5 top-6 flex h-7 w-7 items-center justify-center rounded-pill border-2 sm:left-1.5",
                    isMatch
                      ? "border-transparent bg-match text-match-fg"
                      : "border-primary bg-surface text-primary"
                  )}
                >
                  {exp.type === "EDUCATION" ? (
                    <GraduationCap className="h-3.5 w-3.5" />
                  ) : (
                    <Briefcase className="h-3.5 w-3.5" />
                  )}
                </div>

                <Card
                  className={cn(
                    "min-w-0 bg-canvas p-6",
                    isMatch && "border-border-strong"
                  )}
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant={
                            exp.type === "EDUCATION" ? "outline" : "default"
                          }
                        >
                          {typeLabel}
                        </Badge>
                        {isMatch && activeRoleLabel && (
                          <Tag variant="match" size="sm">
                            {locale === "en"
                              ? `Matches ${activeRoleLabel}`
                              : `ตรงกับ ${activeRoleLabel}`}
                          </Tag>
                        )}
                      </div>
                      <h3 className="font-display text-lead font-bold text-fg">
                        {role}
                      </h3>
                      <p className="text-small font-medium text-primary">
                        {org}
                        {loc ? ` · ${loc}` : ""}
                      </p>
                    </div>

                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-control border border-border bg-surface px-3 py-1 text-caption font-medium text-fg-muted">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      {formatMonthYear(exp.startDate, locale)} –{" "}
                      {exp.isCurrent
                        ? t.sections.present
                        : formatMonthYear(exp.endDate, locale)}
                    </span>
                  </div>

                  {descMd && (
                    <MarkdownRenderer
                      content={descMd}
                      className="mt-5 max-w-(--container-content) text-small leading-relaxed"
                    />
                  )}

                  {visibleTechs.length > 0 && (
                    <div className="mt-6 flex flex-wrap items-center gap-1.5">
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
