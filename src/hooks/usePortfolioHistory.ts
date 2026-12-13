import { useMemo } from "react";
import { useQueries } from "@tanstack/react-query";
import { fetchDailyCandles } from "../api/alphavantage";
import { useTrades } from "./useTrades";
import { buildHistory } from "../lib/portfolioHistory";
import type { Candle } from "../api/alphavantage";
import type { HistoryPoint } from "../lib/portfolioHistory";

/** S&P 500 tracker, used as the benchmark line. */
export const BENCHMARK_SYMBOL = "SPY";

/**
 * Daily candles are rate-limited on the free Alpha Vantage tier, so they are
 * held for an hour and never retried on failure. A missing symbol degrades the
 * chart rather than breaking it.
 */
const CANDLE_QUERY = {
  staleTime: 1000 * 60 * 60,
  gcTime: 1000 * 60 * 60 * 4,
  retry: false,
} as const;

export interface PortfolioHistory {
  points: HistoryPoint[];
  loading: boolean;
  /** True when the benchmark could not be loaded, so the UI can say so. */
  benchmarkMissing: boolean;
  /** Symbols whose prices could not be fetched, so their value is excluded. */
  missingSymbols: string[];
}

/**
 * Rebuilds the account's daily value from the trade log and daily closes.
 * Nothing is stored server-side, so this is derived fresh each time; see
 * lib/portfolioHistory for the reconstruction itself.
 */
export function usePortfolioHistory(): PortfolioHistory {
  const { trades, loading: tradesLoading } = useTrades();

  // Only symbols the account has actually traded need a price history.
  const symbols = useMemo(() => {
    const set = new Set<string>();
    for (const trade of trades) set.add(trade.symbol);
    return [...set].sort();
  }, [trades]);

  const results = useQueries({
    queries: [...symbols, BENCHMARK_SYMBOL].map((symbol) => ({
      queryKey: ["candles", symbol],
      queryFn: () => fetchDailyCandles(symbol),
      ...CANDLE_QUERY,
    })),
  });

  // results is a fresh array each render; this captures what actually changed.
  const signature = results
    .map((r) => `${r.status}:${r.data?.length ?? 0}`)
    .join("|");

  return useMemo(() => {
    const candles: Record<string, Candle[]> = {};
    const missingSymbols: string[] = [];

    symbols.forEach((symbol, i) => {
      const data = results[i]?.data;
      if (data && data.length > 0) candles[symbol] = data;
      else if (!results[i]?.isPending) missingSymbols.push(symbol);
    });

    const benchResult = results[symbols.length];
    const benchmarkCandles = benchResult?.data;

    const points = buildHistory({
      trades,
      candles,
      benchmarkCandles:
        benchmarkCandles && benchmarkCandles.length > 0
          ? benchmarkCandles
          : undefined,
    });

    return {
      points,
      loading: tradesLoading || results.some((r) => r.isPending),
      benchmarkMissing: !benchmarkCandles || benchmarkCandles.length === 0,
      missingSymbols,
    };
    // results itself is excluded on purpose: signature stands in for it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trades, tradesLoading, symbols, signature]);
}
