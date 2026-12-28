import Link from "next/link";
import Image from "next/image";
import { ContentStatus } from "@prisma/client";
import { ArrowLeft, Clock } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getPublicSiteContext } from "@/lib/public-data";
import { getDictionary, localize } from "@/lib/i18n";
import { isUnoptimizedImageUrl } from "@/lib/image";
import { formatDate } from "@/lib/utils";
import { Badge, Card, SectionHeader } from "@/components/ui/primitives";
import { AnalyticsBeacon } from "@/components/public/analytics-beacon";

export default async function BlogIndexPage() {
  const { locale } = await getPublicSiteContext();
  const t = getDictionary(locale);

  const posts = await prisma.blogPost.findMany({
    where: { status: ContentStatus.PUBLISHED },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
  });

  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-12 sm:px-6 sm:py-16">
      <AnalyticsBeacon eventType="PAGE_VIEW" path="/blog" />

      <div className="space-y-4">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-1.5 text-small font-medium text-fg-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:min-h-10"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t.sections.backToHome}
        </Link>
        <SectionHeader
          as="h1"
          eyebrow={locale === "en" ? "Writing" : "บทความ"}
          title={t.sections.blogTitle}
          description={t.sections.blogSubtitle}
        />
      </div>

      {posts.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-small text-fg-muted">
            {locale === "en"
              ? "No articles published yet."
              : "ยังไม่มีบทความที่เผยแพร่ในขณะนี้"}
          </p>
        </Card>
      ) : (
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {posts.map((post) => {
          const rec = post as unknown as Record<string, unknown>;
          const title = localize(rec, "title", locale);
          const excerpt = localize(rec, "excerpt", locale);

          return (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="group block rounded-panel focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              <Card className="flex h-full min-w-0 flex-col justify-between overflow-hidden transition-[border-color,transform] duration-(--duration-base) ease-emphasized group-hover:-translate-y-0.5 group-hover:border-primary/50">
                <div>
                  {post.coverImageUrl && (
                    <div className="relative h-44 w-full overflow-hidden border-b border-border bg-surface-muted">
                      <Image
                        src={post.coverImageUrl}
                        alt={title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        unoptimized={isUnoptimizedImageUrl(post.coverImageUrl)}
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="space-y-3 p-(--panel-padding)">
                    <div className="flex flex-wrap items-center gap-2 text-caption text-fg-muted">
                      <span>
                        {formatDate(post.publishedAt || post.createdAt, locale)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {post.readingTimeMin} {t.sections.minRead}
                      </span>
                    </div>

                    <h2 className="font-display text-lead font-bold text-fg transition-colors duration-(--duration-fast) group-hover:text-primary">
                      {title}
                    </h2>

                    <p className="line-clamp-3 text-small text-fg-muted">
                      {excerpt}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 px-(--panel-padding) pb-(--panel-padding)">
                  {post.tags.map((tag) => (
                    <Badge key={tag} variant="outline">
                      #{tag}
                    </Badge>
                  ))}
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
      )}
    </div>
  );
}
