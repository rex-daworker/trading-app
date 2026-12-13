import {
  createContext,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import type { ReactNode } from "react";
import { NARROW_QUERY, parseGoal } from "../lib/preferences";

const GOAL_KEY = "tradeflow.goal";

interface PreferencesContextValue {
  /** True on phone-sized screens, where the compact rendering takes over. */
  isNarrow: boolean;
  goal: number;
  setGoal: (goal: number) => void;
}

const PreferencesContext = createContext<PreferencesContextValue | undefined>(
  undefined,
);

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null; // storage can be blocked (private mode, embedded views)
  }
}

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* preference simply will not persist */
  }
}

function subscribeNarrow(onChange: () => void) {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const mq = window.matchMedia(NARROW_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

function getNarrow() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia(NARROW_QUERY).matches;
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [goal, setGoal] = useState<number>(() => parseGoal(read(GOAL_KEY)));

  const isNarrow = useSyncExternalStore(subscribeNarrow, getNarrow, () => false);

  useEffect(() => {
    write(GOAL_KEY, String(goal));
  }, [goal]);

  return (
    <PreferencesContext.Provider value={{ isNarrow, goal, setGoal }}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (ctx === undefined) {
    throw new Error("usePreferences must be used within a PreferencesProvider");
  }
  return ctx;
}
