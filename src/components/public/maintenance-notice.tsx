"use client";

import Link from "next/link";
import { Wrench } from "lucide-react";
import { useOptionalLocale } from "@/components/providers/locale-provider";
import type { Locale } from "@/lib/i18n";

export function MaintenanceScreen({
  initialLocale,
  fullNameTh,
  fullNameEn,
  messageTh,
  messageEn,
}: {
  initialLocale: Locale;
  fullNameTh: string;
  fullNameEn: string;
  messageTh?: string | null;
  messageEn?: string | null;
}) {
  const locale = useOptionalLocale()?.locale ?? initialLocale;
  const fullName =
    (locale === "en" ? fullNameEn || fullNameTh : fullNameTh || fullNameEn) ||
    "Tanapat Nukool";
  const maintenanceMsg =
    (locale === "en" ? messageEn || messageTh : messageTh || messageEn) ||
    "Scheduled maintenance in progress.";

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 text-center">
      <div className="max-w-md space-y-4 rounded-panel border border-border bg-surface p-8 shadow-raised">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-panel bg-warning-soft text-warning">
          <Wrench className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="font-display text-h3 font-bold text-fg">{fullName}</h1>
        <p className="text-small text-fg-muted">{maintenanceMsg}</p>
      </div>
    </div>
  );
}

export function MaintenanceAdminBanner({
  initialLocale,
}: {
  initialLocale: Locale;
}) {
  const locale = useOptionalLocale()?.locale ?? initialLocale;

  return (
    <div className="border-b border-warning/30 bg-warning-soft px-4 py-2 text-center text-caption font-semibold text-warning">
      {locale === "en" ? (
        <>
          Maintenance Mode is enabled — visible because you are signed in as
          Admin ({" "}
          <Link href="/admin/config" className="underline">
            Open Config
          </Link>{" "}
          )
        </>
      ) : (
        <>
          โหมดปิดปรับปรุง (Maintenance Mode) กำลังเปิดอยู่ —
          มองเห็นหน้านี้เพราะล็อกอิน Admin อยู่ ({" "}
          <Link href="/admin/config" className="underline">
            ไปที่หน้า Config
          </Link>{" "}
          )
        </>
      )}
    </div>
  );
}
