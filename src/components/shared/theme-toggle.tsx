"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <button
      type="button"
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="group inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-control border border-border bg-surface text-fg-muted transition-all duration-(--duration-fast) ease-emphasized hover:-translate-y-px hover:bg-surface-muted hover:text-fg active:translate-y-0 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus sm:h-10 sm:w-10"
    >
      {mounted ? (
        isDark ? (
          <Sun className="h-4 w-4 text-warning transition-transform duration-(--duration-fast) ease-emphasized group-hover:rotate-12" aria-hidden="true" />
        ) : (
          <Moon className="h-4 w-4 text-fg transition-transform duration-(--duration-fast) ease-emphasized group-hover:-rotate-12" aria-hidden="true" />
        )
      ) : (
        <span className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );
}
