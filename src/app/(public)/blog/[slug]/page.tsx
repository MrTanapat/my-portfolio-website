import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ContentStatus } from "@prisma/client";
import { ArrowLeft, Calendar, Clock } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { getPublicSiteContext } from "@/lib/public-data";
import { getDictionary, localize } from "@/lib/i18n";
import { isUnoptimizedImageUrl } from "@/lib/image";
import { formatDate } from "@/lib/utils";
import { Badge, Card } from "@/components/ui/primitives";
import { MarkdownRenderer } from "@/components/shared/markdown-renderer";
import { AnalyticsBeacon } from "@/components/public/analytics-beacon";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findUnique({ where: { slug } });
  if (!post) return { title: "Article Not Found" };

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
    prisma.blogPost.findUnique({ where: { slug } }),
  ]);

  if (!post) notFound();
  if (post.status !== ContentStatus.PUBLISHED && !adminSession) {
    notFound();
  }

  const t = getDictionary(locale);
  const rec = post as unknown as Record<string, unknown>;
  const title = localize(rec, "title", locale);
  const excerpt = localize(rec, "excerpt", locale);
  const contentMd = localize(rec, "contentMd", locale);

  return (
    <article className="mx-auto max-w-3xl space-y-8 px-4 py-12 sm:px-6 sm:py-16">
      <AnalyticsBeacon
        eventType="BLOG_VIEW"
        path={`/blog/${post.slug}`}
        targetId={post.slug}
        targetLabel={title}
      />

      <div className="space-y-4">
        <Link
          href="/blog"
          className="inline-flex min-h-11 items-center gap-1.5 text-small font-medium text-fg-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:min-h-10"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t.sections.backToBlog}
        </Link>

        {post.status === ContentStatus.DRAFT && (
          <div>
            <Badge variant="warning">
              {locale === "en"
                ? "DRAFT PREVIEW (Admin only)"
                : "DRAFT PREVIEW (เฉพาะ Admin ที่มองเห็น)"}
            </Badge>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-4 text-caption text-fg-muted">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            {formatDate(post.publishedAt || post.createdAt, locale)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {post.readingTimeMin} {t.sections.minRead}
          </span>
        </div>

        <h1 className="font-display text-h1 font-bold tracking-tight text-fg">
          {title}
        </h1>

        <p className="max-w-(--container-content) text-lead text-fg-muted">
          {excerpt}
        </p>

        <div className="flex flex-wrap gap-1.5">
          {post.tags.map((tag) => (
            <Badge key={tag} variant="outline">
              #{tag}
            </Badge>
          ))}
        </div>
      </div>

      {post.coverImageUrl && (
        <div className="overflow-hidden rounded-panel border border-border bg-surface-muted shadow-raised">
          <Image
            src={post.coverImageUrl}
            alt={title}
            width={1200}
            height={675}
            priority
            sizes="(max-width: 768px) 100vw, 800px"
            unoptimized={isUnoptimizedImageUrl(post.coverImageUrl)}
            className="max-h-[420px] w-full object-cover"
          />
        </div>
      )}

      <Card className="p-(--panel-padding) sm:p-10">
        <MarkdownRenderer content={contentMd} />
      </Card>
    </article>
  );
}
