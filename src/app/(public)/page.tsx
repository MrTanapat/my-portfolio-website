import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  getCachedHomeData,
  getCachedRoleLenses,
  getPublicSiteContext,
} from "@/lib/public-data";
import { isHiringRole, type HiringRole } from "@/lib/hiring-lens";
import { getDictionary, localize } from "@/lib/i18n";
import { AnalyticsBeacon } from "@/components/public/analytics-beacon";
import { ContactSection } from "@/components/public/contact-section";
import { HiringLensProvider } from "@/components/public/hiring-lens-provider";
import { ProjectsShowcase } from "@/components/public/projects-showcase";
import { HeroLensSection } from "@/components/public/sections/hero-lens-section";
import { SkillsSection } from "@/components/public/sections/skills-section";
import { ExperienceSection } from "@/components/public/sections/experience-section";
import { CertificatesSection } from "@/components/public/sections/certificates-section";
import { BlogSection } from "@/components/public/sections/blog-section";
import { SectionHeader } from "@/components/ui/primitives";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const [{ locale, profile, sectionVisibility }, params, roleLenses] =
    await Promise.all([
      getPublicSiteContext(),
      searchParams,
      getCachedRoleLenses(),
    ]);
  const t = getDictionary(locale);

  const activeRole: HiringRole | null =
    params.role && isHiringRole(params.role) ? params.role : null;

  const { skillCategories, experiences, projects, certificates, blogPosts } =
    await getCachedHomeData(sectionVisibility);

  const profRecord = profile as unknown as Record<string, unknown>;
  const fullName = localize(profRecord, "fullName", locale) || "Tanapat Nukool";
  const headline =
    localize(profRecord, "headline", locale) || "Software Engineer";
  const subheadline = localize(profRecord, "subheadline", locale);
  const bio = localize(profRecord, "bio", locale);
  const location = localize(profRecord, "location", locale);
  const openToWorkText =
    localize(profRecord, "openToWorkText", locale) ||
    (locale === "en"
      ? "Open to Software Engineer Opportunities"
      : "เปิดรับโอกาส Software Engineer");
  const socialLinks = (profile?.socialLinks ?? {}) as Record<string, string>;

  const allSkillRoleLists = skillCategories.flatMap((cat) =>
    cat.skills.map((s) => s.roles)
  );
  const allProjectRoleLists = projects.map((p) => p.roles);

  return (
    <HiringLensProvider initialRole={activeRole}>
      <div>
        <AnalyticsBeacon eventType="PAGE_VIEW" path="/" />

        <HeroLensSection
          locale={locale}
          roleLenses={roleLenses}
          activeRole={activeRole}
          fullName={fullName}
          defaultHeadline={headline}
          defaultSubheadline={subheadline}
          bio={bio}
          location={location}
          avatarUrl={profile?.avatarUrl}
          resumeUrl={profile?.resumeUrl}
          openToWork={profile?.openToWork ?? false}
          openToWorkText={openToWorkText}
          yearsExperience={profile?.yearsExperience}
          focusStack={profile?.focusStack ?? []}
          projectCount={projects.length}
          allSkillRoleLists={allSkillRoleLists}
          allProjectRoleLists={allProjectRoleLists}
          showSkills={sectionVisibility.skills}
          showProjects={sectionVisibility.projects}
          showContact={sectionVisibility.contact}
        />

        {sectionVisibility.skills && (
          <SkillsSection
            categories={skillCategories}
            locale={locale}
            activeRole={activeRole}
          />
        )}

        {sectionVisibility.experience && (
          <ExperienceSection
            experiences={experiences}
            locale={locale}
            activeRole={activeRole}
          />
        )}

        {sectionVisibility.projects && projects.length > 0 && (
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
                maxItems={3}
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
        )}

        {sectionVisibility.certificates && (
          <CertificatesSection certificates={certificates} locale={locale} />
        )}

        {sectionVisibility.blog && (
          <BlogSection posts={blogPosts} locale={locale} />
        )}

        {sectionVisibility.contact && (
          <ContactSection
            locale={locale}
            email={profile?.email || "tan.tanapat2002@gmail.com"}
            phone={profile?.phone}
            location={location}
            socialLinks={socialLinks}
          />
        )}
      </div>
    </HiringLensProvider>
  );
}
