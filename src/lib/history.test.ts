import { describe, expect, it } from "vitest";
import { groupTradesByDay, summarizeTrades } from "./history";
import type { Trade } from "../context/PortfolioContext";

const trade = (over: Partial<Trade>): Trade => ({
  id: Math.random().toString(36).slice(2),
  symbol: "NVDA",
  type: "buy",
  shares: 1,
  price: 100,
  total: 100,
  timestamp: Date.UTC(2026, 11, 13, 12),
  ...over,
});

describe("summarizeTrades", () => {
  it("returns an empty shape for no trades", () => {
    expect(summarizeTrades([])).toEqual({
      count: 0,
      buys: 0,
      sells: 0,
      invested: 0,
      realised: 0,
      net: 0,
      symbols: 0,
      firstTimestamp: null,
      lastTimestamp: null,
    });
  });

  it("splits buys from sells and nets them", () => {
    const s = summarizeTrades([
      trade({ type: "buy", total: 1275.3 }),
      trade({ type: "buy", total: 500 }),
      trade({ type: "sell", total: 2000, symbol: "TSLA" }),
    ]);
    expect(s.count).toBe(3);
    expect(s.buys).toBe(2);
    expect(s.sells).toBe(1);
    expect(s.invested).toBe(1775.3);
    expect(s.realised).toBe(2000);
    expect(s.net).toBe(224.7);
    expect(s.symbols).toBe(2);
  });

  it("keeps cents clean despite float addition", () => {
    const s = summarizeTrades([trade({ total: 0.1 }), trade({ total: 0.2 })]);
    expect(s.invested).toBe(0.3);
  });

  it("tracks the first and last timestamp regardless of order", () => {
    const early = Date.UTC(2026, 0, 1);
    const late = Date.UTC(2026, 11, 31);
    const s = summarizeTrades([
      trade({ timestamp: late }),
      trade({ timestamp: early }),
    ]);
    expect(s.firstTimestamp).toBe(early);
    expect(s.lastTimestamp).toBe(late);
  });
});

describe("groupTradesByDay", () => {
  it("buckets by day, newest day first", () => {
    const groups = groupTradesByDay([
      trade({ timestamp: Date.UTC(2026, 11, 11, 9) }),
      trade({ timestamp: Date.UTC(2026, 11, 13, 9) }),
      trade({ timestamp: Date.UTC(2026, 11, 13, 17) }),
    ]);
    expect(groups.map((g) => g.day)).toEqual(["2026-12-13", "2026-12-11"]);
    expect(groups[0].trades).toHaveLength(2);
  });

  it("orders trades inside a day newest first", () => {
    const groups = groupTradesByDay([
      trade({ timestamp: Date.UTC(2026, 11, 13, 9), symbol: "EARLY" }),
      trade({ timestamp: Date.UTC(2026, 11, 13, 17), symbol: "LATE" }),
    ]);
    expect(groups[0].trades.map((t) => t.symbol)).toEqual(["LATE", "EARLY"]);
  });

  it("returns nothing for no trades", () => {
    expect(groupTradesByDay([])).toEqual([]);
  });
});
