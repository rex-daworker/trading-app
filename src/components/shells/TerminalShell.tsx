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

      {/* Board B's status line: what is live, and what the keyboard does. */}
      <footer className="flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-[var(--tm-border)] bg-[var(--tm-surface)] px-4 py-1.5 text-[11px] text-[var(--tm-dim)]">
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--tm-up)]" />
          {t("shell.status.source")}
        </span>
        <span>{t("shell.status.paper")}</span>
        <span className="ml-auto hidden sm:inline">
          {t("shell.status.keys")}
        </span>
      </footer>
    </div>
  );
}

export default TerminalShell;
