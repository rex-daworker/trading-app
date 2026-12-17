import { describe, expect, it } from "vitest";
import { csvCell, csvFilename, csvRow, toCsv } from "./csv";

describe("csvCell", () => {
  it("leaves ordinary values alone", () => {
    expect(csvCell("AAPL")).toBe("AAPL");
    expect(csvCell(338.65)).toBe("338.65");
  });

  it("writes empty for nothing", () => {
    expect(csvCell(null)).toBe("");
    expect(csvCell(undefined)).toBe("");
  });

  it("quotes separators so columns cannot shift", () => {
    expect(csvCell("Tampere, Finland")).toBe('"Tampere, Finland"');
    expect(csvCell("line\nbreak")).toBe('"line\nbreak"');
  });

  it("doubles embedded quotes", () => {
    expect(csvCell('say "hi"')).toBe('"say ""hi"""');
  });

  it("defuses cells a spreadsheet would run as a formula", () => {
    // Each of these executes on open in Excel/Sheets without the prefix.
    // A leading quote may sit inside the RFC 4180 quoting, so allow both.
    for (const risky of ["=1+1", "=cmd|'/c calc'!A1", "@SUM(A1)", "\tx", "\rx"]) {
      expect(csvCell(risky)).toMatch(/^"?'/);
    }
  });

  it("still quotes a risky cell that also needs quoting", () => {
    expect(csvCell("=a,b")).toBe(`"'=a,b"`);
  });

  it("never defuses a plain number, so numeric columns stay numeric", () => {
    // Prefixing these would make every negative P&L text in Excel, and a
    // text column cannot be summed or charted.
    expect(csvCell(-1)).toBe("-1");
    expect(csvCell("-1")).toBe("-1");
    expect(csvCell("+1.5")).toBe("+1.5");
    expect(csvCell("-0.87")).toBe("-0.87");
  });

  it("still defuses a formula that merely starts like a number", () => {
    expect(csvCell("-1+cmd|'/c calc'!A1")).toMatch(/^"?'/);
  });
});

describe("csvRow / toCsv", () => {
  it("joins cells with commas and rows with CRLF", () => {
    expect(csvRow(["a", "b"])).toBe("a,b");
    expect(toCsv(["x", "y"], [[1, 2], [3, 4]])).toBe("x,y\r\n1,2\r\n3,4");
  });

  it("writes a header-only file when there are no rows", () => {
    expect(toCsv(["x"], [])).toBe("x");
  });
});

describe("csvFilename", () => {
  const day = new Date(2026, 11, 14);

  it("dates the file so exports do not overwrite each other", () => {
    expect(csvFilename("trades", day)).toBe("trades-2026-12-14.csv");
  });

  it("strips anything that could escape the downloads folder", () => {
    expect(csvFilename("../../etc/passwd", day)).toBe("etc-passwd-2026-12-14.csv");
    expect(csvFilename("a:b*c?", day)).toBe("a-b-c-2026-12-14.csv");
  });

  it("falls back rather than producing a nameless file", () => {
    expect(csvFilename("///", day)).toBe("export-2026-12-14.csv");
  });
});
