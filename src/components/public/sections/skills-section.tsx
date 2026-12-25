import type { Skill, SkillCategory } from "@prisma/client";
import { HIRING_ROLE_LABELS, type HiringRole } from "@/lib/hiring-lens";
import { getDictionary, localize, type Locale } from "@/lib/i18n";
import { Card, SectionHeader, Tag } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

type CategoryWithSkills = SkillCategory & { skills: Skill[] };

export function SkillsSection({
  categories,
  locale,
  activeRole,
}: {
  categories: CategoryWithSkills[];
  locale: Locale;
  activeRole: HiringRole | null;
}) {
  if (categories.length === 0) return null;
  const t = getDictionary(locale);
  const activeRoleLabel = activeRole
    ? HIRING_ROLE_LABELS[activeRole][locale]
    : null;

  return (
    <section
      id="skills"
      className="border-b border-border bg-canvas py-(--spacing-section)"
    >
      <div className="mx-auto max-w-6xl space-y-12 px-4 sm:space-y-14 sm:px-6">
        <SectionHeader
          eyebrow={locale === "en" ? "Capabilities" : "ทักษะ"}
          title={t.sections.skillsTitle}
          description={t.sections.skillsSubtitle}
          action={
            activeRoleLabel ? (
              <Tag variant="match" size="sm">
                {locale === "en"
                  ? `Highlighting ${activeRoleLabel}`
                  : `ไฮไลต์ตำแหน่ง ${activeRoleLabel}`}
              </Tag>
            ) : undefined
          }
        />

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => {
            const catName = localize(
              cat as unknown as Record<string, unknown>,
              "name",
              locale
            );

            return (
              <Card key={cat.id} className="min-w-0 space-y-5 p-6">
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-pill bg-primary/70"
                    aria-hidden="true"
                  />
                  <h3 className="font-display text-lead font-semibold text-fg">
                    {catName}
                  </h3>
                </div>

                <div className="flex flex-wrap gap-2">
                  {cat.skills.map((skill) => {
                    const isMatch = activeRole
                      ? skill.roles.includes(activeRole)
                      : false;

                    return (
                      <span
                        key={skill.id}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-pill border px-3 py-1.5 text-small font-medium transition-colors duration-(--duration-fast)",
                          isMatch
                            ? "border-border-strong bg-match-soft text-fg"
                            : activeRole
                              ? "border-border bg-surface-muted/60 text-fg-muted"
                              : "border-border bg-surface-muted text-fg"
                        )}
                      >
                        <span>{skill.name}</span>
                        {isMatch && activeRoleLabel && (
                          <span className="rounded-pill bg-match px-1.5 py-0.5 text-caption font-semibold leading-none text-match-fg">
                            {locale === "en" ? "Match" : "ตรง"}
                          </span>
                        )}
                      </span>
                    );
                  })}
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
