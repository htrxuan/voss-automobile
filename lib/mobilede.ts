import type { VehicleInput } from "@/types/vehicle";
import type { MobileDeAccount } from "./accounts";

/**
 * mobile.de Seller-API client.
 * Docs: https://services.mobile.de/docs/seller-api.html
 * BASIC auth per dealer account — see lib/accounts.ts.
 */

const BASE_URL = "https://services.mobile.de/seller-api";

function authHeader(account: MobileDeAccount): string {
  return "Basic " + Buffer.from(`${account.user}:${account.password}`).toString("base64");
}

/** Shape of a mobile.de ad (subset of fields we map). */
interface MobileDeAd {
  mobileAdId: number;
  vehicleClass?: string;
  make?: string;
  model?: string;
  modelDescription?: string;
  firstRegistration?: string; // "YYYYMM"
  mileage?: number;
  power?: number; // kW
  fuel?: string;
  gearbox?: string;
  price?: { consumerPriceGross?: string };
  images?: { representation?: { url?: string }[] }[];
  category?: string;
  exteriorColor?: string;
  interiorColor?: string;
  condition?: string;
}

const FUEL_MAP: Record<string, string> = {
  PETROL: "Benzin",
  DIESEL: "Diesel",
  ELECTRICITY: "Elektro",
  HYBRID: "Hybrid"
};

const GEARBOX_MAP: Record<string, string> = {
  AUTOMATIC_GEAR: "Automatik",
  SEMIAUTOMATIC_GEAR: "Automatik",
  MANUAL_GEAR: "Schaltgetriebe"
};

/** Map a mobile.de ad to our Vehicle shape, tagged with its source account. */
export function mapAd(ad: MobileDeAd, accountLabel: string): VehicleInput {
  const kw = ad.power ?? 0;
  const year = ad.firstRegistration ? Number(ad.firstRegistration.slice(0, 4)) : 0;
  const price = ad.price?.consumerPriceGross ? Math.round(Number(ad.price.consumerPriceGross)) : 0;
  return {
    externalId: String(ad.mobileAdId),
    account: accountLabel,
    make: ad.make ?? "",
    model: ad.model ?? "",
    variant: ad.modelDescription ?? "",
    year,
    mileageKm: ad.mileage ?? 0,
    powerKw: kw,
    powerPs: Math.round(kw * 1.35962),
    fuel: FUEL_MAP[ad.fuel ?? ""] ?? ad.fuel ?? "",
    gearbox: GEARBOX_MAP[ad.gearbox ?? ""] ?? ad.gearbox ?? "",
    price,
    // ~1.1% of price as a rough financing rate until real rates are wired
    monthly: Math.round((price * 0.0112) / 10) * 10,
    badge: "Neu eingetroffen",
    body: ad.category ?? "",
    colorOut: ad.exteriorColor ?? "",
    colorIn: ad.interiorColor ?? "",
    images:
      ad.images?.flatMap((i) => i.representation?.map((r) => r.url).filter(Boolean) as string[]) ??
      []
  };
}

/** Fetch all of one account's ads, paginating until done. */
export async function fetchAccountAds(account: MobileDeAccount): Promise<VehicleInput[]> {
  const vehicles: VehicleInput[] = [];
  let page = 1;
  // Seller-API pagination: page.number / page.size
  for (;;) {
    const res = await fetch(`${BASE_URL}/ads?page.number=${page}&page.size=100`, {
      headers: {
        Authorization: authHeader(account),
        Accept: "application/vnd.de.mobile.api+json"
      },
      cache: "no-store"
    });
    if (!res.ok) {
      throw new Error(`mobile.de API error for account "${account.label}": ${res.status} ${res.statusText}`);
    }
    const data = (await res.json()) as { ads?: MobileDeAd[]; total?: number };
    const ads = data.ads ?? [];
    vehicles.push(...ads.map((ad) => mapAd(ad, account.label)));
    if (ads.length < 100) break;
    page += 1;
  }
  return vehicles;
}
