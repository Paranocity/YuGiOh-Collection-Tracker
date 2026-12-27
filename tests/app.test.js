"use strict";
/* Red-Eyes Vault — unit tests for app.js pure logic.
   Zero dependencies: Node's built-in runner + assert.
   Run from the repo root:  node --test
   Requiring ../app.js must have no DOM side effects (browser init is
   guarded), which these tests also implicitly verify. */
const { test, describe } = require("node:test");
const assert = require("node:assert/strict");

const {
  IMG_MAP, KEYS, store,
  collectionTotals, deckReport, parseCSV, csvCell,
  normalizeCard, normalizeCards, escapeHtml,
  banStatus, normalizeBanlistEntries, parseBanlistResponse,
  validateBanlistRecord, resolveBanlist, BANLIST_TTL_MS,
} = require("../app.js");

describe("collectionTotals", () => {
  test("empty collection is all zeros with null return", () => {
    const t = collectionTotals([]);
    assert.equal(t.value, 0);
    assert.equal(t.paidKnown, 0);
    assert.equal(t.valueKnown, 0);
    assert.equal(t.copies, 0);
    assert.equal(t.unique, 0);
    assert.equal(t.unknownCost, 0);
    assert.equal(t.gainKnown, 0);
    assert.equal(t.returnPct, null);
    assert.equal(t.avgPerCopy, 0);
  });

  test("sums value/copies and trade/sale value across quantities", () => {
    const t = collectionTotals([
      { quantity: 2, paid: 10, value: 15 },                    // $30
      { quantity: 1, paid: 0, value: 100 },                    // $100, unknown cost
      { quantity: 3, paid: 5, value: 4, forTrade: true },     // $12
      { quantity: 1, paid: 20, value: 10, forSale: true },    // $10
    ]);
    assert.equal(t.value, 152);
    assert.equal(t.copies, 7);
    assert.equal(t.unique, 4);
    assert.equal(t.tradeValue, 12);
    assert.equal(t.saleValue, 10);
    assert.equal(t.avgPerCopy, 152 / 7);
  });

  test("unknown-cost cards are excluded from gain/return (no fake profit)", () => {
    const t = collectionTotals([
      { quantity: 2, paid: 10, value: 15 },   // known: paid 20, value 30
      { quantity: 1, paid: 0, value: 100 },   // unknown cost: value counts, gain doesn't
      { quantity: 3, paid: 5, value: 4 },     // known: paid 15, value 12
      { quantity: 1, paid: 20, value: 10 },   // known: paid 20, value 10
    ]);
    assert.equal(t.unknownCost, 1);
    assert.equal(t.paidKnown, 55);
    assert.equal(t.valueKnown, 52);
    assert.equal(t.gainKnown, -3);
    assert.equal(t.returnPct, (-3 / 55) * 100);
  });

  test("all-unknown cost: gain is 0 and return is null, not +infinity", () => {
    const t = collectionTotals([
      { quantity: 1, paid: 0, value: 717 },
      { quantity: 2, paid: 0, value: 50 },
    ]);
    assert.equal(t.value, 817);
    assert.equal(t.unknownCost, 2);
    assert.equal(t.paidKnown, 0);
    assert.equal(t.valueKnown, 0);
    assert.equal(t.gainKnown, 0);
    assert.equal(t.returnPct, null);
  });
});

describe("deckReport", () => {
  test("empty deck", () => {
    const r = deckReport([]);
    assert.equal(r.total, 0);
    assert.equal(r.unique, 0);
    assert.deepEqual(r.counts, {});
    assert.deepEqual(r.violations, []);
    assert.equal(r.legalSize, false);
  });

  test("40 unique unlisted cards: legal size, no violations", () => {
    const deck = Array.from({ length: 40 }, (_, i) => `Card ${i + 1}`);
    const r = deckReport(deck);
    assert.equal(r.total, 40);
    assert.equal(r.unique, 40);
    assert.equal(r.legalSize, true);
    assert.deepEqual(r.violations, []);
  });

  test("counts copies per name; size bounds are 40-60", () => {
    const r = deckReport(["Kuriboh", "Kuriboh", "Dark Magician"]);
    assert.deepEqual(r.counts, { Kuriboh: 2, "Dark Magician": 1 });
    assert.equal(r.total, 3);
    assert.equal(r.unique, 2);
    assert.equal(r.legalSize, false);
    assert.equal(deckReport(Array(61).fill("Kuriboh")).legalSize, false);
  });

  test("Forbidden card is flagged even at 1 copy", () => {
    const r = deckReport(["Pot of Greed"]);
    assert.equal(r.violations.length, 1);
    assert.match(r.violations[0], /Pot of Greed is Forbidden/);
  });

  test("Limited card: 1 copy is fine, 2 copies are flagged", () => {
    assert.deepEqual(deckReport(["Monster Reborn"]).violations, []);
    const r = deckReport(["Monster Reborn", "Monster Reborn"]);
    assert.equal(r.violations.length, 1);
    assert.match(r.violations[0], /Monster Reborn is Limited \(max 1, deck has 2\)/);
  });

  test("more than 3 copies of an unlisted card is flagged", () => {
    const r = deckReport(Array(4).fill("Kuriboh"));
    assert.equal(r.violations.length, 1);
    assert.match(r.violations[0], /Kuriboh exceeds 3 copies \(4\)/);
    assert.deepEqual(deckReport(Array(3).fill("Kuriboh")).violations, []);
  });

  test("Semi-Limited cards over 2 copies are flagged", () => {
    const banlist = { "some semi-limited card": "Semi-Limited" };
    assert.deepEqual(
      deckReport(Array(2).fill("Some Semi-Limited Card"), banlist).violations, []);
    const r = deckReport(Array(3).fill("Some Semi-Limited Card"), banlist);
    assert.equal(r.violations.length, 1);
    assert.match(r.violations[0], /Semi-Limited \(max 2, deck has 3\)/);
  });

  test("deckReport honors a supplied full banlist over the hardcoded 8", () => {
    // Monster Reborn is Limited in the hardcoded fallback but absent
    // from this supplied list, so 2 copies must not be flagged.
    assert.deepEqual(deckReport(["Monster Reborn", "Monster Reborn"], {}).violations, []);
    const full = { "abyss dweller": "Forbidden" };
    assert.match(deckReport(["Abyss Dweller"], full).violations[0], /Forbidden/);
  });
});

describe("full banlist (parse / normalize / resolve)", () => {
  test("parseBanlistResponse maps ban_tcg and ignores junk", () => {
    const entries = parseBanlistResponse({ data: [
      { name: "Pot of Greed", banlist_info: { ban_tcg: "Forbidden" } },
      { name: "Harpie's Feather Duster", banlist_info: { ban_tcg: "Limited" } },
      { name: "OCG Only", banlist_info: { ban_ocg: "Forbidden" } },
      { name: "Bogus", banlist_info: { ban_tcg: "Banned-ish" } },
      { banlist_info: { ban_tcg: "Limited" } },
      null,
    ]});
    assert.deepEqual(entries, {
      "pot of greed": "Forbidden",
      "harpie's feather duster": "Limited",
    });
    assert.deepEqual(parseBanlistResponse(null), {});
    assert.deepEqual(parseBanlistResponse({ error: "nope" }), {});
  });

  test("banStatus folds case, curly apostrophes, brackets and aliases", () => {
    const banlist = normalizeBanlistEntries({
      "Harpie's Feather Duster": "Limited",
      "Dragon Master Knight": "Forbidden",
      "The Winged Dragon of Ra - Sphere Mode": "Limited",
    });
    assert.equal(banStatus("harpie’s feather duster", banlist), "Limited");
    assert.equal(banStatus("Master of Dragon Soldier", banlist), "Forbidden");
    assert.equal(banStatus("The Winged Dragon of Ra – Sphere Mode [Ghost]", banlist), "Limited");
    assert.equal(banStatus("Kuriboh", banlist), null);
    assert.equal(banStatus("Pot of Greed"), "Forbidden"); // default hardcoded
  });

  test("normalizeBanlistEntries drops invalid statuses", () => {
    assert.deepEqual(
      normalizeBanlistEntries({ A: "Forbidden", B: "Whatever", C: 3 }),
      { a: "Forbidden" });
    assert.deepEqual(normalizeBanlistEntries(null), {});
  });

  test("validateBanlistRecord: fresh inside 7 days, stale after", () => {
    const now = Date.parse("2026-12-27T00:00:00Z");
    const rec = (daysAgo) => ({ format: "tcg",
      fetchedAt: new Date(now - daysAgo * 864e5).toISOString(),
      entries: { "pot of greed": "Forbidden" } });
    assert.equal(validateBanlistRecord(rec(1), now).fresh, true);
    assert.equal(validateBanlistRecord(rec(8), now).fresh, false);
    assert.equal(BANLIST_TTL_MS, 7 * 24 * 60 * 60 * 1000);
    assert.equal(validateBanlistRecord({ format: "ocg", fetchedAt: rec(0).fetchedAt, entries: rec(0).entries }, now), null);
    assert.equal(validateBanlistRecord({ format: "tcg", fetchedAt: "junk", entries: rec(0).entries }, now), null);
    assert.equal(validateBanlistRecord({ format: "tcg", fetchedAt: rec(0).fetchedAt, entries: {} }, now), null);
    assert.equal(validateBanlistRecord(null, now), null);
  });

  test("resolveBanlist priority: fresh > stale > snapshot > hardcoded 8", () => {
    const now = Date.parse("2026-12-27T00:00:00Z");
    const rec = (daysAgo, key) => ({ format: "tcg",
      fetchedAt: new Date(now - daysAgo * 864e5).toISOString(),
      entries: { [key]: "Limited" } });
    const snap = { format: "tcg", generatedAt: new Date(now - 30 * 864e5).toISOString(),
                   entries: { "snapshot card": "Forbidden" } };
    let r = resolveBanlist({ cache: rec(1, "fresh card"), snapshot: snap, now });
    assert.equal(r.entries["fresh card"], "Limited");
    assert.equal(r.full, true); assert.equal(r.stale, false);
    r = resolveBanlist({ cache: rec(9, "stale card"), snapshot: snap, now });
    assert.equal(r.entries["stale card"], "Limited");   // stale cache beats snapshot
    assert.equal(r.stale, true);
    r = resolveBanlist({ cache: null, snapshot: snap, now });
    assert.equal(r.entries["snapshot card"], "Forbidden");
    assert.equal(r.source, "bundled snapshot");
    r = resolveBanlist({ cache: { junk: true }, snapshot: null, now });
    assert.equal(r.full, false);
    assert.equal(Object.keys(r.entries).length, 8);
    assert.equal(r.entries["pot of greed"], "Forbidden");
  });
});

describe("parseCSV / csvCell", () => {
  test("csvCell always quotes and doubles embedded quotes", () => {
    assert.equal(csvCell("Dark Magician"), '"Dark Magician"');
    assert.equal(csvCell('He said "hi"'), '"He said ""hi"""');
    assert.equal(csvCell(""), '""');
    assert.equal(csvCell(null), '""');
    assert.equal(csvCell(undefined), '""');
    assert.equal(csvCell(42), '"42"');
  });

  test("round-trip preserves commas, quotes, newlines and empties", () => {
    const rows = [
      ["Card", "Set Code", "Notes"],
      ["Winged Dragon, Guardian of the Fortress #1", "LOB-EN004", "binder 2, page 4"],
      ['He said "hi", then left', "", ""],
      ["Multi\nline note", "ABC-EN001", 'trailing quote"'],
      [",leading comma", "XYZ-EN999", "  padded  "],
    ];
    const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
    assert.deepEqual(parseCSV(csv), rows);
  });

  test("parses unquoted cells, CRLF, a BOM, and skips blank lines", () => {
    const text = "\uFEFFCard,Quantity\r\nKuriboh,2\r\n\r\nDark Magician,1\n";
    assert.deepEqual(parseCSV(text), [
      ["Card", "Quantity"],
      ["Kuriboh", "2"],
      ["Dark Magician", "1"],
    ]);
  });

  test("quoted commas and doubled quotes parse back exactly", () => {
    assert.deepEqual(
      parseCSV('"a,b","c""d",plain'),
      [["a,b", 'c"d', "plain"]]);
  });

  test("empty input parses to no rows", () => {
    assert.deepEqual(parseCSV(""), []);
    assert.deepEqual(parseCSV("\n\n"), []);
  });
});

describe("normalizeCards / normalizeCard", () => {
  test("duplicate ids are repaired to unique ids, first one wins", () => {
    const cards = normalizeCards([
      { id: 5, name: "A" }, { id: 5, name: "B" },
      { id: 5, name: "C" }, { id: 6, name: "D" },
    ]);
    assert.deepEqual(cards.map((c) => c.id), [5, 6, 7, 8]);
    assert.equal(new Set(cards.map((c) => c.id)).size, cards.length);
  });

  test("missing/invalid ids fall back to position", () => {
    const cards = normalizeCards([
      { name: "A" }, { id: 0, name: "B" }, { id: -2, name: "C" }, { id: "nope", name: "D" },
    ]);
    assert.deepEqual(cards.map((c) => c.id), [1, 2, 3, 4]);
  });

  test("bad numbers are clamped: quantity >= 1, paid/value >= 0", () => {
    const [a, b, c, d] = normalizeCards([
      { id: 1, name: "A", quantity: 0, paid: -5, value: -1 },
      { id: 2, name: "B", quantity: -3, paid: "nope", value: "abc" },
      { id: 3, name: "C", quantity: 2.6, paid: "$1,200.50", value: "25" },
      { id: 4, name: "D", quantity: "3", paid: 10, value: 12 },
    ]);
    assert.deepEqual([a.quantity, a.paid, a.value], [1, 0, 0]);
    assert.deepEqual([b.quantity, b.paid, b.value], [1, 0, 0]);
    assert.deepEqual([c.quantity, c.paid, c.value], [3, 1200.5, 25]);
    assert.deepEqual([d.quantity, d.paid, d.value], [3, 10, 12]);
  });

  test("defaults: blank name/rarity, upper-cased set code, flag coercion", () => {
    const c = normalizeCard(
      { id: 9, name: "  ", setCode: " lob-en005 ", rarity: "", forTrade: 1 }, 9);
    assert.equal(c.name, "Unnamed card");
    assert.equal(c.setCode, "LOB-EN005");
    assert.equal(c.rarity, "Common");
    assert.equal(c.forTrade, true);
    assert.equal(c.forSale, false);
    assert.equal(c.condition, "");
    assert.equal(c.notes, "");
  });

  test("non-object rows normalize instead of throwing", () => {
    const cards = normalizeCards([null, undefined, "junk", 42]);
    assert.equal(cards.length, 4);
    assert.ok(cards.every((c) => c.name === "Unnamed card" && c.quantity === 1));
    assert.equal(new Set(cards.map((c) => c.id)).size, 4);
  });
});

describe("escapeHtml", () => {
  test("escapes all five HTML-special characters", () => {
    assert.equal(
      escapeHtml(`<a href="x" title='y'>&</a>`),
      "&lt;a href=&quot;x&quot; title=&#39;y&#39;&gt;&amp;&lt;/a&gt;");
  });

  test("neutralizes a script tag", () => {
    assert.equal(
      escapeHtml("<script>alert(1)</script>"),
      "&lt;script&gt;alert(1)&lt;/script&gt;");
  });

  test("null/undefined become empty; numbers stringify; plain text untouched", () => {
    assert.equal(escapeHtml(null), "");
    assert.equal(escapeHtml(undefined), "");
    assert.equal(escapeHtml(42), "42");
    assert.equal(escapeHtml("Red-Eyes Black Dragon"), "Red-Eyes Black Dragon");
  });
});

describe("storage + compatibility guards", () => {
  test("localStorage keys are unchanged (saved data keeps working)", () => {
    assert.equal(KEYS.cards, "yugioh-collection-v3");
    assert.equal(KEYS.deck, "ygo-deck");
    assert.equal(KEYS.wishlist, "ygo-wishlist");
    assert.equal(KEYS.history, "ygo-value-history");
    assert.equal(KEYS.imgCache, "ygo-img-cache");
    assert.equal(KEYS.banlist, "ygo-banlist-v1");
  });

  test("store.set reports failure (false) when storage is unavailable", () => {
    // In Node there is no window/localStorage, so every write fails —
    // and must say so via its return value instead of failing silently.
    assert.equal(store.set(KEYS.cards, []), false);
    assert.deepEqual(store.get(KEYS.cards, ["fallback"]), ["fallback"]);
  });

  test("all mapped card art is remote YGOPRODeck (no local images/ paths)", () => {
    const urls = Object.values(IMG_MAP);
    assert.ok(urls.length > 0);
    assert.ok(urls.every((u) => u.startsWith("https://images.ygoprodeck.com/")));
  });
});
