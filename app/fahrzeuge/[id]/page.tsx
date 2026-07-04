import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getVehicle } from "@/lib/store";
import { fmt, kmStr, monthlyStr, powerFull, priceStr, regStr, title } from "@/lib/vehicles";
import FavoriteToggle from "@/components/FavoriteToggle";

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

const GALLERY_LABELS = ["Außen", "Innen", "Heck", "Detail"];

export async function generateMetadata({
  params
}: {
  params: { id: string };
}): Promise<Metadata> {
  const vehicle = await getVehicle(Number(params.id));
  return { title: vehicle ? `${title(vehicle)} — Voss Automobile` : "Fahrzeug — Voss Automobile" };
}

export default async function DetailPage({ params }: { params: { id: string } }) {
  const vehicle = await getVehicle(Number(params.id));
  if (!vehicle) notFound();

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

  const photos = vehicle.images ?? [];
  const mailSubject = encodeURIComponent(`Anfrage: ${title(vehicle)} (VA-${1000 + vehicle.id})`);

  return (
    <main className="max-w-[1280px] mx-auto pt-7 px-10">
      <Link href="/fahrzeuge" className="text-[13px] text-muted font-medium">
        ← Zurück zum Bestand
      </Link>

      <div className="grid grid-cols-[1.35fr_1fr] gap-10 mt-5 items-start">
        {/* Gallery */}
        <div>
          <div className="relative aspect-[16/10] rounded border border-line flex items-center justify-center overflow-hidden bg-[repeating-linear-gradient(135deg,#eceae5_0_16px,#e4e2dc_16px_32px)]">
            {photos[0] ? (
              <Image
                src={photos[0]}
                alt={title(vehicle)}
                fill
                sizes="(max-width: 1280px) 60vw, 700px"
                className="object-cover"
                priority
              />
            ) : (
              <span className="font-mono text-[13px] text-faint2 tracking-[1px]">
                {title(vehicle)} · Foto
              </span>
            )}
          </div>
          <div className="grid grid-cols-4 gap-3 mt-3">
            {GALLERY_LABELS.map((label, i) => (
              <div
                key={label}
                className="relative aspect-[4/3] rounded-sm border border-line flex items-center justify-center overflow-hidden bg-[repeating-linear-gradient(135deg,#eceae5_0_10px,#e6e4de_10px_20px)]"
              >
                {photos[i + 1] ? (
                  <Image
                    src={photos[i + 1]}
                    alt={`${title(vehicle)} — ${label}`}
                    fill
                    sizes="160px"
                    className="object-cover"
                  />
                ) : (
                  <span className="font-mono text-[10px] text-faint2">{label}</span>
                )}
              </div>
            ))}
          </div>
        </div>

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
