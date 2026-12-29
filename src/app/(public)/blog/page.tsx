import {
  getCachedPublishedBlogPosts,
  getPublicSiteContext,
} from "@/lib/public-data";
import { AnalyticsBeacon } from "@/components/public/analytics-beacon";
import { BlogIndexView } from "@/components/public/blog-index-view";

export default async function BlogIndexPage() {
  const [{ locale }, posts] = await Promise.all([
    getPublicSiteContext(),
    getCachedPublishedBlogPosts(),
  ]);

  return (
    <>
      <AnalyticsBeacon eventType="PAGE_VIEW" path="/blog" />
      <BlogIndexView posts={posts} initialLocale={locale} />
    </>
  );
}
