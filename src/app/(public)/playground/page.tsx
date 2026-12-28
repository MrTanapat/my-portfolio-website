import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getPublicSiteContext } from "@/lib/public-data";
import { getDictionary } from "@/lib/i18n";
import { AnalyticsBeacon } from "@/components/public/analytics-beacon";
import { PlaygroundClient } from "@/components/public/playground-client";

export const metadata: Metadata = {
  title: "Lab & Playground",
  description:
    "Interactive frontend engineering lab: WCAG contrast checker, motion easing studio, and design token previewer.",
};

export default async function PlaygroundPage() {
  const { locale } = await getPublicSiteContext();
  const t = getDictionary(locale);

  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-12 sm:px-6 sm:py-16">
      <AnalyticsBeacon eventType="PAGE_VIEW" path="/playground" />

      <div className="flex flex-col items-center space-y-4 text-center">
        <Link
          href="/"
          className="inline-flex min-h-9 items-center gap-1.5 self-start text-caption font-medium text-fg-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          {t.sections.backToHome}
        </Link>

        <div className="space-y-1.5">
          <p className="text-caption font-semibold uppercase tracking-wider text-primary">
            Playground
          </p>
          <h1 className="font-display text-h2 font-bold tracking-tight text-fg">
            {locale === "en" ? "Interactive Lab" : "พื้นที่ทดลอง UI & Token"}
          </h1>
          <p className="mx-auto max-w-[52ch] text-small text-fg-muted">
            {locale === "en"
              ? "Small zero-dependency tools built for accessibility, motion tuning, and design systems."
              : "เครื่องมือทดลองเล็กๆ แบบไม่พึ่ง library สำหรับงาน Accessibility, Motion และ Design System"}
          </p>
        </div>
      </div>

      <PlaygroundClient locale={locale} />
    </div>
  );
}
