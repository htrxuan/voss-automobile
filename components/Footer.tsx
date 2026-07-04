import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-24 bg-dark text-ondarkmuted">
      <div className="max-w-[1280px] mx-auto px-10 pt-14 pb-10 grid grid-cols-[2fr_1fr_1fr_1fr] gap-10">
        <div>
          <div className="flex items-baseline gap-2">
            <span className="font-serif text-[22px] font-semibold text-ondark">Voss</span>
            <span className="text-[11px] tracking-[3px] uppercase text-faint">Automobile</span>
          </div>
          <p className="text-[13px] leading-[1.7] max-w-[300px] mt-4">
            Premiumfahrzeuge aus München. Handverlesen, geprüft und transparent — seit 2008.
          </p>
        </div>
        <div>
          <div className="text-xs uppercase tracking-[1.5px] text-ondark mb-3.5">Fahrzeuge</div>
          <div className="flex flex-col gap-[9px] text-[13px]">
            <Link href="/fahrzeuge">Gesamter Bestand</Link>
            <span>Neu eingetroffen</span>
            <span>Elektro &amp; Hybrid</span>
            <span>Sportwagen</span>
          </div>
        </div>
        <div>
          <div className="text-xs uppercase tracking-[1.5px] text-ondark mb-3.5">Service</div>
          <div className="flex flex-col gap-[9px] text-[13px]">
            <span>Finanzierung</span>
            <span>Ankauf</span>
            <span>Garantie</span>
            <span>Probefahrt</span>
          </div>
        </div>
        <div>
          <div className="text-xs uppercase tracking-[1.5px] text-ondark mb-3.5">Kontakt</div>
          <div className="flex flex-col gap-[9px] text-[13px]">
            <span>Maximilianstraße 12</span>
            <span>80539 München</span>
            <span>+49 89 000 00 00</span>
          </div>
        </div>
      </div>
      <div className="border-t border-darkline2">
        <div className="max-w-[1280px] mx-auto px-10 py-[18px] flex justify-between flex-wrap gap-2.5 text-xs text-muted2">
          <span>© 2026 Voss Automobile GmbH · Impressum · Datenschutz</span>
          <span className="font-mono">Bestände synchronisiert über mobile.de</span>
        </div>
      </div>
    </footer>
  );
}
