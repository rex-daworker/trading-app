import { NavLink, Outlet } from "react-router-dom";
import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { NAV_ITEMS } from "../../lib/nav";
import { usePalette } from "../../context/PaletteContext";
import { useGreeting } from "../../hooks/useGreeting";
import BrandMark from "../BrandMark";
import HeaderControls from "./HeaderControls";

// News is one tap away from the dashboard, so the bar keeps five tabs.
const TAB_KEYS = ["dashboard", "analytics", "alerts", "history", "settings"];

/** One column, bottom tab bar and a floating Trade button. Used on phones. */
function CompactShell() {
  const { t } = useTranslation();
  const { openPalette } = usePalette();
  const { face } = useGreeting();
  const tabs = NAV_ITEMS.filter((n) => TAB_KEYS.includes(n.key));

  return (
    <div className="glass-bg relative min-h-screen overflow-x-hidden text-gray-900 dark:text-gray-100">
      <header className="flex items-center justify-between gap-2 border-b border-gray-200 bg-white/70 px-4 py-3 backdrop-blur dark:border-white/10 dark:bg-white/[0.03]">
        <div className="flex items-center gap-2">
          <BrandMark size={24} />
          <span className="font-bold">TradeFlow</span>
        </div>
        <div className="flex items-center gap-2">
          <HeaderControls showPalette={false} showTheme={false} />
          <NavLink
            to="/account"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-lg dark:bg-blue-900"
            aria-label={t("shell.account")}
          >
            {face}
          </NavLink>
        </div>
      </header>

      <main className="p-4 pb-32">
        <Outlet />
      </main>

      <button
        onClick={() => openPalette()}
        className="fixed bottom-24 right-4 z-30 flex items-center gap-1.5 rounded-full bg-gradient-to-br from-violet-600 to-teal-500 px-5 py-3 font-semibold text-white shadow-lg shadow-violet-500/40"
      >
        <Plus size={18} />
        {t("shell.trade")}
      </button>

      <nav
        className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t border-gray-200 bg-white/95 px-1 pb-2 pt-1.5 backdrop-blur dark:border-white/10 dark:bg-[#0e101a]/95"
        aria-label="Main"
      >
        {tabs.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            className={({ isActive }) =>
              `flex min-w-[56px] flex-col items-center gap-0.5 rounded-lg px-2 py-1 text-[11px] ${
                isActive
                  ? "font-semibold text-violet-700 dark:text-violet-300"
                  : "text-gray-500 dark:text-gray-400"
              }`
            }
          >
            <item.icon size={20} />
            {t(`nav.${item.key}`)}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

export default CompactShell;
