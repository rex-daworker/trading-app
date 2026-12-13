/**
 * Shared look for the native <select> controls.
 *
 * These are real <select> elements rather than custom listboxes: they get
 * keyboard support, screen-reader announcements and the native picker on
 * phones for free, which a hand-rolled dropdown would have to re-earn.
 */
export type SelectVariant = "header" | "terminal" | "settings";

const BASE =
  "cursor-pointer appearance-none rounded-md border bg-no-repeat pr-7 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500";

/** A chevron drawn as a data URI, so the control needs no extra markup. */
function chevron(stroke: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

export const CHEVRON_LIGHT = chevron("#6b7280");
export const CHEVRON_AMBER = chevron("#fbbf24");

export function selectClasses(variant: SelectVariant) {
  if (variant === "terminal") {
    return `${BASE} border-amber-400/60 bg-transparent px-2 py-0.5 text-sm text-amber-300 hover:bg-amber-400/10`;
  }
  if (variant === "settings") {
    return `${BASE} w-full border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100`;
  }
  return `${BASE} border-gray-300 bg-transparent px-2 py-1 text-sm hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-700`;
}

/**
 * Inline styles for the chevron. Terminal gets an amber one; the rest share a
 * grey that reads on both light and dark backgrounds.
 */
export function selectStyle(variant: SelectVariant) {
  return {
    backgroundImage: variant === "terminal" ? CHEVRON_AMBER : CHEVRON_LIGHT,
    backgroundPosition: "right 0.5rem center",
  };
}

/**
 * Options inherit the page background in some browsers and the system one in
 * others, so they get an explicit pair that is readable either way.
 */
export const OPTION_CLASSES = "bg-white text-gray-900";
