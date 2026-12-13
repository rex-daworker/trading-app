import { describe, expect, it } from "vitest";
import {
  DEFAULT_THEME_MODE,
  nextThemeMode,
  parseThemeMode,
  resolveTheme,
} from "./theme";

describe("parseThemeMode", () => {
  it("accepts the three real modes", () => {
    expect(parseThemeMode("light")).toBe("light");
    expect(parseThemeMode("dark")).toBe("dark");
    expect(parseThemeMode("system")).toBe("system");
  });

  it("falls back to system for anything else", () => {
    // Covers a first visit (null) and a corrupted localStorage value.
    expect(parseThemeMode(null)).toBe(DEFAULT_THEME_MODE);
    expect(parseThemeMode("")).toBe(DEFAULT_THEME_MODE);
    expect(parseThemeMode("purple")).toBe(DEFAULT_THEME_MODE);
    expect(parseThemeMode(42)).toBe(DEFAULT_THEME_MODE);
  });
});

describe("resolveTheme", () => {
  it("ignores the computer when the user picked a side", () => {
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
  });

  it("follows the computer in system mode", () => {
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
  });
});

describe("nextThemeMode", () => {
  it("cycles light to dark to system and back", () => {
    expect(nextThemeMode("light")).toBe("dark");
    expect(nextThemeMode("dark")).toBe("system");
    expect(nextThemeMode("system")).toBe("light");
  });
});
