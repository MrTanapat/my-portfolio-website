"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, Terminal, X } from "lucide-react";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { LocaleSwitcher } from "@/components/shared/locale-switcher";
import { getDictionary, type Locale } from "@/lib/i18n";
import type { SectionVisibility } from "@/lib/public-data";

export function PublicNavbar({
  locale,
  visibility,
  brandName,
}: {
  locale: Locale;
  visibility: SectionVisibility;
  brandName: string;
}) {
  const [open, setOpen] = React.useState(false);
  const t = getDictionary(locale);

  const links = [
    { href: "/#about", label: t.nav.about, show: true },
    { href: "/#skills", label: t.nav.skills, show: visibility.skills },
    {
      href: "/#experience",
      label: t.nav.experience,
      show: visibility.experience,
    },
    { href: "/#projects", label: t.nav.projects, show: visibility.projects },
    {
      href: "/#certificates",
      label: t.nav.certificates,
      show: visibility.certificates,
    },
    { href: "/blog", label: t.nav.blog, show: visibility.blog },
    { href: "/#contact", label: t.nav.contact, show: visibility.contact },
  ].filter((l) => l.show);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/80 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/80">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 font-bold tracking-tight text-slate-900 dark:text-white"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
            <Terminal className="h-4 w-4" />
          </span>
          <span className="text-base">{brandName}</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <LocaleSwitcher currentLocale={locale} />
          <ThemeToggle />
          <button
            type="button"
            aria-label="Toggle Menu"
            onClick={() => setOpen(!open)}
            className="rounded-lg p-2 text-slate-700 md:hidden dark:text-slate-300"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden dark:border-slate-800 dark:bg-slate-950">
          <nav className="flex flex-col space-y-1">
            {links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
