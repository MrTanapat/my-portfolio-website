import Link from "next/link";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Wrench } from "lucide-react";
import { getPublicSiteContext } from "@/lib/public-data";
import { getAdminSession } from "@/lib/auth";
import { localize } from "@/lib/i18n";
import { PublicNavbar } from "@/components/public/navbar";
import { PublicFooter } from "@/components/public/footer";

export default async function PublicSiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [{ locale, config, profile, sectionVisibility }, adminSession] =
    await Promise.all([getPublicSiteContext(), getAdminSession()]);

  const fullName =
    localize(
      profile as unknown as Record<string, unknown>,
      "fullName",
      locale
    ) || "Tanapat Nukool";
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
        ...(profile?.focusStack?.length ? { knowsAbout: profile.focusStack } : {}),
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
    const maintenanceMsg =
      localize(
        config as unknown as Record<string, unknown>,
        "maintenanceMessage",
        locale
      ) || "Scheduled maintenance in progress.";

    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 text-center">
        <div className="max-w-md space-y-4 rounded-panel border border-border bg-surface p-8 shadow-raised">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-panel bg-warning-soft text-warning">
            <Wrench className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="font-display text-h3 font-bold text-fg">{fullName}</h1>
          <p className="text-small text-fg-muted">{maintenanceMsg}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-fg">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      {config?.maintenanceMode && adminSession && (
        <div className="border-b border-warning/30 bg-warning-soft px-4 py-2 text-center text-caption font-semibold text-warning">
          {locale === "en" ? (
            <>
              Maintenance Mode is enabled — visible because you are signed in as Admin ({" "}
              <Link href="/admin/config" className="underline">
                Open Config
              </Link>{" "}
              )
            </>
          ) : (
            <>
              โหมดปิดปรับปรุง (Maintenance Mode) กำลังเปิดอยู่ — มองเห็นหน้านี้เพราะล็อกอิน Admin อยู่ ({" "}
              <Link href="/admin/config" className="underline">
                ไปที่หน้า Config
              </Link>{" "}
              )
            </>
          )}
        </div>
      )}

      <PublicNavbar
        locale={locale}
        visibility={sectionVisibility}
        brandName={fullName}
      />

      <main className="flex-1">{children}</main>

      <PublicFooter
        locale={locale}
        fullName={fullName}
        socialLinks={socialLinks}
      />

      <Analytics />
      <SpeedInsights />
    </div>
  );
}
