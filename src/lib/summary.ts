import type { Holding } from "../context/PortfolioContext";

export const STARTING_CASH = 100000;

export interface QuoteLite {
  c: number; // current price
  pc: number; // previous close
  dp: number; // change today (percent)
}

export interface PositionRow {
  symbol: string;
  shares: number;
  avgCost: number;
  price: number;
  dayChangePct: number;
  value: number;
  dayPnl: number;
  pnl: number;
  weight: number; // share of total position value, 0..1
  hasQuote: boolean;
}

export interface PortfolioSummary {
  cash: number;
  positionsValue: number;
  totalValue: number;
  dayPnl: number;
  dayPnlPct: number;
  totalReturn: number;
  totalReturnPct: number;
  rows: PositionRow[];
}

/**
 * Combines cash, holdings and live quotes into the numbers every dashboard
 * layout shows. A holding with no usable quote is valued at its average cost
 * and contributes nothing to today's P&L, so a failed request never shows a
 * fake gain or loss.
 */
export function summarizePortfolio(
  cash: number,
  holdings: Holding[],
  quotes: Record<string, QuoteLite | undefined>,
  startingCash: number = STARTING_CASH,
): PortfolioSummary {
  const base = holdings.map((h) => {
    const q = quotes[h.symbol];
    const hasQuote = !!q && q.c > 0;
    const price = hasQuote ? q.c : h.avgCost;
    const value = h.shares * price;
    const dayPnl = hasQuote && q.pc > 0 ? h.shares * (q.c - q.pc) : 0;
    return {
      symbol: h.symbol,
      shares: h.shares,
      avgCost: h.avgCost,
      price,
      dayChangePct: hasQuote ? q.dp : 0,
      value,
      dayPnl,
      pnl: value - h.shares * h.avgCost,
      hasQuote,
    };
  });

  const positionsValue = base.reduce((s, r) => s + r.value, 0);
  const rows: PositionRow[] = base.map((r) => ({
    ...r,
    weight: positionsValue > 0 ? r.value / positionsValue : 0,
  }));

  const totalValue = cash + positionsValue;
  const dayPnl = rows.reduce((s, r) => s + r.dayPnl, 0);
  const prevTotal = totalValue - dayPnl;
  const totalReturn = totalValue - startingCash;

  return {
    cash,
    positionsValue,
    totalValue,
    dayPnl,
    dayPnlPct: prevTotal > 0 ? (dayPnl / prevTotal) * 100 : 0,
    totalReturn,
    totalReturnPct: startingCash > 0 ? (totalReturn / startingCash) * 100 : 0,
    rows,
  };
}

/** Progress from the starting balance to the goal, clamped to 0..1. */
export function goalProgress(
  total: number,
  goal: number,
  start: number = STARTING_CASH,
): number {
  if (goal <= start) return total >= goal ? 1 : 0;
  return Math.min(1, Math.max(0, (total - start) / (goal - start)));
}
