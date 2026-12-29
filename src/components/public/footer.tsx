"use client";

import { Github, Globe, Linkedin, Twitter } from "lucide-react";
import { useOptionalLocale } from "@/components/providers/locale-provider";
import { getDictionary, type Locale } from "@/lib/i18n";

export function PublicFooter({
  locale: initialLocale,
  fullName,
  fullNameTh,
  fullNameEn,
  socialLinks,
}: {
  locale: Locale;
  fullName: string;
  fullNameTh?: string;
  fullNameEn?: string;
  socialLinks: Record<string, string>;
}) {
  const activeLocale = useOptionalLocale()?.locale ?? initialLocale;
  const resolvedName =
    activeLocale === "en" ? fullNameEn || fullName : fullNameTh || fullName;
  const t = getDictionary(activeLocale);

  return (
    <footer className="border-t border-border bg-surface py-8 pb-[max(6rem,calc(env(safe-area-inset-bottom)+5rem))] lg:py-8">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
        <div className="text-center sm:text-left">
          <p className="font-display text-caption font-semibold text-fg sm:text-small">
            © {new Date().getFullYear()} {resolvedName}
          </p>
          <p className="hidden text-caption text-fg-muted sm:block">
            {t.footer.rights}
          </p>
        </div>

        <div className="hidden flex-wrap items-center justify-center gap-1 sm:flex">
          {socialLinks.github && (
            <a
              href={socialLinks.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="inline-flex h-9 w-9 items-center justify-center rounded-control text-fg-muted transition-colors duration-(--duration-fast) hover:bg-surface-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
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
              className="inline-flex h-9 w-9 items-center justify-center rounded-control text-fg-muted transition-colors duration-(--duration-fast) hover:bg-surface-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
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
              className="inline-flex h-9 w-9 items-center justify-center rounded-control text-fg-muted transition-colors duration-(--duration-fast) hover:bg-surface-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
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
              className="inline-flex h-9 w-9 items-center justify-center rounded-control text-fg-muted transition-colors duration-(--duration-fast) hover:bg-surface-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              <Globe className="h-4 w-4" />
            </a>
          )}
        </div>
      </div>
    </footer>
  );
}
