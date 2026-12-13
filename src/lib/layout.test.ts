import { describe, expect, it } from "vitest";
import {
  DEFAULT_GOAL,
  DEFAULT_LAYOUT,
  parseGoal,
  parseLayout,
  resolveLayout,
} from "./preferences";
import { formatChange, heatColor } from "./heat";

describe("parseLayout", () => {
  it("accepts every known layout", () => {
    for (const l of ["glass", "terminal", "command", "compact"]) {
      expect(parseLayout(l)).toBe(l);
    }
  });

  it("falls back to the default for unknown or missing values", () => {
    expect(parseLayout(null)).toBe(DEFAULT_LAYOUT);
    expect(parseLayout("")).toBe(DEFAULT_LAYOUT);
    expect(parseLayout("neon")).toBe(DEFAULT_LAYOUT);
  });
});

describe("resolveLayout", () => {
  it("keeps the preference on wide screens", () => {
    expect(resolveLayout("terminal", false)).toBe("terminal");
  });

  it("forces compact on narrow screens without changing the preference", () => {
    expect(resolveLayout("terminal", true)).toBe("compact");
    expect(resolveLayout("glass", true)).toBe("compact");
  });
});

describe("parseGoal", () => {
  it("accepts a positive number", () => {
    expect(parseGoal("125000")).toBe(125000);
  });

  it("rejects zero, negatives, junk and missing values", () => {
    expect(parseGoal("0")).toBe(DEFAULT_GOAL);
    expect(parseGoal("-5")).toBe(DEFAULT_GOAL);
    expect(parseGoal("abc")).toBe(DEFAULT_GOAL);
    expect(parseGoal(null)).toBe(DEFAULT_GOAL);
  });
});

describe("heat helpers", () => {
  it("uses the grey band around zero", () => {
    expect(heatColor(0)).toBe(heatColor(0.1));
    expect(heatColor(0)).toBe(heatColor(-0.1));
  });

  it("makes bigger moves different from small ones", () => {
    expect(heatColor(5)).not.toBe(heatColor(0.5));
    expect(heatColor(-5)).not.toBe(heatColor(-0.5));
    expect(heatColor(5)).not.toBe(heatColor(-5));
  });

  it("shows direction with a sign and arrow, not only colour", () => {
    expect(formatChange(1.5)).toBe("▲ +1.50%");
    expect(formatChange(-0.81)).toBe("▼ −0.81%");
    expect(formatChange(0)).toBe("0.00%");
  });
});
