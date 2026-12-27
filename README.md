# Yu-Gi-Oh! Collection Tracker

A small web app for tracking a Yu-Gi-Oh! card collection: what you own, what you paid, what it's worth now, and your total gain or loss.

## Features

- Add and edit cards (name, set code, rarity, quantity)
- Track price paid vs. current value, with gain/loss per card
- Search by name, set code, or rarity
- Sort by value, name, or biggest gain
- Collection summary: total value and top card
- Export the collection to CSV (opens in Excel)
- Saves automatically in the browser with `localStorage`
- Sample collection included, with a one-click reset

## How to run

No install needed. Open `index.html` in any browser.

Or serve it locally:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Tech

- HTML, CSS, vanilla JavaScript
- No frameworks, no build step

## What I practiced

- CRUD operations and form validation
- Sorting, filtering, and summary calculations
- CSV export for spreadsheet workflows

## Roadmap

- [ ] Import collection from CSV
- [ ] Price history per card
- [ ] Condition / grading fields (raw, PSA, etc.)
- [ ] Wishlist with target prices

## Author

Binyam Dirar — Yu-Gi-Oh! collector, technology support / operations.
