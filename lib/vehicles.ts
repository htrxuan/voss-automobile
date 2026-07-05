import type { Filters, SortKey, Vehicle } from "@/types/vehicle";

/** German locale number formatting: 164900 → "164.900" */
export function fmt(n: number): string {
  return n.toLocaleString("de-DE");
}

export function priceStr(v: Vehicle): string {
  return `${fmt(v.price)} €`;
}

export function monthlyStr(v: Vehicle): string {
  return `ab ${fmt(v.monthly)} €/Mon.`;
}

export function specline(v: Vehicle): string {
  return `EZ ${v.year} · ${fmt(v.mileageKm)} km · ${v.fuel} · ${v.powerPs} PS`;
}

export function title(v: Vehicle): string {
  return `${v.make} ${v.model}`;
}

/** Registration month/year, e.g. "02/2023" (month derived like the prototype). */
export function regStr(v: Vehicle): string {
  const month = String((v.id % 12) + 1).padStart(2, "0");
  return `${month}/${v.year}`;
}

export function powerFull(v: Vehicle): string {
  return `${v.powerKw} kW (${v.powerPs} PS)`;
}

export function kmStr(v: Vehicle): string {
  return `${fmt(v.mileageKm)} km`;
}

export function applyFilters(vehicles: Vehicle[], f: Filters): Vehicle[] {
  const q = (f.q || "").trim().toLowerCase();
  return vehicles.filter(
    (c) =>
      (!f.make || c.make === f.make) &&
      (!f.fuel || c.fuel === f.fuel) &&
      (!f.maxPrice || c.price <= f.maxPrice) &&
      (!f.maxKm || c.mileageKm <= f.maxKm) &&
      (!f.minYear || c.year >= f.minYear) &&
      (!q || `${c.make} ${c.model} ${c.variant}`.toLowerCase().includes(q))
  );
}

export function applySort(vehicles: Vehicle[], s: SortKey): Vehicle[] {
  const list = vehicles.slice();
  list.sort((a, b) => {
    if (s === "preis-auf") return a.price - b.price;
    if (s === "preis-ab") return b.price - a.price;
    if (s === "km-auf") return a.mileageKm - b.mileageKm;
    if (s === "ez-ab") return b.year - a.year;
    return 0;
  });
  return list;
}

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "relevanz", label: "Relevanz" },
  { value: "preis-auf", label: "Preis aufsteigend" },
  { value: "preis-ab", label: "Preis absteigend" },
  { value: "km-auf", label: "Kilometer aufsteigend" },
  { value: "ez-ab", label: "Erstzulassung neueste" }
];

export const FUEL_OPTIONS = [
  { value: "", label: "Alle" },
  { value: "Benzin", label: "Benzin" },
  { value: "Diesel", label: "Diesel" },
  { value: "Elektro", label: "Elektro" }
];

export const PRICE_OPTIONS = [
  { value: 0, label: "Beliebig" },
  { value: 90000, label: "bis 90.000 €" },
  { value: 120000, label: "bis 120.000 €" },
  { value: 150000, label: "bis 150.000 €" },
  { value: 200000, label: "bis 200.000 €" }
];

export const KM_OPTIONS = [
  { value: 0, label: "Beliebig" },
  { value: 15000, label: "bis 15.000 km" },
  { value: 30000, label: "bis 30.000 km" },
  { value: 50000, label: "bis 50.000 km" }
];

export const YEAR_OPTIONS = [
  { value: 0, label: "Beliebig" },
  { value: 2021, label: "ab 2021" },
  { value: 2022, label: "ab 2022" },
  { value: 2023, label: "ab 2023" }
];

export function makeOptions(vehicles: Vehicle[]) {
  const makes = Array.from(new Set(vehicles.map((c) => c.make))).sort();
  return [{ value: "", label: "Alle Marken" }, ...makes.map((m) => ({ value: m, label: m }))];
}

/** URL-safe, German-aware slug: lowercase, umlauts transliterated, non-alphanumerics collapsed to hyphens. */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .normalize("NFKD")
    .replace(new RegExp("[\\u0300-\\u036f]", "g"), "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

/**
 * SEO-friendly detail path, e.g. /fahrzeuge/vw-tayron-2-0tdi-4m-r-line-launch-pano-black-ahk-20-1
 * mobile.de's `variant` (modelDescription) already leads with the model name, so a plain
 * `make model variant` join would repeat it (e.g. "vw-tayron-tayron-2-0tdi…") — collapse
 * immediately-repeated segments to avoid that without needing per-source special-casing.
 */
export function vehiclePath(v: Vehicle): string {
  const slug = slugify(`${v.make} ${v.model} ${v.variant}`)
    .split("-")
    .filter((segment, i, all) => segment !== all[i - 1])
    .join("-");
  return `/fahrzeuge/${slug}-${v.id}`;
}

/**
 * Extract the vehicle id from a detail-page slug: either the trailing
 * `-<id>` of a full slug, or a bare numeric id (the old /fahrzeuge/[id]
 * URLs) — kept so pre-existing/bookmarked/indexed links still resolve and
 * get redirected to the canonical slug instead of 404ing.
 */
export function parseVehicleIdFromSlug(slug: string): number | null {
  if (/^\d+$/.test(slug)) return Number(slug);
  const match = slug.match(/-(\d+)$/);
  return match ? Number(match[1]) : null;
}
