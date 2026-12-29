"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, Globe } from "lucide-react";
import { setLocaleAction } from "@/actions/locale";
import { useOptionalLocale } from "@/components/providers/locale-provider";
import type { Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const LOCALE_OPTIONS: { value: Locale; label: string; short: string }[] = [
  { value: "th", label: "ไทย", short: "TH" },
  { value: "en", label: "English", short: "EN" },
];

export function LocaleSwitcher({
  currentLocale,
  variant = "segmented",
  dropUp = false,
  className,
}: {
  currentLocale: Locale;
  variant?: "segmented" | "dropdown";
  dropUp?: boolean;
  className?: string;
}) {
  const router = useRouter();
  const localeCtx = useOptionalLocale();
  const activeLocale = localeCtx ? localeCtx.locale : currentLocale;
  const [isPending, startTransition] = React.useTransition();
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);

  const handleSelect = (next: Locale) => {
    setOpen(false);
    if (next === activeLocale) return;
    if (localeCtx) {
      localeCtx.setLocale(next);
      return;
    }
    startTransition(async () => {
      await setLocaleAction(next);
      router.refresh();
    });
  };

  React.useEffect(() => {
    if (variant !== "dropdown" || !open) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [variant, open]);

  if (variant === "dropdown") {
    const active = LOCALE_OPTIONS.find((opt) => opt.value === activeLocale) ?? LOCALE_OPTIONS[0];

    return (
      <div
        ref={containerRef}
        className={cn("relative inline-block", isPending && "opacity-60", className)}
      >
        <button
          ref={triggerRef}
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label="Language switcher"
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-control border border-border bg-surface px-3 text-small font-medium text-fg transition-all duration-(--duration-fast) ease-emphasized hover:bg-surface-muted active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
        >
          <Globe className="h-4 w-4 text-fg-muted" aria-hidden="true" />
          <span>{active.label}</span>
          <ChevronDown
            className={cn(
              "h-4 w-4 text-fg-muted transition-transform duration-(--duration-fast) ease-emphasized",
              open && "rotate-180"
            )}
            aria-hidden="true"
          />
        </button>

        {open && (
          <div
            role="menu"
            aria-label="Select language"
            className={cn(
              "absolute left-0 z-50 min-w-36 overflow-hidden rounded-panel border border-border bg-surface p-1 shadow-overlay",
              dropUp ? "bottom-full mb-2" : "top-full mt-2"
            )}
          >
            {LOCALE_OPTIONS.map((opt) => {
              const isSelected = opt.value === activeLocale;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isSelected}
                  onClick={() => handleSelect(opt.value)}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between gap-2 rounded-control px-3 py-2 text-left text-small transition-colors duration-(--duration-fast) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
                    isSelected
                      ? "bg-primary-soft font-semibold text-primary-soft-fg"
                      : "text-fg hover:bg-surface-muted"
                  )}
                >
                  <span>
                    {opt.label}{" "}
                    <span className="text-caption text-fg-muted">({opt.short})</span>
                  </span>
                  {isSelected && <Check className="h-4 w-4 text-primary" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label="Language switcher"
      className={cn(
        "inline-flex h-11 items-center rounded-control border border-border bg-surface-muted p-0.5 text-caption font-semibold sm:h-10",
        isPending && "opacity-60",
        className
      )}
    >
      <button
        type="button"
        aria-pressed={activeLocale === "th"}
        onClick={() => handleSelect("th")}
        className={cn(
          "h-full cursor-pointer rounded-control px-2.5 transition-all duration-(--duration-fast) ease-emphasized active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
          activeLocale === "th"
            ? "bg-surface text-primary shadow-raised"
            : "text-fg-muted hover:text-fg"
        )}
      >
        TH
      </button>
      <button
        type="button"
        aria-pressed={activeLocale === "en"}
        onClick={() => handleSelect("en")}
        className={cn(
          "h-full cursor-pointer rounded-control px-2.5 transition-all duration-(--duration-fast) ease-emphasized active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
          activeLocale === "en"
            ? "bg-surface text-primary shadow-raised"
            : "text-fg-muted hover:text-fg"
        )}
      >
        EN
      </button>
    </div>
  );
}
