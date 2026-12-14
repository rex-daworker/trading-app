import { parseCommand } from "./commands";
import { validateQuantity } from "./validation";
import { STARTING_CASH } from "./summary";
import type { ValidationKey } from "./validation";

/**
 * The order ticket shown on the public landing page.
 *
 * It runs the application's own parser and quantity validator, so the demo
 * cannot drift away from what the command palette actually does: if the real
 * rules change, this changes with them.
 */

export interface DemoQuote {
  name: string;
  price: number;
}

/** Fixed prices, so the page reads the same for everyone and needs no API. */
export const DEMO_QUOTES: Record<string, DemoQuote> = {
  AAPL: { name: "Apple Inc.", price: 338.65 },
  ASML: { name: "ASML Holding", price: 1313.11 },
  TSLA: { name: "Tesla Inc.", price: 349.17 },
  NVDA: { name: "NVIDIA Corp.", price: 127.53 },
};

export const DEMO_SYMBOLS = Object.keys(DEMO_QUOTES);

export type Ticket =
  | { kind: "hint" }
  | { kind: "unknownSymbol"; symbol: string }
  | { kind: "badQuantity"; error: ValidationKey }
  | {
      kind: "ok";
      side: "buy" | "sell";
      symbol: string;
      name: string;
      qty: number;
      price: number;
      total: number;
      cashAfter: number;
      affordable: boolean;
    };

/**
 * Turns a typed line such as "buy nvda 10" into a ticket. Selling is quoted
 * against the starting cash too: the demo holds no positions, so a sale
 * simply shows what the proceeds would be.
 */
export function quoteTicket(input: string, cash = STARTING_CASH): Ticket {
  const parsed = parseCommand(input);
  if (parsed.kind !== "trade") return { kind: "hint" };

  const symbol = parsed.symbolQuery.toUpperCase();
  const quote = DEMO_QUOTES[symbol];
  if (!quote) {
    return symbol ? { kind: "unknownSymbol", symbol } : { kind: "hint" };
  }

  // parseCommand hands back a number or null; re-check it through the same
  // validator the trade controls use, so "buy nvda 1.5" fails here too.
  const qtyCheck = validateQuantity(
    parsed.qty === null ? "" : String(parsed.qty),
  );
  if (!qtyCheck.ok) return { kind: "badQuantity", error: qtyCheck.error };

  const qty = qtyCheck.value;
  const total = Math.round(quote.price * qty * 100) / 100;
  const cashAfter =
    parsed.side === "buy"
      ? Math.round((cash - total) * 100) / 100
      : Math.round((cash + total) * 100) / 100;

  return {
    kind: "ok",
    side: parsed.side,
    symbol,
    name: quote.name,
    qty,
    price: quote.price,
    total,
    cashAfter,
    affordable: parsed.side === "sell" || cashAfter >= 0,
  };
}

/** Plain US formatting; the landing page is not currency-switchable. */
export function formatUsd(value: number): string {
  const sign = value < 0 ? "-" : "";
  return `${sign}$${Math.abs(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
