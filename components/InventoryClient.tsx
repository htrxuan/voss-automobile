"use client";

import { useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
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

const PAGE_SIZE = 24;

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

/** Page numbers with ellipsis gaps, e.g. 1 … 4 5 [6] 7 8 … 12 */
function pageNumbers(current: number, total: number): (number | "…")[] {
  const pages = new Set([1, total, current, current - 1, current + 1]);
  const sorted = Array.from(pages)
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - (sorted[i - 1] as number) > 1) out.push("…");
    out.push(p);
  });
  return out;
}

export default function InventoryClient({ vehicles }: { vehicles: Vehicle[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const resultsRef = useRef<HTMLDivElement>(null);

  const [f, setF] = useState<Filters>({
    ...EMPTY_FILTERS,
    q: params.get("q") ?? "",
    make: params.get("marke") ?? ""
  });
  const [sort, setSortState] = useState<SortKey>("relevanz");
  const [page, setPage] = useState(() => Math.max(1, Number(params.get("page")) || 1));

  const filtered = useMemo(() => applySort(applyFilters(vehicles, f), sort), [vehicles, f, sort]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const results = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const syncPageParam = (p: number, mode: "push" | "replace") => {
    const sp = new URLSearchParams(params.toString());
    if (p <= 1) sp.delete("page");
    else sp.set("page", String(p));
    const url = sp.toString() ? `${pathname}?${sp}` : pathname;
    router[mode](url, { scroll: false });
  };

  const goToPage = (p: number) => {
    const clamped = Math.min(Math.max(1, p), pageCount);
    if (clamped === currentPage) return;
    setPage(clamped);
    syncPageParam(clamped, "push");
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const resetToFirstPage = () => {
    setPage(1);
    syncPageParam(1, "replace");
  };

  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => {
    setF((p) => ({ ...p, [k]: v }));
    resetToFirstPage();
  };

  const setSort = (s: SortKey) => {
    setSortState(s);
    resetToFirstPage();
  };

  const reset = () => {
    setF(EMPTY_FILTERS);
    setSortState("relevanz");
    resetToFirstPage();
  };

  return (
    <>
      <div className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-serif font-medium text-[40px] tracking-[-0.5px] m-0">
            Fahrzeugbestand
          </h1>
          <p className="text-muted text-sm mt-2">
            <span className="font-semibold text-ink">{filtered.length}</span> Fahrzeuge ·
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
        <div ref={resultsRef}>
          {results.length > 0 ? (
            <>
              <div className="grid grid-cols-3 gap-6">
                {results.map((v) => (
                  <VehicleCard key={v.id} vehicle={v} />
                ))}
              </div>

              {pageCount > 1 && (
                <nav
                  aria-label="Seiten"
                  className="flex items-center justify-center gap-2 mt-10"
                >
                  <button
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="border border-inputline bg-surface text-[13px] font-semibold w-9 h-9 rounded-xs disabled:opacity-35 disabled:cursor-not-allowed"
                    aria-label="Vorherige Seite"
                  >
                    ‹
                  </button>
                  {pageNumbers(currentPage, pageCount).map((p, i) =>
                    p === "…" ? (
                      <span key={`ellipsis-${i}`} className="text-muted text-[13px] px-1">
                        …
                      </span>
                    ) : (
                      <button
                        key={p}
                        onClick={() => goToPage(p)}
                        aria-current={p === currentPage ? "page" : undefined}
                        className={`border text-[13px] font-semibold w-9 h-9 rounded-xs ${
                          p === currentPage
                            ? "bg-ink text-paper border-ink"
                            : "border-inputline bg-surface"
                        }`}
                      >
                        {p}
                      </button>
                    )
                  )}
                  <button
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage === pageCount}
                    className="border border-inputline bg-surface text-[13px] font-semibold w-9 h-9 rounded-xs disabled:opacity-35 disabled:cursor-not-allowed"
                    aria-label="Nächste Seite"
                  >
                    ›
                  </button>
                </nav>
              )}
            </>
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
