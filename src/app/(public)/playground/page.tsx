import type { Metadata } from "next";
import { getPublicSiteContext } from "@/lib/public-data";
import { AnalyticsBeacon } from "@/components/public/analytics-beacon";
import { PlaygroundView } from "@/components/public/playground-view";

export const metadata: Metadata = {
  title: "Lab & Playground",
  description:
    "Interactive frontend engineering lab: WCAG contrast checker, motion easing studio, and design token previewer.",
};

export default async function PlaygroundPage() {
  const { locale } = await getPublicSiteContext();

  return (
    <>
      <AnalyticsBeacon eventType="PAGE_VIEW" path="/playground" />
      <PlaygroundView initialLocale={locale} />
    </>
  );
}
