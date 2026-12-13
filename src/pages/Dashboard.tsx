import { usePreferences } from "../context/PreferencesContext";
import GlassDashboard from "./dashboards/GlassDashboard";
import TerminalDashboard from "./dashboards/TerminalDashboard";
import CommandDashboard from "./dashboards/CommandDashboard";
import CompactDashboard from "./dashboards/CompactDashboard";

/** Renders the dashboard for whichever layout is active. */
function Dashboard() {
  const { layout } = usePreferences();
  switch (layout) {
    case "terminal":
      return <TerminalDashboard />;
    case "command":
      return <CommandDashboard />;
    case "compact":
      return <CompactDashboard />;
    default:
      return <GlassDashboard />;
  }
}

export default Dashboard;
