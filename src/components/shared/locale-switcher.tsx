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
      className={cn(
        "inline-flex items-center rounded-lg border border-slate-200 bg-slate-100/90 p-0.5 text-xs font-semibold dark:border-slate-800 dark:bg-slate-900",
        isPending && "opacity-60"
      )}
    >
      <button
        type="button"
        onClick={() => handleSelect("th")}
        className={cn(
          "rounded-md px-2.5 py-1 transition cursor-pointer",
          currentLocale === "th"
            ? "bg-white text-blue-600 shadow-xs dark:bg-slate-800 dark:text-blue-400"
            : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        )}
      >
        TH
      </button>
      <button
        type="button"
        onClick={() => handleSelect("en")}
        className={cn(
          "rounded-md px-2.5 py-1 transition cursor-pointer",
          currentLocale === "en"
            ? "bg-white text-blue-600 shadow-xs dark:bg-slate-800 dark:text-blue-400"
            : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        )}
      >
        EN
      </button>
    </div>
  );
}
