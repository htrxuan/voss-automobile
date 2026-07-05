"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import type { Vehicle } from "@/types/vehicle";
import { monthlyStr, priceStr, specline, title, vehiclePath } from "@/lib/vehicles";
import { useFavorites } from "./FavoritesProvider";

export default function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  const router = useRouter();
  const { isFav, toggle } = useFavorites();
  const fav = isFav(vehicle.id);
  const photo = vehicle.images?.[0];

  return (
    <div
      onClick={() => router.push(vehiclePath(vehicle))}
      className="cursor-pointer bg-surface border border-line rounded overflow-hidden flex flex-col"
    >
      <div className="relative aspect-[4/3] flex items-center justify-center bg-[repeating-linear-gradient(135deg,#eceae5_0_12px,#e6e4de_12px_24px)]">
        {photo ? (
          <Image
            src={photo}
            alt={title(vehicle)}
            fill
            sizes="(max-width: 1280px) 33vw, 400px"
            className="object-cover"
          />
        ) : (
          <span className="font-mono text-[11px] text-faint2">{vehicle.model}</span>
        )}
        <span className="absolute top-3 left-3 bg-[rgba(23,24,26,0.9)] text-paper text-[10px] tracking-[1px] uppercase font-semibold px-[9px] py-[5px] rounded-xs">
          {vehicle.badge}
        </span>
        <button
          aria-label={fav ? "Aus Favoriten entfernen" : "Zu Favoriten hinzufügen"}
          onClick={(e) => {
            e.stopPropagation();
            toggle(vehicle.id);
          }}
          className="absolute top-2.5 right-2.5 w-[34px] h-[34px] rounded-full bg-[rgba(255,255,255,0.9)] text-[15px] leading-none"
        >
          {fav ? "♥" : "♡"}
        </button>
      </div>
      <div className="px-[18px] pt-[18px] pb-5 flex flex-col gap-1 flex-1">
        <div className="text-[17px] font-semibold">{title(vehicle)}</div>
        <div className="text-[13px] text-muted min-h-[18px]">{vehicle.variant}</div>
        <div className="text-xs text-muted2 font-mono mt-1.5">{specline(vehicle)}</div>
        <div className="mt-3.5 pt-3.5 border-t border-divider flex items-baseline justify-between">
          <span className="text-xl font-bold">{priceStr(vehicle)}</span>
          <span className="text-xs text-muted">{monthlyStr(vehicle)}</span>
        </div>
      </div>
    </div>
  );
}
