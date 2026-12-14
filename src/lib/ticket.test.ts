import { describe, expect, it } from "vitest";
import { DEMO_QUOTES, formatUsd, quoteTicket } from "./ticket";

const CASH = 100_000;

describe("quoteTicket", () => {
  it("quotes a buy against the demo price", () => {
    expect(quoteTicket("buy nvda 10", CASH)).toMatchObject({
      kind: "ok",
      side: "buy",
      symbol: "NVDA",
      qty: 10,
      price: 127.53,
      total: 1275.3,
      cashAfter: 98724.7,
      affordable: true,
    });
  });

  it("quotes a sell as proceeds added to cash", () => {
    expect(quoteTicket("sell tsla 5", CASH)).toMatchObject({
      kind: "ok",
      side: "sell",
      total: 1745.85,
      cashAfter: 101745.85,
    });
  });

  it("is case and spacing insensitive", () => {
    expect(quoteTicket("  BUY   Aapl  2 ", CASH)).toMatchObject({
      kind: "ok",
      symbol: "AAPL",
      qty: 2,
    });
  });

  it("flags an order the demo cash cannot cover", () => {
    const t = quoteTicket("buy asml 100", CASH);
    expect(t).toMatchObject({ kind: "ok", affordable: false });
    if (t.kind === "ok") expect(t.cashAfter).toBeLessThan(0);
  });

  it("rejects fractional shares through the app's own validator", () => {
    expect(quoteTicket("buy nvda 1.5", CASH)).toEqual({
      kind: "badQuantity",
      error: "validation.qtyWholeShares",
    });
  });

  it("asks for a quantity when none is given", () => {
    expect(quoteTicket("buy nvda", CASH)).toEqual({
      kind: "badQuantity",
      error: "validation.qtyRequired",
    });
  });

  it("names a symbol it has no demo price for", () => {
    expect(quoteTicket("buy xyz 3", CASH)).toEqual({
      kind: "unknownSymbol",
      symbol: "XYZ",
    });
  });

  it("falls back to a hint for anything that is not a trade", () => {
    expect(quoteTicket("", CASH)).toEqual({ kind: "hint" });
    expect(quoteTicket("hello", CASH)).toEqual({ kind: "hint" });
    expect(quoteTicket("alert aapl", CASH)).toEqual({ kind: "hint" });
  });

  it("covers every demo symbol", () => {
    for (const symbol of Object.keys(DEMO_QUOTES)) {
      expect(quoteTicket(`buy ${symbol} 1`, CASH).kind).toBe("ok");
    }
  });
});

describe("formatUsd", () => {
  it("groups thousands and keeps two decimals", () => {
    expect(formatUsd(98724.7)).toBe("$98,724.70");
  });

  it("puts the minus sign before the dollar sign", () => {
    expect(formatUsd(-1275.3)).toBe("-$1,275.30");
  });
});
