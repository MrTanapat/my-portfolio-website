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
    <footer className="border-t border-slate-200/80 bg-white/60 py-10 dark:border-slate-800/80 dark:bg-slate-950/60">
      <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6">
        <div className="text-center sm:text-left">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            © {new Date().getFullYear()} {fullName}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t.footer.rights}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {socialLinks.github && (
            <a
              href={socialLinks.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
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
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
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
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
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
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <Globe className="h-4 w-4" />
            </a>
          )}

          <Link
            href="/admin"
            title="Admin CMS"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          >
            <Lock className="h-3 w-3" />
            {t.nav.admin}
          </Link>
        </div>
      </div>
    </footer>
  );
}
