"use client";

import * as React from "react";
import { BarChart3, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DailyMetricPoint {
  key: string;
  label: string;
  dateLabel: string;
  views: number;
  interactions: number;
}

export function OverviewChart({ data30d }: { data30d: DailyMetricPoint[] }) {
  const [range, setRange] = React.useState<"7d" | "30d">("7d");
  const [chartType, setChartType] = React.useState<"bar" | "area">("area");
  const [hoveredIdx, setHoveredIdx] = React.useState<number | null>(null);

  const visibleData = React.useMemo(
    () => (range === "7d" ? data30d.slice(-7) : data30d),
    [data30d, range]
  );

  const totalViews = React.useMemo(
    () => visibleData.reduce((sum, d) => sum + d.views, 0),
    [visibleData]
  );
  const totalClicks = React.useMemo(
    () => visibleData.reduce((sum, d) => sum + d.interactions, 0),
    [visibleData]
  );
  const maxVal = React.useMemo(() => {
    const rawMax = Math.max(
      1,
      ...visibleData.map((d) =>
        chartType === "bar" ? d.views + d.interactions : Math.max(d.views, d.interactions)
      )
    );
    // Round up cleanly for nice grid ticks
    return rawMax <= 4 ? 4 : Math.ceil(rawMax / 4) * 4;
  }, [visibleData, chartType]);

  const activePoint =
    hoveredIdx !== null && visibleData[hoveredIdx]
      ? visibleData[hoveredIdx]
      : null;

  // SVG dimensions for smooth area chart
  const svgW = 640;
  const svgH = 200;
  const padY = 12;
  const usableH = svgH - padY * 2;
  const stepX =
    visibleData.length > 1 ? svgW / (visibleData.length - 1) : svgW;

  const toY = (val: number) => padY + usableH - (val / maxVal) * usableH;

  const viewsPoints = visibleData.map((d, i) => ({
    x: i * stepX,
    y: toY(d.views),
  }));
  const clicksPoints = visibleData.map((d, i) => ({
    x: i * stepX,
    y: toY(d.interactions),
  }));

  const buildLinePath = (pts: { x: number; y: number }[]) =>
    pts
      .map((p, i) => {
        if (i === 0) return `M ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
        const prev = pts[i - 1];
        const cx = ((prev.x + p.x) / 2).toFixed(1);
        return `C ${cx} ${prev.y.toFixed(1)}, ${cx} ${p.y.toFixed(1)}, ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
      })
      .join(" ");

  const buildAreaPath = (pts: { x: number; y: number }[]) => {
    if (pts.length === 0) return "";
    const line = buildLinePath(pts);
    const last = pts[pts.length - 1];
    const first = pts[0];
    return `${line} L ${last.x.toFixed(1)} ${svgH} L ${first.x.toFixed(1)} ${svgH} Z`;
  };

  const yTicks = [maxVal, Math.round(maxVal / 2), 0];

  return (
    <div className="flex h-full flex-col">
      {/* Header + Controls */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-0.5">
          <h2 className="font-display text-body font-semibold text-fg">
            Traffic Overview
          </h2>
          <p className="text-caption text-fg-muted">
            <span className="font-semibold tabular-nums text-fg">
              {totalViews.toLocaleString()}
            </span>{" "}
            views ·{" "}
            <span className="font-semibold tabular-nums text-fg">
              {totalClicks.toLocaleString()}
            </span>{" "}
            clicks
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Range Toggle */}
          <div className="inline-flex rounded-control border border-border bg-canvas p-0.5 text-caption">
            {(["7d", "30d"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  setRange(r);
                  setHoveredIdx(null);
                }}
                className={cn(
                  "cursor-pointer rounded-control px-2.5 py-1 font-medium uppercase transition-colors duration-(--duration-fast)",
                  range === r
                    ? "bg-surface text-fg shadow-raised"
                    : "text-fg-muted hover:text-fg"
                )}
              >
                {r}
              </button>
            ))}
          </div>

          {/* Chart Type Toggle */}
          <div className="inline-flex rounded-control border border-border bg-canvas p-0.5">
            <button
              type="button"
              aria-label="Area chart"
              title="Area chart"
              onClick={() => setChartType("area")}
              className={cn(
                "inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-control transition-colors duration-(--duration-fast)",
                chartType === "area"
                  ? "bg-surface text-fg shadow-raised"
                  : "text-fg-muted hover:text-fg"
              )}
            >
              <TrendingUp className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="Bar chart"
              title="Bar chart"
              onClick={() => setChartType("bar")}
              className={cn(
                "inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-control transition-colors duration-(--duration-fast)",
                chartType === "bar"
                  ? "bg-surface text-fg shadow-raised"
                  : "text-fg-muted hover:text-fg"
              )}
            >
              <BarChart3 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-3 flex items-center justify-between gap-3 text-caption text-fg-muted">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-primary-solid" />
            Views
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-primary" />
            Clicks
          </span>
        </div>

        {/* Dynamic Hover Summary */}
        <div className="min-h-5 text-right font-mono tabular-nums">
          {activePoint ? (
            <span className="text-fg">
              {activePoint.dateLabel} · {activePoint.views}v /{" "}
              {activePoint.interactions}c
            </span>
          ) : (
            <span className="text-fg-subtle">Hover chart to inspect</span>
          )}
        </div>
      </div>

      {/* Chart Canvas */}
      <div
        className="relative mt-4 flex h-52 w-full gap-2"
        onMouseLeave={() => setHoveredIdx(null)}
      >
        {/* Y-Axis Labels */}
        <div className="flex h-full w-7 shrink-0 flex-col justify-between pb-6 text-right font-mono text-caption tabular-nums text-fg-subtle">
          {yTicks.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>

        {/* Plot Area */}
        <div className="relative flex flex-1 flex-col">
          <div className="relative flex-1">
            {/* Horizontal dashed gridlines */}
            <div className="pointer-events-none absolute inset-0 flex flex-col justify-between">
              {yTicks.map((t) => (
                <div
                  key={t}
                  className="w-full border-t border-dashed border-border"
                />
              ))}
            </div>

            {chartType === "area" ? (
              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                preserveAspectRatio="none"
                className="relative z-10 h-full w-full overflow-visible"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="pgViewsFill" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor="var(--primary-solid)"
                      stopOpacity="0.18"
                    />
                    <stop
                      offset="100%"
                      stopColor="var(--primary-solid)"
                      stopOpacity="0"
                    />
                  </linearGradient>
                  <linearGradient id="pgClicksFill" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor="var(--primary)"
                      stopOpacity="0.22"
                    />
                    <stop
                      offset="100%"
                      stopColor="var(--primary)"
                      stopOpacity="0"
                    />
                  </linearGradient>
                </defs>

                <path
                  d={buildAreaPath(viewsPoints)}
                  fill="url(#pgViewsFill)"
                />
                <path
                  d={buildLinePath(viewsPoints)}
                  fill="none"
                  stroke="var(--primary-solid)"
                  strokeWidth="2.5"
                  vectorEffect="non-scaling-stroke"
                />

                <path
                  d={buildAreaPath(clicksPoints)}
                  fill="url(#pgClicksFill)"
                />
                <path
                  d={buildLinePath(clicksPoints)}
                  fill="none"
                  stroke="var(--primary)"
                  strokeWidth="2"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            ) : (
              <div
                className={cn(
                  "relative z-10 flex h-full items-end",
                  range === "7d" ? "gap-3 sm:gap-5" : "gap-1"
                )}
              >
                {visibleData.map((d, idx) => {
                  const total = d.views + d.interactions;
                  const pct = total > 0 ? Math.max(4, (total / maxVal) * 100) : 0;
                  const viewShare = total > 0 ? (d.views / total) * 100 : 0;
                  const clickShare =
                    total > 0 ? (d.interactions / total) * 100 : 0;
                  const isHovered = hoveredIdx === idx;

                  return (
                    <div
                      key={d.key}
                      onMouseEnter={() => setHoveredIdx(idx)}
                      className="flex h-full flex-1 flex-col justify-end"
                    >
                      {total > 0 ? (
                        <div
                          style={{ height: `${pct}%` }}
                          className={cn(
                            "flex w-full flex-col justify-end overflow-hidden rounded-t-sm transition-opacity duration-(--duration-fast)",
                            hoveredIdx !== null && !isHovered && "opacity-40"
                          )}
                        >
                          {d.interactions > 0 && (
                            <div
                              style={{ height: `${clickShare}%` }}
                              className="w-full bg-primary"
                            />
                          )}
                          {d.views > 0 && (
                            <div
                              style={{ height: `${viewShare}%` }}
                              className="w-full bg-primary-solid"
                            />
                          )}
                        </div>
                      ) : (
                        <div className="h-0.5 w-full rounded-pill bg-border" />
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Invisible hover hit columns for Area chart */}
            {chartType === "area" && (
              <div className="absolute inset-0 z-20 flex">
                {visibleData.map((d, idx) => (
                  <div
                    key={d.key}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    className={cn(
                      "h-full flex-1 border-r border-transparent transition-colors duration-(--duration-fast)",
                      hoveredIdx === idx && "border-r-border-strong bg-surface-muted/20"
                    )}
                  />
                ))}
              </div>
            )}
          </div>

          {/* X-Axis Labels */}
          <div className="mt-2 flex justify-between text-caption text-fg-subtle">
            {visibleData.map((d, idx) => {
              const showLabel =
                range === "7d" || idx === 0 || idx === visibleData.length - 1 || idx % 6 === 0;
              return (
                <span
                  key={d.key}
                  className={cn(
                    "truncate text-center",
                    range === "7d" ? "flex-1" : "",
                    !showLabel && "hidden",
                    hoveredIdx === idx && "font-semibold text-fg"
                  )}
                >
                  {range === "7d" ? d.label : d.dateLabel}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
