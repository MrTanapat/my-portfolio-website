import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { getPublicSiteContext } from "@/lib/public-data";
import { getAdminSession } from "@/lib/auth";
import { localize } from "@/lib/i18n";
import { LocaleProvider } from "@/components/providers/locale-provider";
import {
  MaintenanceAdminBanner,
  MaintenanceScreen,
} from "@/components/public/maintenance-notice";
import { PublicNavbar } from "@/components/public/navbar";
import { PublicFooter } from "@/components/public/footer";

export default async function PublicSiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [{ locale, config, profile, sectionVisibility }, adminSession] =
    await Promise.all([getPublicSiteContext(), getAdminSession()]);

  const profRecord = profile as unknown as Record<string, unknown>;
  const fullNameTh =
    localize(profRecord, "fullName", "th") || "Tanapat Nukool";
  const fullNameEn =
    localize(profRecord, "fullName", "en") || "Tanapat Nukool";
  const fullName =
    localize(profRecord, "fullName", locale) || "Tanapat Nukool";
  const socialLinks = (profile?.socialLinks ?? {}) as Record<string, string>;
  const baseUrl = (
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  ).replace(/\/$/, "");
  const headline =
    localize(
      profile as unknown as Record<string, unknown>,
      "headline",
      locale
    ) || "Software Engineer";
  const sameAs = [
    socialLinks.github,
    socialLinks.linkedin,
    socialLinks.twitter,
    socialLinks.website,
  ].filter((url): url is string => Boolean(url && url.trim()));
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        name: fullName,
        jobTitle: headline,
        url: baseUrl,
        ...(sameAs.length > 0 ? { sameAs } : {}),
        ...(profile?.focusStack?.length
          ? { knowsAbout: profile.focusStack }
          : {}),
      },
      {
        "@type": "WebSite",
        name: fullName,
        url: baseUrl,
        inLanguage: ["th", "en"],
      },
    ],
  };

  // Maintenance Mode Gating (Admin can still preview with top banner)
  if (config?.maintenanceMode && !adminSession) {
    return (
      <LocaleProvider initialLocale={locale}>
        <MaintenanceScreen
          initialLocale={locale}
          fullNameTh={fullNameTh}
          fullNameEn={fullNameEn}
          messageTh={config.maintenanceMessageTh}
          messageEn={config.maintenanceMessageEn}
        />
      </LocaleProvider>
    );
  }

  return (
    <LocaleProvider initialLocale={locale}>
      <div className="flex min-h-screen flex-col bg-canvas text-fg">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        {config?.maintenanceMode && adminSession && (
          <MaintenanceAdminBanner initialLocale={locale} />
        )}

        <PublicNavbar
          locale={locale}
          visibility={sectionVisibility}
          brandName={fullName}
          brandNameTh={fullNameTh}
          brandNameEn={fullNameEn}
        />

        <main className="flex-1">{children}</main>

        <PublicFooter
          locale={locale}
          fullName={fullName}
          fullNameTh={fullNameTh}
          fullNameEn={fullNameEn}
          socialLinks={socialLinks}
        />

        <Analytics />
        <SpeedInsights />
      </div>
    </LocaleProvider>
  );
}
