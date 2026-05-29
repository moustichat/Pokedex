import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";
import { useColorScheme } from "react-native";

import { AppTheme, Palette, palettes } from "@/constants/theme";

type ThemeMode = "system" | AppTheme;

type ThemeContextValue = {
  mode: ThemeMode;
  resolvedScheme: AppTheme;
  palette: Palette;
  ready: boolean;
  setMode: (mode: ThemeMode) => void;
};

const THEME_STORAGE_KEY = "pokedex:theme-mode:v1";

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [mode, setMode] = useState<ThemeMode>("system");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function loadThemeMode() {
      try {
        const storedMode = await AsyncStorage.getItem(THEME_STORAGE_KEY);
        if (!mounted || !storedMode) {
          return;
        }

        if (storedMode === "system" || storedMode === "light" || storedMode === "dark") {
          setMode(storedMode);
        }
      } finally {
        if (mounted) {
          setReady(true);
        }
      }
    }

    void loadThemeMode();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) {
      return;
    }

    void AsyncStorage.setItem(THEME_STORAGE_KEY, mode);
  }, [mode, ready]);

  const resolvedScheme: AppTheme = mode === "system" ? (systemScheme === "dark" ? "dark" : "light") : mode;

  const value = useMemo<ThemeContextValue>(() => ({
    mode,
    resolvedScheme,
    palette: palettes[resolvedScheme],
    ready,
    setMode,
  }), [mode, ready, resolvedScheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) {
    throw new Error("useTheme must be used within ThemeProvider");
  }

  return value;
}