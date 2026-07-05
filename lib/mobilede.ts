import { XMLParser } from "fast-xml-parser";
import type { VehicleInput } from "@/types/vehicle";
import type { MobileDeAccount } from "./accounts";

/**
 * mobile.de Search-API (Inserate-Schnittstelle) client.
 *
 * NOTE: this is the classic XML "search-api", not the newer JSON "seller-api" —
 * dealer credentials are provisioned per-product, and this is the one dealer
 * accounts actually have access to in practice. Confirmed against a real,
 * working reference implementation (the WPCarSync WordPress plugin's
 * MOBILEAdapter) and verified live against services.mobile.de.
 *
 * BASIC auth per dealer account — see lib/accounts.ts. `GET /search-api/search`
 * is scoped to whichever seller(s) the authenticated user owns, and already
 * returns full ad data (price, specifics, features) per result — except
 * images, where the list only includes one preview photo per ad. The full
 * gallery requires a separate `GET /search-api/ad/{key}` call per ad, fetched
 * with bounded concurrency to avoid hammering the API on large inventories.
 */

const BASE_URL = "https://services.mobile.de/search-api";
const PAGE_SIZE = 100;

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  removeNSPrefix: true,
  isArray: (name) => ["ad", "image", "representation", "feature", "highlight"].includes(name)
});

function authHeader(account: MobileDeAccount): string {
  return "Basic " + Buffer.from(`${account.user}:${account.password}`).toString("base64");
}

// mobile.de's own data sometimes has HTML-escaped text baked into field values
// (e.g. the literal string "cee&apos;d" instead of "cee'd") — decoded once by
// the XML parser at the document level, this survives as a visible artifact
// in free-text fields unless decoded again here.
const HTML_ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&apos;": "'",
  "&quot;": '"',
  "&lt;": "<",
  "&gt;": ">",
  "&#39;": "'",
  "&#034;": '"',
  "&nbsp;": " "
};

function decodeEntities(s: string): string {
  return s.replace(/&(amp|apos|quot|lt|gt|#39|#034|nbsp);/g, (m) => HTML_ENTITIES[m] ?? m);
}

/** Text content of a parsed XML node, whether it's a bare string or `{ "#text": ... }`. */
function textOf(node: unknown): string {
  if (node == null) return "";
  if (typeof node === "string" || typeof node === "number") return decodeEntities(String(node));
  const text = (node as Record<string, unknown>)["#text"] as string | undefined;
  return text ? decodeEntities(text) : "";
}

/** `key`/`local-description` pair used throughout the schema (e.g. fuel, color, category). */
function labelOf(node: Record<string, unknown> | undefined): string {
  if (!node) return "";
  return textOf(node["local-description"]) || (node["@_key"] as string) || "";
}

function keyOf(node: Record<string, unknown> | undefined): string {
  return (node?.["@_key"] as string) ?? "";
}

const FUEL_MAP: Record<string, string> = {
  PETROL: "Benzin",
  DIESEL: "Diesel",
  ELECTRICITY: "Elektro",
  HYBRID: "Hybrid",
  HYBRID_DIESEL: "Hybrid"
};

const GEARBOX_MAP: Record<string, string> = {
  AUTOMATIC_GEAR: "Automatik",
  SEMIAUTOMATIC_GEAR: "Automatik",
  MANUAL_GEAR: "Schaltgetriebe"
};

interface ParsedAd {
  "@_key": string | number;
  vehicle?: {
    make?: { "@_key"?: string };
    model?: { "@_key"?: string };
    "model-description"?: { "@_value"?: string };
    category?: { "@_key"?: string; "local-description"?: unknown };
    specifics?: Record<string, unknown>;
  };
  highlights?: { highlight?: string[] };
  images?: { image?: { representation?: { "@_size"?: string; "@_url"?: string }[] }[] };
  price?: { "consumer-price-amount"?: { "@_value"?: string } };
}

/** Pick the largest available image representation (falls back to whatever's first). */
function bestImageUrl(image: { representation?: { "@_size"?: string; "@_url"?: string }[] }): string | undefined {
  const reps = image.representation ?? [];
  const bySize = (size: string) => reps.find((r) => r["@_size"] === size)?.["@_url"];
  return bySize("XXXL") ?? bySize("XXL") ?? bySize("XL") ?? reps[0]?.["@_url"];
}

/** Map one parsed ad to our Vehicle shape, tagged with its source account. */
export function mapAd(ad: ParsedAd, accountLabel: string): VehicleInput {
  const vehicle = ad.vehicle ?? {};
  const specifics = (vehicle.specifics ?? {}) as Record<string, Record<string, unknown>>;

  const kw = Number(specifics.power?.["@_value"] ?? 0);
  const firstReg = specifics["first-registration"]?.["@_value"] as string | undefined; // "YYYY-MM"
  const year = firstReg ? Number(firstReg.slice(0, 4)) : 0;
  const priceRaw = ad.price?.["consumer-price-amount"]?.["@_value"];
  const price = priceRaw ? Math.round(Number(priceRaw)) : 0;

  const images = ad.images?.image ?? [];

  return {
    externalId: String(ad["@_key"]),
    account: accountLabel,
    make: keyOf(vehicle.make),
    model: keyOf(vehicle.model),
    variant: decodeEntities((vehicle["model-description"]?.["@_value"] as string) ?? ""),
    year,
    mileageKm: Number(specifics.mileage?.["@_value"] ?? 0),
    powerKw: kw,
    powerPs: Math.round(kw * 1.35962),
    fuel: FUEL_MAP[keyOf(specifics.fuel as Record<string, unknown>)] ?? labelOf(specifics.fuel as Record<string, unknown>),
    gearbox:
      GEARBOX_MAP[keyOf(specifics.gearbox as Record<string, unknown>)] ?? labelOf(specifics.gearbox as Record<string, unknown>),
    price,
    // ~1.1% of price as a rough financing rate until real rates are wired
    monthly: Math.round((price * 0.0112) / 10) * 10,
    badge: "Neu eingetroffen",
    body: labelOf(vehicle.category as Record<string, unknown>),
    colorOut: labelOf(specifics["exterior-color"] as Record<string, unknown>),
    colorIn: labelOf(specifics["interior-color"] as Record<string, unknown>),
    images: images.map(bestImageUrl).filter((u): u is string => Boolean(u))
  };
}

/** Run `fn` over `items` with at most `limit` calls in flight at once. */
async function mapWithConcurrency<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

/** Fetch the full photo gallery for one ad (the search list only has a single preview image). */
async function fetchGallery(account: MobileDeAccount, adKey: string): Promise<string[]> {
  const res = await fetch(`${BASE_URL}/ad/${adKey}`, {
    headers: { Authorization: authHeader(account), "Accept-Language": "de-DE" },
    cache: "no-store"
  });
  if (!res.ok) return [];
  const xml = await res.text();
  const parsed = parser.parse(xml) as {
    // the root element is itself named `ad`, which our `isArray` predicate
    // (matching nested ad:ad entries in search results) also wraps in an array
    ad?: ParsedAd[];
  };
  const images = parsed.ad?.[0]?.images?.image ?? [];
  return images.map(bestImageUrl).filter((u): u is string => Boolean(u));
}

/** Fetch every ad for one account, paginating via search:total / search:max-pages. */
export async function fetchAccountAds(account: MobileDeAccount): Promise<VehicleInput[]> {
  const vehicles: VehicleInput[] = [];
  let page = 1;
  let maxPages = 1;

  do {
    const res = await fetch(`${BASE_URL}/search?page.size=${PAGE_SIZE}&page.number=${page}`, {
      headers: {
        Authorization: authHeader(account),
        "Accept-Language": "de-DE"
      },
      cache: "no-store"
    });
    if (!res.ok) {
      throw new Error(
        `mobile.de API error for account "${account.label}": ${res.status} ${res.statusText}`
      );
    }
    const xml = await res.text();
    const parsed = parser.parse(xml) as {
      "search-result"?: { "max-pages"?: number; ads?: { ad?: ParsedAd[] } };
    };
    const result = parsed["search-result"];
    maxPages = Number(result?.["max-pages"] ?? 1);
    const ads = result?.ads?.ad ?? [];

    const mapped = await mapWithConcurrency(ads, 8, async (ad) => {
      const vehicle = mapAd(ad, account.label);
      const gallery = await fetchGallery(account, vehicle.externalId);
      if (gallery.length > 0) vehicle.images = gallery;
      return vehicle;
    });
    vehicles.push(...mapped);
    page += 1;
  } while (page <= maxPages);

  return vehicles;
}
