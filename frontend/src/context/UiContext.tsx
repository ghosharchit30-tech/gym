import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { Mode } from "../types";

interface UiContextType {
  mode: Mode;
  darkMode: boolean;
  toggleMode: () => void;
  toggleDarkMode: () => void;
}

const UiContext = createContext<UiContextType | undefined>(undefined);

export const UiProvider = ({ children }: { children: ReactNode }) => {
  const [mode, setMode] = useState<Mode>("gym");
  const [darkMode, setDarkMode] = useState<boolean>(() => localStorage.getItem("darkMode") === "true");

  const toggleMode = () => setMode((prev) => (prev === "gym" ? "shop" : "gym"));
  const toggleDarkMode = () => {
    setDarkMode((prev) => {
      const next = !prev;
      localStorage.setItem("darkMode", String(next));
      return next;
    });
  };

  const value = useMemo(() => ({ mode, darkMode, toggleMode, toggleDarkMode }), [mode, darkMode]);
  return <UiContext.Provider value={value}>{children}</UiContext.Provider>;
};

export const useUi = () => {
  const context = useContext(UiContext);
  if (!context) throw new Error("useUi must be used within UiProvider");
  return context;
};
