/**
 * Every user-entered value in the app is checked here, so the rules live in one
 * place and can be tested without rendering a component.
 *
 * Each function returns a discriminated union instead of throwing: the caller
 * gets either a clean value or a translation key to show the user. Returning a
 * key (not a sentence) keeps these functions free of i18n and easy to test.
 */

/**
 * Every message this module can produce, as a literal union. i18next types
 * `t()` against the keys in en.json, so listing them here means a typo in a
 * key is a compile error rather than a blank message in the UI.
 */
export type ValidationKey =
  | "validation.qtyRequired"
  | "validation.qtyNotANumber"
  | "validation.qtyWholeShares"
  | "validation.qtyPositive"
  | "validation.qtyTooMany"
  | "validation.priceRequired"
  | "validation.priceNotANumber"
  | "validation.pricePositive"
  | "validation.priceDecimals"
  | "validation.goalRequired"
  | "validation.goalNotANumber"
  | "validation.goalPositive"
  | "validation.goalTooLarge"
  | "validation.dobFormat"
  | "validation.dobFuture"
  | "validation.dobTooOld"
  | "validation.nameRequired"
  | "validation.nameTooLong"
  | "validation.addressTooLong"
  | "validation.emailRequired"
  | "validation.emailFormat"
  | "validation.passwordRequired"
  | "validation.passwordTooShort";

export type Validated<T> =
  | { ok: true; value: T }
  | { ok: false; error: ValidationKey };

const ok = <T>(value: T): Validated<T> => ({ ok: true, value });
const fail = <T>(error: ValidationKey): Validated<T> => ({ ok: false, error });

/** Nobody trades a billion shares by accident; this catches fat fingers. */
export const MAX_SHARES = 1_000_000;
/** Firestore charges by document size, and no real name is this long. */
export const MAX_NAME_LENGTH = 80;
export const MAX_ADDRESS_LENGTH = 200;
/** Above this a portfolio goal is a typo rather than an ambition. */
export const MAX_GOAL = 1_000_000_000;

/**
 * Shares must be a whole, positive, finite number within `max`.
 * Fractional shares are rejected on purpose: the portfolio maths, the trade log
 * and the positions table all assume whole shares.
 */
export function validateQuantity(
  input: string,
  max: number = MAX_SHARES,
): Validated<number> {
  const trimmed = input.trim();
  if (!trimmed) return fail("validation.qtyRequired");

  // Number("") is 0 and Number("1e5") is 100000, so parse then check the shape.
  const n = Number(trimmed);
  if (!Number.isFinite(n)) return fail("validation.qtyNotANumber");
  if (!Number.isInteger(n)) return fail("validation.qtyWholeShares");
  if (n <= 0) return fail("validation.qtyPositive");
  if (n > Math.min(max, MAX_SHARES)) return fail("validation.qtyTooMany");

  return ok(n);
}

/** A price target must be a positive, finite amount with at most 2 decimals. */
export function validatePrice(input: string): Validated<number> {
  const trimmed = input.trim();
  if (!trimmed) return fail("validation.priceRequired");

  const n = Number(trimmed);
  if (!Number.isFinite(n)) return fail("validation.priceNotANumber");
  if (n <= 0) return fail("validation.pricePositive");
  if (Math.round(n * 100) !== n * 100) return fail("validation.priceDecimals");

  return ok(n);
}

/**
 * A portfolio goal, typed with or without thousands separators.
 * "120 000" and "120,000" both mean 120000, which is how people actually type.
 */
export function validateGoal(input: string): Validated<number> {
  const trimmed = input.trim();
  if (!trimmed) return fail("validation.goalRequired");

  const cleaned = trimmed.replace(/[\s,]/g, "");
  const n = Number(cleaned);
  if (!Number.isFinite(n)) return fail("validation.goalNotANumber");
  if (n <= 0) return fail("validation.goalPositive");
  if (n > MAX_GOAL) return fail("validation.goalTooLarge");

  return ok(n);
}

/**
 * A date of birth, as an `<input type="date">` gives it: "YYYY-MM-DD".
 * Empty is allowed because the field is optional; a future date is not.
 */
export function validateDob(
  input: string,
  today: Date = new Date(),
): Validated<string> {
  const trimmed = input.trim();
  if (!trimmed) return ok("");

  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return fail("validation.dobFormat");

  const parsed = new Date(`${trimmed}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return fail("validation.dobFormat");

  // Round-trip guards against "2026-02-31", which Date would roll into March.
  if (parsed.toISOString().slice(0, 10) !== trimmed) {
    return fail("validation.dobFormat");
  }

  const todayUtc = new Date(
    Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()),
  );
  if (parsed.getTime() > todayUtc.getTime()) return fail("validation.dobFuture");

  if (parsed.getUTCFullYear() < 1900) return fail("validation.dobTooOld");

  return ok(trimmed);
}

/** A required free-text field, trimmed and length-capped. */
export function validateRequiredText(
  input: string,
  maxLength: number,
  keys: { required: ValidationKey; tooLong: ValidationKey },
): Validated<string> {
  const trimmed = input.trim();
  if (!trimmed) return fail(keys.required);
  if (trimmed.length > maxLength) return fail(keys.tooLong);
  return ok(trimmed);
}

export function validateFullName(input: string): Validated<string> {
  return validateRequiredText(input, MAX_NAME_LENGTH, {
    required: "validation.nameRequired",
    tooLong: "validation.nameTooLong",
  });
}

/** Optional free text: empty is fine, too long is not. */
export function validateOptionalText(
  input: string,
  maxLength: number,
  tooLongKey: ValidationKey,
): Validated<string> {
  const trimmed = input.trim();
  if (trimmed.length > maxLength) return fail(tooLongKey);
  return ok(trimmed);
}

export function validateAddress(input: string): Validated<string> {
  return validateOptionalText(
    input,
    MAX_ADDRESS_LENGTH,
    "validation.addressTooLong",
  );
}

/**
 * An email, checked only for obvious shape. Firebase Auth is the real
 * authority, so this exists to catch typos before a network round trip.
 */
export function validateEmail(input: string): Validated<string> {
  const trimmed = input.trim();
  if (!trimmed) return fail("validation.emailRequired");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) {
    return fail("validation.emailFormat");
  }
  return ok(trimmed);
}

/** Firebase rejects anything under 6 characters, so fail before the request. */
export function validatePassword(input: string): Validated<string> {
  if (!input) return fail("validation.passwordRequired");
  if (input.length < 6) return fail("validation.passwordTooShort");
  return ok(input);
}
