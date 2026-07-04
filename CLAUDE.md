# CLAUDE.md — Voss Automobile

Guidance for Claude Code / Claude Cowork building this project. This folder starts
**empty** — scaffold from scratch following the spec in
`design_handoff_voss_dealer/README.md` and the reference prototype
`design_handoff_voss_dealer/VOSS Automobile.dc.html`. Screenshots of every view are in
`design_handoff_voss_dealer/screenshots/`.

## What we're building
A premium German used-car dealer website whose inventory is **synced from mobile.de**.
Three views → three routes:
- `/` — Homepage (hero, featured vehicles, value props, mobile.de sync band)
- `/fahrzeuge` — Fahrzeugbestand: inventory grid with filters, search, sort, favorites
- `/fahrzeuge/[id]` — Fahrzeugdetail: gallery, specs, Ausstattung, enquiry CTAs

All copy is **German**. Fidelity is **hi-fi** — match colors/type/spacing in the README
exactly.

## Recommended stack
- **Next.js (App Router) + TypeScript**
- **Tailwind CSS** for styling (map the README design tokens into `tailwind.config` —
  don't hardcode hex everywhere)
- Fonts via `next/font/google`: **Newsreader** (display/serif) + **Instrument Sans** (UI)
- Server Components for data fetching; a small client component for the interactive
  inventory (filters/sort/favorites)
- Favorites persisted in `localStorage` (no auth needed for v1)

## Suggested structure
```
app/
  layout.tsx                 // fonts, <Header/>, <SyncBar/>, <Footer/>
  page.tsx                   // Home (Hero A default; keep B behind a flag if wanted)
  fahrzeuge/page.tsx         // Inventory (server fetch → <InventoryClient/>)
  fahrzeuge/[id]/page.tsx    // Detail
components/
  Header.tsx  SyncBar.tsx  Footer.tsx
  VehicleCard.tsx            // shared by home featured grid + inventory
  InventoryClient.tsx        // filter/sort/favorite state lives here
  FilterSidebar.tsx  SortSelect.tsx
lib/
  mobilede.ts                // API client + field mapping
  vehicles.ts                // types + formatting (de-DE)
  sync.ts                    // scheduled import job
types/
  vehicle.ts
```

## Data model
Use the shape in the README's *Data Model* section. Format numbers with
`toLocaleString('de-DE')` (`164.900 €`, `12.400 km`). Fuel/gearbox/badge values are the
German strings already used in the prototype.

## mobile.de sync architecture
1. **Accounts**: the dealer may have *multiple* mobile.de seller accounts (e.g. separate
   branches/lots) that all feed one combined inventory. Configured as a single JSON array
   env var, `MOBILEDE_ACCOUNTS` (`[{ "label", "user", "password" }, ...]`) — see
   `lib/accounts.ts`. Never commit real values.
2. **Fetch**: `lib/mobilede.ts` hits the mobile.de Seller-API per account (BASIC auth),
   paginating through all ads for that account.
3. **Normalize**: map mobile.de fields → `VehicleInput` (Erstzulassung → `year`,
   Kilometerstand → `mileageKm`, Leistung → `powerKw`/`powerPs`, Kraftstoff → `fuel`,
   Getriebe → `gearbox`, price, images gallery, etc.), tagged with the source account.
4. **Store**: Postgres (Neon) via Prisma (`prisma/schema.prisma`). `lib/sync.ts` upserts
   each account's ads keyed on `(account, externalId)` and deletes ads no longer present
   in that account's feed (sold/removed), independently per account — one account failing
   doesn't block the others. Each run is logged to `SyncRun` (per-account breakdown +
   `lastSyncedAt`/`count`).
5. **Schedule**: run the sync ~4×/day via Vercel Cron (`vercel.json` → `POST /api/sync`,
   `SYNC_SECRET`-protected). The UI's sync bar ("142 Fahrzeuge", "zuletzt aktualisiert vor
   4 Min.") reads the **real** `lastSyncedAt`/count from the latest `SyncRun` — never
   hardcoded strings.
6. **Read path**: `lib/store.ts` reads from Postgres, never calls mobile.de on request.
   If `DATABASE_URL` is unset or the DB is empty/unreachable, it falls back to the
   prototype's 12 seed vehicles (`lib/seed.ts`) so local dev needs zero setup.
7. **Images**: pull each ad's image gallery; the detail page needs a hero image + ≥4
   thumbnails. Replace the prototype's stripe placeholders with real photos.

## Design fidelity rules
- Read design tokens (colors, type scale, radii, spacing) from the README — the design
  uses **hairline borders, no shadows**, small radii (2–4px), and a neutral charcoal /
  off-white palette. Keep it restrained and premium.
- The **VehicleCard** is one reusable component used in two places.
- The favorite heart's click must `stopPropagation` so it doesn't trigger card
  navigation.
- Keep the pulsing sync dot (`opacity 1 → 0.25 → 1`, 2s infinite).

## Out of scope for v1 (stub, don't block)
Finanzierung calculator, Ankauf form, Über uns, Kontakt form, auth. Wire the enquiry
buttons to a simple contact form / `tel:` link / booking placeholder.
