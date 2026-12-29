import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentStatus } from "@prisma/client";
import { getAdminSession } from "@/lib/auth";
import {
  getCachedBlogPostBySlug,
  getPublicSiteContext,
} from "@/lib/public-data";
import { localize } from "@/lib/i18n";
import { AnalyticsBeacon } from "@/components/public/analytics-beacon";
import { BlogDetailView } from "@/components/public/blog-detail-view";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getCachedBlogPostBySlug(slug);
  if (
    !post ||
    (post.status !== ContentStatus.PUBLISHED && !(await getAdminSession()))
  ) {
    return { title: "Article Not Found" };
  }

  return {
    title: post.titleEn || post.titleTh,
    description: post.excerptEn || post.excerptTh,
    openGraph: {
      title: post.titleEn || post.titleTh,
      description: post.excerptEn || post.excerptTh,
      type: "article",
      images: post.coverImageUrl ? [post.coverImageUrl] : undefined,
    },
  };
}

export default async function BlogPostReaderPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ locale }, adminSession, post] = await Promise.all([
    getPublicSiteContext(),
    getAdminSession(),
    getCachedBlogPostBySlug(slug),
  ]);

  if (!post) notFound();
  if (post.status !== ContentStatus.PUBLISHED && !adminSession) {
    notFound();
  }

  const title = localize(
    post as unknown as Record<string, unknown>,
    "title",
    locale
  );

  return (
    <>
      <AnalyticsBeacon
        eventType="BLOG_VIEW"
        path={`/blog/${post.slug}`}
        targetId={post.slug}
        targetLabel={title}
      />
      <BlogDetailView post={post} initialLocale={locale} />
    </>
  );
}
