"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function HeroSearch({
  makeOptions
}: {
  makeOptions: { value: string; label: string }[];
}) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [make, setMake] = useState("");

  const go = () => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (make) params.set("marke", make);
    const qs = params.toString();
    router.push(`/fahrzeuge${qs ? `?${qs}` : ""}`);
  };

  return (
    <div className="mt-10 bg-paper rounded-sm p-3 flex items-center gap-2.5 max-w-[720px]">
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && go()}
        placeholder="Marke, Modell oder Stichwort suchen …"
        className="flex-1 bg-transparent text-[15px] px-3.5 py-3 outline-none text-ink placeholder:text-faint"
      />
      <select
        value={make}
        onChange={(e) => setMake(e.target.value)}
        className="border-l border-[#e0ded8] bg-transparent text-sm px-3.5 py-3 outline-none text-ink cursor-pointer"
      >
        {makeOptions.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <button
        onClick={go}
        className="bg-ink text-paper text-sm font-semibold px-[26px] py-3.5 rounded-xs"
      >
        Suchen
      </button>
    </div>
  );
}
