"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

const PLACEHOLDER_LABELS = ["Außen", "Innen", "Heck", "Detail"];

export default function VehicleGallery({ images, title }: { images: string[]; title: string }) {
  const [index, setIndex] = useState(0);
  const hasPhotos = images.length > 0;
  const active = images[index];
  const activeThumbRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    activeThumbRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }, [index]);

  const step = (dir: 1 | -1) => setIndex((i) => (i + dir + images.length) % images.length);

  return (
    <div className="min-w-0">
      <div className="relative aspect-[16/10] rounded border border-line flex items-center justify-center overflow-hidden bg-[repeating-linear-gradient(135deg,#eceae5_0_16px,#e4e2dc_16px_32px)]">
        {active ? (
          <Image
            key={index}
            src={active}
            alt={title}
            fill
            sizes="(max-width: 1280px) 60vw, 700px"
            className="object-cover animate-gallery-fade"
            priority
          />
        ) : (
          <span className="font-mono text-[13px] text-faint2 tracking-[1px]">{title} · Foto</span>
        )}
        {images.length > 1 && (
          <>
            <button
              aria-label="Vorheriges Foto"
              onClick={() => step(-1)}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[rgba(255,255,255,0.85)] text-lg leading-none transition-transform duration-150 hover:scale-110 active:scale-95"
            >
              ‹
            </button>
            <button
              aria-label="Nächstes Foto"
              onClick={() => step(1)}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[rgba(255,255,255,0.85)] text-lg leading-none transition-transform duration-150 hover:scale-110 active:scale-95"
            >
              ›
            </button>
            <span className="absolute bottom-3 right-3 bg-[rgba(23,24,26,0.75)] text-paper text-[11px] font-mono px-2.5 py-1 rounded-xs">
              {index + 1} / {images.length}
            </span>
          </>
        )}
      </div>

      {hasPhotos ? (
        <div className="flex gap-3 mt-3 overflow-x-auto pb-1">
          {images.map((src, i) => (
            <button
              key={src + i}
              ref={i === index ? activeThumbRef : undefined}
              onClick={() => setIndex(i)}
              aria-label={`Foto ${i + 1} anzeigen`}
              className={`relative shrink-0 w-[110px] aspect-[4/3] rounded-sm overflow-hidden border-2 transition-[border-color,opacity] duration-200 ${
                i === index ? "border-ink opacity-100" : "border-line opacity-70 hover:opacity-100"
              }`}
            >
              <Image src={src} alt={`${title} — Foto ${i + 1}`} fill sizes="110px" className="object-cover" />
            </button>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-3 mt-3">
          {PLACEHOLDER_LABELS.map((label) => (
            <div
              key={label}
              className="relative aspect-[4/3] rounded-sm border border-line flex items-center justify-center overflow-hidden bg-[repeating-linear-gradient(135deg,#eceae5_0_10px,#e6e4de_10px_20px)]"
            >
              <span className="font-mono text-[10px] text-faint2">{label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
