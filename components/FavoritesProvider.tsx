"use client";

import { createContext, useContext, useEffect, useState } from "react";

type FavMap = Record<number, boolean>;

interface FavoritesContextValue {
  fav: FavMap;
  count: number;
  isFav: (id: number) => boolean;
  toggle: (id: number) => void;
}

const FavoritesContext = createContext<FavoritesContextValue>({
  fav: {},
  count: 0,
  isFav: () => false,
  toggle: () => {}
});

const STORAGE_KEY = "voss-favorites";

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const [fav, setFav] = useState<FavMap>({});

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setFav(JSON.parse(raw));
    } catch {
      // ignore corrupt storage
    }
  }, []);

  const toggle = (id: number) => {
    setFav((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // storage unavailable — keep in-memory state
      }
      return next;
    });
  };

  const count = Object.values(fav).filter(Boolean).length;

  return (
    <FavoritesContext.Provider value={{ fav, count, isFav: (id) => !!fav[id], toggle }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  return useContext(FavoritesContext);
}
