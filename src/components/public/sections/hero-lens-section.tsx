"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, MapPin } from "lucide-react";
import { type HiringRole } from "@/lib/hiring-lens";
import { getDictionary, type Locale } from "@/lib/i18n";
import { ResumeDownloadButton } from "@/components/public/analytics-beacon";
import { Card } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

export interface RoleLensItem {
  role: HiringRole;
  labelTh: string;
  labelEn: string;
  headlineTh: string;
  headlineEn: string;
  summaryTh: string;
  summaryEn: string;
}

export function HeroLensSection({
  locale,
  roleLenses,
  activeRole,
  fullName,
  defaultHeadline,
  defaultSubheadline,
  bio,
  location,
  avatarUrl,
  resumeUrl,
  openToWork,
  openToWorkText,
  yearsExperience,
  focusStack,
  projectCount,
  matchedProjectCount,
  matchedSkillCount,
  showSkills,
  showProjects,
  showContact,
}: {
  locale: Locale;
  roleLenses: RoleLensItem[];
  activeRole: HiringRole | null;
  fullName: string;
  defaultHeadline: string;
  defaultSubheadline: string;
  bio: string;
  location: string;
  avatarUrl?: string | null;
  resumeUrl?: string | null;
  openToWork: boolean;
  openToWorkText: string;
  yearsExperience?: string | null;
  focusStack: string[];
  projectCount: number;
  matchedProjectCount: number;
  matchedSkillCount: number;
  showSkills: boolean;
  showProjects: boolean;
  showContact: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();
  const t = getDictionary(locale);

  const activeLens = activeRole
    ? roleLenses.find((l) => l.role === activeRole) ?? null
    : null;

  const displayedHeadline = activeLens
    ? locale === "en"
      ? activeLens.headlineEn
      : activeLens.headlineTh
    : defaultHeadline;

  const displayedSummary = activeLens
    ? locale === "en"
      ? activeLens.summaryEn
      : activeLens.summaryTh
    : defaultSubheadline;

  const activeLabel = activeLens
    ? locale === "en"
      ? activeLens.labelEn
      : activeLens.labelTh
    : null;

  const stackSummary =
    focusStack.length >= 2
      ? `${focusStack[0]} · ${focusStack[1]}`
      : focusStack[0] || "—";

  const handleSelectRole = (role: HiringRole) => {
    const nextUrl = activeRole === role ? "/" : `/?role=${role}`;
    startTransition(() => {
      router.replace(nextUrl, { scroll: false });
    });
  };

  const handleClearRole = () => {
    startTransition(() => {
      router.replace("/", { scroll: false });
    });
  };

  const lensPrompt =
    locale === "en"
      ? "Which role are you hiring for?"
      : "คุณกำลังหาตำแหน่งอะไร?";

  const allLabel = locale === "en" ? "Overview" : "ทั้งหมด";

  return (
    <section
      id="about"
      className="border-b border-border bg-surface py-12 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Hiring Lens + Value Prop */}
          <div className="min-w-0 space-y-6 lg:col-span-7">
            {openToWork && (
              <div className="inline-flex max-w-full items-center gap-2 rounded-pill border border-success/25 bg-success-soft px-3.5 py-1.5 text-caption font-semibold text-success">
                <span className="h-2 w-2 shrink-0 rounded-pill bg-success" aria-hidden="true" />
                <span className="truncate">{openToWorkText}</span>
              </div>
            )}

            {/* Signature Element: Hiring Lens Role Selector */}
            <div className="space-y-2.5">
              <p id="hiring-lens-label" className="text-small font-semibold text-fg-muted">
                {lensPrompt}
              </p>
              <div
                role="group"
                aria-labelledby="hiring-lens-label"
                className={cn(
                  "flex flex-wrap gap-2 transition-opacity duration-(--duration-fast)",
                  isPending && "opacity-70"
                )}
              >
                <button
                  type="button"
                  aria-pressed={activeRole === null}
                  onClick={handleClearRole}
                  className={cn(
                    "inline-flex min-h-11 cursor-pointer items-center rounded-pill border px-4 text-small font-medium transition-colors duration-(--duration-fast) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:min-h-(--chip-height) sm:px-(--chip-padding-x)",
                    activeRole === null
                      ? "border-primary bg-primary-soft text-primary-soft-fg"
                      : "border-border-strong bg-surface text-fg-muted hover:bg-surface-muted hover:text-fg"
                  )}
                >
                  {allLabel}
                </button>
                {roleLenses.map((lens) => {
                  const isActive = activeRole === lens.role;
                  const label = locale === "en" ? lens.labelEn : lens.labelTh;
                  return (
                    <button
                      key={lens.role}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handleSelectRole(lens.role)}
                      className={cn(
                        "inline-flex min-h-11 cursor-pointer items-center rounded-pill border px-4 text-small font-semibold transition-colors duration-(--duration-fast) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:min-h-(--chip-height) sm:px-(--chip-padding-x)",
                        isActive
                          ? "border-transparent bg-match text-match-fg"
                          : "border-border-strong bg-surface text-fg hover:bg-surface-muted"
                      )}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dynamic Headline & Summary (announced via aria-live) */}
            <div aria-live="polite" aria-atomic="true" className="space-y-3">
              <p className="text-caption font-semibold uppercase tracking-wider text-primary">
                {fullName}
              </p>
              <h1 className="max-w-(--container-content) font-display text-h1 font-bold tracking-tight text-fg">
                {displayedHeadline}
              </h1>
              {displayedSummary && (
                <p className="max-w-(--container-content) text-body text-fg-muted">
                  {displayedSummary}
                </p>
              )}
            </div>

            {/* Fit Summary Box (shown when a role is active and at least one metric is visible) */}
            {activeLens && activeLabel && (showSkills || showProjects || yearsExperience) && (
              <div className="rounded-panel border border-border bg-canvas p-4 sm:p-5">
                <p className="mb-2.5 text-caption font-semibold text-fg-muted">
                  {locale === "en"
                    ? `Fit summary for ${activeLabel}`
                    : `สรุปความตรงตำแหน่ง ${activeLabel}`}
                </p>
                <div className="flex flex-wrap gap-x-5 gap-y-2 text-small font-medium text-fg">
                  {showSkills && (
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                      {locale === "en"
                        ? `${matchedSkillCount} matching skills`
                        : `${matchedSkillCount} ทักษะตรงตำแหน่ง`}
                    </span>
                  )}
                  {showProjects && (
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                      {locale === "en"
                        ? `${matchedProjectCount} matching projects`
                        : `${matchedProjectCount} โปรเจกต์ตรงตำแหน่ง`}
                    </span>
                  )}
                  {yearsExperience && (
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                      {locale === "en"
                        ? `${yearsExperience} yrs experience`
                        : `ประสบการณ์ ${yearsExperience} ปี`}
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Primary CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {resumeUrl && (
                <ResumeDownloadButton
                  resumeUrl={resumeUrl}
                  label={t.hero.downloadResume}
                />
              )}

              {showContact && (
                <a
                  href="#contact"
                  className={cn(
                    "inline-flex h-(--button-height-lg) items-center justify-center rounded-control border px-6 text-small font-semibold transition-colors duration-(--duration-fast) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
                    resumeUrl
                      ? "border-border-strong bg-surface text-fg hover:bg-surface-muted"
                      : "border-transparent bg-primary text-primary-fg shadow-raised hover:bg-primary-hover"
                  )}
                >
                  {t.hero.contactMe}
                </a>
              )}

              {showProjects && (
                <a
                  href={activeRole ? `/?role=${activeRole}#projects` : "#projects"}
                  className="inline-flex h-(--button-height-lg) items-center justify-center gap-1.5 rounded-control px-4 text-small font-semibold text-primary transition-colors duration-(--duration-fast) hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                >
                  {t.hero.viewProjects}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
            </div>

            {bio && !activeLens && (
              <p className="max-w-(--container-content) whitespace-pre-line border-t border-border pt-5 text-small text-fg-muted">
                {bio}
              </p>
            )}
          </div>

          {/* Right Column: Portrait & Key Facts */}
          <div className="min-w-0 lg:col-span-5">
            <Card className="space-y-5 bg-canvas p-(--panel-padding)">
              <div className="relative mx-auto aspect-square w-full max-w-[280px] overflow-hidden rounded-panel border border-border bg-surface-muted">
                {avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={avatarUrl}
                    alt={fullName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center font-display text-h1 font-bold text-fg-muted">
                    TN
                  </div>
                )}
              </div>

              <div className="grid grid-cols-3 divide-x divide-border text-center">
                <div className="px-2">
                  <p className="font-display text-h3 font-bold text-fg">
                    {yearsExperience || "—"}
                  </p>
                  <p className="text-caption text-fg-muted">{t.hero.yearsExp}</p>
                </div>
                <div className="px-2">
                  <p className="font-display text-h3 font-bold text-fg">
                    {projectCount}
                  </p>
                  <p className="text-caption text-fg-muted">
                    {t.hero.projectsBuilt}
                  </p>
                </div>
                <div className="min-w-0 px-2">
                  <p className="truncate pt-1.5 text-small font-bold text-primary">
                    {stackSummary}
                  </p>
                  <p className="text-caption text-fg-muted">{t.hero.techFocus}</p>
                </div>
              </div>

              {location && (
                <div className="flex items-center justify-center gap-1.5 text-caption text-fg-muted">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                  <span>{location}</span>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
