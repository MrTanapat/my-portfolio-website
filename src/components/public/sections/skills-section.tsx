import type { Skill, SkillCategory } from "@prisma/client";
import {
  getCategoryColorClass,
  HIRING_ROLE_LABELS,
  type HiringRole,
} from "@/lib/hiring-lens";
import { getDictionary, localize, type Locale } from "@/lib/i18n";
import { Badge, Card, SectionHeader, Tag } from "@/components/ui/primitives";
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
    <section id="skills" className="border-b border-border py-(--spacing-section)">
      <div className="mx-auto max-w-6xl space-y-10 px-4 sm:px-6">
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

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => {
            const catName = localize(
              cat as unknown as Record<string, unknown>,
              "name",
              locale
            );

            return (
              <Card key={cat.id} className="min-w-0 space-y-5 p-(--panel-padding)">
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "h-3.5 w-3.5 shrink-0 rounded-pill",
                      getCategoryColorClass(cat.color)
                    )}
                    aria-hidden="true"
                  />
                  <h3 className="font-display text-lead font-semibold text-fg">
                    {catName}
                  </h3>
                </div>

                <div className="space-y-2.5">
                  {cat.skills.map((skill) => {
                    const isMatch = activeRole
                      ? skill.roles.includes(activeRole)
                      : false;

                    return (
                      <div
                        key={skill.id}
                        className={cn(
                          "flex flex-wrap items-center justify-between gap-2 rounded-control border px-3.5 py-2.5 transition-colors duration-(--duration-fast)",
                          isMatch
                            ? "border-border-strong bg-match-soft text-fg"
                            : activeRole
                              ? "border-transparent bg-surface-muted/70 text-fg-muted"
                              : "border-transparent bg-surface-muted text-fg"
                        )}
                      >
                        <span className="min-w-0 text-small font-medium">
                          {skill.name}
                        </span>
                        <div className="flex shrink-0 items-center gap-1.5">
                          {isMatch && activeRoleLabel && (
                            <Tag variant="match" size="sm">
                              {locale === "en" ? "Match" : "ตรง"}
                            </Tag>
                          )}
                          {skill.badge && (
                            <Badge variant="outline">{skill.badge}</Badge>
                          )}
                        </div>
                      </div>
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
