"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { Filters, SortKey, Vehicle } from "@/types/vehicle";
import { EMPTY_FILTERS } from "@/types/vehicle";
import {
  applyFilters,
  applySort,
  FUEL_OPTIONS,
  KM_OPTIONS,
  makeOptions,
  PRICE_OPTIONS,
  SORT_OPTIONS,
  YEAR_OPTIONS
} from "@/lib/vehicles";
import VehicleCard from "./VehicleCard";

const selectCls =
  "border border-inputline rounded-xs text-[13px] px-3 py-2.5 outline-none bg-surface cursor-pointer";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-[7px]">
      <span className="text-xs font-semibold text-label">{label}</span>
      {children}
    </label>
  );
}

export default function InventoryClient({ vehicles }: { vehicles: Vehicle[] }) {
  const params = useSearchParams();
  const [f, setF] = useState<Filters>({
    ...EMPTY_FILTERS,
    q: params.get("q") ?? "",
    make: params.get("marke") ?? ""
  });
  const [sort, setSort] = useState<SortKey>("relevanz");

  const results = useMemo(() => applySort(applyFilters(vehicles, f), sort), [vehicles, f, sort]);

  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => setF((p) => ({ ...p, [k]: v }));
  const reset = () => {
    setF(EMPTY_FILTERS);
    setSort("relevanz");
  };

  return (
    <>
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-serif font-medium text-[40px] tracking-[-0.5px] m-0">
            Fahrzeugbestand
          </h1>
          <p className="text-muted text-sm mt-2">
            <span className="font-semibold text-ink">{results.length}</span> Fahrzeuge ·
            synchronisiert aus mobile.de
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="text-[13px] text-muted">Sortieren:</span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="border border-inputline bg-surface text-[13px] px-3.5 py-2.5 rounded-xs outline-none cursor-pointer"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-[260px_1fr] gap-8 mt-8 items-start">
        {/* Filter sidebar */}
        <aside className="sticky top-24 border border-line rounded bg-surface p-[22px]">
          <div className="flex items-center justify-between mb-[18px]">
            <span className="text-[13px] font-bold tracking-[1px] uppercase">Filter</span>
            <button onClick={reset} className="text-xs text-muted underline">
              Zurücksetzen
            </button>
          </div>
          <div className="flex flex-col gap-[18px]">
            <Field label="Suche">
              <input
                value={f.q}
                onChange={(e) => set("q", e.target.value)}
                placeholder="Stichwort …"
                className="border border-inputline rounded-xs text-[13px] px-3 py-2.5 outline-none"
              />
            </Field>
            <Field label="Marke">
              <select
                value={f.make}
                onChange={(e) => set("make", e.target.value)}
                className={selectCls}
              >
                {makeOptions(vehicles).map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Kraftstoff">
              <select
                value={f.fuel}
                onChange={(e) => set("fuel", e.target.value)}
                className={selectCls}
              >
                {FUEL_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Preis bis">
              <select
                value={f.maxPrice}
                onChange={(e) => set("maxPrice", Number(e.target.value))}
                className={selectCls}
              >
                {PRICE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Kilometer bis">
              <select
                value={f.maxKm}
                onChange={(e) => set("maxKm", Number(e.target.value))}
                className={selectCls}
              >
                {KM_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Erstzulassung ab">
              <select
                value={f.minYear}
                onChange={(e) => set("minYear", Number(e.target.value))}
                className={selectCls}
              >
                {YEAR_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        </aside>

        {/* Results */}
        <div>
          {results.length > 0 ? (
            <div className="grid grid-cols-3 gap-6">
              {results.map((v) => (
                <VehicleCard key={v.id} vehicle={v} />
              ))}
            </div>
          ) : (
            <div className="border border-dashed border-btnline rounded px-6 py-[72px] text-center">
              <div className="font-serif text-2xl mb-2">Keine Fahrzeuge gefunden</div>
              <p className="text-muted text-sm mb-5">
                Passen Sie Ihre Filter an, um mehr Ergebnisse zu sehen.
              </p>
              <button
                onClick={reset}
                className="border border-ink bg-transparent text-[13px] font-semibold px-[22px] py-[11px] rounded-xs"
              >
                Filter zurücksetzen
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
