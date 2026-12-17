import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { NAV_ITEMS } from "../lib/nav";
import { hasCommandModifier, isTypingTarget } from "../lib/keys";

/**
 * The shell-level keys: 1–6 jump to a page, "?" opens the shortcut sheet.
 *
 * Ctrl+K stays in PaletteContext, which owns the palette's open state.
 * Everything here is a single key, so it defers to text entry and to any
 * key the browser or a chord already owns.
 */
export function useGlobalShortcuts(onHelp: () => void) {
  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (hasCommandModifier(e) || isTypingTarget(e.target)) return;

      if (e.key === "?") {
        e.preventDefault();
        onHelp();
        return;
      }

      // "1" is the first page. Keys beyond the list are left to the browser.
      const index = Number(e.key) - 1;
      if (Number.isInteger(index) && index >= 0 && index < NAV_ITEMS.length) {
        e.preventDefault();
        navigate(NAV_ITEMS[index].to);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [navigate, onHelp]);
}
