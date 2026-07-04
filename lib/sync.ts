import type { SyncMeta } from "@/types/vehicle";
import { getAccounts, isConfigured } from "./accounts";
import { fetchAccountAds } from "./mobilede";
import { prisma } from "./prisma";

/**
 * Sync job: pull every configured mobile.de account's ads, normalize, and
 * upsert into Postgres. Ads no longer present in an account's feed (sold /
 * removed) are deleted for that account. Scheduled ~4×/day via Vercel Cron
 * (see vercel.json) hitting POST /api/sync.
 *
 * One account failing doesn't stop the others — each is synced independently
 * and its result recorded in the SyncRun's `accounts` breakdown.
 */
export async function runSync(): Promise<SyncMeta> {
  if (!isConfigured()) {
    throw new Error(
      "No mobile.de accounts configured — set MOBILEDE_ACCOUNTS. Serving seed data until then."
    );
  }

  const accounts = getAccounts();
  const run = await prisma.syncRun.create({ data: { accounts: [] } });
  const results: { label: string; count: number; error?: string }[] = [];

  for (const account of accounts) {
    try {
      const vehicles = await fetchAccountAds(account);
      await prisma.$transaction([
        ...vehicles.map((v) =>
          prisma.vehicle.upsert({
            where: { account_externalId: { account: v.account, externalId: v.externalId } },
            create: v,
            update: v
          })
        ),
        prisma.vehicle.deleteMany({
          where: { account: account.label, externalId: { notIn: vehicles.map((v) => v.externalId) } }
        })
      ]);
      results.push({ label: account.label, count: vehicles.length });
    } catch (err) {
      results.push({
        label: account.label,
        count: 0,
        error: err instanceof Error ? err.message : "unknown error"
      });
    }
  }

  const vehicleCount = await prisma.vehicle.count();
  const ok = results.every((r) => !r.error);
  await prisma.syncRun.update({
    where: { id: run.id },
    data: { finishedAt: new Date(), ok, vehicleCount, accounts: results }
  });

  if (results.every((r) => r.error)) {
    throw new Error(`All mobile.de accounts failed to sync: ${JSON.stringify(results)}`);
  }

  return { lastSyncedAt: new Date().toISOString(), count: vehicleCount, source: "mobile.de" };
}
