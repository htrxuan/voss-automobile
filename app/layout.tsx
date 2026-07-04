import type { Metadata } from "next";
import { Instrument_Sans, Newsreader } from "next/font/google";
import { getSyncMeta } from "@/lib/store";
import { FavoritesProvider } from "@/components/FavoritesProvider";
import Header from "@/components/Header";
import SyncBar from "@/components/SyncBar";
import Footer from "@/components/Footer";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-newsreader"
});

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-instrument"
});

export const metadata: Metadata = {
  title: "Voss Automobile — Premiumfahrzeuge München",
  description:
    "Über 140 geprüfte Premiumfahrzeuge — täglich synchronisiert aus unserem mobile.de-Bestand."
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const meta = await getSyncMeta();
  return (
    <html lang="de" className={`${newsreader.variable} ${instrumentSans.variable}`}>
      <body className="font-sans bg-paper text-ink min-h-screen">
        <FavoritesProvider>
          <Header />
          <SyncBar lastSyncedAt={meta.lastSyncedAt} count={meta.count} />
          {children}
          <Footer />
        </FavoritesProvider>
      </body>
    </html>
  );
}
