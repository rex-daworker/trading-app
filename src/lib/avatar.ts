/**
 * The avatar a person picks for their profile.
 *
 * "unspecified" is the default rather than a fallback. Asking someone to
 * classify themselves before they can open a practice trading account is
 * a question the product has no reason to ask, so the neutral option is
 * the one already selected and the other two are opt-in.
 *
 * Profiles created before this option existed hold "man" or "woman" and
 * keep working; anything else Firestore returns parses to "unspecified"
 * rather than throwing or silently becoming "man".
 */
export const AVATARS = ["unspecified", "man", "woman"] as const;

export type Avatar = (typeof AVATARS)[number];

export const DEFAULT_AVATAR: Avatar = "unspecified";

/** Translation key per option, as literals so the typed `t()` accepts them. */
export const AVATAR_LABEL_KEYS = {
  unspecified: "account.avatarUnspecified",
  man: "account.avatarMan",
  woman: "account.avatarWoman",
} as const;

const FACES: Record<Avatar, string> = {
  unspecified: "🧑",
  man: "👨",
  woman: "👩",
};

/** Narrows whatever the profile document holds to a known option. */
export function parseAvatar(value: unknown): Avatar {
  return AVATARS.includes(value as Avatar) ? (value as Avatar) : DEFAULT_AVATAR;
}

/** The emoji shown beside a greeting or in the picker. */
export function avatarFace(value: unknown): string {
  return FACES[parseAvatar(value)];
}
