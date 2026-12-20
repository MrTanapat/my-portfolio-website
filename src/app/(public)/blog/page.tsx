import Link from "next/link";
import { ContentStatus } from "@prisma/client";
import { ArrowLeft, Clock } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getPublicSiteContext } from "@/lib/public-data";
import { getDictionary, localize } from "@/lib/i18n";
import { formatDate } from "@/lib/utils";
import { Badge, Card } from "@/components/ui/primitives";
import { AnalyticsBeacon } from "@/components/public/analytics-beacon";

export default async function BlogIndexPage() {
  const { locale } = await getPublicSiteContext();
  const t = getDictionary(locale);

  const posts = await prisma.blogPost.findMany({
    where: { status: ContentStatus.PUBLISHED },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 space-y-10">
      <AnalyticsBeacon eventType="PAGE_VIEW" path="/blog" />

      <div className="space-y-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.sections.backToHome}
        </Link>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {t.sections.blogTitle}
        </h1>
        <p className="text-slate-600 dark:text-slate-400 max-w-2xl">
          {t.sections.blogSubtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {posts.map((post) => {
          const rec = post as unknown as Record<string, unknown>;
          const title = localize(rec, "title", locale);
          const excerpt = localize(rec, "excerpt", locale);

          return (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="group block"
            >
              <Card className="h-full overflow-hidden flex flex-col justify-between transition hover:-translate-y-1 hover:border-blue-500/50 hover:shadow-md">
                <div>
                  {post.coverImageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={post.coverImageUrl}
                      alt={title}
                      className="h-44 w-full object-cover border-b border-slate-200 dark:border-slate-800"
                    />
                  )}
                  <div className="p-6 space-y-3">
                    <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                      <span>
                        {formatDate(post.publishedAt || post.createdAt, locale)}
                      </span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {post.readingTimeMin} {t.sections.minRead}
                      </span>
                    </div>

                    <h2 className="text-xl font-bold text-slate-900 group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
                      {title}
                    </h2>

                    <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-3">
                      {excerpt}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 px-6 pb-6">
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
    </div>
  );
}
