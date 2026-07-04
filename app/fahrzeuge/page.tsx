import { Suspense } from "react";
import type { Metadata } from "next";
import { getVehicles } from "@/lib/store";
import InventoryClient from "@/components/InventoryClient";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Fahrzeugbestand — Voss Automobile"
};

export default async function InventoryPage() {
  const vehicles = await getVehicles();
  return (
    <main className="max-w-[1280px] mx-auto pt-10 px-10">
      <Suspense>
        <InventoryClient vehicles={vehicles} />
      </Suspense>
    </main>
  );
}
