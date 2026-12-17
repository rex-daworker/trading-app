/**
 * Shared rules for the keyboard shortcuts.
 *
 * Single-key shortcuts and text entry cannot both own the keyboard, so
 * every global handler asks `isTypingTarget` first. Without it, typing a
 * symbol into the search box jumps pages on every "1" and opens the help
 * sheet on every "?".
 */

const TYPING_TAGS = new Set(["INPUT", "TEXTAREA", "SELECT"]);

/** True when the event's target is somewhere the user is entering text. */
export function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (TYPING_TAGS.has(target.tagName)) return true;
  // isContentEditable is inherited in browsers but unimplemented in jsdom,
  // so fall back to the attribute rather than returning undefined.
  if (target.isContentEditable === true) return true;
  return target.closest('[contenteditable=""],[contenteditable="true"]') !== null;
}

/**
 * True when a modifier is held, meaning the key belongs to the browser or
 * to a chord such as Ctrl+K rather than to a single-key shortcut. Shift is
 * deliberately not in this list: "?" is typed with it.
 */
export function hasCommandModifier(e: KeyboardEvent): boolean {
  return e.metaKey || e.ctrlKey || e.altKey;
}

/**
 * The next index for a j/k or arrow move, clamped rather than wrapped.
 * Wrapping makes it easy to shoot past the end of a watchlist without
 * noticing, and the list is short enough that clamping never traps you.
 * Returns -1 for an empty list so callers can clear the selection.
 */
export function nextIndex(current: number, delta: number, length: number) {
  if (length <= 0) return -1;
  // An unset selection (-1) starts at the top when moving down.
  const from = current < 0 ? (delta > 0 ? -1 : length) : current;
  return Math.min(length - 1, Math.max(0, from + delta));
}
