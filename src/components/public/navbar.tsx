"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { LocaleSwitcher } from "@/components/shared/locale-switcher";
import { useOptionalLocale } from "@/components/providers/locale-provider";
import { getDictionary, type Locale } from "@/lib/i18n";
import type { SectionVisibility } from "@/lib/public-data";
import { cn } from "@/lib/utils";

const SCROLL_COLLAPSE_THRESHOLD = 48;
const SCROLL_EXPAND_THRESHOLD = 16;

export function PublicNavbar({
  locale: initialLocale,
  visibility,
  brandName,
  brandNameTh,
  brandNameEn,
}: {
  locale: Locale;
  visibility: SectionVisibility;
  brandName: string;
  brandNameTh?: string;
  brandNameEn?: string;
}) {
  const activeLocale = useOptionalLocale()?.locale ?? initialLocale;
  const resolvedBrandName =
    activeLocale === "en"
      ? brandNameEn || brandName
      : brandNameTh || brandName;
  const [open, setOpen] = React.useState(false);
  const [isScrolled, setIsScrolled] = React.useState(false);
  const toggleBtnRef = React.useRef<HTMLButtonElement>(null);
  const drawerRef = React.useRef<HTMLDivElement>(null);
  const t = getDictionary(activeLocale);

  React.useEffect(() => {
    let rafId = 0;

    const updateScrolled = () => {
      const y = window.scrollY;
      setIsScrolled((prev) => {
        if (prev && y < SCROLL_EXPAND_THRESHOLD) return false;
        if (!prev && y > SCROLL_COLLAPSE_THRESHOLD) return true;
        return prev;
      });
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        updateScrolled();
      });
    };

    updateScrolled();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const links = [
    { href: "/#about", label: t.nav.about, show: true },
    { href: "/#skills", label: t.nav.skills, show: visibility.skills },
    { href: "/#experience", label: t.nav.experience, show: visibility.experience },
    { href: "/#projects", label: t.nav.projects, show: visibility.projects },
    { href: "/#certificates", label: t.nav.certificates, show: visibility.certificates },
    { href: "/blog", label: t.nav.blog, show: visibility.blog },
    { href: "/playground", label: "Lab", show: true },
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
      <header
        className={cn(
          "sticky top-0 z-40 w-full",
          isScrolled && "pointer-events-none"
        )}
      >
        <div
          className={cn(
            "pointer-events-auto mx-auto flex items-center justify-between border",
            "transition-[width,max-width,height,transform,border-radius,background-color,border-color,box-shadow,padding,backdrop-filter] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[transform,max-width,border-radius]",
            "motion-reduce:transition-none motion-reduce:duration-0",
            isScrolled
              ? "h-14 w-[calc(100%-1.5rem)] max-w-5xl translate-y-3 rounded-[1.75rem] border-border/80 bg-surface/65 px-3 shadow-overlay backdrop-blur-xl sm:w-[calc(100%-3rem)] sm:px-5"
              : "h-(--nav-height) w-full max-w-full translate-y-0 rounded-none border-transparent border-b-border bg-surface/95 px-4 shadow-none backdrop-blur-md sm:px-6"
          )}
        >
          <div
            className={cn(
              "relative mx-auto flex w-full items-center justify-between gap-3 transition-[max-width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
              isScrolled ? "max-w-5xl" : "max-w-6xl"
            )}
          >
            <Link
              href="/"
              className="absolute left-1/2 inline-flex min-h-11 max-w-[calc(100%-6rem)] shrink-0 -translate-x-1/2 items-center rounded-pill px-2 font-display font-bold tracking-tight text-fg transition-colors duration-(--duration-fast) hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus lg:static lg:max-w-none lg:translate-x-0"
            >
              <span className="truncate text-body">{resolvedBrandName}</span>
            </Link>

            {/* Desktop Nav */}
            <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
              {links.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "group relative inline-flex shrink-0 items-center whitespace-nowrap rounded-pill px-3 py-1.5 text-small font-medium text-fg-muted",
                    "transition-all duration-(--duration-fast) ease-emphasized",
                    "hover:-translate-y-px hover:bg-primary-soft/70 hover:text-primary active:translate-y-0 active:scale-[0.98]",
                    "after:pointer-events-none after:absolute after:bottom-1 after:left-1/2 after:h-0.5 after:w-4 after:-translate-x-1/2 after:scale-x-0 after:rounded-pill after:bg-primary after:transition-transform after:duration-(--duration-fast) after:ease-emphasized hover:after:scale-x-100",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="ml-auto hidden shrink-0 items-center gap-2 lg:flex lg:ml-0">
              <LocaleSwitcher currentLocale={activeLocale} />
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Floating Bottom Pill & Pop-up Menu (Dynamic Island style) */}
      <div className="lg:hidden">
        {/* Scrim */}
        <div
          aria-hidden="true"
          onClick={closeMenu}
          className={cn(
            "fixed inset-0 z-40 bg-surface-inverse/35 backdrop-blur-xs transition-opacity duration-300 ease-emphasized motion-reduce:transition-none dark:bg-canvas/65",
            open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
          )}
        />

        <div className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-xs -translate-x-1/2 flex-col items-center gap-2.5 pointer-events-none">
          {/* Pop-up menu expanding smoothly upward out of the pill */}
          <div
            id="mobile-nav-drawer"
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-hidden={!open}
            aria-label="Mobile navigation"
            className={cn(
              "w-full origin-bottom overflow-visible rounded-[1.5rem] border border-border/80 bg-surface/90 p-3 shadow-overlay backdrop-blur-xl",
              "transition-[transform,opacity,visibility] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
              open
                ? "visible pointer-events-auto translate-y-0 scale-100 opacity-100"
                : "invisible pointer-events-none translate-y-3 scale-95 opacity-0"
            )}
          >
            <nav
              aria-label="Mobile navigation links"
              className="flex max-h-[55svh] flex-col gap-0.5 overflow-y-auto"
            >
              {links.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  tabIndex={open ? 0 : -1}
                  onClick={closeMenu}
                  className="flex min-h-10 items-center rounded-control px-3 text-small font-medium text-fg transition-colors duration-(--duration-fast) hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="mt-2.5 border-t border-border pt-3">
              <div className="flex items-center justify-between gap-3 px-1">
                <div className="flex flex-col gap-1">
                  <span className="text-caption font-medium text-fg-muted">
                    {activeLocale === "en" ? "Language" : "ภาษา"}
                  </span>
                  <LocaleSwitcher currentLocale={activeLocale} variant="dropdown" dropUp />
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-caption font-medium text-fg-muted">
                    {activeLocale === "en" ? "Theme" : "ธีม"}
                  </span>
                  <ThemeToggle />
                </div>
              </div>
            </div>
          </div>

          {/* Floating Bottom Trigger Pill */}
          <button
            ref={toggleBtnRef}
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-nav-drawer"
            onClick={() => setOpen((prev) => !prev)}
            className={cn(
              "pointer-events-auto inline-flex h-11 cursor-pointer items-center gap-2 rounded-[1.75rem] border px-5 text-small font-semibold shadow-overlay backdrop-blur-xl",
              "transition-all duration-(--duration-fast) ease-emphasized hover:scale-[1.03] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
              open
                ? "border-border-strong bg-surface text-fg"
                : "border-border/80 bg-surface/80 text-fg"
            )}
          >
            {open ? (
              <>
                <X className="h-4 w-4" aria-hidden="true" />
                <span>{activeLocale === "en" ? "Close" : "ปิด"}</span>
              </>
            ) : (
              <>
                <Menu className="h-4 w-4 text-primary" aria-hidden="true" />
                <span>{activeLocale === "en" ? "Menu" : "เมนู"}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </>
  );
}
