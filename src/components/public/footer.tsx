import Link from "next/link";
import { Github, Globe, Linkedin, Lock, Twitter } from "lucide-react";
import { getDictionary, type Locale } from "@/lib/i18n";

export function PublicFooter({
  locale,
  fullName,
  socialLinks,
}: {
  locale: Locale;
  fullName: string;
  socialLinks: Record<string, string>;
}) {
  const t = getDictionary(locale);

  return (
    <footer className="border-t border-border bg-surface py-10 pb-24 lg:pb-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
        <div className="text-center sm:text-left">
          <p className="font-display text-small font-semibold text-fg">
            © {new Date().getFullYear()} {fullName}
          </p>
          <p className="text-caption text-fg-muted">{t.footer.rights}</p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {socialLinks.github && (
            <a
              href={socialLinks.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="inline-flex h-11 w-11 items-center justify-center rounded-control text-fg-muted transition-colors duration-(--duration-fast) hover:bg-surface-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              <Github className="h-4 w-4" />
            </a>
          )}
          {socialLinks.linkedin && (
            <a
              href={socialLinks.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="inline-flex h-11 w-11 items-center justify-center rounded-control text-fg-muted transition-colors duration-(--duration-fast) hover:bg-surface-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              <Linkedin className="h-4 w-4" />
            </a>
          )}
          {socialLinks.twitter && (
            <a
              href={socialLinks.twitter}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X / Twitter"
              className="inline-flex h-11 w-11 items-center justify-center rounded-control text-fg-muted transition-colors duration-(--duration-fast) hover:bg-surface-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              <Twitter className="h-4 w-4" />
            </a>
          )}
          {socialLinks.website && (
            <a
              href={socialLinks.website}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Website"
              className="inline-flex h-11 w-11 items-center justify-center rounded-control text-fg-muted transition-colors duration-(--duration-fast) hover:bg-surface-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              <Globe className="h-4 w-4" />
            </a>
          )}

          <Link
            href="/admin"
            title="Admin CMS"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-control border border-border px-3 text-caption font-medium text-fg-muted transition-colors duration-(--duration-fast) hover:bg-surface-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            {t.nav.admin}
          </Link>
        </div>
      </div>
    </footer>
  );
}
