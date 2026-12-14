/**
 * CSV writing for the export buttons.
 *
 * Two things this guards that a join(",") does not:
 *
 * Quoting follows RFC 4180, so a value holding a comma, a quote or a
 * newline survives the round trip instead of silently shifting every
 * column after it.
 *
 * Formula injection: a cell beginning =, +, -, @, tab or carriage return
 * is executed as a formula when the file is opened in Excel, Sheets or
 * Numbers. A symbol is not supposed to look like that, but the export
 * also carries free text, and a file the user forwards to someone else
 * should not be able to run anything. Such cells are prefixed with an
 * apostrophe, which spreadsheets strip on display.
 */

/** Byte-order mark: makes Excel read the file as UTF-8 rather than the
 * local codepage, which is what mangles the Finnish and Swedish rows. */
const BOM = "\uFEFF";

const NEEDS_QUOTING = /[",\n\r]/;
const RISKY_PREFIX = /^[=+\-@\t\r]/;

/**
 * A value that is simply a number is never defused. Prefixing it would
 * turn every negative P&L into text, and a column of text cannot be
 * summed or charted, which is most of why anyone exports a CSV.
 */
function isPlainNumber(value: string): boolean {
  return value.trim() !== "" && Number.isFinite(Number(value));
}

/** One cell, escaped and made inert. */
export function csvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  const raw = String(value);
  const risky = RISKY_PREFIX.test(raw) && !isPlainNumber(raw);
  const safe = risky ? `'${raw}` : raw;
  return NEEDS_QUOTING.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

/** One row, already escaped. */
export function csvRow(cells: readonly unknown[]): string {
  return cells.map(csvCell).join(",");
}

/**
 * A full document. CRLF line endings because that is what RFC 4180 says
 * and what Excel on Windows expects; every other reader accepts them.
 */
export function toCsv(
  header: readonly string[],
  rows: readonly (readonly unknown[])[],
): string {
  return [header, ...rows].map(csvRow).join("\r\n");
}

/**
 * A filename that is safe on every filesystem: no separators, no colons,
 * no characters Windows rejects, and dated so repeated exports do not
 * overwrite each other in the downloads folder.
 */
export function csvFilename(base: string, date = new Date()): string {
  const stamp = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
  const safe = base.replace(/[^a-zA-Z0-9_-]+/g, "-").replace(/^-+|-+$/g, "");
  return `${safe || "export"}-${stamp}.csv`;
}

/**
 * Hands the file to the browser. The BOM is there so Excel reads the file
 * as UTF-8 instead of the local codepage, which is what mangles the
 * Finnish and Swedish rows.
 */
export function downloadCsv(filename: string, csv: string): void {
  const blob = new Blob([BOM + csv], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
