import {
  getCachedHomeData,
  getCachedRoleLenses,
  getPublicSiteContext,
} from "@/lib/public-data";
import { isHiringRole, type HiringRole } from "@/lib/hiring-lens";
import { AnalyticsBeacon } from "@/components/public/analytics-beacon";
import { ContactSection } from "@/components/public/contact-section";
import { HiringLensProvider } from "@/components/public/hiring-lens-provider";
import { HeroLensSection } from "@/components/public/sections/hero-lens-section";
import { ProjectsSection } from "@/components/public/sections/projects-section";
import { SkillsSection } from "@/components/public/sections/skills-section";
import { ExperienceSection } from "@/components/public/sections/experience-section";
import { CertificatesSection } from "@/components/public/sections/certificates-section";
import { BlogSection } from "@/components/public/sections/blog-section";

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

  const activeRole: HiringRole | null =
    params.role && isHiringRole(params.role) ? params.role : null;

  const { skillCategories, experiences, projects, certificates, blogPosts } =
    await getCachedHomeData(sectionVisibility);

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
          fullNameTh={profile?.fullNameTh}
          fullNameEn={profile?.fullNameEn}
          headlineTh={profile?.headlineTh}
          headlineEn={profile?.headlineEn}
          subheadlineTh={profile?.subheadlineTh}
          subheadlineEn={profile?.subheadlineEn}
          locationTh={profile?.locationTh}
          locationEn={profile?.locationEn}
          avatarUrl={profile?.avatarUrl}
          resumeUrl={profile?.resumeUrl}
          openToWork={profile?.openToWork ?? false}
          openToWorkTextTh={profile?.openToWorkTextTh}
          openToWorkTextEn={profile?.openToWorkTextEn}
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
          <ProjectsSection
            projects={projects}
            locale={locale}
            activeRole={activeRole}
            maxItems={3}
          />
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
            locationTh={profile?.locationTh}
            locationEn={profile?.locationEn}
            socialLinks={socialLinks}
          />
        )}
      </div>
    </HiringLensProvider>
  );
}
