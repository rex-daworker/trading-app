import { usePortfolio } from "../context/PortfolioContext";
import { useQuotes } from "./useQuotes";
import { summarizePortfolio } from "../lib/summary";
import type { QuoteLite } from "../lib/summary";

/**
 * Live portfolio numbers for every dashboard layout. Quotes are shared with
 * the rest of the app through React Query, so this adds no extra requests
 * for symbols already on screen.
 */
export function usePortfolioSummary() {
  const { cash, holdings, loading } = usePortfolio();
  const results = useQuotes(holdings.map((h) => h.symbol));

  const quotes: Record<string, QuoteLite | undefined> = {};
  results.forEach((r, i) => {
    if (r.data) {
      quotes[holdings[i].symbol] = {
        c: r.data.c,
        pc: r.data.pc,
        dp: r.data.dp,
      };
    }
  });

  const summary = summarizePortfolio(cash, holdings, quotes);
  const updatedAt = results.reduce((m, r) => Math.max(m, r.dataUpdatedAt), 0);

  return { summary, loading, updatedAt };
}
