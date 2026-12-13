import { useMemo } from "react";
import { useQueries } from "@tanstack/react-query";
import { fetchDailyCandles } from "../api/alphavantage";

/** Trading days drawn in a watchlist sparkline. */
const SPARK_DAYS = 30;

/**
 * Recent closes per symbol, for the watchlist trend lines.
 *
 * It reuses the same query key as the candlestick chart and the portfolio
 * history, so a symbol shown in several places is fetched once. Daily candles
 * are rate-limited on the free tier, hence the long hold and no retry; a
 * symbol that fails simply gets no line.
 */
export function useSparklines(symbols: string[]): Record<string, number[]> {
  const unique = useMemo(() => [...new Set(symbols)].sort(), [symbols]);

  const results = useQueries({
    queries: unique.map((symbol) => ({
      queryKey: ["candles", symbol],
      queryFn: () => fetchDailyCandles(symbol),
      staleTime: 1000 * 60 * 60,
      gcTime: 1000 * 60 * 60 * 4,
      retry: false,
    })),
  });

  const signature = results
    .map((r) => `${r.status}:${r.data?.length ?? 0}`)
    .join("|");

  return useMemo(() => {
    const out: Record<string, number[]> = {};
    unique.forEach((symbol, i) => {
      const data = results[i]?.data;
      if (data && data.length > 1) {
        out[symbol] = data.slice(-SPARK_DAYS).map((candle) => candle.c);
      }
    });
    return out;
    // results is rebuilt each render; signature captures what actually changed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unique, signature]);
}
