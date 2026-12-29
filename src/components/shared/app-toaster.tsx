"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Toaster } from "sonner";

export function AppToaster() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <Toaster
      position="bottom-right"
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      closeButton
      richColors={false}
      toastOptions={{
        classNames: {
          toast:
            "!rounded-panel !border !border-border !bg-surface !text-fg !shadow-overlay !font-sans",
          title: "!text-small !font-semibold !text-fg",
          description: "!text-caption !text-fg-muted",
          actionButton:
            "!rounded-pill !bg-primary-solid !text-primary-solid-fg !text-caption !font-semibold",
          cancelButton:
            "!rounded-pill !border !border-border !bg-canvas !text-fg-muted !text-caption !font-medium",
          closeButton:
            "!border !border-border !bg-surface !text-fg-muted hover:!bg-surface-muted hover:!text-fg",
          success: "!border-success/35",
          error: "!border-danger/35",
          warning: "!border-warning/35",
        },
      }}
    />
  );
}
