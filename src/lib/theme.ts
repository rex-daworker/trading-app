/**
 * Theme preference. "system" is a stored choice in its own right, not the
 * absence of one: the app follows the computer and keeps following it when the
 * computer changes.
 */

export const THEME_MODES = ["light", "dark", "system"] as const;
export type ThemeMode = (typeof THEME_MODES)[number];

/** What actually gets painted once "system" has been resolved. */
export type ResolvedTheme = "light" | "dark";

export const DEFAULT_THEME_MODE: ThemeMode = "system";

export const THEME_STORAGE_KEY = "theme";

/**
 * Reads whatever is in localStorage. Older builds of this app stored only
 * "light" or "dark", so those still parse; anything else falls back to system.
 */
export function parseThemeMode(value: unknown): ThemeMode {
  return THEME_MODES.includes(value as ThemeMode)
    ? (value as ThemeMode)
    : DEFAULT_THEME_MODE;
}

export function resolveTheme(
  mode: ThemeMode,
  systemPrefersDark: boolean,
): ResolvedTheme {
  if (mode === "system") return systemPrefersDark ? "dark" : "light";
  return mode;
}

/** Cycles light → dark → system, for the one-click header button. */
export function nextThemeMode(mode: ThemeMode): ThemeMode {
  const index = THEME_MODES.indexOf(mode);
  return THEME_MODES[(index + 1) % THEME_MODES.length];
}
