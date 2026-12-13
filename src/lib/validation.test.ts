import { describe, expect, it } from "vitest";
import {
  MAX_SHARES,
  validateAddress,
  validateDob,
  validateEmail,
  validateFullName,
  validateGoal,
  validatePassword,
  validatePrice,
  validateQuantity,
} from "./validation";

describe("validateQuantity", () => {
  it("accepts a whole positive number", () => {
    expect(validateQuantity("10")).toEqual({ ok: true, value: 10 });
  });

  it("accepts surrounding whitespace", () => {
    expect(validateQuantity("  7 ")).toEqual({ ok: true, value: 7 });
  });

  it("rejects an empty field rather than reading it as zero", () => {
    // Number("") is 0, which an older `Number(qty) <= 0` check reported as
    // "not positive" instead of "you did not type anything".
    expect(validateQuantity("")).toEqual({
      ok: false,
      error: "validation.qtyRequired",
    });
  });

  it("rejects fractional shares", () => {
    expect(validateQuantity("1.5")).toEqual({
      ok: false,
      error: "validation.qtyWholeShares",
    });
  });

  it("rejects zero and negatives", () => {
    expect(validateQuantity("0").ok).toBe(false);
    expect(validateQuantity("-3").ok).toBe(false);
  });

  it("rejects text", () => {
    expect(validateQuantity("ten")).toEqual({
      ok: false,
      error: "validation.qtyNotANumber",
    });
  });

  it("rejects Infinity, which Number() happily produces", () => {
    expect(validateQuantity("1e400")).toEqual({
      ok: false,
      error: "validation.qtyNotANumber",
    });
  });

  it("honours a max below the global cap", () => {
    expect(validateQuantity("11", 10)).toEqual({
      ok: false,
      error: "validation.qtyTooMany",
    });
    expect(validateQuantity("10", 10)).toEqual({ ok: true, value: 10 });
  });

  it("caps absurd quantities even with no max given", () => {
    expect(validateQuantity(String(MAX_SHARES + 1)).ok).toBe(false);
  });
});

describe("validatePrice", () => {
  it("accepts two decimal places", () => {
    expect(validatePrice("127.53")).toEqual({ ok: true, value: 127.53 });
  });

  it("rejects three decimal places", () => {
    expect(validatePrice("1.005")).toEqual({
      ok: false,
      error: "validation.priceDecimals",
    });
  });

  it("rejects zero, negatives and text", () => {
    expect(validatePrice("0").ok).toBe(false);
    expect(validatePrice("-1").ok).toBe(false);
    expect(validatePrice("abc").ok).toBe(false);
  });
});

describe("validateGoal", () => {
  it("accepts thousands separators people actually type", () => {
    expect(validateGoal("120,000")).toEqual({ ok: true, value: 120000 });
    expect(validateGoal("120 000")).toEqual({ ok: true, value: 120000 });
  });

  it("rejects an emptied field instead of silently keeping the old goal", () => {
    expect(validateGoal("")).toEqual({
      ok: false,
      error: "validation.goalRequired",
    });
  });

  it("rejects an unrealistically large goal", () => {
    expect(validateGoal("999999999999").ok).toBe(false);
  });
});

describe("validateDob", () => {
  const today = new Date("2026-12-13T00:00:00Z");

  it("treats an empty date as allowed, because the field is optional", () => {
    expect(validateDob("", today)).toEqual({ ok: true, value: "" });
  });

  it("accepts a past date", () => {
    expect(validateDob("1998-04-23", today)).toEqual({
      ok: true,
      value: "1998-04-23",
    });
  });

  it("accepts today", () => {
    expect(validateDob("2026-12-13", today).ok).toBe(true);
  });

  it("rejects tomorrow", () => {
    expect(validateDob("2026-12-14", today)).toEqual({
      ok: false,
      error: "validation.dobFuture",
    });
  });

  it("rejects a day that does not exist", () => {
    // Date would roll 31 February into March, so the round-trip check matters.
    expect(validateDob("2026-02-31", today)).toEqual({
      ok: false,
      error: "validation.dobFormat",
    });
  });

  it("rejects a malformed string", () => {
    expect(validateDob("23/04/1998", today).ok).toBe(false);
  });

  it("rejects an implausibly old year", () => {
    expect(validateDob("1823-01-01", today)).toEqual({
      ok: false,
      error: "validation.dobTooOld",
    });
  });
});

describe("text fields", () => {
  it("requires a name and trims it", () => {
    expect(validateFullName("  Rex  ")).toEqual({ ok: true, value: "Rex" });
    expect(validateFullName("   ")).toEqual({
      ok: false,
      error: "validation.nameRequired",
    });
  });

  it("caps the name length", () => {
    expect(validateFullName("a".repeat(81)).ok).toBe(false);
  });

  it("allows an empty address but caps a long one", () => {
    expect(validateAddress("")).toEqual({ ok: true, value: "" });
    expect(validateAddress("a".repeat(201)).ok).toBe(false);
  });
});

describe("credentials", () => {
  it("catches obvious email typos before a network call", () => {
    expect(validateEmail("rex@example.com").ok).toBe(true);
    expect(validateEmail("rex@example").ok).toBe(false);
    expect(validateEmail("rexexample.com").ok).toBe(false);
    expect(validateEmail("").ok).toBe(false);
  });

  it("enforces the same 6-character minimum Firebase does", () => {
    expect(validatePassword("hunter2!").ok).toBe(true);
    expect(validatePassword("short")).toEqual({
      ok: false,
      error: "validation.passwordTooShort",
    });
    expect(validatePassword("")).toEqual({
      ok: false,
      error: "validation.passwordRequired",
    });
  });
});
