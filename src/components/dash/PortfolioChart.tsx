import { useId, useMemo, useState } from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useTranslation } from "react-i18next";
import { useTheme } from "../../context/ThemeContext";
import { RANGES, changeOver, sliceRange } from "../../lib/portfolioHistory";
import type { HistoryPoint, Range } from "../../lib/portfolioHistory";

/**
 * Both series are drawn in the account's currency on one axis: the benchmark
 * is rebased to the same starting cash, so no second y-scale is needed.
 *
 * The benchmark is deliberately a recessive grey and dashed. It is a reference
 * line, not a competing series, and the dash means the two are still told
 * apart without relying on colour.
 */
const COLORS = {
  light: { line: "#6d5ae6", fillTop: "#6d5ae6", bench: "#64748b", grid: "#e2e8f0" },
  dark: { line: "#8b7fff", fillTop: "#8b7fff", bench: "#94a3b8", grid: "#ffffff1a" },
};

interface PortfolioChartProps {
  points: HistoryPoint[];
  format: (n: number) => string;
  loading?: boolean;
  benchmarkMissing?: boolean;
  height?: number;
}

interface TooltipPayload {
  active?: boolean;
  // Recharts types this entry's own payload as optional, so it is narrowed
  // at the point of use rather than asserted here.
  payload?: readonly { payload?: HistoryPoint }[];
}

function PortfolioChart({
  points,
  format,
  loading = false,
  benchmarkMissing = false,
  height = 240,
}: PortfolioChartProps) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const gradientId = useId();
  const [range, setRange] = useState<Range>("3M");

  const c = COLORS[theme === "dark" ? "dark" : "light"];
  const data = useMemo(() => sliceRange(points, range), [points, range]);
  const change = useMemo(() => changeOver(data), [data]);
  const hasBenchmark = !benchmarkMissing && data.some((p) => p.benchmark !== null);

  const up = change.absolute >= 0;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Legend. Two series, so identity is named, not colour-only. */}
        <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
          <span className="flex items-center gap-1.5">
            <svg width="18" height="8" aria-hidden="true">
              <line
                x1="0"
                y1="4"
                x2="18"
                y2="4"
                stroke={c.line}
                strokeWidth="2.5"
              />
            </svg>
            {t("dashboard.chart.yours")}
          </span>
          {hasBenchmark && (
            <span className="flex items-center gap-1.5">
              <svg width="18" height="8" aria-hidden="true">
                <line
                  x1="0"
                  y1="4"
                  x2="18"
                  y2="4"
                  stroke={c.bench}
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
              </svg>
              {t("dashboard.chart.benchmark")}
            </span>
          )}
        </div>

        <div
          role="radiogroup"
          aria-label={t("dashboard.chart.rangeLabel")}
          className="flex items-center gap-0.5 rounded-lg bg-gray-100 p-0.5 dark:bg-white/5"
        >
          {RANGES.map((r) => (
            <button
              key={r}
              role="radio"
              aria-checked={r === range}
              onClick={() => setRange(r)}
              className={`min-h-8 rounded-md px-2.5 text-xs font-medium transition-colors ${
                r === range
                  ? "bg-white text-gray-900 shadow-sm dark:bg-white/15 dark:text-white"
                  : "text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-2 flex items-baseline gap-2 text-sm">
        <span
          className={`font-semibold tabular-nums ${
            up
              ? "text-emerald-600 dark:text-emerald-400"
              : "text-red-600 dark:text-red-400"
          }`}
        >
          {up ? "▲" : "▼"} {format(Math.abs(change.absolute))}
        </span>
        <span className="text-gray-500 dark:text-gray-400">
          {t("dashboard.chart.overRange", { range })}
        </span>
      </div>

      {loading && points.length === 0 ? (
        <div
          className="flex items-center justify-center text-sm text-gray-500 dark:text-gray-400"
          style={{ height }}
        >
          {t("dashboard.chart.loading")}
        </div>
      ) : (
        <div style={{ height }} className="mt-2">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={data}
              margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
            >
              <defs>
                <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor={c.fillTop} stopOpacity={0.4} />
                  <stop offset="1" stopColor={c.fillTop} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                vertical={false}
                stroke={c.grid}
                strokeDasharray="3 3"
              />
              <XAxis
                dataKey="t"
                tickLine={false}
                axisLine={false}
                minTickGap={48}
                tick={{ fontSize: 11, fill: "#94a3b8" }}
                tickFormatter={(v) =>
                  new Date(Number(v)).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                  })
                }
              />
              <YAxis
                hide
                domain={["dataMin - 200", "dataMax + 200"]}
              />
              <Tooltip
                cursor={{ stroke: c.bench, strokeDasharray: "3 3" }}
                content={({ active, payload }: TooltipPayload) => {
                  const point = active ? payload?.[0]?.payload : null;
                  if (!point) return null;
                  return (
                    <div className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs shadow-lg dark:border-white/15 dark:bg-[#171a2b]">
                      <div className="text-gray-500 dark:text-gray-400">
                        {new Date(point.t).toLocaleDateString(undefined, {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </div>
                      <div className="mt-1 font-semibold tabular-nums">
                        {format(point.value)}
                      </div>
                      {point.benchmark !== null && (
                        <div className="text-gray-500 tabular-nums dark:text-gray-400">
                          {t("dashboard.chart.benchmark")}{" "}
                          {format(point.benchmark)}
                        </div>
                      )}
                    </div>
                  );
                }}
              />
              {hasBenchmark && (
                <Line
                  type="monotone"
                  dataKey="benchmark"
                  stroke={c.bench}
                  strokeWidth={2}
                  strokeDasharray="4 3"
                  dot={false}
                  isAnimationActive={false}
                  connectNulls
                />
              )}
              <Area
                type="monotone"
                dataKey="value"
                stroke={c.line}
                strokeWidth={2.5}
                fill={`url(#${gradientId})`}
                dot={false}
                isAnimationActive={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export default PortfolioChart;
