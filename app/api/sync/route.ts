import { NextResponse } from "next/server";
import { runSync } from "@/lib/sync";
import { getSyncMeta } from "@/lib/store";

export const dynamic = "force-dynamic";

/** GET — current sync status. */
export async function GET() {
  return NextResponse.json(await getSyncMeta());
}

/** POST — trigger a sync (Vercel Cron or manual). Protected by SYNC_SECRET. */
export async function POST(request: Request) {
  const secret = process.env.SYNC_SECRET;
  const auth = request.headers.get("authorization");
  if (secret && auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  try {
    const meta = await runSync();
    return NextResponse.json({ ok: true, ...meta });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "sync failed" },
      { status: 500 }
    );
  }
}
