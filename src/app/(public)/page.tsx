import Link from "next/link";
import { ContentStatus } from "@prisma/client";
import {
  ArrowRight,
  Award,
  Briefcase,
  Calendar,
  Clock,
  ExternalLink,
  GraduationCap,
  MapPin,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getPublicSiteContext } from "@/lib/public-data";
import { getDictionary, localize } from "@/lib/i18n";
import { getCategoryColorClass } from "@/lib/hiring-lens";
import { formatDate, formatMonthYear } from "@/lib/utils";
import { Badge, Card } from "@/components/ui/primitives";
import { MarkdownRenderer } from "@/components/shared/markdown-renderer";
import { ProjectsShowcase } from "@/components/public/projects-showcase";
import { ContactSection } from "@/components/public/contact-section";
import {
  AnalyticsBeacon,
  ResumeDownloadButton,
} from "@/components/public/analytics-beacon";

export default async function HomePage() {
  const { locale, profile, sectionVisibility } = await getPublicSiteContext();
  const t = getDictionary(locale);

  const [skillCategories, experiences, projects, certificates, blogPosts] =
    await Promise.all([
      sectionVisibility.skills
        ? prisma.skillCategory.findMany({
            where: { visible: true },
            orderBy: { sortOrder: "asc" },
            include: {
              skills: {
                where: { visible: true },
                orderBy: { sortOrder: "asc" },
              },
            },
          })
        : Promise.resolve([]),
      sectionVisibility.experience
        ? prisma.experience.findMany({
            where: { visible: true },
            orderBy: [{ sortOrder: "asc" }, { startDate: "desc" }],
          })
        : Promise.resolve([]),
      sectionVisibility.projects
        ? prisma.project.findMany({
            where: { status: ContentStatus.PUBLISHED },
            orderBy: [
              { featured: "desc" },
              { sortOrder: "asc" },
              { updatedAt: "desc" },
            ],
          })
        : Promise.resolve([]),
      sectionVisibility.certificates
        ? prisma.certificate.findMany({
            where: { visible: true },
            orderBy: [{ sortOrder: "asc" }, { issueDate: "desc" }],
          })
        : Promise.resolve([]),
      sectionVisibility.blog
        ? prisma.blogPost.findMany({
            where: { status: ContentStatus.PUBLISHED },
            orderBy: [{ featured: "desc" }, { publishedAt: "desc" }],
            take: 3,
          })
        : Promise.resolve([]),
    ]);

  const profRecord = profile as unknown as Record<string, unknown>;
  const fullName = localize(profRecord, "fullName", locale) || "Tanapat Nukool";
  const headline =
    localize(profRecord, "headline", locale) || "Software Engineer";
  const subheadline = localize(profRecord, "subheadline", locale);
  const bio = localize(profRecord, "bio", locale);
  const location = localize(profRecord, "location", locale);
  const openToWorkText =
    localize(profRecord, "openToWorkText", locale) ||
    "Open to Software Engineer Opportunities";
  const socialLinks = (profile?.socialLinks ?? {}) as Record<string, string>;

  return (
    <div>
      <AnalyticsBeacon eventType="PAGE_VIEW" path="/" />

      {/* =================================================================== */}
      {/* 1. HERO & ABOUT SECTION                                             */}
      {/* =================================================================== */}
      <section
        id="about"
        className="relative overflow-hidden border-b border-slate-200/70 py-16 sm:py-24 dark:border-slate-800/70"
      >
        {/* Subtle background gradient mesh */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[480px] w-[780px] -translate-x-1/2 rounded-full bg-blue-500/10 blur-3xl dark:bg-blue-500/15"
        />

        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              {profile?.openToWork && (
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                  </span>
                  {openToWorkText}
                </div>
              )}

              <div className="space-y-3">
                <p className="text-sm font-semibold uppercase tracking-widest text-blue-600 dark:text-blue-400">
                  {fullName}
                </p>
                <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
                  {headline}
                </h1>
                {subheadline && (
                  <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
                    {subheadline}
                  </p>
                )}
              </div>

              {bio && (
                <div className="space-y-3 text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-line">
                  {bio}
                </div>
              )}

              {profile?.focusStack && profile.focusStack.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {profile.focusStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 shadow-2xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {sectionVisibility.projects && (
                  <a
                    href="#projects"
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-500"
                  >
                    {t.hero.viewProjects}
                    <ArrowRight className="h-4 w-4" />
                  </a>
                )}

                {profile?.resumeUrl && (
                  <ResumeDownloadButton
                    resumeUrl={profile.resumeUrl}
                    label={t.hero.downloadResume}
                  />
                )}

                {sectionVisibility.contact && (
                  <a
                    href="#contact"
                    className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-300 px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    {t.hero.contactMe}
                  </a>
                )}
              </div>
            </div>

            {/* Portrait & Stats Card */}
            <div className="lg:col-span-5">
              <Card className="p-6 space-y-6">
                <div className="relative mx-auto aspect-square max-w-[280px] overflow-hidden rounded-2xl border-2 border-slate-200/80 dark:border-slate-800 shadow-md">
                  {profile?.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={profile.avatarUrl}
                      alt={fullName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-slate-800 text-3xl font-bold text-white">
                      TN
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-3 divide-x divide-slate-200 dark:divide-slate-800 text-center">
                  <div className="px-2">
                    <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
                      {profile?.yearsExperience || "2+"}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {t.hero.yearsExp}
                    </p>
                  </div>
                  <div className="px-2">
                    <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
                      {projects.length}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {t.hero.projectsBuilt}
                    </p>
                  </div>
                  <div className="px-2">
                    <p className="text-sm font-bold text-blue-600 dark:text-blue-400 pt-1">
                      TS · Next
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      {t.hero.techFocus}
                    </p>
                  </div>
                </div>

                {location && (
                  <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <MapPin className="h-3.5 w-3.5 text-blue-500" />
                    <span>{location}</span>
                  </div>
                )}
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 2. SKILLS & TECH STACK                                              */}
      {/* =================================================================== */}
      {sectionVisibility.skills && skillCategories.length > 0 && (
        <section
          id="skills"
          className="border-b border-slate-200/70 py-20 dark:border-slate-800/70"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
            <div className="max-w-2xl space-y-2">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                {t.sections.skillsTitle}
              </h2>
              <p className="text-slate-600 dark:text-slate-400">
                {t.sections.skillsSubtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {skillCategories.map((cat) => {
                const catName = localize(
                  cat as unknown as Record<string, unknown>,
                  "name",
                  locale
                );
                return (
                  <Card key={cat.id} className="p-6 space-y-5">
                    <div className="flex items-center gap-3">
                      <span
                        className={`h-3.5 w-3.5 rounded-pill shrink-0 ${getCategoryColorClass(cat.color)}`}
                        aria-hidden="true"
                      />
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        {catName}
                      </h3>
                    </div>

                    <div className="space-y-2.5">
                      {cat.skills.map((skill) => (
                        <div
                          key={skill.id}
                          className="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-800/60 px-3.5 py-2.5"
                        >
                          <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                            {skill.name}
                          </span>
                          {skill.badge && (
                            <Badge variant="outline">{skill.badge}</Badge>
                          )}
                        </div>
                      ))}
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* =================================================================== */}
      {/* 3. EXPERIENCE & EDUCATION TIMELINE                                  */}
      {/* =================================================================== */}
      {sectionVisibility.experience && experiences.length > 0 && (
        <section
          id="experience"
          className="border-b border-slate-200/70 py-20 dark:border-slate-800/70"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
            <div className="max-w-2xl space-y-2">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                {t.sections.experienceTitle}
              </h2>
              <p className="text-slate-600 dark:text-slate-400">
                {t.sections.experienceSubtitle}
              </p>
            </div>

            <div className="relative space-y-6 before:absolute before:inset-y-2 before:left-5 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
              {experiences.map((exp) => {
                const expRec = exp as unknown as Record<string, unknown>;
                const role = localize(expRec, "role", locale);
                const org = localize(expRec, "orgName", locale);
                const loc = localize(expRec, "location", locale);
                const descMd = localize(expRec, "descriptionMd", locale);

                const typeLabel =
                  exp.type === "EDUCATION"
                    ? t.sections.education
                    : exp.type === "INTERNSHIP"
                      ? t.sections.internship
                      : t.sections.work;

                return (
                  <div key={exp.id} className="relative pl-14">
                    <div className="absolute left-1.5 top-5 flex h-7 w-7 items-center justify-center rounded-full border-2 border-blue-600 bg-white text-blue-600 dark:bg-slate-950 dark:text-blue-400">
                      {exp.type === "EDUCATION" ? (
                        <GraduationCap className="h-3.5 w-3.5" />
                      ) : (
                        <Briefcase className="h-3.5 w-3.5" />
                      )}
                    </div>

                    <Card className="p-6 space-y-4">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge
                              variant={
                                exp.type === "EDUCATION" ? "warning" : "default"
                              }
                            >
                              {typeLabel}
                            </Badge>
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                              {role}
                            </h3>
                          </div>
                          <p className="text-sm font-medium text-blue-600 dark:text-blue-400 mt-0.5">
                            {org}
                            {loc ? ` · ${loc}` : ""}
                          </p>
                        </div>

                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 px-3 py-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                          <Calendar className="h-3.5 w-3.5" />
                          {formatMonthYear(exp.startDate, locale)} –{" "}
                          {exp.isCurrent
                            ? t.sections.present
                            : formatMonthYear(exp.endDate, locale)}
                        </span>
                      </div>

                      {descMd && (
                        <MarkdownRenderer
                          content={descMd}
                          className="text-sm"
                        />
                      )}

                      {exp.technologies.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {exp.technologies.map((tech) => (
                            <Badge key={tech} variant="outline">
                              {tech}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </Card>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* =================================================================== */}
      {/* 4. PROJECTS SHOWCASE                                                */}
      {/* =================================================================== */}
      {sectionVisibility.projects && projects.length > 0 && (
        <section
          id="projects"
          className="border-b border-slate-200/70 py-20 dark:border-slate-800/70"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl space-y-2">
                <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {t.sections.projectsTitle}
                </h2>
                <p className="text-slate-600 dark:text-slate-400">
                  {t.sections.projectsSubtitle}
                </p>
              </div>
              <Link
                href="/projects"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-500 dark:text-blue-400"
              >
                {t.sections.viewAllProjects}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <ProjectsShowcase projects={projects} locale={locale} />
          </div>
        </section>
      )}

      {/* =================================================================== */}
      {/* 5. CERTIFICATES & ACHIEVEMENTS                                      */}
      {/* =================================================================== */}
      {sectionVisibility.certificates && certificates.length > 0 && (
        <section
          id="certificates"
          className="border-b border-slate-200/70 py-20 dark:border-slate-800/70"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
            <div className="max-w-2xl space-y-2">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                {t.sections.certificatesTitle}
              </h2>
              <p className="text-slate-600 dark:text-slate-400">
                {t.sections.certificatesSubtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {certificates.map((cert) => {
                const certRec = cert as unknown as Record<string, unknown>;
                const title = localize(certRec, "title", locale);
                const desc = localize(certRec, "description", locale);

                return (
                  <Card key={cert.id} className="overflow-hidden flex flex-col justify-between">
                    <div>
                      {cert.imageUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={cert.imageUrl}
                          alt={title}
                          className="h-44 w-full object-cover border-b border-slate-200 dark:border-slate-800"
                        />
                      )}
                      <div className="p-5 space-y-2">
                        <div className="flex items-center gap-2 text-xs text-blue-600 dark:text-blue-400 font-semibold">
                          <Award className="h-4 w-4" />
                          <span>
                            {cert.issuer} ·{" "}
                            {formatMonthYear(cert.issueDate, locale)}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-white">
                          {title}
                        </h3>
                        {desc && (
                          <p className="text-xs text-slate-600 dark:text-slate-400">
                            {desc}
                          </p>
                        )}
                      </div>
                    </div>

                    {cert.credentialUrl && (
                      <div className="border-t border-slate-100 dark:border-slate-800 px-5 py-3">
                        <a
                          href={cert.credentialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
                        >
                          {t.sections.verifyCredential}
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* =================================================================== */}
      {/* 6. ENGINEERING BLOG / DEV NOTES                                     */}
      {/* =================================================================== */}
      {sectionVisibility.blog && blogPosts.length > 0 && (
        <section
          id="blog"
          className="border-b border-slate-200/70 py-20 dark:border-slate-800/70"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl space-y-2">
                <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {t.sections.blogTitle}
                </h2>
                <p className="text-slate-600 dark:text-slate-400">
                  {t.sections.blogSubtitle}
                </p>
              </div>
              <Link
                href="/blog"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-500 dark:text-blue-400"
              >
                {t.sections.viewAllPosts}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {blogPosts.map((post) => {
                const postRec = post as unknown as Record<string, unknown>;
                const title = localize(postRec, "title", locale);
                const excerpt = localize(postRec, "excerpt", locale);

                return (
                  <Link
                    key={post.id}
                    href={`/blog/${post.slug}`}
                    className="group block"
                  >
                    <Card className="h-full p-6 flex flex-col justify-between gap-4 transition hover:-translate-y-1 hover:border-blue-500/50 hover:shadow-md">
                      <div className="space-y-3">
                        <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                          <span>
                            {formatDate(
                              post.publishedAt || post.createdAt,
                              locale
                            )}
                          </span>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {post.readingTimeMin} {t.sections.minRead}
                          </span>
                        </div>

                        <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
                          {title}
                        </h3>

                        <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-3">
                          {excerpt}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-1.5 pt-2">
                        {post.tags.slice(0, 4).map((tag) => (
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
        </section>
      )}

      {/* =================================================================== */}
      {/* 7. CONTACT SECTION                                                  */}
      {/* =================================================================== */}
      {sectionVisibility.contact && (
        <ContactSection
          locale={locale}
          email={profile?.email || "tan.tanapat2002@gmail.com"}
          phone={profile?.phone}
          location={location}
          socialLinks={socialLinks}
        />
      )}
    </div>
  );
}
