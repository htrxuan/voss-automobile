import type { SyncMeta, Vehicle, VehicleStore } from "@/types/vehicle";
import { prisma } from "./prisma";
import { SEED_VEHICLES } from "./seed";

const BOOT_TIME = new Date().toISOString();

const SEED_STORE: VehicleStore = {
  meta: { lastSyncedAt: BOOT_TIME, count: SEED_VEHICLES.length, source: "seed" },
  vehicles: SEED_VEHICLES
};

function toVehicle(row: {
  id: number;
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
}): Vehicle {
  return {
    id: row.id,
    make: row.make,
    model: row.model,
    variant: row.variant,
    year: row.year,
    mileageKm: row.mileageKm,
    powerKw: row.powerKw,
    powerPs: row.powerPs,
    fuel: row.fuel,
    gearbox: row.gearbox,
    price: row.price,
    monthly: row.monthly,
    badge: row.badge,
    body: row.body,
    colorOut: row.colorOut,
    colorIn: row.colorIn,
    images: row.images
  };
}

/**
 * v2 store: reads the Postgres tables written by the sync job (lib/sync.ts).
 * Falls back to the prototype seed until a database is configured and synced,
 * so local dev works with zero setup.
 */
export async function getStore(): Promise<VehicleStore> {
  if (!process.env.DATABASE_URL) return SEED_STORE;

  try {
    const rows = await prisma.vehicle.findMany({ orderBy: { id: "asc" } });
    if (rows.length === 0) return SEED_STORE;

    const lastRun = await prisma.syncRun.findFirst({
      where: { finishedAt: { not: null } },
      orderBy: { finishedAt: "desc" }
    });

    return {
      vehicles: rows.map(toVehicle),
      meta: {
        lastSyncedAt: (lastRun?.finishedAt ?? new Date()).toISOString(),
        count: rows.length,
        source: "mobile.de"
      }
    };
  } catch {
    // DB unreachable/misconfigured — fall through to seed rather than 500.
    return SEED_STORE;
  }
}

export async function getVehicles(): Promise<Vehicle[]> {
  return (await getStore()).vehicles;
}

export async function getVehicle(id: number): Promise<Vehicle | undefined> {
  return (await getVehicles()).find((v) => v.id === id);
}

export async function getSyncMeta(): Promise<SyncMeta> {
  return (await getStore()).meta;
}
