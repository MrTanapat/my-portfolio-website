"use client";

import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { getDictionary, localize, type Locale } from "@/lib/i18n";
import type { PublicBlogCard } from "@/lib/public-data";
import { formatDate } from "@/lib/utils";
import { useOptionalLocale } from "@/components/providers/locale-provider";
import { Badge, Card, SectionHeader } from "@/components/ui/primitives";

export function BlogSection({
  posts,
  locale: initialLocale,
}: {
  posts: PublicBlogCard[];
  locale: Locale;
}) {
  const locale = useOptionalLocale()?.locale ?? initialLocale;
  if (posts.length === 0) return null;
  const t = getDictionary(locale);

  return (
    <section
      id="blog"
      className="border-b border-border bg-canvas py-(--spacing-section)"
    >
      <div className="mx-auto max-w-6xl space-y-12 px-4 sm:space-y-14 sm:px-6">
        <SectionHeader
          eyebrow={locale === "en" ? "Writing" : "บทความ"}
          title={t.sections.blogTitle}
          description={t.sections.blogSubtitle}
          action={
            <Link
              href="/blog"
              className="inline-flex min-h-11 items-center gap-1.5 text-small font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              {t.sections.viewAllPosts}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => {
            const postRec = post as unknown as Record<string, unknown>;
            const title = localize(postRec, "title", locale);
            const excerpt = localize(postRec, "excerpt", locale);

            return (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus rounded-panel"
              >
                <Card className="flex h-full min-w-0 flex-col justify-between p-6 transition-[border-color,transform] duration-(--duration-base) ease-emphasized group-hover:-translate-y-0.5 group-hover:border-border-strong">
                  <div>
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

                    <h3 className="mt-1.5 font-display text-lead font-bold text-fg transition-colors duration-(--duration-fast) group-hover:text-primary">
                      {title}
                    </h3>

                    <p className="mt-2 line-clamp-2 text-small leading-relaxed text-fg-muted">
                      {excerpt}
                    </p>
                  </div>

                  {post.tags.length > 0 && (
                    <div className="mt-6 flex flex-wrap gap-1.5">
                      {post.tags.slice(0, 3).map((tag) => (
                        <Badge key={tag} variant="outline">
                          #{tag}
                        </Badge>
                      ))}
                    </div>
                  )}
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
