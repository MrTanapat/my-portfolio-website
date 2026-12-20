import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { LOCALE_COOKIE_NAME, type Locale } from "@/lib/i18n";

export interface SectionVisibility {
  skills: boolean;
  experience: boolean;
  projects: boolean;
  certificates: boolean;
  blog: boolean;
  contact: boolean;
}

export async function getPublicSiteContext() {
  const [cookieStore, config, profile] = await Promise.all([
    cookies(),
    prisma.siteConfig.findUnique({ where: { id: "default" } }),
    prisma.profile.findUnique({ where: { id: "default" } }),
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
