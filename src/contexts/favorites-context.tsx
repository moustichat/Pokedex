import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";

const FAVORITES_STORAGE_KEY = "pokedex:favorites:v1";

type FavoritesContextValue = {
  favoriteIds: number[];
  hydrated: boolean;
  isFavorite: (id: number) => boolean;
  toggleFavorite: (id: number) => void;
};

const FavoritesContext = createContext<FavoritesContextValue | undefined>(undefined);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function loadFavorites() {
      try {
        const storedValue = await AsyncStorage.getItem(FAVORITES_STORAGE_KEY);
        if (!mounted || !storedValue) {
          return;
        }

        const parsed = JSON.parse(storedValue) as unknown;
        if (Array.isArray(parsed)) {
          setFavoriteIds(parsed.filter((item): item is number => typeof item === "number"));
        }
      } finally {
        if (mounted) {
          setHydrated(true);
        }
      }
    }

    void loadFavorites();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    void AsyncStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteIds));
  }, [favoriteIds, hydrated]);

  const value = useMemo<FavoritesContextValue>(() => ({
    favoriteIds,
    hydrated,
    isFavorite: (id) => favoriteIds.includes(id),
    toggleFavorite: (id) => {
      setFavoriteIds((current) =>
        current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
      );
    },
  }), [favoriteIds, hydrated]);

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const value = useContext(FavoritesContext);
  if (!value) {
    throw new Error("useFavorites must be used within FavoritesProvider");
  }

  return value;
}