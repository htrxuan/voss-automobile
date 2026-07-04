"use client";

import { useFavorites } from "./FavoritesProvider";

export default function FavoriteToggle({ id }: { id: number }) {
  const { isFav, toggle } = useFavorites();
  const fav = isFav(id);
  return (
    <button
      onClick={() => toggle(id)}
      className="border border-btnline bg-surface text-sm font-semibold py-[13px] rounded-xs w-full"
    >
      {fav ? "♥ Gemerkt" : "♡ Merken"}
    </button>
  );
}
