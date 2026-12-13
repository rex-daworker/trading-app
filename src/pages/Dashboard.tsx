import { usePreferences } from "../context/PreferencesContext";
import TerminalDashboard from "./dashboards/TerminalDashboard";
import CompactDashboard from "./dashboards/CompactDashboard";

/** The terminal dashboard, or its single-column rendering on a phone. */
function Dashboard() {
  const { isNarrow } = usePreferences();
  return isNarrow ? <CompactDashboard /> : <TerminalDashboard />;
}

export default Dashboard;
