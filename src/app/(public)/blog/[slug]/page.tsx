import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentStatus } from "@prisma/client";
import { ArrowLeft, Calendar, Clock } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { getPublicSiteContext } from "@/lib/public-data";
import { getDictionary, localize } from "@/lib/i18n";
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
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 space-y-8">
      <AnalyticsBeacon
        eventType="BLOG_VIEW"
        path={`/blog/${post.slug}`}
        targetId={post.slug}
        targetLabel={title}
      />

      <div className="space-y-4">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.sections.backToBlog}
        </Link>

        {post.status === ContentStatus.DRAFT && (
          <div>
            <Badge variant="warning">DRAFT PREVIEW (เฉพาะ Admin ที่มองเห็น)</Badge>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" />
            {formatDate(post.publishedAt || post.createdAt, locale)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" />
            {post.readingTimeMin} {t.sections.minRead}
          </span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
          {title}
        </h1>

        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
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
        <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={post.coverImageUrl}
            alt={title}
            className="max-h-[420px] w-full object-cover"
          />
        </div>
      )}

      <Card className="p-6 sm:p-10">
        <MarkdownRenderer content={contentMd} />
      </Card>
    </article>
  );
}
