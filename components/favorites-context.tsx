import AsyncStorage from "@react-native-async-storage/async-storage";
import type { ReactNode } from "react";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { worksApi } from "@/api";
import { useAuth } from "@/components/auth-context";
import { dataSourceMode } from "@/services/data";

const STORAGE_KEY = "@heritage-insight/favorite-works";
const EMPTY_IDS: string[] = [];

type FavoritesContextValue = {
  favoriteIds: string[];
  isFavorite: (id: string) => boolean;
  toggleFavorite: (id: string) => Promise<void>;
};

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const { account, isAuthenticated } = useAuth();
  const [remote, setRemote] = useState<{ account: string; ids: string[] }>();
  const ids = dataSourceMode === "api"
    ? (isAuthenticated && remote?.account === account ? remote.ids : EMPTY_IDS)
    : favoriteIds;

  useEffect(() => {
    if (dataSourceMode === "api") {
      if (!isAuthenticated) {
        setRemote(undefined);
        return;
      }
      let active = true;
      worksApi.favorites().then((works) => {
        if (active) setRemote({ account, ids: works.map((work) => work.id) });
      }).catch(() => undefined);
      return () => { active = false; };
    }
    AsyncStorage.getItem(STORAGE_KEY).then((stored) => {
      if (!stored) return;
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) setFavoriteIds(parsed.filter((id) => typeof id === "string"));
      } catch {
        setFavoriteIds([]);
      }
    });
  }, [account, isAuthenticated]);

  const toggleFavorite = useCallback(async (id: string) => {
    if (dataSourceMode === "api") {
      const selected = await worksApi.toggleFavorite(id);
      setRemote((current) => {
        const next = (current?.account === account ? current.ids : []).filter((item) => item !== id);
        return { account, ids: selected ? [...next, id] : next };
      });
      return;
    }
    setFavoriteIds((current) => {
      const next = current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id];
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, [account]);

  const isFavorite = useCallback((id: string) => ids.includes(id), [ids]);
  const value = useMemo(
    () => ({ favoriteIds: ids, isFavorite, toggleFavorite }),
    [ids, isFavorite, toggleFavorite],
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error("useFavorites must be used within FavoritesProvider");
  return context;
}
