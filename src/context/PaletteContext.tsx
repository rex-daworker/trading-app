import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import type { ReactNode } from "react";

interface PaletteContextValue {
  isOpen: boolean;
  /** Text to pre-fill, e.g. "buy NVDA " from a row's Buy button. */
  initialQuery: string;
  openPalette: (initialQuery?: string) => void;
  closePalette: () => void;
}

const PaletteContext = createContext<PaletteContextValue | undefined>(
  undefined,
);

export function PaletteProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [initialQuery, setInitialQuery] = useState("");

  const openPalette = useCallback((query = "") => {
    setInitialQuery(query);
    setIsOpen(true);
  }, []);

  const closePalette = useCallback(() => setIsOpen(false), []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setInitialQuery("");
        setIsOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <PaletteContext.Provider
      value={{ isOpen, initialQuery, openPalette, closePalette }}
    >
      {children}
    </PaletteContext.Provider>
  );
}

export function usePalette() {
  const ctx = useContext(PaletteContext);
  if (ctx === undefined) {
    throw new Error("usePalette must be used within a PaletteProvider");
  }
  return ctx;
}
