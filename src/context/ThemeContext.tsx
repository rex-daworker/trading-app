import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import type { ReactNode } from "react";
import {
  DEFAULT_THEME_MODE,
  THEME_STORAGE_KEY,
  nextThemeMode,
  parseThemeMode,
  resolveTheme,
} from "../lib/theme";
import type { ResolvedTheme, ThemeMode } from "../lib/theme";

interface ThemeContextValue {
  /** What the user chose: "light", "dark" or "system". */
  mode: ThemeMode;
  /** What is actually painted right now. */
  theme: ResolvedTheme;
  setMode: (mode: ThemeMode) => void;
  /** Cycles light → dark → system. */
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

const DARK_QUERY = "(prefers-color-scheme: dark)";

/**
 * Subscribes to the computer's own light/dark setting. useSyncExternalStore is
 * the right tool here: the value lives outside React, and this keeps the first
 * paint and later changes consistent without an effect that re-renders twice.
 */
function subscribeToSystemTheme(onChange: () => void) {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const query = window.matchMedia(DARK_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getSystemPrefersDark() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia(DARK_QUERY).matches;
}

function readStoredMode(): ThemeMode {
  try {
    return parseThemeMode(localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    // Private browsing can throw on access; the default is good enough.
    return DEFAULT_THEME_MODE;
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>(readStoredMode);

  const systemPrefersDark = useSyncExternalStore(
    subscribeToSystemTheme,
    getSystemPrefersDark,
    () => false,
  );

  const theme = resolveTheme(mode, systemPrefersDark);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    // Lets the browser paint form controls and scrollbars to match.
    root.style.colorScheme = theme;
  }, [theme]);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // A theme that does not persist is better than a crash.
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setModeState((prev) => {
      const next = nextThemeMode(prev);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // See above.
      }
      return next;
    });
  }, []);

  return (
    <ThemeContext.Provider value={{ mode, theme, setMode, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
