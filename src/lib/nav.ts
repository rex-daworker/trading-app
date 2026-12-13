import {
  Bell,
  History,
  LayoutDashboard,
  LineChart,
  Newspaper,
  Settings,
} from "lucide-react";

/** Single source of truth for navigation, shared by every layout and the palette. */
export const NAV_ITEMS = [
  { key: "dashboard", to: "/", icon: LayoutDashboard },
  { key: "analytics", to: "/analytics", icon: LineChart },
  { key: "alerts", to: "/alerts", icon: Bell },
  { key: "history", to: "/history", icon: History },
  { key: "news", to: "/news", icon: Newspaper },
  { key: "settings", to: "/settings", icon: Settings },
] as const;
