import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { getVehicle } from "@/lib/store";
import {
  fmt,
  kmStr,
  monthlyStr,
  parseVehicleIdFromSlug,
  powerFull,
  priceStr,
  regStr,
  specline,
  title,
  vehiclePath
} from "@/lib/vehicles";
import FavoriteToggle from "@/components/FavoriteToggle";
import VehicleGallery from "@/components/VehicleGallery";

export const revalidate = 300;

const FEATURES = [
  "Panorama-Glasdach",
  "Matrix-LED-Scheinwerfer",
  "Head-up-Display",
  "Belüftete Sportsitze",
  "Bang & Olufsen Sound",
  "21-Zoll-Leichtmetallräder",
  "Adaptive Luftfederung",
  "Assistenzpaket Plus",
  "360°-Kamera",
  "Sitzheizung vorn/hinten",
  "Keyless-Go",
  "Ambientebeleuchtung"
];

async function loadVehicle(slug: string) {
  const id = parseVehicleIdFromSlug(slug);
  if (id == null) return undefined;
  return getVehicle(id);
}

export async function generateMetadata({
  params
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const vehicle = await loadVehicle(params.slug);
  if (!vehicle) return { title: "Fahrzeug — Voss Automobile" };
  return {
    title: `${title(vehicle)} — Voss Automobile`,
    description: `${title(vehicle)} · ${vehicle.variant} · ${priceStr(vehicle)} · ${specline(vehicle)} · Jetzt bei Voss Automobile in München anfragen.`,
    alternates: { canonical: vehiclePath(vehicle) }
  };
}

export default async function DetailPage({ params }: { params: { slug: string } }) {
  const vehicle = await loadVehicle(params.slug);
  if (!vehicle) notFound();

  const canonical = vehiclePath(vehicle);
  if (`/fahrzeuge/${params.slug}` !== canonical) permanentRedirect(canonical);

  const specs = [
    { label: "Erstzulassung", value: regStr(vehicle) },
    { label: "Kilometerstand", value: kmStr(vehicle) },
    { label: "Leistung", value: powerFull(vehicle) },
    { label: "Kraftstoff", value: vehicle.fuel },
    { label: "Getriebe", value: vehicle.gearbox },
    { label: "Antrieb", value: "Allradantrieb" },
    { label: "Karosserie", value: vehicle.body },
    { label: "Außenfarbe", value: vehicle.colorOut },
    { label: "Innenausstattung", value: vehicle.colorIn },
    { label: "Fahrzeugzustand", value: "Gebraucht · unfallfrei" },
    { label: "HU", value: "Neu" },
    { label: "Fahrzeug-Nr.", value: `VA-${1000 + vehicle.id}` }
  ];

  const mailSubject = encodeURIComponent(`Anfrage: ${title(vehicle)} (VA-${1000 + vehicle.id})`);

  return (
    <main className="max-w-[1280px] mx-auto pt-7 px-10">
      <Link href="/fahrzeuge" className="text-[13px] text-muted font-medium">
        ← Zurück zum Bestand
      </Link>

      <div className="grid grid-cols-[1.35fr_1fr] gap-10 mt-5 items-start">
        {/* Gallery */}
        <VehicleGallery images={vehicle.images ?? []} title={title(vehicle)} />

        {/* Summary */}
        <div>
          <span className="text-[11px] tracking-[1.5px] uppercase text-muted font-semibold">
            {vehicle.badge} · Quelle mobile.de
          </span>
          <h1 className="font-serif font-medium text-[34px] leading-[1.1] tracking-[-0.5px] mt-3 m-0">
            {title(vehicle)}
          </h1>
          <div className="text-[15px] text-muted mt-1.5">{vehicle.variant}</div>

          <div className="mt-[22px] p-5 bg-surface border border-line rounded">
            <div className="flex items-baseline justify-between">
              <span className="font-serif text-4xl font-semibold">{priceStr(vehicle)}</span>
              <span className="text-[13px] text-muted">{monthlyStr(vehicle)}</span>
            </div>
            <div className="text-xs text-faint mt-1">Inkl. MwSt. · ausweisbar</div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 mt-4">
            {[
              { label: "Erstzulassung", value: regStr(vehicle) },
              { label: "Kilometerstand", value: `${fmt(vehicle.mileageKm)} km` },
              { label: "Leistung", value: powerFull(vehicle) },
              { label: "Kraftstoff", value: vehicle.fuel }
            ].map((s) => (
              <div key={s.label} className="border border-line rounded-sm p-3.5 bg-surface">
                <div className="text-[11px] text-faint uppercase tracking-[1px]">{s.label}</div>
                <div className="text-[15px] font-semibold mt-[3px]">{s.value}</div>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-2.5 mt-[18px]">
            <a
              href={`mailto:verkauf@voss-automobile.de?subject=${mailSubject}`}
              className="bg-ink text-paper text-[15px] font-semibold p-4 rounded-xs text-center"
            >
              Anfrage senden
            </a>
            <div className="grid grid-cols-2 gap-2.5">
              <a
                href="tel:+49890000000"
                className="border border-btnline bg-surface text-sm font-semibold p-3.5 rounded-xs text-center"
              >
                Anrufen
              </a>
              <a
                href={`mailto:verkauf@voss-automobile.de?subject=${encodeURIComponent(
                  `Probefahrt: ${title(vehicle)}`
                )}`}
                className="border border-btnline bg-surface text-sm font-semibold p-3.5 rounded-xs text-center"
              >
                Probefahrt
              </a>
            </div>
            <FavoriteToggle id={vehicle.id} />
          </div>
        </div>
      </div>

      {/* Data + equipment */}
      <div className="grid grid-cols-2 gap-10 mt-14 pb-2 items-start">
        <div>
          <h2 className="font-serif font-medium text-[26px] m-0 mb-4">Fahrzeugdaten</h2>
          <div className="border border-line rounded overflow-hidden bg-surface">
            {specs.map((s) => (
              <div
                key={s.label}
                className="flex justify-between px-[18px] py-[13px] border-b border-divider text-sm last:border-b-0"
              >
                <span className="text-muted">{s.label}</span>
                <span className="font-semibold text-right">{s.value}</span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h2 className="font-serif font-medium text-[26px] m-0 mb-4">Ausstattung</h2>
          <div className="flex flex-wrap gap-[9px]">
            {FEATURES.map((ft) => (
              <span
                key={ft}
                className="border border-inputline bg-surface rounded-xs px-[13px] py-2 text-[13px]"
              >
                {ft}
              </span>
            ))}
          </div>
          <div className="mt-7 border border-line rounded p-[22px] bg-dark text-ondark">
            <div className="font-serif text-xl">Voss Automobile GmbH</div>
            <div className="text-[13px] text-ondarkmuted mt-1.5 leading-[1.6]">
              Maximilianstraße 12 · 80539 München
              <br />
              +49 89 000 00 00 · verkauf@voss-automobile.de
            </div>
            <div className="font-mono text-[11px] text-faint mt-3">
              Inserat synchronisiert via mobile.de
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
