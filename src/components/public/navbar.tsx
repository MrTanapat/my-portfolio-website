"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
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
  const toggleBtnRef = React.useRef<HTMLButtonElement>(null);
  const drawerRef = React.useRef<HTMLDivElement>(null);
  const t = getDictionary(locale);

  const links = [
    { href: "/#about", label: t.nav.about, show: true },
    { href: "/#skills", label: t.nav.skills, show: visibility.skills },
    { href: "/#experience", label: t.nav.experience, show: visibility.experience },
    { href: "/#projects", label: t.nav.projects, show: visibility.projects },
    { href: "/#certificates", label: t.nav.certificates, show: visibility.certificates },
    { href: "/blog", label: t.nav.blog, show: visibility.blog },
    { href: "/#contact", label: t.nav.contact, show: visibility.contact },
  ].filter((l) => l.show);

  const closeMenu = React.useCallback(() => {
    setOpen(false);
    toggleBtnRef.current?.focus();
  }, []);

  React.useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeMenu();
        return;
      }

      if (e.key === "Tab" && drawerRef.current) {
        const focusable = drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    const firstLink = drawerRef.current?.querySelector<HTMLElement>("button, a[href]");
    firstLink?.focus();

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, closeMenu]);

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-border bg-surface/90 backdrop-blur-md">
        <div className="mx-auto flex h-(--nav-height) max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex min-h-11 min-w-0 items-center gap-2.5 rounded-control font-display font-bold tracking-tight text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
          >
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-primary text-caption font-bold text-primary-fg"
          >
            TN
          </span>
          <span className="truncate text-body">{brandName}</span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          {links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-control px-3 py-2 text-small font-medium text-fg-muted transition-colors duration-(--duration-fast) hover:bg-surface-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <LocaleSwitcher currentLocale={locale} />
          <ThemeToggle />
          <button
            ref={toggleBtnRef}
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-nav-drawer"
            onClick={() => setOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-control border border-border bg-surface text-fg transition-colors duration-(--duration-fast) hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer rendered outside <header> so backdrop-blur doesn't trap position:fixed */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            aria-hidden="true"
            className="fixed inset-0 bg-surface-inverse/40 backdrop-blur-xs dark:bg-canvas/70"
            onClick={closeMenu}
          />
          <div
            id="mobile-nav-drawer"
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className="fixed inset-y-0 right-0 flex w-full max-w-xs flex-col border-l border-border bg-surface p-4 shadow-overlay"
          >
            <div className="flex items-center justify-between border-b border-border pb-3">
              <span className="font-display text-body font-bold text-fg">
                {brandName}
              </span>
              <button
                type="button"
                aria-label="Close menu"
                onClick={closeMenu}
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-control border border-border text-fg hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav aria-label="Mobile navigation links" className="mt-4 flex flex-col gap-1 overflow-y-auto">
              {links.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMenu}
                  className="flex min-h-11 items-center rounded-control px-3 text-body font-medium text-fg transition-colors duration-(--duration-fast) hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
