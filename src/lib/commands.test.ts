import { describe, expect, it } from "vitest";
import { matchSymbols, parseCommand } from "./commands";

describe("parseCommand", () => {
  it("returns empty for blank input", () => {
    expect(parseCommand("   ")).toEqual({ kind: "empty" });
  });

  it("parses buy and sell with symbol and quantity", () => {
    expect(parseCommand("buy nvda 10")).toEqual({
      kind: "trade",
      side: "buy",
      symbolQuery: "NVDA",
      qty: 10,
    });
    expect(parseCommand("SELL tsla 2.5")).toEqual({
      kind: "trade",
      side: "sell",
      symbolQuery: "TSLA",
      qty: 2.5,
    });
  });

  it("parses a partial symbol with no quantity", () => {
    expect(parseCommand("buy nv")).toEqual({
      kind: "trade",
      side: "buy",
      symbolQuery: "NV",
      qty: null,
    });
  });

  it("allows a quantity with no symbol yet", () => {
    expect(parseCommand("buy 10")).toEqual({
      kind: "trade",
      side: "buy",
      symbolQuery: "",
      qty: 10,
    });
  });

  it("ignores a zero or negative quantity", () => {
    expect(parseCommand("buy aapl 0")).toMatchObject({ qty: null });
    expect(parseCommand("buy aapl -3")).toMatchObject({ qty: null });
  });

  it("parses alert commands", () => {
    expect(parseCommand("alert tsla")).toEqual({
      kind: "alert",
      symbolQuery: "TSLA",
    });
    expect(parseCommand("alert")).toEqual({ kind: "alert", symbolQuery: "" });
  });

  it("treats everything else as search text, including 'go'", () => {
    expect(parseCommand("analytics")).toEqual({
      kind: "text",
      text: "analytics",
    });
    expect(parseCommand("go news")).toEqual({ kind: "text", text: "news" });
  });
});

describe("matchSymbols", () => {
  const list = [
    { symbol: "AAPL", name: "Apple Inc." },
    { symbol: "NVDA", name: "NVIDIA Corp." },
    { symbol: "TSLA", name: "Tesla Inc." },
  ];

  it("matches symbol prefixes before names", () => {
    expect(matchSymbols("nv", list).map((c) => c.symbol)).toEqual(["NVDA"]);
    expect(matchSymbols("inc", list).map((c) => c.symbol)).toEqual([
      "AAPL",
      "TSLA",
    ]);
  });

  it("returns the first few candidates for an empty query", () => {
    expect(matchSymbols("", list, 2)).toHaveLength(2);
  });

  it("returns nothing when nothing matches", () => {
    expect(matchSymbols("zzz", list)).toEqual([]);
  });
});
