"use client";

import type { Skill, SkillCategory } from "@prisma/client";
import { Workflow } from "lucide-react";
import {
  siDocker,
  siFigma,
  siGit,
  siGithub,
  siGraphql,
  siJavascript,
  siLinux,
  siMongodb,
  siNextdotjs,
  siNodedotjs,
  siNotion,
  siPostgresql,
  siPrisma,
  siPython,
  siReact,
  siRedis,
  siSourcetree,
  siTailwindcss,
  siTypescript,
  siVercel,
  siZod,
  type SimpleIcon,
} from "simple-icons";
import { HIRING_ROLE_LABELS, type HiringRole } from "@/lib/hiring-lens";
import { getDictionary, type Locale } from "@/lib/i18n";
import { useOptionalLocale } from "@/components/providers/locale-provider";
import { useOptionalHiringLens } from "@/components/public/hiring-lens-provider";
import { cn } from "@/lib/utils";

type CategoryWithSkills = SkillCategory & { skills: Skill[] };

interface BrandEntry {
  key: string;
  label: string;
  match: string[];
  icon?: SimpleIcon;
  monochrome?: boolean;
}

const BRAND_ENTRIES: BrandEntry[] = [
  { key: "typescript", label: "TypeScript", match: ["typescript"], icon: siTypescript },
  { key: "javascript", label: "JavaScript", match: ["javascript"], icon: siJavascript },
  { key: "react-native", label: "React Native", match: ["react native"], icon: siReact },
  { key: "react", label: "React", match: ["react.js", "react"], icon: siReact },
  { key: "nextjs", label: "Next.js", match: ["next.js", "nextjs"], icon: siNextdotjs, monochrome: true },
  { key: "tailwind", label: "Tailwind CSS", match: ["tailwind"], icon: siTailwindcss },
  { key: "nodejs", label: "Node.js", match: ["node.js", "nodejs"], icon: siNodedotjs },
  { key: "prisma", label: "Prisma", match: ["prisma"], icon: siPrisma, monochrome: true },
  { key: "postgresql", label: "PostgreSQL", match: ["postgres"], icon: siPostgresql },
  { key: "zod", label: "Zod", match: ["zod"], icon: siZod },
  { key: "git", label: "Git", match: ["git,", "git "], icon: siGit },
  { key: "github", label: "GitHub", match: ["github"], icon: siGithub, monochrome: true },
  { key: "sourcetree", label: "SourceTree", match: ["sourcetree"], icon: siSourcetree },
  { key: "azure-devops", label: "Azure DevOps", match: ["azure devops", "azure"] },
  { key: "docker", label: "Docker", match: ["docker"], icon: siDocker },
  { key: "vercel", label: "Vercel", match: ["vercel"], icon: siVercel, monochrome: true },
  { key: "notion", label: "Notion", match: ["notion"], icon: siNotion, monochrome: true },
  { key: "python", label: "Python", match: ["python"], icon: siPython },
  { key: "mongodb", label: "MongoDB", match: ["mongo"], icon: siMongodb },
  { key: "redis", label: "Redis", match: ["redis"], icon: siRedis },
  { key: "graphql", label: "GraphQL", match: ["graphql"], icon: siGraphql },
  { key: "figma", label: "Figma", match: ["figma"], icon: siFigma },
  { key: "linux", label: "Linux", match: ["linux"], icon: siLinux, monochrome: true },
];

interface MarqueeSkillItem {
  id: string;
  label: string;
  roles: string[];
  icon?: SimpleIcon;
  monochrome?: boolean;
}

function buildMarqueeItems(skills: Skill[]): MarqueeSkillItem[] {
  const seen = new Set<string>();
  const items: MarqueeSkillItem[] = [];

  for (const skill of skills) {
    const lower = skill.name.toLowerCase();
    let matchedAny = false;

    for (const brand of BRAND_ENTRIES) {
      // Avoid matching plain "react" when the skill is specifically "React Native".
      if (brand.key === "react" && lower.includes("react native")) {
        const withoutNative = lower.replace(/react native/g, "");
        if (!withoutNative.includes("react")) continue;
      }

      if (brand.match.some((m) => lower.includes(m))) {
        matchedAny = true;
        if (!seen.has(brand.key)) {
          seen.add(brand.key);
          items.push({
            id: brand.key,
            label: brand.label,
            roles: skill.roles,
            icon: brand.icon,
            monochrome: brand.monochrome,
          });
        }
      }
    }

    if (!matchedAny) {
      const fallbackKey = `skill-${skill.id}`;
      if (!seen.has(fallbackKey)) {
        seen.add(fallbackKey);
        items.push({
          id: fallbackKey,
          label: skill.name,
          roles: skill.roles,
        });
      }
    }
  }

  return items;
}

function TechIcon({
  icon,
  monochrome,
  className,
}: {
  icon?: SimpleIcon;
  monochrome?: boolean;
  className?: string;
}) {
  if (!icon) {
    return <Workflow className={cn("h-5 w-5 text-primary", className)} aria-hidden="true" />;
  }

  return (
    <svg
      role="img"
      viewBox="0 0 24 24"
      className={cn("h-5 w-5 shrink-0", monochrome && "text-fg", className)}
      style={monochrome ? undefined : { fill: `#${icon.hex}` }}
      fill={monochrome ? "currentColor" : undefined}
      aria-hidden="true"
    >
      <path d={icon.path} />
    </svg>
  );
}

const MIN_GROUP_ITEMS = 12;

export function SkillsSection({
  categories,
  locale: initialLocale,
  activeRole: initialActiveRole,
}: {
  categories: CategoryWithSkills[];
  locale: Locale;
  activeRole: HiringRole | null;
}) {
  const locale = useOptionalLocale()?.locale ?? initialLocale;
  const lensCtx = useOptionalHiringLens();
  const activeRole = lensCtx ? lensCtx.activeRole : initialActiveRole;
  const allSkills = categories.flatMap((cat) => cat.skills);
  const allItems = buildMarqueeItems(allSkills);
  if (allItems.length === 0) return null;

  const filteredItems = activeRole
    ? allItems.filter((item) => item.roles.includes(activeRole))
    : allItems;
  const displayItems = filteredItems.length > 0 ? filteredItems : allItems;

  // Pad short filtered lists so each marquee group stays wider than the viewport.
  const groupItems: MarqueeSkillItem[] = [];
  while (groupItems.length < MIN_GROUP_ITEMS) {
    groupItems.push(...displayItems);
  }

  const t = getDictionary(locale);
  const activeRoleLabel = activeRole
    ? HIRING_ROLE_LABELS[activeRole][locale]
    : null;

  const renderGroup = (prefix: string) =>
    groupItems.map((item, idx) => (
      <div
        key={`${prefix}-${idx}-${item.id}`}
        title={item.label}
        aria-hidden={prefix === "a" && idx >= displayItems.length ? true : undefined}
        className="mr-8 inline-flex shrink-0 items-center gap-2.5 rounded-pill px-3.5 py-2 text-small font-medium whitespace-nowrap text-fg-muted transition-all duration-(--duration-fast) ease-emphasized hover:scale-105 hover:text-fg sm:mr-10"
      >
        <TechIcon icon={item.icon} monochrome={item.monochrome} />
        <span>{item.label}</span>
      </div>
    ));

  return (
    <section
      id="skills"
      className="overflow-hidden border-b border-border bg-canvas py-10 sm:py-12"
    >
      <div className="mx-auto mb-5 flex max-w-6xl items-center justify-center gap-3 px-4 text-center sm:px-6">
        <p className="text-caption font-semibold uppercase tracking-wider text-fg-muted">
          {t.sections.skillsTitle}
        </p>
        {activeRoleLabel && (
          <span className="rounded-pill bg-match px-2.5 py-0.5 text-caption font-semibold text-match-fg">
            {activeRoleLabel} · {displayItems.length}
          </span>
        )}
      </div>

      <div
        key={activeRole ?? "all"}
        className="skills-marquee-mask flex w-full overflow-hidden py-1"
      >
        <div className="skills-marquee-group">{renderGroup("a")}</div>
        <div aria-hidden="true" className="skills-marquee-group">
          {renderGroup("b")}
        </div>
      </div>
    </section>
  );
}
