import { cookies } from "next/headers";
import { unstable_cache } from "next/cache";
import { ContentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  DEFAULT_ROLE_LENSES,
  isHiringRole,
  type HiringRole,
} from "@/lib/hiring-lens";
import { LOCALE_COOKIE_NAME, type Locale } from "@/lib/i18n";

export const PUBLIC_CACHE_TAG = "public-data";

export interface SectionVisibility {
  skills: boolean;
  experience: boolean;
  projects: boolean;
  certificates: boolean;
  blog: boolean;
  contact: boolean;
}

const getCachedSiteContextData = unstable_cache(
  async () => {
    const [config, profile] = await Promise.all([
      prisma.siteConfig.findUnique({
        where: { id: "default" },
        select: {
          id: true,
          maintenanceMode: true,
          maintenanceMessageTh: true,
          maintenanceMessageEn: true,
          defaultLocale: true,
          defaultTheme: true,
          sectionVisibility: true,
          seoDefaults: true,
          enableVisitorTracking: true,
        },
      }),
      prisma.profile.findUnique({ where: { id: "default" } }),
    ]);
    return { config, profile };
  },
  ["public-site-context"],
  { revalidate: 60, tags: [PUBLIC_CACHE_TAG] }
);

export async function getPublicSiteContext() {
  const [cookieStore, { config, profile }] = await Promise.all([
    cookies(),
    getCachedSiteContextData(),
  ]);

  const cookieLocale = cookieStore.get(LOCALE_COOKIE_NAME)?.value;
  const defaultLocale = config?.defaultLocale === "en" ? "en" : "th";
  const locale: Locale =
    cookieLocale === "en" || cookieLocale === "th"
      ? cookieLocale
      : defaultLocale;

  const rawVis = (config?.sectionVisibility ?? {}) as Record<string, boolean>;
  const sectionVisibility: SectionVisibility = {
    skills: rawVis.skills ?? true,
    experience: rawVis.experience ?? true,
    projects: rawVis.projects ?? true,
    certificates: rawVis.certificates ?? true,
    blog: rawVis.blog ?? true,
    contact: rawVis.contact ?? true,
  };

  return {
    locale,
    config,
    profile,
    sectionVisibility,
  };
}

export const getCachedRoleLenses = unstable_cache(
  async () => {
    try {
      const dbRoles = await prisma.roleLens.findMany({
        where: { visible: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      });
      const valid = dbRoles.filter((r): r is typeof r & { role: HiringRole } =>
        isHiringRole(r.role)
      );
      if (valid.length > 0) {
        return valid.map((r) => ({
          role: r.role,
          labelTh: r.labelTh,
          labelEn: r.labelEn,
          headlineTh: r.headlineTh,
          headlineEn: r.headlineEn,
          summaryTh: r.summaryTh,
          summaryEn: r.summaryEn,
        }));
      }
    } catch {
      // Graceful fallback if DB migration for RoleLens hasn't been applied yet.
    }

    return DEFAULT_ROLE_LENSES.map((r) => ({
      role: r.role,
      labelTh: r.labelTh,
      labelEn: r.labelEn,
      headlineTh: r.headlineTh,
      headlineEn: r.headlineEn,
      summaryTh: r.summaryTh,
      summaryEn: r.summaryEn,
    }));
  },
  ["public-role-lenses"],
  { revalidate: 60, tags: [PUBLIC_CACHE_TAG] }
);

export const getCachedHomeData = unstable_cache(
  async (vis: SectionVisibility) => {
    const [skillCategories, experiences, projects, certificates, blogPosts] =
      await Promise.all([
        vis.skills
          ? prisma.skillCategory.findMany({
              where: { visible: true },
              orderBy: { sortOrder: "asc" },
              include: {
                skills: {
                  where: { visible: true },
                  orderBy: { sortOrder: "asc" },
                },
              },
            })
          : Promise.resolve([]),
        vis.experience
          ? prisma.experience.findMany({
              where: { visible: true },
              orderBy: [{ sortOrder: "asc" }, { startDate: "desc" }],
            })
          : Promise.resolve([]),
        vis.projects
          ? prisma.project.findMany({
              where: { status: ContentStatus.PUBLISHED },
              orderBy: [
                { featured: "desc" },
                { sortOrder: "asc" },
                { updatedAt: "desc" },
              ],
            })
          : Promise.resolve([]),
        vis.certificates
          ? prisma.certificate.findMany({
              where: { visible: true },
              orderBy: [{ sortOrder: "asc" }, { issueDate: "desc" }],
            })
          : Promise.resolve([]),
        vis.blog
          ? prisma.blogPost.findMany({
              where: { status: ContentStatus.PUBLISHED },
              orderBy: [{ featured: "desc" }, { publishedAt: "desc" }],
              take: 3,
            })
          : Promise.resolve([]),
      ]);

    return {
      skillCategories,
      experiences,
      projects,
      certificates,
      blogPosts,
    };
  },
  ["public-home-data"],
  { revalidate: 60, tags: [PUBLIC_CACHE_TAG] }
);
