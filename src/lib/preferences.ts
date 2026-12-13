export const LAYOUTS = ["glass", "terminal", "command", "compact"] as const;
export type Layout = (typeof LAYOUTS)[number];

export const DEFAULT_LAYOUT: Layout = "glass";
export const DEFAULT_GOAL = 110000;

/** Anything stored that is not a known layout falls back to the default. */
export function parseLayout(value: string | null): Layout {
  return (LAYOUTS as readonly string[]).includes(value ?? "")
    ? (value as Layout)
    : DEFAULT_LAYOUT;
}

/**
 * On phone-sized screens only the compact layout fits, so it wins over the
 * saved preference. The preference itself is never overwritten.
 */
export function resolveLayout(preferred: Layout, isNarrow: boolean): Layout {
  return isNarrow ? "compact" : preferred;
}

/** A goal must be a positive, finite number; otherwise use the default. */
export function parseGoal(value: string | null): number {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : DEFAULT_GOAL;
}
