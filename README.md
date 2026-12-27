# Pyros Collection — Yu-Gi-Oh! Collection Tracker

A premium, Red-Eyes Black Dragon themed web app for tracking a Yu-Gi-Oh! card
collection: what you own, what you paid, what it's worth now, and your total
gain or loss — plus deck building, a wishlist, and value insights.

No frameworks, no build step, no dependencies. Just HTML, CSS, and vanilla
JavaScript, deployable as-is on GitHub Pages.

## Sample-data honesty note

The seeded collection mixes real and demo data, and the app says so on the
dashboard:

- **The top 4 cards are the owner's real cards** — Blue-Eyes White Dragon
  [Ghost] ($717), Injection Fairy Lily ($399.80), Helpoemer ($350), and
  Tyrant Dragon ($169).
- **The other 108 seeded cards are sample placeholders** with invented
  prices, included so the dashboard, charts, and gallery have something to
  show. Edit or delete them and add your own cards; a banner counts how many
  placeholders remain.
- The value-history chart starts with 30 days of labeled sample history;
  real daily snapshots replace it going forward.
- Banlist flags use the full TCG list from the YGOPRODeck API
  (`cardinfo.php?banlist=tcg`: Forbidden / Limited / Semi-Limited), cached
  in `localStorage` (`ygo-banlist-v1`) for 7 days with
  stale-while-revalidate. Offline, a bundled snapshot
  (`banlist-snapshot.json`, 253 entries generated 2026-12-27 from that API)
  is used; if that also fails, a hardcoded 8-card fallback applies and the
  UI labels it as a partial list. The deck panel always shows the format,
  updated date and source — still check the official list before an event.
- "Sets in collection" shows unique cards, copies, and value per set-code
  prefix. It does not claim a set-completion percentage, because that would
  require each set's full card list.

## Features

### Dashboard
- Hero with total collection value, gain on known cost basis, and a top-card
  spotlight
- Stat cards: total value, cost basis, gain/loss, return %, copies, unique
  cards, average value per copy, trade/sale value
- Value-history line chart (HiDPI canvas, hover tooltip, daily snapshots)
- Top 5 cards with share-of-vault %, biggest gainers, biggest dips
- Value-by-rarity and rarity-count breakdowns

> Gain/return only count cards with a recorded purchase price, so cards with
> unknown cost never fake a profit.

### Collection
- Add / edit / delete cards with name, set code, rarity, condition, edition,
  quantity, paid vs. value, notes, and **for-trade / for-sale flags**
- **Search-and-add**: search YGOPRODeck by name (debounced, min 3 chars),
  pick your exact printing (`set_code` / rarity / `set_price`), and the form
  pre-fills. A `set_price` of `"0.00"` or missing means *no price*, never
  $0; the card-level `tcgplayer_price` (cheapest reprint) is only a clearly
  labeled fallback. Search responses cache locally for 2 days
  (`ygo-api-cache-v1`, LRU-capped at ~200 entries) per API guidance
- Card detail dialog (big art, gain, share of vault, banlist status, quick
  actions)
- Live search (debounced), rarity filter, flag filter (trade, sale,
  banlist-flagged, in profit, under water), and 7 sort orders
- Table and gallery views (remembered between visits), quantity steppers
- Card art loads directly from YGOPRODeck (remote-first — there is no
  local `images/` folder in this repo); unknown cards are looked up via
  the free YGOPRODeck API and cached, and a styled card-back tile shows
  if art can't load
- **Price refresh** (opt-in button): looks up current YGOPRODeck prices,
  shows an old → new diff list, and only applies what you choose
  (apply-all or per-card) — never a silent overwrite. Applied prices are
  stamped with `valueUpdatedAt` + `valueSource`; matching-printing
  `set_price` wins, cheapest-reprint is a labeled fallback, and cards
  with no listed price are left untouched
- CSV export and import (proper quoted-CSV parsing, flexible headers,
  undoable), reset-to-sample with undo, delete with undo
- **Full backup / restore (JSON)**: export everything that is yours —
  cards, deck, wishlist, value history and UI preferences — to
  `pyros-collection-backup-YYYY-MM-DD.json`, and import it on any device
  (see "Backup & restore" below). This is the portability story: your
  data lives only in this browser's `localStorage`, so the backup file
  is how it moves or survives a cleared browser

### Deck & Wishlist
- Deck builder with 40–60 size meter, full TCG banlist violation warnings
  (Forbidden max 0 / Limited max 1 / Semi-Limited max 2 / otherwise max 3;
  see the honesty note above for cache/snapshot/fallback), estimated deck
  value, rarity mix, copy-count histogram, copy/download deck list
- Wishlist with target prices, target total, "already owned" detection, and
  an **Acquired** flow that pre-fills the add-card form
- Sets-in-collection insights per set-code prefix

### Everywhere
- Sticky header with tab navigation (Dashboard / Collection / Deck &
  Wishlist), hash routing (`#dashboard`, `#collection`, `#deck`)
- Toast notifications with Undo, custom confirm dialogs (no `alert()`)
- Share/print collection summary (Web Share API with clipboard fallback,
  print stylesheet)
- Keyboard shortcuts: `/` search, `N` new card, `1`–`3` sections, `G`
  gallery/table, `?` shortcut panel, `Esc` close dialog
- Responsive down to phones (no table overflow), accessible labels, focus
  states, ARIA tabs, reduced-motion support
- **Installable PWA with an offline shell** (see "Install & offline")
- Everything saves automatically in `localStorage`; nothing is uploaded.
  If a save fails (storage full/blocked), a persistent warning banner
  prompts you to export a backup instead of losing data silently

## Backup & restore

**Export backup** (Collection toolbar) downloads
`pyros-collection-backup-YYYY-MM-DD.json`:

```json
{ "app": "pyros-collection", "schemaVersion": 1, "exportedAt": "…",
  "data": { "cards": […], "deck": […], "wishlist": […],
            "history": […], "prefs": {…} } }
```

That is every user-owned storage key, parsed — `yugioh-collection-v3`,
`ygo-deck`, `ygo-wishlist`, `ygo-value-history`, `ygo-ui-prefs`.
Regenerable caches are deliberately excluded (`ygo-img-cache`,
`ygo-banlist-v1`, `ygo-api-cache-v1`): they rebuild from YGOPRODeck, and
restoring them could only resurrect stale prices or banlist data.

**Import backup** validates the file first (app must be
`pyros-collection` (legacy `red-eyes-vault` backups also import), `schemaVersion` must be one this app understands —
anything else is rejected with an explanation and nothing changes),
shows a preview (card/deck/wishlist counts, value-history date range),
and lets you choose:

- **Replace everything** — the vault becomes the backup's contents, or
- **Merge** — backup cards whose `id` isn't already here are added
  (your existing cards win on a duplicate id); deck copy counts take
  the larger of the two, wishlist and history union without
  duplicates, and preferences stay as they are.

Either way, a backup of your *current* vault
(`…-pre-import.json`) is downloaded automatically before anything is
touched, so a mistaken import is undoable by re-importing that file.

## Install & offline

Pyros Collection is an installable PWA (`manifest.webmanifest` +
`sw.js`, all paths relative so it works from the GitHub Pages
subpath). Use your browser's install icon or "Add to Home Screen";
it opens standalone with the flame icon.

What works offline, honestly scoped:

- **Offline after a first online load:** the app shell (HTML/CSS/JS),
  the bundled banlist snapshot, and card art you have already seen
  (runtime-cached from `images.ygoprodeck.com`, capped at ~300
  images, oldest trimmed). Your collection, deck, wishlist and
  history are in `localStorage`, so they are there offline too.
- **Still needs network:** YGOPRODeck search, price refresh and the
  live banlist refresh. The service worker bypasses
  `db.ygoprodeck.com` entirely — it never serves API responses past
  the app's own TTL caches — so those features fail honestly offline
  instead of showing stale prices as if they were current.
- **Portability:** data is local to one browser on one device. The
  JSON backup export above is how the vault moves or survives a
  cleared browser; installing the PWA does not sync anything.

Shell files use stale-while-revalidate (cached copy renders
instantly, network copy refreshes it for next visit) under versioned
cache names (`rev-shell-v1`, `rev-art-v1`); old caches are deleted
when a new service worker activates. Service workers need http(s)
(or localhost) — opening `index.html` as a `file://` page still
works, just without the offline shell.

Icon note: the manifest icon is a single SVG (`icon.svg`, purpose
`any maskable`). Modern Chrome/Edge/Android accept SVG icons, but
some browsers (notably iOS Safari's home-screen icon, and older
Chrome install prompts that want 192px/512px PNGs) may fall back to
a generic or screenshot icon. Adding PNG icons needs a regular git
push of binary files; everything else about install/offline is
unaffected.

## Data & compatibility

Existing saved data keeps working. The original keys and shapes are
preserved — `yugioh-collection-v3` (cards), `ygo-deck` (card names),
`ygo-wishlist`, `ygo-value-history`, `ygo-img-cache`, `ygo-ui-prefs` —
and new card fields
(`condition`, `edition`, `forTrade`, `forSale`, `notes`) are optional with
safe defaults, so older saves migrate in place without losing anything.
Deleting every card now stays deleted (the sample no longer resurrects).

## How to run

No install needed. Open `index.html` in any browser, or serve it locally:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Tech

- HTML, CSS (custom properties, no preprocessor), vanilla JavaScript
- `app.js` is organized into seed data → pure utilities → store →
  rendering → actions/events, with pure logic exportable for Node tests
  (`node --check app.js`, `require("./app.js")`)
- Card images: loaded directly from `images.ygoprodeck.com` (no local
  `images/` folder in the repo); unknown-card lookup via
  `db.ygoprodeck.com`
- PWA: `manifest.webmanifest`, `sw.js` (versioned shell/art caches,
  API bypass), `icon.svg` (any + maskable)
- Tests: `node --test` (Node's built-in runner, zero dependencies);
  CI runs `node --check app.js` and `node --test` on push/PR

## License

There is no LICENSE file in this repository, so no license is granted:
all rights are reserved by default. Card artwork is loaded from
YGOPRODeck and belongs to its respective owners.

## Author

Binyam Dirar — Yu-Gi-Oh! collector, technology support / operations.
