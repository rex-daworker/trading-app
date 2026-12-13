import { useId } from "react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  YAxis,
} from "recharts";
import { useTranslation } from "react-i18next";
import type { SeriesPoint } from "../../hooks/useSessionSeries";

interface SessionChartProps {
  points: SeriesPoint[];
  format: (n: number) => string;
  height?: number;
}

function SessionChart({ points, format, height = 190 }: SessionChartProps) {
  const { t } = useTranslation();
  const gradientId = useId();

  if (points.length < 2) {
    return (
      <div
        className="flex items-center justify-center text-sm text-gray-500 dark:text-gray-400"
        style={{ height }}
      >
        {t("dashboard.summary.sessionCollecting")}
      </div>
    );
  }

  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={points} margin={{ top: 8, right: 4, bottom: 0, left: 4 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#8b7fff" stopOpacity={0.45} />
              <stop offset="1" stopColor="#8b7fff" stopOpacity={0} />
            </linearGradient>
          </defs>
          <YAxis hide domain={["dataMin", "dataMax"]} />
          <Tooltip
            formatter={(v) => format(Number(v))}
            labelFormatter={(l) => new Date(Number(l)).toLocaleTimeString()}
            contentStyle={{
              background: "#171a2b",
              border: "1px solid rgba(255,255,255,0.18)",
              borderRadius: 10,
              color: "#eef0f7",
            }}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="#a79eff"
            strokeWidth={3}
            fill={`url(#${gradientId})`}
            dot={false}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export default SessionChart;
