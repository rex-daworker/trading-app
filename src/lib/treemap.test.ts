import { describe, expect, it } from "vitest";
import { splitBalanced } from "./treemap";

describe("splitBalanced", () => {
  it("returns a single group for one item", () => {
    expect(splitBalanced([{ weight: 1 }])).toEqual([[{ weight: 1 }], []]);
  });

  it("splits into two non-empty groups with close totals", () => {
    const [a, b] = splitBalanced([
      { weight: 34 },
      { weight: 26 },
      { weight: 22 },
      { weight: 18 },
    ]);
    expect(a.length).toBeGreaterThan(0);
    expect(b.length).toBeGreaterThan(0);
    // Largest-first prefixes: 34 | 66, 60 | 40, 82 | 18. The 60 | 40 split is closest to even.
    expect(a.map((x) => x.weight)).toEqual([34, 26]);
    expect(b.map((x) => x.weight)).toEqual([22, 18]);
  });

  it("keeps every item exactly once", () => {
    const items = [{ weight: 5 }, { weight: 3 }, { weight: 2 }];
    const [a, b] = splitBalanced(items);
    expect(a.length + b.length).toBe(items.length);
  });

  it("gives a dominant item its own group", () => {
    const [a] = splitBalanced([{ weight: 90 }, { weight: 5 }, { weight: 5 }]);
    expect(a).toEqual([{ weight: 90 }]);
  });
});
