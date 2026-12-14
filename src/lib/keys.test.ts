import { describe, expect, it } from "vitest";
import { isTypingTarget, nextIndex } from "./keys";

function el(tag: string, editable = false) {
  const node = document.createElement(tag);
  if (editable) node.setAttribute("contenteditable", "true");
  return node;
}

describe("isTypingTarget", () => {
  it("is true where the user enters text", () => {
    for (const tag of ["input", "textarea", "select"]) {
      expect(isTypingTarget(el(tag))).toBe(true);
    }
  });

  it("is false for ordinary elements and for nothing", () => {
    expect(isTypingTarget(el("div"))).toBe(false);
    expect(isTypingTarget(el("button"))).toBe(false);
    expect(isTypingTarget(null)).toBe(false);
  });
});

describe("nextIndex", () => {
  it("moves within the list", () => {
    expect(nextIndex(0, 1, 4)).toBe(1);
    expect(nextIndex(2, -1, 4)).toBe(1);
  });

  it("clamps instead of wrapping", () => {
    expect(nextIndex(3, 1, 4)).toBe(3);
    expect(nextIndex(0, -1, 4)).toBe(0);
  });

  it("enters the list from either end when nothing is selected", () => {
    expect(nextIndex(-1, 1, 4)).toBe(0);
    expect(nextIndex(-1, -1, 4)).toBe(3);
  });

  it("reports no selection for an empty list", () => {
    expect(nextIndex(0, 1, 0)).toBe(-1);
    expect(nextIndex(-1, -1, 0)).toBe(-1);
  });
});
