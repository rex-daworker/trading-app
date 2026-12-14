/**
 * Password strength, scored for the sign-up form.
 *
 * Deliberately simple and honest: it rewards length first, because length is
 * what actually resists guessing, and treats character variety as a smaller
 * bonus. It is guidance for the person choosing, not a security control —
 * the real minimum is enforced by validatePassword and by Firebase.
 */

export const STRENGTH_LEVELS = ["weak", "fair", "good", "strong"] as const;
export type Strength = (typeof STRENGTH_LEVELS)[number];

export interface PasswordScore {
  /** 0 to 4; 0 means nothing typed yet. */
  score: 0 | 1 | 2 | 3 | 4;
  strength: Strength;
}

/** A longer passphrase beats a short password with symbols in it. */
export function scorePassword(password: string): PasswordScore {
  if (!password) return { score: 0, strength: "weak" };

  let points = 0;

  // Length does most of the work.
  if (password.length >= 8) points += 1;
  if (password.length >= 12) points += 1;
  if (password.length >= 16) points += 1;

  // Variety adds at most one point, so it cannot rescue a short password.
  const classes = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) =>
    r.test(password),
  ).length;
  if (classes >= 3) points += 1;

  // A single repeated character is long but trivially guessable.
  if (/^(.)\1*$/.test(password)) points = 0;

  const score = Math.min(4, points) as 0 | 1 | 2 | 3 | 4;
  const strength: Strength =
    score <= 1 ? "weak" : score === 2 ? "fair" : score === 3 ? "good" : "strong";

  return { score, strength };
}
