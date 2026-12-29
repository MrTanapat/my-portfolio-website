"use client";

import * as React from "react";
import { ArrowRight, CheckCircle2, MapPin } from "lucide-react";
import { type HiringRole } from "@/lib/hiring-lens";
import { getDictionary, localize, type Locale } from "@/lib/i18n";
import { ResumeDownloadButton } from "@/components/public/analytics-beacon";
import { useOptionalLocale } from "@/components/providers/locale-provider";
import { useOptionalHiringLens } from "@/components/public/hiring-lens-provider";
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
  locale: initialLocale,
  roleLenses,
  activeRole: initialActiveRole,
  fullName: fallbackFullName,
  fullNameTh,
  fullNameEn,
  defaultHeadline: fallbackHeadline,
  headlineTh,
  headlineEn,
  defaultSubheadline: fallbackSubheadline,
  subheadlineTh,
  subheadlineEn,
  location: fallbackLocation,
  locationTh,
  locationEn,
  resumeUrl,
  openToWork,
  openToWorkText: fallbackOpenToWorkText,
  openToWorkTextTh,
  openToWorkTextEn,
  yearsExperience,
  projectCount,
  allSkillRoleLists,
  allProjectRoleLists,
  showSkills,
  showProjects,
  showContact,
}: {
  locale: Locale;
  roleLenses: RoleLensItem[];
  activeRole: HiringRole | null;
  fullName?: string;
  fullNameTh?: string | null;
  fullNameEn?: string | null;
  defaultHeadline?: string;
  headlineTh?: string | null;
  headlineEn?: string | null;
  defaultSubheadline?: string;
  subheadlineTh?: string | null;
  subheadlineEn?: string | null;
  bio?: string;
  location?: string;
  locationTh?: string | null;
  locationEn?: string | null;
  avatarUrl?: string | null;
  resumeUrl?: string | null;
  openToWork: boolean;
  openToWorkText?: string;
  openToWorkTextTh?: string | null;
  openToWorkTextEn?: string | null;
  yearsExperience?: string | null;
  focusStack?: string[];
  projectCount: number;
  allSkillRoleLists: string[][];
  allProjectRoleLists: string[][];
  showSkills: boolean;
  showProjects: boolean;
  showContact: boolean;
}) {
  const locale = useOptionalLocale()?.locale ?? initialLocale;
  const fullName =
    (locale === "en" ? fullNameEn || fullNameTh : fullNameTh || fullNameEn) ||
    fallbackFullName ||
    "Tanapat Nukool";
  const defaultHeadline =
    (locale === "en" ? headlineEn || headlineTh : headlineTh || headlineEn) ||
    fallbackHeadline ||
    "Software Engineer";
  const defaultSubheadline =
    (locale === "en"
      ? subheadlineEn || subheadlineTh
      : subheadlineTh || subheadlineEn) ||
    fallbackSubheadline ||
    "";
  const location =
    (locale === "en" ? locationEn || locationTh : locationTh || locationEn) ||
    fallbackLocation ||
    "";
  const openToWorkText =
    (locale === "en"
      ? openToWorkTextEn || openToWorkTextTh
      : openToWorkTextTh || openToWorkTextEn) ||
    fallbackOpenToWorkText ||
    (locale === "en"
      ? "Open to Software Engineer Opportunities"
      : "เปิดรับโอกาส Software Engineer");
  const lensCtx = useOptionalHiringLens();
  const activeRole = lensCtx ? lensCtx.activeRole : initialActiveRole;
  const sectionRef = React.useRef<HTMLElement>(null);
  const t = getDictionary(locale);

  const matchedSkillCount = activeRole
    ? allSkillRoleLists.filter((roles) => roles.includes(activeRole)).length
    : allSkillRoleLists.length;

  const matchedProjectCount = activeRole
    ? allProjectRoleLists.filter((roles) => roles.includes(activeRole)).length
    : allProjectRoleLists.length;

  React.useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) return;

    let rafId = 0;
    let targetX = el.clientWidth * 0.5;
    let targetY = el.clientHeight * 0.35;
    let currentX = targetX;
    let currentY = targetY;

    const animate = () => {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      el.style.setProperty("--mx", `${currentX}px`);
      el.style.setProperty("--my", `${currentY}px`);

      if (
        Math.abs(targetX - currentX) > 0.5 ||
        Math.abs(targetY - currentY) > 0.5
      ) {
        rafId = window.requestAnimationFrame(animate);
      } else {
        rafId = 0;
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = el.getBoundingClientRect();
      targetX = e.clientX - rect.left;
      targetY = e.clientY - rect.top;
      if (!rafId) rafId = window.requestAnimationFrame(animate);
    };

    const handlePointerLeave = () => {
      targetX = el.clientWidth * 0.5;
      targetY = el.clientHeight * 0.35;
      if (!rafId) rafId = window.requestAnimationFrame(animate);
    };

    el.addEventListener("pointermove", handlePointerMove, { passive: true });
    el.addEventListener("pointerleave", handlePointerLeave, { passive: true });
    return () => {
      el.removeEventListener("pointermove", handlePointerMove);
      el.removeEventListener("pointerleave", handlePointerLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const activeLens = activeRole
    ? roleLenses.find((l) => l.role === activeRole) ?? null
    : null;

  const activeLensRec = activeLens as unknown as
    | Record<string, unknown>
    | null;

  const displayedHeadline = activeLensRec
    ? localize(activeLensRec, "headline", locale) || defaultHeadline
    : defaultHeadline;

  const displayedSummary = activeLensRec
    ? localize(activeLensRec, "summary", locale) || defaultSubheadline
    : defaultSubheadline;

  const handleSelectRole = (role: HiringRole) => {
    const nextRole = activeRole === role ? null : role;
    lensCtx?.setActiveRole(nextRole);
  };

  const handleClearRole = () => {
    lensCtx?.setActiveRole(null);
  };

  const lensPrompt =
    locale === "en"
      ? "Which role are you hiring for?"
      : "คุณกำลังหาตำแหน่งอะไร?";

  const allLabel = locale === "en" ? "Overview" : "ทั้งหมด";

  return (
    <section
      ref={sectionRef}
      id="about"
      className="hero-interactive relative flex min-h-[calc(100svh-var(--nav-height))] items-center overflow-hidden border-b border-border bg-surface py-8 sm:min-h-0 sm:py-24 lg:py-36"
    >
      {/* Interactive Mouse-Following Background Layers */}
      <div
        aria-hidden="true"
        className="hero-dot-grid-base pointer-events-none absolute inset-0"
      />
      <div
        aria-hidden="true"
        className="hero-dot-grid pointer-events-none absolute inset-0"
      />
      <div
        aria-hidden="true"
        className="hero-spotlight pointer-events-none absolute inset-0"
      />

      <div className="relative mx-auto w-full max-w-3xl px-4 text-center sm:px-6">
        <div className="flex flex-col items-center space-y-5 sm:space-y-8">
          {openToWork && (
            <div className="inline-flex max-w-full items-center gap-2 rounded-pill border border-success/25 bg-success-soft px-3 py-1 text-caption font-semibold text-success sm:px-3.5 sm:py-1.5">
              <span
                className="h-2 w-2 shrink-0 rounded-pill bg-success"
                aria-hidden="true"
              />
              <span className="truncate">{openToWorkText}</span>
            </div>
          )}

          {/* Dynamic Headline & Summary (announced via aria-live) */}
          <div aria-live="polite" aria-atomic="true" className="space-y-2 sm:space-y-3">
            <p className="text-caption font-semibold uppercase tracking-wider text-primary">
              {fullName}
            </p>
            <h1 className="font-display text-h2 font-bold leading-tight tracking-tight text-fg sm:text-h1 lg:text-display">
              {displayedHeadline}
            </h1>
            {displayedSummary && (
              <p className="mx-auto line-clamp-2 max-w-[48ch] text-small leading-relaxed text-fg-muted sm:pt-1 sm:text-body">
                {displayedSummary}
              </p>
            )}
          </div>

          {/* Hiring Lens Role Selector (compact, accessible label) */}
          <div className="flex flex-col items-center gap-2.5 sm:gap-3">
            <p id="hiring-lens-label" className="sr-only">
              {lensPrompt}
            </p>
            <div
              role="group"
              aria-labelledby="hiring-lens-label"
              className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2"
            >
              <button
                type="button"
                aria-pressed={activeRole === null}
                onClick={handleClearRole}
                className={cn(
                  "inline-flex min-h-9 cursor-pointer items-center rounded-pill border px-3 text-caption font-medium transition-all duration-(--duration-fast) ease-emphasized hover:-translate-y-px active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:min-h-(--chip-height) sm:px-(--chip-padding-x) sm:text-small",
                  activeRole === null
                    ? "border-primary bg-primary-soft text-primary-soft-fg"
                    : "border-border-strong bg-surface/80 text-fg-muted hover:bg-surface-muted hover:text-fg"
                )}
              >
                {allLabel}
              </button>
              {roleLenses.map((lens) => {
                const isActive = activeRole === lens.role;
                const label =
                  localize(
                    lens as unknown as Record<string, unknown>,
                    "label",
                    locale
                  ) || lens.role;
                return (
                  <button
                    key={lens.role}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleSelectRole(lens.role)}
                    className={cn(
                      "inline-flex min-h-9 cursor-pointer items-center rounded-pill border px-3 text-caption font-semibold transition-all duration-(--duration-fast) ease-emphasized hover:-translate-y-px active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:min-h-(--chip-height) sm:px-(--chip-padding-x) sm:text-small",
                      isActive
                        ? "border-transparent bg-match text-match-fg"
                        : "border-border-strong bg-surface/80 text-fg hover:bg-surface-muted"
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {activeLens && (showSkills || showProjects) && (
              <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-caption font-medium text-fg-muted">
                {showSkills && (
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2
                      className="h-3.5 w-3.5 shrink-0 text-success"
                      aria-hidden="true"
                    />
                    {locale === "en"
                      ? `${matchedSkillCount} matching skills`
                      : `${matchedSkillCount} ทักษะตรง`}
                  </span>
                )}
                {showProjects && (
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2
                      className="h-3.5 w-3.5 shrink-0 text-success"
                      aria-hidden="true"
                    />
                    {locale === "en"
                      ? `${matchedProjectCount} matching projects`
                      : `${matchedProjectCount} โปรเจกต์ตรง`}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Primary CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 sm:pt-1">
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
                  "inline-flex h-10 items-center justify-center rounded-control border px-4 text-caption font-semibold transition-all duration-(--duration-fast) ease-emphasized hover:-translate-y-px active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:h-(--button-height-lg) sm:px-6 sm:text-small",
                  resumeUrl
                    ? "border-border-strong bg-surface/80 text-fg hover:bg-surface-muted"
                    : "border-transparent bg-primary-solid text-primary-solid-fg shadow-raised hover:bg-primary-solid-hover"
                )}
              >
                {t.hero.contactMe}
              </a>
            )}

            {showProjects && (
              <a
                href="#projects"
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-control px-3 text-caption font-semibold text-primary transition-colors duration-(--duration-fast) hover:bg-primary-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:h-(--button-height-lg) sm:px-4 sm:text-small"
              >
                {t.hero.viewProjects}
                <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
              </a>
            )}
          </div>

          {/* Quiet Inline Meta Strip */}
          {(yearsExperience || projectCount > 0 || location) && (
            <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-caption text-fg-muted sm:gap-x-3 sm:pt-2">
              {yearsExperience && (
                <span>
                  {yearsExperience} {t.hero.yearsExp}
                </span>
              )}
              {yearsExperience && projectCount > 0 && (
                <span aria-hidden="true">·</span>
              )}
              {projectCount > 0 && (
                <span>
                  {projectCount} {t.hero.projectsBuilt}
                </span>
              )}
              {(yearsExperience || projectCount > 0) && location && (
                <span aria-hidden="true">·</span>
              )}
              {location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {location}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
