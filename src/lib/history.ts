import type { Trade } from "../context/PortfolioContext";

/**
 * Totals for the trade log header. Kept pure so the numbers can be tested
 * without Firestore or a rendered table.
 */
export interface TradeSummary {
  count: number;
  buys: number;
  sells: number;
  /** Cash spent on buys. */
  invested: number;
  /** Cash returned by sells. */
  realised: number;
  /** realised - invested: negative simply means money is still in the market. */
  net: number;
  symbols: number;
  firstTimestamp: number | null;
  lastTimestamp: number | null;
}

export function summarizeTrades(trades: Trade[]): TradeSummary {
  const summary: TradeSummary = {
    count: trades.length,
    buys: 0,
    sells: 0,
    invested: 0,
    realised: 0,
    net: 0,
    symbols: 0,
    firstTimestamp: null,
    lastTimestamp: null,
  };

  const symbols = new Set<string>();

  for (const trade of trades) {
    symbols.add(trade.symbol);

    if (trade.type === "buy") {
      summary.buys += 1;
      summary.invested += trade.total;
    } else {
      summary.sells += 1;
      summary.realised += trade.total;
    }

    const ts = trade.timestamp;
    if (typeof ts === "number" && Number.isFinite(ts)) {
      if (summary.firstTimestamp === null || ts < summary.firstTimestamp) {
        summary.firstTimestamp = ts;
      }
      if (summary.lastTimestamp === null || ts > summary.lastTimestamp) {
        summary.lastTimestamp = ts;
      }
    }
  }

  summary.symbols = symbols.size;
  // Round to cents so repeated float addition does not leak into the UI.
  summary.invested = Math.round(summary.invested * 100) / 100;
  summary.realised = Math.round(summary.realised * 100) / 100;
  summary.net = Math.round((summary.realised - summary.invested) * 100) / 100;

  return summary;
}

/** Groups trades into day buckets, newest first, for a dated log. */
export function groupTradesByDay(
  trades: Trade[],
): { day: string; trades: Trade[] }[] {
  const groups = new Map<string, Trade[]>();

  for (const trade of trades) {
    const ts = typeof trade.timestamp === "number" ? trade.timestamp : 0;
    const day = new Date(ts).toISOString().slice(0, 10);
    const bucket = groups.get(day);
    if (bucket) bucket.push(trade);
    else groups.set(day, [trade]);
  }

  return [...groups.entries()]
    .sort((a, b) => (a[0] < b[0] ? 1 : -1))
    .map(([day, list]) => ({
      day,
      trades: [...list].sort((a, b) => b.timestamp - a.timestamp),
    }));
}
