"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  Check,
  CheckCircle2,
  Copy,
  Play,
  Sliders,
  Sparkles,
  SwatchBook,
  XCircle,
} from "lucide-react";
import { Card } from "@/components/ui/primitives";
import { useOptionalLocale } from "@/components/providers/locale-provider";
import type { Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type LabTab = "contrast" | "motion" | "tokens";

interface EasingPreset {
  id: string;
  label: string;
  value: string;
  tailwindClass: string;
}

const EASING_PRESETS: EasingPreset[] = [
  {
    id: "emphasized",
    label: "Emphasized",
    value: "cubic-bezier(0.2, 0, 0, 1)",
    tailwindClass: "ease-[cubic-bezier(0.2,0,0,1)]",
  },
  {
    id: "smooth",
    label: "Smooth Out",
    value: "cubic-bezier(0.22, 1, 0.36, 1)",
    tailwindClass: "ease-[cubic-bezier(0.22,1,0.36,1)]",
  },
  {
    id: "snappy",
    label: "Snappy",
    value: "cubic-bezier(0.34, 1.36, 0.64, 1)",
    tailwindClass: "ease-[cubic-bezier(0.34,1.36,0.64,1)]",
  },
  {
    id: "linear",
    label: "Linear",
    value: "linear",
    tailwindClass: "ease-linear",
  },
];

function cssColorToHex(color: string): string | null {
  const trimmed = color.trim();
  if (/^#[0-9a-f]{6}$/i.test(trimmed)) return trimmed.toLowerCase();
  const rgbMatch = trimmed.match(/rgb\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/i);
  if (!rgbMatch) return null;
  const toHex = (n: string) =>
    Math.max(0, Math.min(255, Number(n)))
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(rgbMatch[1])}${toHex(rgbMatch[2])}${toHex(rgbMatch[3])}`;
}

function resolveVarHex(varName: string): string | null {
  if (typeof window === "undefined") return null;
  const probe = document.createElement("span");
  probe.style.color = `var(${varName})`;
  probe.style.display = "none";
  document.body.appendChild(probe);
  const computed = getComputedStyle(probe).color;
  probe.remove();
  return cssColorToHex(computed);
}

function relativeLuminance(hex: string): number {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return 0;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const toLinear = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function getContrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function PlaygroundClient({ locale: initialLocale }: { locale: Locale }) {
  const locale = useOptionalLocale()?.locale ?? initialLocale;
  const [activeTab, setActiveTab] = React.useState<LabTab>("contrast");
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);
  const copyTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  // Lab 1: Contrast checker (initialized dynamically from CSS tokens)
  const [bgColor, setBgColor] = React.useState<string>("canvas");
  const [fgColor, setFgColor] = React.useState<string>("fg");
  const [bgHex, setBgHex] = React.useState<string>("");
  const [fgHex, setFgHex] = React.useState<string>("");

  // Lab 2: Motion studio
  const [easingId, setEasingId] = React.useState<string>("smooth");
  const [durationMs, setDurationMs] = React.useState<number>(450);
  const [motionPlayed, setMotionPlayed] = React.useState<boolean>(false);

  // Lab 3: Token & radius previewer
  const [radiusPx, setRadiusPx] = React.useState<number>(14);
  const [paddingPx, setPaddingPx] = React.useState<number>(24);

  React.useEffect(() => {
    const resolvedBg = resolveVarHex("--primary-solid");
    const resolvedFg = resolveVarHex("--primary-solid-fg");
    if (resolvedBg) setBgHex(resolvedBg);
    if (resolvedFg) setFgHex(resolvedFg);
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const applyPreset = (bgVar: string, fgVar: string, label: string) => {
    const nextBg = resolveVarHex(bgVar);
    const nextFg = resolveVarHex(fgVar);
    if (nextBg) setBgHex(nextBg);
    if (nextFg) setFgHex(nextFg);
    setBgColor(label);
    setFgColor(fgVar);
  };

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      toast.success(
        locale === "en" ? "Copied to clipboard" : "คัดลอกเรียบร้อยแล้ว"
      );
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      toast.error(
        locale === "en" ? "Could not copy" : "ไม่สามารถคัดลอกได้"
      );
    }
  };

  const contrastRatio =
    bgHex && fgHex ? getContrastRatio(bgHex, fgHex) : 1;
  const passAANormal = contrastRatio >= 4.5;
  const passAALarge = contrastRatio >= 3;
  const passAAA = contrastRatio >= 7;

  const selectedEasing =
    EASING_PRESETS.find((p) => p.id === easingId) ?? EASING_PRESETS[0];
  const motionSnippet = `transition-all duration-[${durationMs}ms] ${selectedEasing.tailwindClass}`;
  const tokenSnippet = `border-radius: ${radiusPx}px;\npadding: ${paddingPx}px;`;

  const tabs: { id: LabTab; label: string; icon: React.ReactNode }[] = [
    {
      id: "contrast",
      label: locale === "en" ? "Contrast Checker" : "ตรวจ Contrast",
      icon: <SwatchBook className="h-4 w-4" aria-hidden="true" />,
    },
    {
      id: "motion",
      label: locale === "en" ? "Motion Studio" : "ทดลอง Motion",
      icon: <Sparkles className="h-4 w-4" aria-hidden="true" />,
    },
    {
      id: "tokens",
      label: locale === "en" ? "Token Preview" : "ปรับ Token",
      icon: <Sliders className="h-4 w-4" aria-hidden="true" />,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Lab Switcher */}
      <div
        role="tablist"
        aria-label={locale === "en" ? "Playground labs" : "เลือกเครื่องมือทดลอง"}
        className="flex flex-wrap items-center justify-center gap-2"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "inline-flex h-10 cursor-pointer items-center gap-2 rounded-pill border px-4 text-small font-medium transition-all duration-(--duration-fast) ease-emphasized hover:-translate-y-px active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus",
                isActive
                  ? "border-transparent bg-primary-solid text-primary-solid-fg shadow-raised"
                  : "border-border bg-surface text-fg-muted hover:border-border-strong hover:text-fg"
              )}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Lab 1: WCAG Contrast Checker */}
      {activeTab === "contrast" && (
        <Card className="mx-auto max-w-4xl space-y-6 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lead font-bold text-fg">
                {locale === "en"
                  ? "WCAG 2.1 Contrast Checker"
                  : "ตรวจสอบ Contrast ตามเกณฑ์ WCAG 2.1"}
              </h2>
              <p className="text-small text-fg-muted">
                {locale === "en"
                  ? "Test any text/background pair or sample this site's active theme tokens."
                  : "เลือกคู่สีหรือดึง token จากธีมปัจจุบันเพื่อตรวจความอ่านง่ายแบบเรียลไทม์"}
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() =>
                  applyPreset("--primary-solid", "--primary-solid-fg", "Button")
                }
                className="cursor-pointer rounded-pill border border-border bg-canvas px-3 py-1 text-caption font-medium text-fg-muted hover:border-border-strong hover:text-fg"
              >
                {locale === "en" ? "Primary Button" : "ปุ่มหลัก"}
              </button>
              <button
                type="button"
                onClick={() => applyPreset("--surface", "--primary", "Accent")}
                className="cursor-pointer rounded-pill border border-border bg-canvas px-3 py-1 text-caption font-medium text-fg-muted hover:border-border-strong hover:text-fg"
              >
                {locale === "en" ? "Accent Text" : "สีข้อความ Accent"}
              </button>
              <button
                type="button"
                onClick={() => applyPreset("--match", "--match-fg", "Match")}
                className="cursor-pointer rounded-pill border border-border bg-canvas px-3 py-1 text-caption font-medium text-fg-muted hover:border-border-strong hover:text-fg"
              >
                Hiring Lens
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Controls */}
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3 rounded-control border border-border bg-canvas p-3.5">
                <div>
                  <label
                    htmlFor="pg-bg-color"
                    className="block text-caption font-semibold text-fg"
                  >
                    {locale === "en" ? "Background" : "สีพื้นหลัง"}
                  </label>
                  <span className="font-mono text-caption text-fg-muted">
                    {bgHex || bgColor}
                  </span>
                </div>
                <input
                  id="pg-bg-color"
                  type="color"
                  value={bgHex || undefined}
                  onChange={(e) => setBgHex(e.target.value)}
                  className="h-10 w-14 cursor-pointer rounded-control border border-border bg-transparent p-0.5"
                />
              </div>

              <div className="flex items-center justify-between gap-3 rounded-control border border-border bg-canvas p-3.5">
                <div>
                  <label
                    htmlFor="pg-fg-color"
                    className="block text-caption font-semibold text-fg"
                  >
                    {locale === "en" ? "Text / Foreground" : "สีตัวอักษร"}
                  </label>
                  <span className="font-mono text-caption text-fg-muted">
                    {fgHex || fgColor}
                  </span>
                </div>
                <input
                  id="pg-fg-color"
                  type="color"
                  value={fgHex || undefined}
                  onChange={(e) => setFgHex(e.target.value)}
                  className="h-10 w-14 cursor-pointer rounded-control border border-border bg-transparent p-0.5"
                />
              </div>

              <div className="flex items-center justify-between rounded-control border border-border bg-canvas p-3.5">
                <div>
                  <p className="text-caption font-semibold text-fg-muted">
                    {locale === "en" ? "Contrast Ratio" : "อัตราส่วน Contrast"}
                  </p>
                  <p className="font-display text-h2 font-bold text-fg">
                    {bgHex && fgHex ? `${contrastRatio.toFixed(2)}:1` : "—"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    copyText(
                      "contrast",
                      `color: ${fgHex}; background-color: ${bgHex}; /* ${contrastRatio.toFixed(2)}:1 */`
                    )
                  }
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-pill border border-border bg-surface px-3 text-caption font-medium text-fg-muted hover:border-border-strong hover:text-fg"
                >
                  {copiedKey === "contrast" ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-success" />
                      {locale === "en" ? "Copied" : "คัดลอกแล้ว"}
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      CSS
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Live Preview + WCAG Status */}
            <div className="flex flex-col justify-between gap-4">
              <div
                className="flex flex-1 flex-col justify-center rounded-panel border border-border p-6"
                style={{
                  backgroundColor: bgHex || "var(--primary-solid)",
                  color: fgHex || "var(--primary-solid-fg)",
                }}
              >
                <p className="font-display text-lead font-bold">
                  {locale === "en"
                    ? "Sample Heading Text"
                    : "ตัวอย่างหัวข้อภาษาไทย"}
                </p>
                <p className="mt-1.5 text-small opacity-90">
                  {locale === "en"
                    ? "Readable contrast makes every interface feel calm, sharp, and inclusive."
                    : "ความคมชัดที่เหมาะสมช่วยให้ทุกหน้าจออ่านง่าย สบายตา และเข้าถึงได้ทุกคน"}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: "AA Large (3:1)", pass: passAALarge },
                  { label: "AA Normal (4.5:1)", pass: passAANormal },
                  { label: "AAA (7:1)", pass: passAAA },
                ].map((check) => (
                  <div
                    key={check.label}
                    className={cn(
                      "flex flex-col items-center gap-1 rounded-control border px-2 py-2.5 text-center",
                      check.pass
                        ? "border-success/25 bg-success-soft text-success"
                        : "border-danger/25 bg-danger-soft text-danger"
                    )}
                  >
                    {check.pass ? (
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <XCircle className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span className="text-caption font-semibold leading-tight">
                      {check.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Lab 2: Motion & Easing Studio */}
      {activeTab === "motion" && (
        <Card className="mx-auto max-w-4xl space-y-6 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lead font-bold text-fg">
                {locale === "en"
                  ? "Motion & Easing Studio"
                  : "ทดลองจังหวะ Motion & Easing"}
              </h2>
              <p className="text-small text-fg-muted">
                {locale === "en"
                  ? "Compare CSS cubic-bezier curves and copy the exact Tailwind utility."
                  : "เปรียบเทียบจังหวะ animation แบบ GPU-accelerated และคัดลอก Tailwind class ได้เลย"}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setMotionPlayed((prev) => !prev)}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-pill bg-primary-solid px-5 text-small font-semibold text-primary-solid-fg shadow-raised transition-colors duration-(--duration-fast) hover:bg-primary-solid-hover active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              {locale === "en" ? "Play" : "เล่น"}
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {EASING_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setEasingId(preset.id)}
                className={cn(
                  "cursor-pointer rounded-pill border px-3.5 py-1.5 text-caption font-semibold transition-colors duration-(--duration-fast)",
                  easingId === preset.id
                    ? "border-primary bg-primary-soft text-primary-soft-fg"
                    : "border-border bg-canvas text-fg-muted hover:border-border-strong hover:text-fg"
                )}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-caption font-medium text-fg-muted">
              <label htmlFor="pg-duration">Duration</label>
              <span className="font-mono text-fg">{durationMs}ms</span>
            </div>
            <input
              id="pg-duration"
              type="range"
              min={150}
              max={750}
              step={50}
              value={durationMs}
              onChange={(e) => setDurationMs(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>

          {/* Track */}
          <div className="relative overflow-hidden rounded-panel border border-border bg-canvas p-6">
            <div className="@container relative h-12 w-full rounded-pill bg-surface-muted">
              <div
                className="absolute left-1.5 top-1.5 h-9 w-9 rounded-pill bg-primary-solid shadow-raised"
                style={{
                  transform: motionPlayed
                    ? "translateX(calc(100cqw - 3rem))"
                    : "translateX(0)",
                  transitionProperty: "transform, border-radius",
                  transitionDuration: `${durationMs}ms`,
                  transitionTimingFunction: selectedEasing.value,
                }}
              />
            </div>
            <p className="mt-3 text-center text-caption text-fg-muted">
              {selectedEasing.value}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-border bg-canvas px-4 py-3">
            <code className="break-all font-mono text-caption text-fg">
              {motionSnippet}
            </code>
            <button
              type="button"
              onClick={() => copyText("motion", motionSnippet)}
              className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-pill border border-border bg-surface px-3 text-caption font-medium text-fg-muted hover:border-border-strong hover:text-fg"
            >
              {copiedKey === "motion" ? (
                <>
                  <Check className="h-3.5 w-3.5 text-success" />
                  {locale === "en" ? "Copied" : "คัดลอกแล้ว"}
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </>
              )}
            </button>
          </div>
        </Card>
      )}

      {/* Lab 3: Token & Radius Previewer */}
      {activeTab === "tokens" && (
        <Card className="mx-auto max-w-4xl space-y-6 p-6 sm:p-8">
          <div>
            <h2 className="font-display text-lead font-bold text-fg">
              {locale === "en"
                ? "Design Token & Radius Previewer"
                : "ทดลองปรับ Radius & Padding Tokens"}
            </h2>
            <p className="text-small text-fg-muted">
              {locale === "en"
                ? "Tune radius and spacing tokens to feel how density changes UI tone."
                : "ลองเลื่อนปรับความโค้งและระยะหายใจเพื่อดูผลต่อบุคลิกของ Component"}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-caption font-medium text-fg-muted">
                  <label htmlFor="pg-radius">Border Radius</label>
                  <span className="font-mono text-fg">{radiusPx}px</span>
                </div>
                <input
                  id="pg-radius"
                  type="range"
                  min={0}
                  max={28}
                  step={2}
                  value={radiusPx}
                  onChange={(e) => setRadiusPx(Number(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-caption font-medium text-fg-muted">
                  <label htmlFor="pg-padding">Card Padding</label>
                  <span className="font-mono text-fg">{paddingPx}px</span>
                </div>
                <input
                  id="pg-padding"
                  type="range"
                  min={12}
                  max={40}
                  step={4}
                  value={paddingPx}
                  onChange={(e) => setPaddingPx(Number(e.target.value))}
                  className="w-full accent-primary"
                />
              </div>

              <div className="flex items-center justify-between gap-2 rounded-control border border-border bg-canvas px-4 py-3">
                <code className="whitespace-pre-line font-mono text-caption text-fg">
                  {tokenSnippet}
                </code>
                <button
                  type="button"
                  onClick={() => copyText("tokens", tokenSnippet)}
                  className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-pill border border-border bg-surface px-3 text-caption font-medium text-fg-muted hover:border-border-strong hover:text-fg"
                >
                  {copiedKey === "tokens" ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-success" />
                      {locale === "en" ? "Copied" : "คัดลอกแล้ว"}
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-center rounded-panel border border-border bg-canvas p-6">
              <div
                className="w-full border border-border-strong bg-surface shadow-raised transition-[border-radius,padding] duration-150"
                style={{
                  borderRadius: `${radiusPx}px`,
                  padding: `${paddingPx}px`,
                }}
              >
                <p className="text-caption font-semibold uppercase tracking-wider text-primary">
                  Preview Card
                </p>
                <h3 className="mt-1 font-display text-lead font-bold text-fg">
                  {locale === "en" ? "Design System" : "ระบบดีไซน์"}
                </h3>
                <p className="mt-1.5 text-small text-fg-muted">
                  {locale === "en"
                    ? "Small token shifts dramatically change how calm or sharp an app feels."
                    : "การเปลี่ยนค่า Token เล็กน้อยเปลี่ยนความรู้สึกของทั้งแอปได้ทันที"}
                </p>
                <button
                  type="button"
                  className="mt-4 inline-flex h-9 items-center bg-primary-solid px-4 text-caption font-semibold text-primary-solid-fg"
                  style={{
                    borderRadius: `${Math.max(4, Math.round(radiusPx * 0.6))}px`,
                  }}
                >
                  {locale === "en" ? "Action" : "ตัวอย่างปุ่ม"}
                </button>
              </div>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
