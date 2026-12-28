"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  CornerDownLeft,
  ExternalLink,
  LogOut,
  Moon,
  Search,
  Sun,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface CommandNavItem {
  href: string;
  label: string;
  group: string;
  icon: LucideIcon;
  badge?: number;
}

interface PaletteEntry {
  id: string;
  label: string;
  hint?: string;
  group: string;
  icon: LucideIcon;
  onSelect: () => void;
}

export function AdminCommandPalette({
  open,
  onClose,
  navItems,
  onLogout,
}: {
  open: boolean;
  onClose: () => void;
  navItems: CommandNavItem[];
  onLogout: () => void;
}) {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [query, setQuery] = React.useState("");
  const [activeIndex, setActiveIndex] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const isDark = resolvedTheme === "dark";

  const entries = React.useMemo<PaletteEntry[]>(() => {
    const navEntries: PaletteEntry[] = navItems.map((item) => ({
      id: `nav-${item.href}`,
      label: item.label,
      hint: item.badge ? `${item.badge} unread` : item.href,
      group: item.group,
      icon: item.icon,
      onSelect: () => {
        onClose();
        router.push(item.href);
      },
    }));

    const actionEntries: PaletteEntry[] = [
      {
        id: "act-view-site",
        label: "Open Public Site",
        hint: "New tab",
        group: "Actions",
        icon: ExternalLink,
        onSelect: () => {
          onClose();
          window.open("/", "_blank", "noopener,noreferrer");
        },
      },
      {
        id: "act-theme",
        label: isDark ? "Switch to Light Mode" : "Switch to Dark Mode",
        hint: "Theme",
        group: "Actions",
        icon: isDark ? Sun : Moon,
        onSelect: () => {
          setTheme(isDark ? "light" : "dark");
          onClose();
        },
      },
      {
        id: "act-logout",
        label: "Sign out",
        hint: "Logout",
        group: "Actions",
        icon: LogOut,
        onSelect: () => {
          onClose();
          onLogout();
        },
      },
    ];

    const all = [...navEntries, ...actionEntries];
    const q = query.trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      (entry) =>
        entry.label.toLowerCase().includes(q) ||
        entry.group.toLowerCase().includes(q) ||
        (entry.hint?.toLowerCase().includes(q) ?? false)
    );
  }, [navItems, query, isDark, setTheme, onClose, router, onLogout]);

  React.useEffect(() => {
    if (!open) return;
    setQuery("");
    setActiveIndex(0);
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [open]);

  React.useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  React.useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) =>
          entries.length === 0 ? 0 : (prev + 1) % entries.length
        );
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) =>
          entries.length === 0 ? 0 : (prev - 1 + entries.length) % entries.length
        );
        return;
      }
      if (e.key === "Enter" && entries[activeIndex]) {
        e.preventDefault();
        entries[activeIndex].onSelect();
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, entries, activeIndex, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-surface-inverse/40 backdrop-blur-xs dark:bg-canvas/70"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="relative z-10 w-full max-w-lg overflow-hidden rounded-panel border border-border bg-surface shadow-overlay"
      >
        <div className="flex items-center gap-2.5 border-b border-border px-4">
          <Search className="h-4 w-4 shrink-0 text-fg-muted" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to page or action..."
            className="h-12 w-full bg-transparent text-small text-fg placeholder:text-fg-subtle focus:outline-none"
          />
          <kbd className="hidden shrink-0 rounded-control border border-border bg-canvas px-1.5 py-0.5 font-mono text-caption text-fg-muted sm:inline-block">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {entries.length === 0 ? (
            <p className="py-8 text-center text-small text-fg-muted">
              No matching commands found.
            </p>
          ) : (
            <div className="space-y-0.5">
              {entries.map((entry, idx) => {
                const Icon = entry.icon;
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={entry.onSelect}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between gap-3 rounded-control px-3 py-2 text-left text-small transition-colors duration-(--duration-fast)",
                      isSelected
                        ? "bg-surface-muted text-fg"
                        : "text-fg-muted hover:bg-surface-muted hover:text-fg"
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="truncate font-medium">{entry.label}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2 text-caption text-fg-subtle">
                      {entry.hint && <span className="font-mono">{entry.hint}</span>}
                      {isSelected && (
                        <CornerDownLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
