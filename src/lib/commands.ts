export type ParsedCommand =
  | { kind: "empty" }
  | {
      kind: "trade";
      side: "buy" | "sell";
      symbolQuery: string;
      qty: number | null;
    }
  | { kind: "alert"; symbolQuery: string }
  | { kind: "text"; text: string };

function asQty(token: string | undefined): number | null {
  if (!token) return null;
  const n = Number(token);
  return Number.isFinite(n) && n > 0 ? n : null;
}

/**
 * Turns what the user typed into a command, e.g. "buy nvda 10" or "alert tsla".
 * Anything that is not a command is treated as plain search text.
 */
export function parseCommand(input: string): ParsedCommand {
  const trimmed = input.trim();
  if (!trimmed) return { kind: "empty" };

  const [verbRaw, ...rest] = trimmed.split(/\s+/);
  const verb = verbRaw.toLowerCase();

  if (verb === "buy" || verb === "sell") {
    const qtyFromEnd = rest.length > 0 ? asQty(rest[rest.length - 1]) : null;
    const words = qtyFromEnd !== null ? rest.slice(0, -1) : rest;
    return {
      kind: "trade",
      side: verb,
      symbolQuery: (words[0] ?? "").toUpperCase(),
      qty: qtyFromEnd,
    };
  }

  if (verb === "alert") {
    return { kind: "alert", symbolQuery: (rest[0] ?? "").toUpperCase() };
  }

  if (verb === "go" && rest.length > 0) {
    return { kind: "text", text: rest.join(" ") };
  }

  return { kind: "text", text: trimmed };
}

export interface SymbolCandidate {
  symbol: string;
  name: string;
}

/** Symbols that start with the query first, then names that contain it. */
export function matchSymbols(
  query: string,
  candidates: SymbolCandidate[],
  limit = 5,
): SymbolCandidate[] {
  const q = query.trim().toLowerCase();
  if (!q) return candidates.slice(0, limit);

  const seen = new Set<string>();
  const out: SymbolCandidate[] = [];
  const push = (c: SymbolCandidate) => {
    if (!seen.has(c.symbol)) {
      seen.add(c.symbol);
      out.push(c);
    }
  };

  candidates
    .filter((c) => c.symbol.toLowerCase().startsWith(q))
    .forEach(push);
  candidates.filter((c) => c.name.toLowerCase().includes(q)).forEach(push);
  return out.slice(0, limit);
}
