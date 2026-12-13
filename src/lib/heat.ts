/**
 * Heatmap tile colour for a daily % change. The middle band is grey so that
 * strong moves stand out. Every shade is dark enough for white text.
 */
export function heatColor(dp: number): string {
  if (dp >= 3) return "#0f766e";
  if (dp >= 1) return "#115e59";
  if (dp >= 0.25) return "#1d4b4a";
  if (dp > -0.25) return "#3a4350";
  if (dp > -1) return "#6b2740";
  if (dp > -3) return "#7f1d3a";
  return "#9f1239";
}

/** Sign and arrow so a move is never shown by colour alone. */
export function formatChange(dp: number): string {
  if (dp > 0) return `▲ +${dp.toFixed(2)}%`;
  if (dp < 0) return `▼ −${Math.abs(dp).toFixed(2)}%`;
  return `${(0).toFixed(2)}%`;
}
