import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { NAV_ITEMS } from "../lib/nav";

interface ShortcutSheetProps {
  open: boolean;
  onClose: () => void;
}

/** One key, drawn as a key. */
function Key({ children }: { children: string }) {
  return (
    <kbd className="rounded border border-[var(--tm-border)] bg-[var(--tm-raised)] px-1.5 py-0.5 text-[11px] font-bold text-[var(--tm-text)]">
      {children}
    </kbd>
  );
}

function Row({ keys, label }: { keys: string[]; label: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-[var(--tm-border)] py-1.5 last:border-b-0">
      <span className="text-[var(--tm-dim)]">{label}</span>
      <span className="flex shrink-0 gap-1">
        {keys.map((k) => (
          <Key key={k}>{k}</Key>
        ))}
      </span>
    </div>
  );
}

/**
 * The list of shortcuts, opened with "?".
 *
 * A keyboard-first interface that hides its keys is just a slower mouse
 * interface, so this is reachable from the status line as well as the key.
 */
function ShortcutSheet({ open, onClose }: ShortcutSheetProps) {
  const { t } = useTranslation();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-[10vh]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t("shortcuts.title")}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded border border-[var(--tm-border)] bg-[var(--tm-surface)] p-4 font-mono text-sm text-[var(--tm-text)] shadow-xl"
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xs uppercase tracking-widest text-[var(--tm-accent-text)]">
            {t("shortcuts.title")}
          </h2>
          <button
            ref={closeRef}
            onClick={onClose}
            className="rounded border border-[var(--tm-border)] px-2 py-0.5 text-xs text-[var(--tm-dim)] hover:bg-[var(--tm-hover)]"
          >
            {t("shortcuts.close")}
          </button>
        </div>

        <Row keys={["Ctrl", "K"]} label={t("shortcuts.palette")} />
        <Row
          keys={["1", "–", String(NAV_ITEMS.length)]}
          label={t("shortcuts.pages")}
        />
        <Row keys={["j", "k"]} label={t("shortcuts.rows")} />
        <Row keys={["b"]} label={t("shortcuts.buy")} />
        <Row keys={["s"]} label={t("shortcuts.sell")} />
        <Row keys={["?"]} label={t("shortcuts.help")} />
        <Row keys={["Esc"]} label={t("shortcuts.dismiss")} />

        <p className="mt-3 text-[11px] text-[var(--tm-dim)]">
          {t("shortcuts.note")}
        </p>
      </div>
    </div>
  );
}

export default ShortcutSheet;
