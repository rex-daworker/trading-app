interface SparklineProps {
  /** Closing prices, oldest first. */
  values: number[];
  /** Drives the colour; usually the day's percent change. */
  trend: number;
  width?: number;
  height?: number;
}

/**
 * A bare trend line for a watchlist row. It carries no axis or label on
 * purpose: the exact figures sit next to it, and this only shows the shape.
 * Decorative, so it is hidden from assistive technology.
 */
function Sparkline({ values, trend, width = 64, height = 24 }: SparklineProps) {
  if (values.length < 2) {
    return <div style={{ width, height }} aria-hidden="true" />;
  }

  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const step = width / (values.length - 1);

  const points = values
    .map((v, i) => {
      const x = i * step;
      // A 2px inset keeps the stroke from clipping at the top and bottom.
      const y = height - 2 - ((v - min) / span) * (height - 4);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  const stroke = trend >= 0 ? "#10b981" : "#ef4444";

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      className="shrink-0 overflow-visible"
    >
      <polyline
        points={points}
        fill="none"
        stroke={stroke}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default Sparkline;
