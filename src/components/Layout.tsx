import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useAlertMonitor } from "../hooks/useAlertMonitor";
import { usePreferences } from "../context/PreferencesContext";
import CommandPalette from "./CommandPalette";
import TerminalShell from "./shells/TerminalShell";
import CompactShell from "./shells/CompactShell";

/**
 * TradeFlow has one look: the terminal. Below phone width the same design is
 * laid out as a single column with a tab bar, because dense tables need room.
 * There is no layout setting; this follows the window.
 */
function Layout() {
  const { t, i18n } = useTranslation();
  const { isNarrow } = usePreferences();
  useAlertMonitor();

  useEffect(() => {
    document.title = t("app.title");
  }, [t, i18n.language]);

  return (
    <>
      {isNarrow ? <CompactShell /> : <TerminalShell />}
      <CommandPalette />
    </>
  );
}

export default Layout;
