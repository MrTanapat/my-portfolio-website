import { cookies } from "next/headers";
import { unstable_cache } from "next/cache";
import { ContentStatus, type Prisma } from "@prisma/client";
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

export const PROJECT_CARD_SELECT = {
  id: true,
  slug: true,
  titleTh: true,
  titleEn: true,
  summaryTh: true,
  summaryEn: true,
  coverImageUrl: true,
  galleryUrls: true,
  technologies: true,
  roles: true,
  demoUrl: true,
  githubUrl: true,
  featured: true,
  status: true,
  sortOrder: true,
  completedAt: true,
  viewCount: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.ProjectSelect;

export const BLOG_CARD_SELECT = {
  id: true,
  slug: true,
  titleTh: true,
  titleEn: true,
  excerptTh: true,
  excerptEn: true,
  coverImageUrl: true,
  tags: true,
  readingTimeMin: true,
  status: true,
  featured: true,
  viewCount: true,
  publishedAt: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.BlogPostSelect;

export type PublicProjectCard = Prisma.ProjectGetPayload<{
  select: typeof PROJECT_CARD_SELECT;
}>;

export type PublicBlogCard = Prisma.BlogPostGetPayload<{
  select: typeof BLOG_CARD_SELECT;
}>;

export const getCachedSiteContextData = unstable_cache(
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
          logRetentionDays: true,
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
              select: PROJECT_CARD_SELECT,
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
              select: BLOG_CARD_SELECT,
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

export const getCachedPublishedProjects = unstable_cache(
  async () => {
    return prisma.project.findMany({
      where: { status: ContentStatus.PUBLISHED },
      orderBy: [
        { featured: "desc" },
        { sortOrder: "asc" },
        { updatedAt: "desc" },
      ],
      select: PROJECT_CARD_SELECT,
    });
  },
  ["public-published-projects"],
  { revalidate: 60, tags: [PUBLIC_CACHE_TAG] }
);

export const getCachedPublishedBlogPosts = unstable_cache(
  async () => {
    return prisma.blogPost.findMany({
      where: { status: ContentStatus.PUBLISHED },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      select: BLOG_CARD_SELECT,
    });
  },
  ["public-published-blog-posts"],
  { revalidate: 60, tags: [PUBLIC_CACHE_TAG] }
);

export const getCachedProjectBySlug = unstable_cache(
  async (slug: string) => {
    return prisma.project.findUnique({ where: { slug } });
  },
  ["public-project-by-slug"],
  { revalidate: 60, tags: [PUBLIC_CACHE_TAG] }
);

export const getCachedBlogPostBySlug = unstable_cache(
  async (slug: string) => {
    return prisma.blogPost.findUnique({ where: { slug } });
  },
  ["public-blog-post-by-slug"],
  { revalidate: 60, tags: [PUBLIC_CACHE_TAG] }
);
