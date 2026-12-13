import {
  createContext,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import type { ReactNode } from "react";
import {
  parseGoal,
  parseLayout,
  resolveLayout,
  type Layout,
} from "../lib/preferences";

const LAYOUT_KEY = "tradeflow.layout";
const GOAL_KEY = "tradeflow.goal";
const NARROW_QUERY = "(max-width: 767px)";

interface PreferencesContextValue {
  /** The layout actually shown (compact is forced on phone-sized screens). */
  layout: Layout;
  /** What the user chose in Settings. */
  preferredLayout: Layout;
  setLayout: (layout: Layout) => void;
  forcedCompact: boolean;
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
  const mq = window.matchMedia(NARROW_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [preferredLayout, setLayout] = useState<Layout>(() =>
    parseLayout(read(LAYOUT_KEY)),
  );
  const [goal, setGoal] = useState<number>(() => parseGoal(read(GOAL_KEY)));

  const forcedCompact = useSyncExternalStore(
    subscribeNarrow,
    () => window.matchMedia(NARROW_QUERY).matches,
    () => false,
  );

  useEffect(() => {
    write(LAYOUT_KEY, preferredLayout);
  }, [preferredLayout]);

  useEffect(() => {
    write(GOAL_KEY, String(goal));
  }, [goal]);

  return (
    <PreferencesContext.Provider
      value={{
        layout: resolveLayout(preferredLayout, forcedCompact),
        preferredLayout,
        setLayout,
        forcedCompact,
        goal,
        setGoal,
      }}
    >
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
