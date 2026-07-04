"use client";

import { useEffect, useState } from "react";

function relTime(iso: string, now: number): string {
  const diffMin = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60000));
  if (diffMin < 1) return "gerade eben";
  if (diffMin < 60) return `vor ${diffMin} Min.`;
  const h = Math.round(diffMin / 60);
  return `vor ${h} Std.`;
}

export default function SyncBar({
  lastSyncedAt,
  count
}: {
  lastSyncedAt: string;
  count: number;
}) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="bg-syncbg border-b border-line">
      <div className="max-w-[1280px] mx-auto px-10 py-2 flex items-center justify-center gap-2.5 text-xs text-label tracking-[0.2px]">
        <span className="w-[7px] h-[7px] rounded-full bg-ink animate-voss-pulse" />
        <span className="font-mono text-[11px]">Live synchronisiert mit mobile.de</span>
        <span className="text-faint2">·</span>
        <span>{count} Fahrzeuge im Bestand</span>
        <span className="text-faint2">·</span>
        <span suppressHydrationWarning>
          zuletzt aktualisiert {now ? relTime(lastSyncedAt, now) : "…"}
        </span>
      </div>
    </div>
  );
}
