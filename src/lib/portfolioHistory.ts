import { STARTING_CASH } from "./summary";
import type { Candle } from "../api/alphavantage";
import type { Trade } from "../context/PortfolioContext";

/**
 * Reconstructs what the portfolio was worth on each past day.
 *
 * The app stores no equity history, but it does store every trade, and daily
 * candles give the closing price of each symbol. Replaying the trades against
 * those closes produces a real history rather than a decorative line: cash is
 * the starting balance less what was spent plus what was sold, and holdings
 * are valued at that day's close.
 *
 * Anything before the first trade is flat at the starting cash, which is
 * exactly what the account was worth then.
 */

export interface HistoryPoint {
  /** Midnight UTC of the day, in milliseconds. */
  t: number;
  /** Total portfolio value: cash plus holdings at that day's close. */
  value: number;
  /** The benchmark rebased to the starting cash, or null when unavailable. */
  benchmark: number | null;
}

export const RANGES = ["1D", "1W", "1M", "3M", "1Y", "ALL"] as const;
export type Range = (typeof RANGES)[number];

/** How many days back each range covers; ALL means everything held. */
const RANGE_DAYS: Record<Range, number | null> = {
  "1D": 1,
  "1W": 7,
  "1M": 30,
  "3M": 90,
  "1Y": 365,
  ALL: null,
};

const DAY_MS = 86_400_000;

/** Midnight UTC for a timestamp, so trades and candles bucket together. */
export function startOfDayUtc(ms: number): number {
  const d = new Date(ms);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

/** Closing price per day, newest value winning if a day repeats. */
function closesByDay(candles: Candle[]): Map<number, number> {
  const map = new Map<number, number>();
  for (const candle of candles) {
    map.set(startOfDayUtc(candle.t * 1000), candle.c);
  }
  return map;
}

/**
 * The close on `day`, or the most recent close before it. Markets are shut at
 * weekends, so a Saturday has to inherit Friday's price rather than vanish.
 */
function closeOnOrBefore(
  closes: Map<number, number>,
  sortedDays: number[],
  day: number,
): number | null {
  if (closes.has(day)) return closes.get(day) ?? null;

  let lo = 0;
  let hi = sortedDays.length - 1;
  let best: number | null = null;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (sortedDays[mid] <= day) {
      best = sortedDays[mid];
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return best === null ? null : (closes.get(best) ?? null);
}

export interface BuildHistoryInput {
  trades: Trade[];
  /** Daily candles per symbol, as returned by the candles API. */
  candles: Record<string, Candle[]>;
  /** Daily candles for the benchmark, e.g. SPY. Optional. */
  benchmarkCandles?: Candle[];
  startingCash?: number;
  /** Defaults to today; injected in tests. */
  today?: number;
  /** How many days of history to build. */
  days?: number;
}

/**
 * Builds one point per calendar day. Days the market was shut still get a
 * point, carrying the previous close, so the line has no gaps.
 */
export function buildHistory({
  trades,
  candles,
  benchmarkCandles,
  startingCash = STARTING_CASH,
  today = Date.now(),
  days = 120,
}: BuildHistoryInput): HistoryPoint[] {
  const end = startOfDayUtc(today);

  // Start at the earlier of the first trade and the requested window, so a
  // long-standing account still shows the whole window.
  const firstTrade = trades.reduce<number | null>((min, trade) => {
    const day = startOfDayUtc(trade.timestamp);
    return min === null || day < min ? day : min;
  }, null);
  const windowStart = end - (days - 1) * DAY_MS;
  const start = firstTrade === null ? windowStart : Math.min(firstTrade, windowStart);

  const closes: Record<string, Map<number, number>> = {};
  const sortedDays: Record<string, number[]> = {};
  for (const [symbol, list] of Object.entries(candles)) {
    closes[symbol] = closesByDay(list);
    sortedDays[symbol] = [...closes[symbol].keys()].sort((a, b) => a - b);
  }

  const benchCloses = benchmarkCandles ? closesByDay(benchmarkCandles) : null;
  const benchDays = benchCloses
    ? [...benchCloses.keys()].sort((a, b) => a - b)
    : [];

  // Trades in chronological order, so they can be applied day by day.
  const ordered = [...trades].sort((a, b) => a.timestamp - b.timestamp);
  let tradeIndex = 0;

  const shares = new Map<string, number>();
  let cash = startingCash;
  let benchBase: number | null = null;

  const points: HistoryPoint[] = [];

  for (let day = start; day <= end; day += DAY_MS) {
    // Apply every trade that happened on or before this day.
    while (
      tradeIndex < ordered.length &&
      startOfDayUtc(ordered[tradeIndex].timestamp) <= day
    ) {
      const trade = ordered[tradeIndex];
      const held = shares.get(trade.symbol) ?? 0;
      if (trade.type === "buy") {
        shares.set(trade.symbol, held + trade.shares);
        cash -= trade.total;
      } else {
        shares.set(trade.symbol, held - trade.shares);
        cash += trade.total;
      }
      tradeIndex += 1;
    }

    let holdings = 0;
    for (const [symbol, qty] of shares) {
      if (qty === 0) continue;
      const close = closes[symbol]
        ? closeOnOrBefore(closes[symbol], sortedDays[symbol], day)
        : null;
      // With no price for that day the position contributes nothing rather
      // than guessing, which would quietly invent value.
      if (close !== null) holdings += qty * close;
    }

    let benchmark: number | null = null;
    if (benchCloses) {
      const close = closeOnOrBefore(benchCloses, benchDays, day);
      if (close !== null) {
        if (benchBase === null) benchBase = close;
        // Rebased so the benchmark starts level with the account and the two
        // lines are comparable on one axis.
        benchmark = Math.round((startingCash * (close / benchBase)) * 100) / 100;
      }
    }

    points.push({
      t: day,
      value: Math.round((cash + holdings) * 100) / 100,
      benchmark,
    });
  }

  return points;
}

/** Trims a full history to the selected range. */
export function sliceRange(points: HistoryPoint[], range: Range): HistoryPoint[] {
  const days = RANGE_DAYS[range];
  if (days === null || points.length === 0) return points;
  const last = points[points.length - 1].t;
  const cutoff = last - (days - 1) * DAY_MS;
  const sliced = points.filter((p) => p.t >= cutoff);
  // A one-day range would be a single dot, so keep at least two points.
  return sliced.length >= 2 ? sliced : points.slice(-2);
}

export interface RangeChange {
  absolute: number;
  percent: number;
}

/** Change across the given points, first to last. */
export function changeOver(points: HistoryPoint[]): RangeChange {
  if (points.length < 2) return { absolute: 0, percent: 0 };
  const first = points[0].value;
  const last = points[points.length - 1].value;
  const absolute = Math.round((last - first) * 100) / 100;
  const percent = first === 0 ? 0 : (absolute / first) * 100;
  return { absolute, percent: Math.round(percent * 100) / 100 };
}

/**
 * How far the account is ahead of or behind the benchmark over the range,
 * in percentage points. Null when there is no benchmark to compare against.
 */
export function versusBenchmark(points: HistoryPoint[]): number | null {
  if (points.length < 2) return null;
  const first = points[0];
  const last = points[points.length - 1];
  if (first.benchmark === null || last.benchmark === null) return null;
  if (first.value === 0 || first.benchmark === 0) return null;

  const mine = (last.value / first.value - 1) * 100;
  const theirs = (last.benchmark / first.benchmark - 1) * 100;
  return Math.round((mine - theirs) * 100) / 100;
}
