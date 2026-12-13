import { describe, expect, it } from "vitest";
import { goalProgress, summarizePortfolio } from "./summary";

const holdings = [
  { symbol: "AAPL", shares: 10, avgCost: 100 },
  { symbol: "NVDA", shares: 20, avgCost: 50 },
];

describe("summarizePortfolio", () => {
  it("values positions at live prices and adds cash", () => {
    const s = summarizePortfolio(
      1000,
      holdings,
      {
        AAPL: { c: 110, pc: 100, dp: 10 },
        NVDA: { c: 55, pc: 50, dp: 10 },
      },
      2000,
    );
    expect(s.positionsValue).toBe(10 * 110 + 20 * 55);
    expect(s.totalValue).toBe(1000 + 2200);
    expect(s.dayPnl).toBe(10 * 10 + 20 * 5);
    expect(s.totalReturn).toBe(3200 - 2000);
    expect(s.totalReturnPct).toBeCloseTo(60);
  });

  it("weights add up to 1 when there are positions", () => {
    const s = summarizePortfolio(0, holdings, {
      AAPL: { c: 100, pc: 100, dp: 0 },
      NVDA: { c: 50, pc: 50, dp: 0 },
    });
    expect(s.rows.reduce((sum, r) => sum + r.weight, 0)).toBeCloseTo(1);
  });

  it("values a holding at cost and skips its P&L when the quote is missing", () => {
    const s = summarizePortfolio(0, holdings, {
      AAPL: { c: 0, pc: 0, dp: 0 },
    });
    const aapl = s.rows.find((r) => r.symbol === "AAPL");
    expect(aapl?.hasQuote).toBe(false);
    expect(aapl?.value).toBe(10 * 100);
    expect(s.dayPnl).toBe(0);
  });

  it("handles an empty portfolio", () => {
    const s = summarizePortfolio(100000, [], {});
    expect(s.totalValue).toBe(100000);
    expect(s.rows).toHaveLength(0);
    expect(s.dayPnlPct).toBe(0);
    expect(s.totalReturnPct).toBe(0);
  });
});

describe("goalProgress", () => {
  it("measures the way from the starting balance to the goal", () => {
    expect(goalProgress(105000, 110000, 100000)).toBeCloseTo(0.5);
  });

  it("clamps below the start and above the goal", () => {
    expect(goalProgress(90000, 110000, 100000)).toBe(0);
    expect(goalProgress(120000, 110000, 100000)).toBe(1);
  });

  it("does not divide by zero when the goal is at or below the start", () => {
    expect(goalProgress(100000, 100000, 100000)).toBe(1);
    expect(goalProgress(99000, 100000, 100000)).toBe(0);
  });
});
