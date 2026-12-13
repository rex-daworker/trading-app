import { NavLink, Outlet } from "react-router-dom";
import { Command, LogOut } from "lucide-react";
import { useTranslation } from "react-i18next";
import { NAV_ITEMS } from "../../lib/nav";
import { usePalette } from "../../context/PaletteContext";
import { useGreeting } from "../../hooks/useGreeting";
import { useLogout } from "../../hooks/useLogout";
import LanguageSelect from "../controls/LanguageSelect";


/**
 * Always dark and monospaced. The `dark` class on the root makes every page
 * rendered inside it use its dark styles, whatever the app theme is.
 */
function TerminalShell() {
  const { t } = useTranslation();
  const { openPalette } = usePalette();
  const { firstName } = useGreeting();
  const handleLogout = useLogout();

  return (
    <div className="dark min-h-screen bg-[#0a0a09] font-mono text-sm text-[#e8e6dc]">
      <header className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-[#2a2923] bg-[#14130f] px-4 py-2">
        <span className="font-bold tracking-widest text-amber-400">
          TRADEFLOW
        </span>
        <nav className="flex flex-wrap gap-1" aria-label="Main">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `rounded px-2.5 py-1 uppercase tracking-wide ${
                  isActive
                    ? "bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/60"
                    : "text-[#9a9786] hover:text-[#e8e6dc]"
                }`
              }
            >
              {t(`nav.${item.key}`)}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <button
            onClick={() => openPalette()}
            className="flex items-center gap-2 rounded border border-amber-400/60 px-3 py-1 text-amber-300 hover:bg-amber-400/10"
            aria-label={t("palette.open")}
          >
            <Command size={14} />
            <span>{t("palette.shortcut")}</span>
          </button>
          <LanguageSelect variant="terminal" ariaLabel={t("settings.language.label")} />
          <NavLink to="/account" className="text-[#c9c6b4] hover:text-amber-300">
            {firstName}
          </NavLink>
          <button
            onClick={handleLogout}
            className="rounded border border-[#3a382f] p-1.5 hover:bg-white/5"
            aria-label={t("sidebar.logout")}
          >
            <LogOut size={14} />
          </button>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1500px] p-4">
        <Outlet />
      </main>
    </div>
  );
}

export default TerminalShell;
