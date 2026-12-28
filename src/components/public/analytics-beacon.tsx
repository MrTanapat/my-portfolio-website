"use client";

import * as React from "react";
import { toast } from "sonner";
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
      onClick={() => {
        trackClientEvent({
          eventType: "RESUME_DOWNLOAD",
          path: window.location.pathname,
          targetLabel: "Resume PDF",
        });
        toast.success("Opening Resume PDF");
      }}
      className="inline-flex h-(--button-height-lg) items-center justify-center gap-2 rounded-control bg-primary-solid px-6 text-small font-semibold text-primary-solid-fg shadow-raised transition-colors duration-(--duration-fast) hover:bg-primary-solid-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
    >
      <Download className="h-4 w-4" aria-hidden="true" />
      {label}
    </a>
  );
}
