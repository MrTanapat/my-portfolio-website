"use client";

import * as React from "react";
import { LOCALE_COOKIE_NAME, type Locale } from "@/lib/i18n";

interface LocaleContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
}

const LocaleContext = React.createContext<LocaleContextValue | null>(null);

export function LocaleProvider({
  initialLocale,
  children,
}: {
  initialLocale: Locale;
  children: React.ReactNode;
}) {
  const [locale, setLocaleState] = React.useState<Locale>(initialLocale);

  React.useEffect(() => {
    const match = document.cookie.match(
      new RegExp(`(?:^|;\\s*)${LOCALE_COOKIE_NAME}=(th|en)(?:;|$)`)
    );
    const cookieLocale = match?.[1] as Locale | undefined;
    const next =
      cookieLocale === "th" || cookieLocale === "en"
        ? cookieLocale
        : initialLocale;
    setLocaleState(next);
    document.documentElement.lang = next;
  }, [initialLocale]);

  const setLocale = React.useCallback((next: Locale) => {
    const valid: Locale = next === "en" ? "en" : "th";
    setLocaleState(valid);
    if (typeof document !== "undefined") {
      document.cookie = `${LOCALE_COOKIE_NAME}=${valid}; path=/; max-age=31536000; SameSite=Lax`;
      document.documentElement.lang = valid;
    }
  }, []);

  const value = React.useMemo(
    () => ({ locale, setLocale }),
    [locale, setLocale]
  );

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  const ctx = React.useContext(LocaleContext);
  if (!ctx) {
    throw new Error("useLocale must be used within a LocaleProvider");
  }
  return ctx;
}

export function useOptionalLocale(): LocaleContextValue | null {
  return React.useContext(LocaleContext);
}
