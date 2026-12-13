import { useEffect, useState } from "react";

export interface SeriesPoint {
  t: number;
  value: number;
}

/**
 * Records the portfolio value each time fresh quotes arrive (`stamp` changes).
 * Only this browser session is kept: there is no stored equity history yet,
 * and the UI labels the chart accordingly.
 */
export function useSessionSeries(value: number, stamp: number): SeriesPoint[] {
  const [points, setPoints] = useState<SeriesPoint[]>([]);

  useEffect(() => {
    if (!stamp) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- appending a sample from live external quote data via updater function, not an unguarded sync
    setPoints((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.t === stamp) {
        return [...prev.slice(0, -1), { t: stamp, value }];
      }
      return [...prev, { t: stamp, value }].slice(-120);
    });
  }, [stamp, value]);

  return points;
}
