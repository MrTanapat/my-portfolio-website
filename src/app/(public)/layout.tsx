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

  // Maintenance Mode Gating (Admin can still preview with top banner)
  if (config?.maintenanceMode && !adminSession) {
    const maintenanceMsg =
      localize(
        config as unknown as Record<string, unknown>,
        "maintenanceMessage",
        locale
      ) || "Scheduled maintenance in progress.";

    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center space-y-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500">
          <Wrench className="h-7 w-7" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          {fullName}
        </h1>
        <p className="max-w-md text-sm text-slate-600 dark:text-slate-400">
          {maintenanceMsg}
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {config?.maintenanceMode && adminSession && (
        <div className="bg-amber-500 px-4 py-1.5 text-center text-xs font-semibold text-slate-950">
          ⚠️ โหมดปิดปรับปรุง (Maintenance Mode) กำลังเปิดอยู่ — เจ้านายมองเห็นหน้านี้เพราะล็อกอิน Admin อยู่ (
          <Link href="/admin/config" className="underline">
            ไปที่หน้า Config
          </Link>
          )
        </div>
      )}

      <PublicNavbar
        locale={locale}
        visibility={sectionVisibility}
        brandName="TANAPAT"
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
