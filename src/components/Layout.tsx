import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useAlertMonitor } from "../hooks/useAlertMonitor";
import { usePreferences } from "../context/PreferencesContext";
import CommandPalette from "./CommandPalette";
import GlassShell from "./shells/GlassShell";
import TerminalShell from "./shells/TerminalShell";
import CommandShell from "./shells/CommandShell";
import CompactShell from "./shells/CompactShell";

/** Picks the page chrome for the layout the user chose in Settings. */
function Layout() {
  const { t, i18n } = useTranslation();
  const { layout } = usePreferences();
  useAlertMonitor();

  useEffect(() => {
    document.title = t("app.title");
  }, [t, i18n.language]);

  const shell =
    layout === "terminal" ? (
      <TerminalShell />
    ) : layout === "command" ? (
      <CommandShell />
    ) : layout === "compact" ? (
      <CompactShell />
    ) : (
      <GlassShell />
    );

  return (
    <>
      {shell}
      <CommandPalette />
    </>
  );
}

export default Layout;
