"use client";

import Link from "next/link";
import { useFavorites } from "./FavoritesProvider";

const NAV = [
  { label: "Fahrzeuge", href: "/fahrzeuge", active: true },
  { label: "Finanzierung", href: "#" },
  { label: "Ankauf", href: "#" },
  { label: "Über uns", href: "#" },
  { label: "Kontakt", href: "#" }
];

export default function Header() {
  const { count } = useFavorites();
  return (
    <header className="sticky top-0 z-50 bg-[rgba(246,245,243,0.88)] backdrop-blur-[14px] backdrop-saturate-[1.8] border-b border-line">
      <div className="max-w-[1280px] mx-auto px-10 py-4 flex items-center justify-between gap-8">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="font-serif text-2xl font-semibold tracking-[0.5px]">Voss</span>
          <span className="text-[11px] tracking-[3px] uppercase text-muted font-semibold">
            Automobile
          </span>
        </Link>
        <nav className="flex items-center gap-[30px] text-sm font-medium">
          {NAV.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={item.active ? "text-ink" : "text-muted"}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-[18px]">
          <Link
            href="/fahrzeuge"
            className="text-[13px] font-semibold text-ink flex items-center gap-1.5"
          >
            ♥ {count}
          </Link>
          <Link
            href="/fahrzeuge"
            className="bg-ink text-paper text-[13px] font-semibold px-[18px] py-2.5 rounded-xs"
          >
            Bestand ansehen
          </Link>
        </div>
      </div>
    </header>
  );
}
