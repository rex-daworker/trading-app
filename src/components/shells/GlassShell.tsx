import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Menu } from "lucide-react";
import { useTranslation } from "react-i18next";
import Sidebar from "../Sidebar";
import BrandWatermark from "../BrandWatermark";
import HeaderControls from "./HeaderControls";

function GlassShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { t } = useTranslation();

  return (
    <div className="glass-bg relative min-h-screen overflow-x-hidden text-gray-900 dark:text-gray-100">
      <BrandWatermark />
      <div className="relative z-10 flex min-h-screen">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between gap-3 border-b border-gray-200 bg-white/70 px-4 py-4 backdrop-blur dark:border-white/10 dark:bg-white/[0.03] md:justify-end md:px-8">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-md border border-gray-300 p-2 hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-700 md:hidden"
              aria-label={t("shell.openMenu")}
            >
              <Menu size={18} />
            </button>
            <HeaderControls />
          </header>
          <main className="p-4 md:p-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}

export default GlassShell;
