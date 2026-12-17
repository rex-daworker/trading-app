import { describe, expect, it } from "vitest";
import {
  AVATARS,
  AVATAR_LABEL_KEYS,
  DEFAULT_AVATAR,
  avatarFace,
  parseAvatar,
} from "./avatar";

describe("parseAvatar", () => {
  it("keeps the options people can pick", () => {
    for (const a of AVATARS) expect(parseAvatar(a)).toBe(a);
  });

  it("keeps profiles written before the third option existed", () => {
    expect(parseAvatar("man")).toBe("man");
    expect(parseAvatar("woman")).toBe("woman");
  });

  it("falls back to unspecified rather than to a gender", () => {
    // The old default was "man", so a missing or unreadable value used to
    // assert something about the person. It must not do that again.
    for (const bad of [undefined, null, "", "other", 1, {}, []]) {
      expect(parseAvatar(bad)).toBe("unspecified");
    }
  });

  it("defaults to unspecified", () => {
    expect(DEFAULT_AVATAR).toBe("unspecified");
    expect(AVATARS[0]).toBe(DEFAULT_AVATAR);
  });
});

describe("avatarFace", () => {
  it("gives each option its own face", () => {
    const faces = AVATARS.map(avatarFace);
    expect(new Set(faces).size).toBe(AVATARS.length);
  });

  it("gives unknown values the neutral face", () => {
    expect(avatarFace("nonsense")).toBe(avatarFace("unspecified"));
  });
});

describe("AVATAR_LABEL_KEYS", () => {
  it("covers every option", () => {
    expect(Object.keys(AVATAR_LABEL_KEYS).sort()).toEqual([...AVATARS].sort());
  });
});
