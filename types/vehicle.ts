export type Fuel = "Benzin" | "Diesel" | "Elektro" | (string & {});
export type Gearbox = "Automatik" | "Schaltgetriebe" | (string & {});
export type Badge =
  | "Neu eingetroffen"
  | "Highlight"
  | "Reserviert"
  | "Gepflegt"
  | (string & {});

export interface Vehicle {
  id: number;
  make: string;
  model: string;
  variant: string;
  year: number; // Erstzulassung year
  mileageKm: number; // Kilometerstand
  powerKw: number;
  powerPs: number;
  fuel: Fuel;
  gearbox: Gearbox;
  price: number; // EUR
  monthly: number; // EUR/month financing rate
  badge: Badge;
  body: string;
  colorOut: string;
  colorIn: string;
  /** Real photo URLs from the mobile.de feed. Empty → stripe placeholder. */
  images?: string[];
}

export interface SyncMeta {
  lastSyncedAt: string; // ISO timestamp
  count: number;
  source: "seed" | "mobile.de";
}

export interface VehicleStore {
  meta: SyncMeta;
  vehicles: Vehicle[];
}

/** A normalized ad as produced by the mobile.de mapper, before it has a DB id. */
export interface VehicleInput {
  externalId: string; // mobile.de ad id
  account: string; // which configured account this came from
  make: string;
  model: string;
  variant: string;
  year: number;
  mileageKm: number;
  powerKw: number;
  powerPs: number;
  fuel: string;
  gearbox: string;
  price: number;
  monthly: number;
  badge: string;
  body: string;
  colorOut: string;
  colorIn: string;
  images: string[];
}

export interface Filters {
  make: string;
  fuel: string;
  maxPrice: number;
  maxKm: number;
  minYear: number;
  q: string;
}

export type SortKey = "relevanz" | "preis-auf" | "preis-ab" | "km-auf" | "ez-ab";

export const EMPTY_FILTERS: Filters = {
  make: "",
  fuel: "",
  maxPrice: 0,
  maxKm: 0,
  minYear: 0,
  q: ""
};
