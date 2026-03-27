"use client";

import { createContext, useContext, useState, ReactNode } from "react";

interface ThemeConfig {
  mode: "light" | "dark";
  primaryColor: string;
  fontSize: number;
}

interface ThemeContextType {
  theme: ThemeConfig;
  setTheme: (theme: ThemeConfig) => void;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeConfig>({
    mode: "light",
    primaryColor: "#3b82f6",
    fontSize: 16,
  });

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within ThemeProvider");
  return context;
}

export function Header() {
  const { theme } = useTheme();
  return (
    <header style={{ backgroundColor: theme.primaryColor }}>
      <h1>My App</h1>
    </header>
  );
}

export function Sidebar() {
  const { theme } = useTheme();
  return (
    <aside style={{ fontSize: theme.fontSize }}>
      <nav>
        <ul>
          <li>Home</li>
          <li>About</li>
          <li>Contact</li>
        </ul>
      </nav>
    </aside>
  );
}

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  return (
    <button
      onClick={() =>
        setTheme({ ...theme, mode: theme.mode === "light" ? "dark" : "light" })
      }
    >
      Toggle {theme.mode === "light" ? "Dark" : "Light"} Mode
    </button>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <Header />
      <Sidebar />
      <main>
        <ThemeToggle />
        <p>Content goes here</p>
      </main>
    </ThemeProvider>
  );
}
