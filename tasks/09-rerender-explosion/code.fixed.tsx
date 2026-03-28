import React, { createContext, useContext, useState, useMemo, useCallback } from "react";

interface ThemeContextType {
  theme: "light" | "dark";
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

// BUG: Provider creates new object reference on every render → all consumers re-render
// The counter state lives inside the Provider, so any setState causes Provider to re-render
// and the inline value={{...}} creates a new object each time
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [unrelatedCount, setUnrelatedCount] = useState(0);

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === "light" ? "dark" : "light"));
  }, []);

  const incrementCount = () => {
    setUnrelatedCount((c) => c + 1);
  };

  // Memoize the context value to prevent unnecessary re-renders of consumers
  const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
      <button data-testid="counter-btn" onClick={incrementCount}>
        Count: {unrelatedCount}
      </button>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}

let themeDisplayRenderCount = 0;

export function ThemeDisplay() {
  themeDisplayRenderCount++;
  const { theme } = useTheme();
  return (
    <div data-testid="theme-display" data-renders={themeDisplayRenderCount}>
      Current theme: {theme}
    </div>
  );
}

export function resetRenderCount() {
  themeDisplayRenderCount = 0;
}

export function getRenderCount() {
  return themeDisplayRenderCount;
}
