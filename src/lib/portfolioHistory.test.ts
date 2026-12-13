import { describe, expect, it } from "vitest";
import {
  buildHistory,
  changeOver,
  sliceRange,
  startOfDayUtc,
  versusBenchmark,
} from "./portfolioHistory";
import type { Candle } from "../api/alphavantage";
import type { Trade } from "../context/PortfolioContext";

const DAY = 86_400_000;
const TODAY = Date.UTC(2026, 11, 14);
const day = (back: number) => TODAY - back * DAY;

/** A candle at a fixed close, `back` days before today. */
const candle = (back: number, close: number): Candle => ({
  t: day(back) / 1000,
  o: close,
  h: close,
  l: close,
  c: close,
});

const trade = (over: Partial<Trade>): Trade => ({
  id: Math.random().toString(36).slice(2),
  symbol: "NVDA",
  type: "buy",
  shares: 10,
  price: 100,
  total: 1000,
  timestamp: day(3),
  ...over,
});

describe("startOfDayUtc", () => {
  it("drops the time of day", () => {
    expect(startOfDayUtc(Date.UTC(2026, 11, 14, 17, 42))).toBe(
      Date.UTC(2026, 11, 14),
    );
  });
});

describe("buildHistory", () => {
  it("is flat at the starting cash with no trades", () => {
    const points = buildHistory({
      trades: [],
      candles: {},
      today: TODAY,
      days: 5,
    });
    expect(points).toHaveLength(5);
    expect(points.every((p) => p.value === 100000)).toBe(true);
  });

  it("drops cash on a buy and values the holding at that day's close", () => {
    const points = buildHistory({
      trades: [trade({ timestamp: day(2), shares: 10, total: 1000 })],
      candles: { NVDA: [candle(2, 100), candle(1, 110), candle(0, 120)] },
      today: TODAY,
      days: 4,
    });

    // Day before the trade: untouched starting cash.
    expect(points[0].value).toBe(100000);
    // Trade day: 99,000 cash + 10 x 100.
    expect(points[1].value).toBe(100000);
    // Next day the holding is worth more.
    expect(points[2].value).toBe(100100);
    expect(points[3].value).toBe(100200);
  });

  it("adds the proceeds back on a sell", () => {
    const points = buildHistory({
      trades: [
        trade({ timestamp: day(3), shares: 10, total: 1000 }),
        trade({ timestamp: day(1), type: "sell", shares: 10, total: 1500 }),
      ],
      candles: { NVDA: [candle(3, 100), candle(1, 150), candle(0, 150)] },
      today: TODAY,
      days: 5,
    });
    // Sold everything at a 500 profit, so cash is the only thing left.
    expect(points[points.length - 1].value).toBe(100500);
  });

  it("carries the last close through days the market was shut", () => {
    const points = buildHistory({
      trades: [trade({ timestamp: day(4), shares: 10, total: 1000 })],
      // No candle for day(1): a weekend.
      candles: { NVDA: [candle(4, 100), candle(2, 200), candle(0, 200)] },
      today: TODAY,
      days: 5,
    });
    const closed = points[points.length - 2];
    expect(closed.value).toBe(101000); // 99,000 cash + 10 x 200 carried over
  });

  it("contributes nothing for a symbol it has no price for", () => {
    const points = buildHistory({
      trades: [trade({ symbol: "ZZZZ", shares: 5, total: 500 })],
      candles: {},
      today: TODAY,
      days: 4,
    });
    // Cash left after the purchase, with the position unvalued rather than guessed.
    expect(points[points.length - 1].value).toBe(99500);
  });

  it("rebases the benchmark to the starting cash", () => {
    const points = buildHistory({
      trades: [],
      candles: {},
      benchmarkCandles: [candle(2, 400), candle(1, 420), candle(0, 440)],
      today: TODAY,
      days: 3,
    });
    expect(points[0].benchmark).toBe(100000);
    expect(points[1].benchmark).toBe(105000);
    expect(points[2].benchmark).toBe(110000);
  });

  it("leaves the benchmark null when none is given", () => {
    const points = buildHistory({
      trades: [],
      candles: {},
      today: TODAY,
      days: 2,
    });
    expect(points.every((p) => p.benchmark === null)).toBe(true);
  });

  it("extends back to the first trade even outside the window", () => {
    const points = buildHistory({
      trades: [trade({ timestamp: day(10) })],
      candles: { NVDA: [candle(10, 100)] },
      today: TODAY,
      days: 3,
    });
    expect(points).toHaveLength(11);
  });
});

describe("sliceRange", () => {
  const points = buildHistory({
    trades: [],
    candles: {},
    today: TODAY,
    days: 100,
  });

  it("keeps the requested window", () => {
    expect(sliceRange(points, "1W")).toHaveLength(7);
    expect(sliceRange(points, "1M")).toHaveLength(30);
  });

  it("returns everything for ALL", () => {
    expect(sliceRange(points, "ALL")).toHaveLength(100);
  });

  it("never returns a single point, which would draw nothing", () => {
    expect(sliceRange(points, "1D").length).toBeGreaterThanOrEqual(2);
  });

  it("copes with an empty history", () => {
    expect(sliceRange([], "1M")).toEqual([]);
  });
});

describe("changeOver", () => {
  it("measures first to last", () => {
    const points = [
      { t: 1, value: 100, benchmark: null },
      { t: 2, value: 110, benchmark: null },
    ];
    expect(changeOver(points)).toEqual({ absolute: 10, percent: 10 });
  });

  it("is zero for a single point", () => {
    expect(changeOver([{ t: 1, value: 100, benchmark: null }])).toEqual({
      absolute: 0,
      percent: 0,
    });
  });
});

describe("versusBenchmark", () => {
  it("returns the gap in percentage points", () => {
    const points = [
      { t: 1, value: 100, benchmark: 100 },
      { t: 2, value: 110, benchmark: 105 },
    ];
    expect(versusBenchmark(points)).toBe(5);
  });

  it("goes negative when the benchmark wins", () => {
    const points = [
      { t: 1, value: 100, benchmark: 100 },
      { t: 2, value: 102, benchmark: 108 },
    ];
    expect(versusBenchmark(points)).toBe(-6);
  });

  it("is null without a benchmark", () => {
    const points = [
      { t: 1, value: 100, benchmark: null },
      { t: 2, value: 110, benchmark: null },
    ];
    expect(versusBenchmark(points)).toBeNull();
  });
});
