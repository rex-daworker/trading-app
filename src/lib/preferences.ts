export const DEFAULT_GOAL = 110000;

/**
 * Below this width the terminal's dense tables stop being readable, so the
 * compact rendering takes over. It is the same design, laid out for a phone,
 * not a layout anyone chooses.
 */
export const NARROW_MAX_WIDTH = 767;
export const NARROW_QUERY = `(max-width: ${NARROW_MAX_WIDTH}px)`;

/** A goal must be a positive, finite number; otherwise use the default. */
export function parseGoal(value: string | null): number {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : DEFAULT_GOAL;
}
