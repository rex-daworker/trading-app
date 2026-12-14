import { useCallback, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { Command, LogOut } from "lucide-react";
import { useTranslation } from "react-i18next";
import { NAV_ITEMS } from "../../lib/nav";
import { usePalette } from "../../context/PaletteContext";
import { useAlerts } from "../../context/AlertsContext";
import { useTheme } from "../../context/ThemeContext";
import { useGreeting } from "../../hooks/useGreeting";
import { useLogout } from "../../hooks/useLogout";
import LanguageSelect from "../controls/LanguageSelect";
import ThemeSelect from "../controls/ThemeSelect";
import ShortcutSheet from "../ShortcutSheet";
import { useGlobalShortcuts } from "../../hooks/useGlobalShortcuts";

/**
 * The one shell. Monospaced and dense in both themes: `is-light` swaps the
 * --tm-* tokens for the cream set rather than inverting anything, so the
 * light terminal is a designed state and not a fallback.
 */
function TerminalShell() {
  const { t } = useTranslation();
  const { openPalette } = usePalette();
  const { alerts } = useAlerts();
  const { theme } = useTheme();
  const { firstName } = useGreeting();
  const handleLogout = useLogout();
  const [helpOpen, setHelpOpen] = useState(false);

  const onHelp = useCallback(() => setHelpOpen(true), []);
  const closeHelp = useCallback(() => setHelpOpen(false), []);
  useGlobalShortcuts(onHelp);

  const armed = alerts.filter((a) => !a.triggered).length;

  return (
    <div
      className={`terminal ${theme === "light" ? "is-light" : ""} flex min-h-screen flex-col bg-[var(--tm-bg)] font-mono text-sm text-[var(--tm-text)]`}
    >
      <header className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-[var(--tm-border)] bg-[var(--tm-surface)] px-4 py-2">
        <span className="font-bold tracking-widest text-[var(--tm-accent-text)]">
          TRADEFLOW
        </span>
        <nav className="flex flex-wrap gap-1" aria-label="Main">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `flex items-center gap-1.5 rounded px-2.5 py-1 uppercase tracking-wide ${
                  isActive
                    ? "bg-[var(--tm-accent-soft)] text-[var(--tm-accent-text)] ring-1 ring-[var(--tm-accent)]"
                    : "text-[var(--tm-dim)] hover:text-[var(--tm-text)]"
                }`
              }
            >
              {t(`nav.${item.key}`)}
              {item.key === "alerts" && armed > 0 && (
                <span
                  className="rounded-sm bg-[var(--tm-accent)] px-1 text-[10px] font-bold text-[var(--tm-bg)]"
                  aria-label={t("nav.alertsArmed", { count: armed })}
                >
                  {armed}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <button
            onClick={() => openPalette()}
            className="flex items-center gap-2 rounded border border-[var(--tm-accent)] px-3 py-1 text-[var(--tm-accent-text)] hover:bg-[var(--tm-accent-soft)]"
            aria-label={t("palette.open")}
          >
            <Command size={14} />
            <span>{t("palette.shortcut")}</span>
          </button>
          <LanguageSelect
            variant="terminal"
            ariaLabel={t("settings.language.label")}
          />
          <ThemeSelect
            variant="terminal"
            ariaLabel={t("settings.theme.label")}
          />
          <NavLink
            to="/account"
            className="text-[var(--tm-text)] hover:text-[var(--tm-accent-text)]"
          >
            {firstName}
          </NavLink>
          <button
            onClick={handleLogout}
            className="rounded border border-[var(--tm-border)] p-1.5 hover:bg-[var(--tm-hover)]"
            aria-label={t("sidebar.logout")}
          >
            <LogOut size={14} />
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1500px] flex-1 p-4">
        <Outlet />
      </main>

      {/*
       * The function-key strip. Every page is one keystroke away and the
       * strip says which, so the shortcuts are discoverable without
       * opening the sheet. The status line keeps its row underneath.
       */}
      <footer className="sticky bottom-0 border-t border-[var(--tm-border)] bg-[var(--tm-surface)]">
        <nav
          className="flex overflow-x-auto"
          aria-label={t("shell.tabs.label")}
        >
          {NAV_ITEMS.map((item, i) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `flex shrink-0 items-baseline gap-1.5 border-r border-[var(--tm-border)] px-3 py-1.5 text-[11px] uppercase tracking-wide ${
                  isActive
                    ? "bg-[var(--tm-accent-soft)] text-[var(--tm-accent-text)]"
                    : "text-[var(--tm-dim)] hover:bg-[var(--tm-hover)] hover:text-[var(--tm-text)]"
                }`
              }
            >
              <span className="font-bold text-[var(--tm-accent-text)]">
                {i + 1}
              </span>
              {t(`nav.${item.key}`)}
              {item.key === "alerts" && armed > 0 && (
                <span className="rounded-sm bg-[var(--tm-accent)] px-1 text-[10px] font-bold text-[var(--tm-bg)]">
                  {armed}
                </span>
              )}
            </NavLink>
          ))}
          <button
            onClick={onHelp}
            className="ml-auto shrink-0 border-l border-[var(--tm-border)] px-3 py-1.5 text-[11px] uppercase tracking-wide text-[var(--tm-dim)] hover:bg-[var(--tm-hover)] hover:text-[var(--tm-text)]"
          >
            <span className="font-bold text-[var(--tm-accent-text)]">?</span>{" "}
            {t("shortcuts.title")}
          </button>
        </nav>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-[var(--tm-border)] px-4 py-1 text-[11px] text-[var(--tm-dim)]">
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--tm-up)]" />
            {t("shell.status.source")}
          </span>
          <span>{t("shell.status.paper")}</span>
          <span className="ml-auto hidden sm:inline">
            {t("shell.status.keys")}
          </span>
        </div>
      </footer>

      <ShortcutSheet open={helpOpen} onClose={closeHelp} />
    </div>
  );
}

export default TerminalShell;
