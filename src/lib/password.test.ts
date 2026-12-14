import { describe, expect, it } from "vitest";
import { scorePassword } from "./password";

describe("scorePassword", () => {
  it("scores nothing typed as zero", () => {
    expect(scorePassword("")).toEqual({ score: 0, strength: "weak" });
  });

  it("calls a short password weak even with symbols", () => {
    expect(scorePassword("aB3!").strength).toBe("weak");
  });

  it("rewards length over variety", () => {
    const longSimple = scorePassword("correcthorsebatterystaple");
    const shortComplex = scorePassword("aB3!xY");
    expect(longSimple.score).toBeGreaterThan(shortComplex.score);
  });

  it("rates a long mixed password strong", () => {
    expect(scorePassword("Tr0ub4dor&3xxxxxx").strength).toBe("strong");
  });

  it("refuses to be fooled by one repeated character", () => {
    // Long, but a single guess away.
    expect(scorePassword("aaaaaaaaaaaaaaaaaaaa")).toEqual({
      score: 0,
      strength: "weak",
    });
  });

  it("climbs through the levels as length grows", () => {
    expect(scorePassword("abcdefgh").strength).toBe("weak");
    expect(scorePassword("abcdefghijkl").strength).toBe("fair");
    expect(scorePassword("abcdefghijklmnop").strength).toBe("good");
  });
});
