import { NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ChevronsLeft, LogOut } from "lucide-react";
import { NAV_ITEMS } from "../lib/nav";
import { useGreeting } from "../hooks/useGreeting";
import { useLogout } from "../hooks/useLogout";
import BrandMark from "./BrandMark";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { t } = useTranslation();
  const { firstName, face, greeting, email } = useGreeting();
  const handleLogout = useLogout();

  return (
    <>
      {/* Backdrop — mobile only, shown when drawer is open */}
      {isOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/40 md:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-56 shrink-0 flex-col border-r border-gray-200 bg-white/90 p-4 backdrop-blur transition-transform duration-200 dark:border-white/10 dark:bg-[#0e101a]/95 md:static md:translate-x-0 md:bg-white/80 md:dark:bg-white/[0.03] ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-4 flex items-center justify-between px-3">
          <div className="flex items-center gap-2">
            <BrandMark size={26} />
            <span className="text-lg font-bold">TradeFlow</span>
          </div>
          <button
            onClick={onClose}
            className="rounded-md p-1.5 hover:bg-gray-100 dark:hover:bg-white/10 md:hidden"
            aria-label={t("sidebar.closeMenu")}
          >
            <ChevronsLeft size={18} />
          </button>
        </div>

        <NavLink
          to="/account"
          onClick={onClose}
          className={({ isActive }) =>
            `mb-4 flex items-center gap-3 rounded-xl p-3 transition-colors ${
              isActive
                ? "bg-violet-50 dark:bg-violet-500/15"
                : "bg-gray-50 hover:bg-gray-100 dark:bg-white/5 dark:hover:bg-white/10"
            }`
          }
        >
          <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-100 text-xl dark:bg-violet-500/25">
            <span>{face}</span>
            <span className="absolute -bottom-1 -right-1 animate-wave text-sm">
              👋
            </span>
          </div>
          <div className="min-w-0">
            <div className="text-xs text-gray-500 dark:text-gray-400">
              {greeting},
            </div>
            <div className="truncate text-sm font-medium">{firstName}</div>
          </div>
        </NavLink>

        <nav className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
                  isActive
                    ? "bg-violet-50 font-medium text-violet-700 dark:bg-violet-500/15 dark:text-violet-200"
                    : "text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/10"
                }`
              }
            >
              <item.icon size={16} />
              {t(`nav.${item.key}`)}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-gray-200 pt-3 dark:border-white/10">
          <span className="truncate text-xs text-gray-500 dark:text-gray-400">
            {email}
          </span>
          <button
            onClick={handleLogout}
            className="flex shrink-0 items-center gap-1.5 rounded-md border border-gray-300 px-2 py-1 text-xs hover:bg-gray-100 dark:border-white/20 dark:hover:bg-white/10"
            aria-label={t("sidebar.logout")}
          >
            <LogOut size={14} />
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
