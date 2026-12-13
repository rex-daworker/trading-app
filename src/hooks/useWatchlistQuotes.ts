import { useWatchlist } from "../context/WatchlistContext";
import { usePortfolio } from "../context/PortfolioContext";
import { useQuotes } from "./useQuotes";
import type { Quote } from "../api/finnhub";
import type { WatchlistEntry } from "../types/stock";

export interface WatchRow {
  entry: WatchlistEntry;
  quote: Quote | undefined;
  pending: boolean;
  shares: number;
}

/** Watchlist entries joined with their live quote and how many shares are held. */
export function useWatchlistQuotes(): WatchRow[] {
  const { watchlist } = useWatchlist();
  const { holdings } = usePortfolio();
  const results = useQuotes(watchlist.map((e) => e.symbol));

  return watchlist.map((entry, i) => ({
    entry,
    quote: results[i]?.data,
    pending: results[i]?.isPending ?? true,
    shares: holdings.find((h) => h.symbol === entry.symbol)?.shares ?? 0,
  }));
}
