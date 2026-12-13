import { NavLink, Outlet } from "react-router-dom";
import { Command, LogOut, Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import { NAV_ITEMS } from "../../lib/nav";
import { usePalette } from "../../context/PaletteContext";
import { useLogout } from "../../hooks/useLogout";
import { useGreeting } from "../../hooks/useGreeting";
import BrandMark from "../BrandMark";
import BrandWatermark from "../BrandWatermark";
import HeaderControls from "./HeaderControls";

/** No sidebar: the command bar is the way around, with pills as a fallback. */
function CommandShell() {
  const { t } = useTranslation();
  const { openPalette } = usePalette();
  const { face } = useGreeting();
  const handleLogout = useLogout();

  return (
    <div className="glass-bg relative min-h-screen overflow-x-hidden text-gray-900 dark:text-gray-100">
      <BrandWatermark />
      <div className="relative z-10">
        <header className="flex flex-wrap items-center gap-3 border-b border-gray-200 bg-white/70 px-4 py-3 backdrop-blur dark:border-white/10 dark:bg-white/[0.03] md:px-8">
          <div className="flex items-center gap-2">
            <BrandMark />
            <span className="text-lg font-bold">TradeFlow</span>
          </div>
          <button
            onClick={() => openPalette()}
            className="order-last flex min-w-0 basis-full items-center gap-3 rounded-xl border border-gray-300 bg-white/70 px-4 py-2.5 text-left text-gray-500 hover:border-violet-400 dark:border-white/15 dark:bg-white/5 dark:text-gray-400 md:order-none md:basis-auto md:flex-1 md:max-w-xl md:mx-auto"
          >
            <Search size={18} />
            <span className="flex-1 truncate">{t("palette.placeholder")}</span>
            <kbd className="hidden items-center gap-1 rounded border border-gray-300 px-1.5 py-0.5 text-xs sm:flex dark:border-white/20">
              <Command size={11} />K
            </kbd>
          </button>
          <div className="ml-auto flex items-center gap-3">
            <HeaderControls showPalette={false} />
            <NavLink
              to="/account"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-lg dark:bg-blue-900"
              aria-label={t("shell.account")}
            >
              {face}
            </NavLink>
            <button
              onClick={handleLogout}
              className="rounded-md border border-gray-300 p-2 hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-700"
              aria-label={t("sidebar.logout")}
            >
              <LogOut size={14} />
            </button>
          </div>
        </header>
        <nav
          className="flex gap-1 overflow-x-auto px-4 pt-3 md:px-8"
          aria-label="Main"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm ${
                  isActive
                    ? "bg-violet-100 font-medium text-violet-700 dark:bg-violet-500/25 dark:text-violet-200"
                    : "text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/10"
                }`
              }
            >
              <item.icon size={14} />
              {t(`nav.${item.key}`)}
            </NavLink>
          ))}
        </nav>
        <main className="mx-auto w-full max-w-6xl p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default CommandShell;
