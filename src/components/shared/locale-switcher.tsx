"use client";

import * as React from "react";
import { setLocaleAction } from "@/actions/locale";
import type { Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function LocaleSwitcher({ currentLocale }: { currentLocale: Locale }) {
  const [isPending, startTransition] = React.useTransition();

  const handleSelect = (next: Locale) => {
    if (next === currentLocale) return;
    startTransition(async () => {
      await setLocaleAction(next);
    });
  };

  return (
    <div
      role="group"
      aria-label="Language switcher"
      className={cn(
        "inline-flex h-11 items-center rounded-control border border-border bg-surface-muted p-0.5 text-caption font-semibold sm:h-10",
        isPending && "opacity-60"
      )}
    >
      <button
        type="button"
        aria-pressed={currentLocale === "th"}
        onClick={() => handleSelect("th")}
        className={cn(
          "h-full cursor-pointer rounded-control px-2.5 transition-colors duration-(--duration-fast) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
          currentLocale === "th"
            ? "bg-surface text-primary shadow-raised"
            : "text-fg-muted hover:text-fg"
        )}
      >
        TH
      </button>
      <button
        type="button"
        aria-pressed={currentLocale === "en"}
        onClick={() => handleSelect("en")}
        className={cn(
          "h-full cursor-pointer rounded-control px-2.5 transition-colors duration-(--duration-fast) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
          currentLocale === "en"
            ? "bg-surface text-primary shadow-raised"
            : "text-fg-muted hover:text-fg"
        )}
      >
        EN
      </button>
    </div>
  );
}
