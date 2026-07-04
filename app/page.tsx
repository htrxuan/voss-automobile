import Link from "next/link";
import { getStore } from "@/lib/store";
import { fmt, makeOptions } from "@/lib/vehicles";
import HeroSearch from "@/components/HeroSearch";
import VehicleCard from "@/components/VehicleCard";

export const revalidate = 300;

const VALUE_PROPS = [
  {
    title: "Ankauf & Inzahlungnahme",
    copy: "Faire Bewertung Ihres Fahrzeugs innerhalb von 24 Stunden — unkompliziert und transparent."
  },
  {
    title: "Finanzierung ab 3,9%",
    copy: "Individuelle Leasing- und Finanzierungslösungen — mit monatlicher Rate direkt beim Fahrzeug."
  },
  {
    title: "12 Monate Garantie",
    copy: "Jedes Fahrzeug technisch geprüft, unfallfrei und mit Anschlussgarantie erhältlich."
  }
];

export default async function HomePage() {
  const { vehicles, meta } = await getStore();
  const featured = vehicles.slice(0, 6);
  const minutesAgo = Math.max(
    1,
    Math.round((Date.now() - new Date(meta.lastSyncedAt).getTime()) / 60000)
  );

  return (
    <main>
      {/* HERO A — dark cinematic */}
      <section className="max-w-[1280px] mx-auto mt-6 px-10">
        <div className="bg-dark rounded overflow-hidden relative">
          <div className="absolute inset-0 opacity-60 bg-[repeating-linear-gradient(115deg,#202225_0_18px,#1c1e20_18px_36px)]" />
          <div className="relative pt-[88px] px-[72px] pb-[72px]">
            <span className="text-xs tracking-[3px] uppercase text-ondarkfaint font-semibold">
              Voss Automobile · München
            </span>
            <h1 className="font-serif font-medium text-ondark text-[72px] leading-[1.02] tracking-[-1px] mt-[22px] max-w-[780px]">
              Außergewöhnliche Automobile, sorgfältig ausgewählt.
            </h1>
            <p className="text-ondarkmuted text-lg leading-[1.55] max-w-[540px] mt-6">
              Über 140 geprüfte Premiumfahrzeuge — täglich synchronisiert aus unserem
              mobile.de-Bestand.
            </p>
            <HeroSearch makeOptions={makeOptions(vehicles)} />
            <div className="mt-12 flex gap-14 flex-wrap">
              {[
                { value: String(meta.count), label: "Fahrzeuge" },
                { value: "18", label: "Jahre Erfahrung" },
                { value: "3,9%", label: "Finanzierung ab" }
              ].map((s) => (
                <div key={s.label}>
                  <div className="font-serif text-[34px] text-ondark">{s.value}</div>
                  <div className="text-xs tracking-[1.5px] uppercase text-faint mt-1">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Featured vehicles */}
      <section className="max-w-[1280px] mx-auto pt-20 px-10">
        <div className="flex items-end justify-between mb-7">
          <div>
            <h2 className="font-serif font-medium text-[38px] tracking-[-0.5px] m-0">
              Ausgewählte Fahrzeuge
            </h2>
            <p className="text-muted text-[15px] mt-2">
              Eine kuratierte Auswahl aus unserem aktuellen Bestand.
            </p>
          </div>
          <Link
            href="/fahrzeuge"
            className="text-sm font-semibold border-b border-ink pb-0.5 whitespace-nowrap"
          >
            Alle Fahrzeuge ansehen →
          </Link>
        </div>
        <div className="grid grid-cols-3 gap-6">
          {featured.map((v) => (
            <VehicleCard key={v.id} vehicle={v} />
          ))}
        </div>
      </section>

      {/* Value props */}
      <section className="max-w-[1280px] mx-auto pt-20 px-10">
        <div className="grid grid-cols-3 gap-6">
          {VALUE_PROPS.map((p) => (
            <div key={p.title} className="border border-line rounded p-8 bg-surface">
              <div className="font-serif text-[22px] mb-2.5">{p.title}</div>
              <p className="text-muted text-sm leading-[1.6] m-0">{p.copy}</p>
            </div>
          ))}
        </div>
      </section>

      {/* mobile.de sync band */}
      <section className="max-w-[1280px] mx-auto mt-20 px-10">
        <div className="bg-dark rounded py-14 px-16 grid grid-cols-[1.3fr_1fr] gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[11px] text-ondarkfaint tracking-[1px] border border-darkline px-3 py-1.5 rounded-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-ondark animate-voss-pulse" /> MOBILE.DE
              SYNC
            </div>
            <h2 className="font-serif font-medium text-ondark text-4xl leading-[1.1] mt-5">
              Immer aktuell. Automatisch.
            </h2>
            <p className="text-ondarkmuted text-base leading-[1.6] max-w-[440px] mt-4">
              Unser gesamter Bestand wird mehrmals täglich mit mobile.de abgeglichen. Preise,
              Verfügbarkeit und Fahrzeugdaten sind stets auf dem neuesten Stand.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-5">
            {[
              { value: "4×", label: "Sync pro Tag" },
              { value: fmt(meta.count), label: "Live-Inserate" },
              { value: "100%", label: "Datenabgleich" },
              { value: `${minutesAgo} Min.`, label: "Letzter Sync" }
            ].map((s) => (
              <div key={s.label} className="border border-darkline rounded-sm p-[22px]">
                <div className="font-serif text-3xl text-ondark">{s.value}</div>
                <div className="text-xs text-faint mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
