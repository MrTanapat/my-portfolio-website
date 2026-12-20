"use client";

import * as React from "react";
import { Download } from "lucide-react";

export function trackClientEvent(payload: {
  eventType:
    | "PAGE_VIEW"
    | "PROJECT_CLICK"
    | "BLOG_VIEW"
    | "RESUME_DOWNLOAD";
  path: string;
  targetId?: string;
  targetLabel?: string;
}) {
  try {
    fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...payload,
        referrer: typeof document !== "undefined" ? document.referrer : "",
      }),
      keepalive: true,
    }).catch(() => null);
  } catch {
    // Ignore client beacon failures
  }
}

export function AnalyticsBeacon({
  eventType = "PAGE_VIEW",
  path,
  targetId,
  targetLabel,
}: {
  eventType?: "PAGE_VIEW" | "PROJECT_CLICK" | "BLOG_VIEW";
  path: string;
  targetId?: string;
  targetLabel?: string;
}) {
  React.useEffect(() => {
    trackClientEvent({ eventType, path, targetId, targetLabel });
  }, [eventType, path, targetId, targetLabel]);

  return null;
}

export function ResumeDownloadButton({
  resumeUrl,
  label,
}: {
  resumeUrl: string;
  label: string;
}) {
  if (!resumeUrl) return null;

  return (
    <a
      href={resumeUrl}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() =>
        trackClientEvent({
          eventType: "RESUME_DOWNLOAD",
          path: window.location.pathname,
          targetLabel: "Resume PDF",
        })
      }
      className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 shadow-xs transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
    >
      <Download className="h-4 w-4 text-blue-600 dark:text-blue-400" />
      {label}
    </a>
  );
}
