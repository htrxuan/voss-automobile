# Handoff: Voss Automobile — Premium Dealer Website (mobile.de sync)

## Overview
A premium/luxury used-car dealer website (German language) presenting an inventory
that is described as "synchronized from mobile.de". It has three connected views:
a **Homepage**, a **Fahrzeugbestand** (inventory listing with filters/search/sort),
and a **Fahrzeugdetail** (single-vehicle detail page). It supports client-side
filtering, sorting, favorites, and internal navigation between views.

## About the Design Files
The file in this bundle (`VOSS Automobile.dc.html`) is a **design reference created
in HTML** — a working prototype showing the intended look, layout, and behavior. It is
**not production code to copy directly**. The `.dc.html` format is a self-contained
component prototype: markup + an inline `Component` logic class.

Your task is to **recreate this design in the target codebase's existing environment**
(React, Vue, Next.js, SwiftUI, etc.) using its established patterns, component library,
routing, and data layer. If no codebase exists yet, choose the most appropriate modern
framework (e.g. Next.js + React) and implement it there. Turn the three in-prototype
"views" into real routes (`/`, `/fahrzeuge`, `/fahrzeuge/[id]`).

### mobile.de integration (important)
The prototype uses **hard-coded sample inventory** — there is no live API call. In
production, the inventory must come from mobile.de. Options:
- **mobile.de Seller-API / Search-API**: fetch the dealer's listings server-side and
  map them to the vehicle model described in *Data Model* below. Requires mobile.de
  API credentials (BASIC auth) from the dealer's account.
- Typical flow: a scheduled job (the UI advertises "4× sync per day") pulls the ad
  list, normalizes fields, and stores them; the site reads from that store. The sync
  status strings ("zuletzt aktualisiert vor 4 Min.", "142 Fahrzeuge") should be driven
  by real sync metadata.
- All field names in the UI already use mobile.de's German vocabulary (Erstzulassung,
  Kilometerstand, Leistung kW/PS, Kraftstoff, Getriebe) to make mapping straightforward.

## Fidelity
**High-fidelity (hifi).** Final colors, typography, spacing, and interactions are
specified. Recreate the UI pixel-perfectly using the codebase's libraries, then wire
the inventory to the real mobile.de data source.

---

## Screens / Views

### 1. Homepage (`view: 'home'`)
**Purpose:** Brand entry point; lets a visitor search/quick-filter and jump into the
inventory, and communicates trust (garantie, finanzierung, mobile.de sync).

**Layout:** Centered content column, `max-width: 1280px`, horizontal padding `40px`.
Sticky header + a thin sync bar sit above all views. Sections stack vertically with
`~80px` top spacing between them.

**Homepage has TWO switchable hero variants** (a segmented toggle sits top-right of the
hero, `Startseite A · Dunkel` / `Startseite B · Editorial`). In production, pick ONE as
the default (recommend **A**) unless the dealer wants an A/B test — the toggle exists
only to let the client choose.

- **Hero A — dark cinematic:** full-width charcoal (`#1a1b1d`) rounded panel
  (`border-radius: 4px`) with a subtle diagonal repeating-stripe overlay. Contents:
  overline `Voss Automobile · München` (uppercase, tracked), a large serif headline
  (`Newsreader`, 72px), a paragraph, a **search bar** (text input + Marke `<select>` +
  "Suchen" button, on a light `#f6f5f3` card), and a 3-up stats row (142 / 18 / 3,9%).
- **Hero B — light editorial split:** two-column grid (`1fr 1fr`, gap 48px). Left:
  overline, serif headline (66px), paragraph, two buttons ("Fahrzeuge entdecken" solid,
  "Finanzierung berechnen" outline), a 2-up stats row. Right: a 4:3 image placeholder.
- **Ausgewählte Fahrzeuge:** section title + "Alle Fahrzeuge ansehen →" link; a
  **3-column grid** (`repeat(3, 1fr)`, gap 24px) of the first 6 vehicle cards.
- **Value props:** 3-column grid of bordered white cards (Ankauf & Inzahlungnahme /
  Finanzierung ab 3,9% / 12 Monate Garantie).
- **mobile.de sync band:** charcoal panel, 2-column grid; left = badge + headline
  "Immer aktuell. Automatisch." + copy; right = 2×2 stat tiles (4× / 142 / 100% / 4 Min.).

### 2. Fahrzeugbestand / Inventory (`view: 'inventory'`)
**Purpose:** Browse, filter, sort, and favorite the full inventory.

**Layout:** Page header row (title + result count on the left, "Sortieren:" `<select>`
on the right). Below: **2-column grid `260px 1fr`, gap 32px**.
- **Left = filter sidebar** (`position: sticky; top: 96px`, bordered white card): a
  "Filter" heading with a "Zurücksetzen" link, then stacked labeled controls — Suche
  (text input), Marke, Kraftstoff, Preis bis, Kilometer bis, Erstzulassung ab (all
  native `<select>`).
- **Right = results:** a **3-column card grid** (gap 24px) of all filtered/sorted
  vehicles. If zero results, show a dashed-border empty state with a "Filter
  zurücksetzen" button.

### 3. Fahrzeugdetail / Detail (`view: 'detail'`)
**Purpose:** Full detail for one vehicle + enquiry actions.

**Layout:** "← Zurück zum Bestand" back link. Then a **2-column grid `1.35fr 1fr`,
gap 40px**:
- **Left = gallery:** one large 16:10 placeholder (`"{title} · Foto"`) + a 4-up row of
  thumbnail placeholders (Außen / Innen / Heck / Detail).
- **Right = summary panel:** overline (`{badge} · Quelle mobile.de`), serif title (34px),
  subtitle, a price card (serif price 36px + "ab … €/Mon.", "Inkl. MwSt. · ausweisbar"),
  a 2×2 key-spec grid (Erstzulassung / Kilometerstand / Leistung / Kraftstoff), then
  action buttons: "Anfrage senden" (solid, full width), "Anrufen" + "Probefahrt"
  (outline, side by side), and a "Merken/Gemerkt" favorite toggle.
- **Below (2-column grid `1fr 1fr`, gap 40px):** left = **Fahrzeugdaten** table (12
  label/value rows in a bordered card); right = **Ausstattung** chips (wrapping row of
  bordered pills) + a dark dealer contact card.

### Global chrome (all views)
- **Sticky header:** logo wordmark ("Voss" serif + "Automobile" tracked caps, clicks →
  home), center nav (Fahrzeuge / Finanzierung / Ankauf / Über uns / Kontakt), right side
  "♥ {favCount}" and a solid "Bestand ansehen" button. Background is translucent paper
  with `backdrop-filter: blur(14px)` and a bottom border.
- **Sync bar:** thin strip under the header, `#ecebe6` bg, centered monospace text with
  a pulsing dot: "Live synchronisiert mit mobile.de · 142 Fahrzeuge im Bestand ·
  zuletzt aktualisiert vor 4 Min."
- **Footer:** charcoal, 4-column grid (brand blurb / Fahrzeuge / Service / Kontakt) +
  a bottom bar with copyright and "Bestände synchronisiert über mobile.de".

---

## Vehicle Card (shared component)
Used in the homepage featured grid and the inventory grid. Recreate as ONE reusable
component.
- White card, `1px solid #e5e3dd`, `border-radius: 4px`, `overflow: hidden`, flex column.
  Entire card is clickable → navigates to detail.
- **Image area:** `aspect-ratio: 4/3`, diagonal stripe placeholder
  (`repeating-linear-gradient(135deg, #eceae5 0 12px, #e6e4de 12px 24px)`); centered
  monospace model label. Top-left **badge** pill (`rgba(23,24,26,0.9)` bg, `#f6f5f3`
  text, 10px uppercase tracked). Top-right **favorite** circle button (34px, translucent
  white, ♡/♥ glyph); its click must `stopPropagation` so it doesn't open the detail.
- **Body:** title (17px/600), subtitle (13px, `#5b5d61`), a monospace spec line
  ("EZ 2023 · 12.400 km · Benzin · 480 PS"), then a top-bordered footer row with price
  (20px/700) and "ab … €/Mon." (12px, muted).

---

## Interactions & Behavior
- **Navigation** is view-switching in the prototype; implement as real routes. Every
  navigation resets scroll to top (`window.scrollTo(0,0)`).
  - Logo → home. "Fahrzeuge"/"Bestand ansehen"/"Alle Fahrzeuge ansehen" → inventory.
  - Card click (anywhere except the heart) → detail for that vehicle.
  - "← Zurück zum Bestand" → inventory.
- **Hero toggle:** switches between hero A and B (`hero: 'a' | 'b'`); active tab is the
  solid dark chip.
- **Filters** (inventory): live client-side filtering. Text search matches
  `make + model + variant` (case-insensitive, substring). Marke/Kraftstoff are exact
  match; Preis bis / Kilometer bis are `<=` numeric caps; Erstzulassung ab is `>=` year.
  "Zurücksetzen" clears all filters and sort. Empty result → empty state.
- **Sort:** Relevanz (no sort) / Preis aufsteigend / Preis absteigend / Kilometer
  aufsteigend / Erstzulassung neueste.
- **Favorites:** heart toggles a per-vehicle boolean; header shows the count. (In
  production, persist to localStorage or account.)
- **Enquiry buttons** (Anfrage/Anrufen/Probefahrt) are currently non-wired — connect to
  a contact form / tel: link / booking flow.
- No transitions/animations except the pulsing sync dot
  (`@keyframes voss-pulse` — opacity 1 → 0.25 → 1 over 2s, infinite).
- `::selection` is `#17181a` bg / `#f6f5f3` text.

## State Management
Prototype state (recreate with the codebase's state/router/data patterns):
- `view`: `'home' | 'inventory' | 'detail'` → replace with routing.
- `carId`: selected vehicle id for detail → replace with route param.
- `hero`: `'a' | 'b'` homepage hero variant (drop if you fix one variant).
- `fav`: map of `{ [id]: boolean }` → persist.
- `sort`: sort key string.
- `f`: filter object `{ make, fuel, maxPrice, maxKm, minYear, q }`.
Data fetching: fetch inventory from the mobile.de-backed source; the rest is derived
client-side (filter → sort → map to card view models).

## Data Model
Each vehicle (map mobile.de fields to this shape):
```
{
  id, make, model, variant,
  year,          // Erstzulassung year
  mileageKm,     // Kilometerstand (integer km)
  powerKw, powerPs, // Leistung
  fuel,          // 'Benzin' | 'Diesel' | 'Elektro' (extend as needed)
  gearbox,       // 'Automatik' | 'Schaltgetriebe'
  price,         // integer EUR
  monthly,       // integer EUR/month financing rate
  badge,         // 'Neu eingetroffen' | 'Highlight' | 'Reserviert' | 'Gepflegt'
  body, colorOut, colorIn
}
```
Formatting: numbers use German locale (`toLocaleString('de-DE')` → `164.900 €`,
`12.400 km`). Price/mileage separators are dots.

---

## Design Tokens

**Colors**
- Paper / page bg: `#f6f5f3`
- Surface (cards): `#ffffff`
- Ink (primary text) / primary button bg: `#17181a`
- Muted text: `#5b5d61`; secondary muted: `#7a7c80`; faint: `#8a8c8f` / `#9a9c9f`
- Border / hairline: `#e5e3dd`; inner card divider: `#eeece7`; input border: `#d9d7d1`
- Sync bar bg: `#ecebe6`
- Dark sections (hero A, band, footer): `#1a1b1d`; on-dark text: `#f3f2ef`;
  on-dark muted: `#b7b8bb` / `#8a8c8f`; on-dark border: `#33363a` / `#2c2e31`
- Stripe placeholder: `repeating-linear-gradient(135deg, #eceae5, #e6e4de/#e4e2dc)`

**Typography**
- Display / headings: **Newsreader** (serif), weights 400/500/600, incl. italic 400.
  Used at 72 / 66 / 40 / 38 / 36 / 34 / 30 / 26 / 22 px. Headlines use weight 500,
  `letter-spacing: -0.5px to -1px`.
- Body / UI: **Instrument Sans**, weights 400/500/600/700. Body 14–18px.
- Mono (spec lines, sync text, placeholders): system monospace stack
  (`ui-monospace, 'SF Mono', Menlo, monospace`), 10–12px.
- Both Google Fonts — swap for the codebase's equivalents if it has a type system.

**Spacing**: container `max-width 1280px`, padding `40px`. Grid gaps: 24px (card grids),
32px (inventory columns), 40–48px (detail/hero splits). Section rhythm ~80px.

**Border radius**: 4px (cards/panels), 2–3px (buttons/inputs/chips/tiles), 50% (circle
fav button, dots).

**Shadows**: none — the design relies on hairline borders, not shadows.

**Buttons**: primary = `#17181a` bg / `#f6f5f3` text, radius 2px, weight 600.
Secondary/outline = transparent or white bg, `1px solid #cfcdc7`, ink text.

## Assets
- **No images** — all imagery is placeholder (diagonal stripe blocks with monospace
  captions). Replace with real vehicle photos from the mobile.de feed (each ad carries
  an image gallery; the detail page expects a hero image + thumbnails).
- **No icon library** — the only glyphs are Unicode heart (♡ `\u2661` / ♥ `\u2665`) and
  arrows (→, ←). Swap for the codebase's icon set if desired.
- Fonts: Newsreader + Instrument Sans (Google Fonts).

## Files
- `VOSS Automobile.dc.html` — the complete design reference (all three views, shared
  card, filter/sort/favorite logic, sample data). Open in a browser to view; read the
  inline `Component` class for exact behavior and the sample dataset.
- `CLAUDE.md` — build guidance for Claude Code / Cowork: recommended stack, project
  structure, and the mobile.de sync architecture. Start here.
- `screenshots/` — reference renders: `01-home-hero-a.png`, `02-home-hero-b.png`,
  `03-inventory.png`, `04-detail.png`.
