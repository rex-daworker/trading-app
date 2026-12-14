/**
 * Shared look for the native <select> controls.
 *
 * These are real <select> elements rather than custom listboxes: they get
 * keyboard support, screen-reader announcements and the native picker on
 * phones for free, which a hand-rolled dropdown would have to re-earn.
 *
 * The dropdown arrow is the browser's own. An earlier version drew one as a
 * background image, which baked its colour in and left an amber arrow
 * stranded in the light theme. ThemeProvider sets `color-scheme` on the root,
 * so the native arrow already follows the theme, and no custom one can get
 * out of step with it.
 */
export type SelectVariant = "header" | "terminal" | "settings";

const BASE =
  "cursor-pointer rounded-md border px-2 py-1 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--tm-accent)]";

export function selectClasses(variant: SelectVariant) {
  if (variant === "settings") {
    return `${BASE} w-full border-[var(--tm-border)] bg-[var(--tm-bg)] px-3 py-2 text-[var(--tm-text)]`;
  }
  // header and terminal share one look now that both sit on terminal tokens.
  return `${BASE} border-[var(--tm-border)] bg-transparent text-[var(--tm-text)] hover:bg-[var(--tm-hover)]`;
}

/**
 * Options are drawn by the operating system and ignore most styling; these
 * keep them legible in the browsers that do honour a colour.
 */
export const OPTION_CLASSES = "bg-white text-gray-900";
