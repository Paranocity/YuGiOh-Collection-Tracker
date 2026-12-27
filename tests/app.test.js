"use strict";
/* Pyros Collection — unit tests for app.js pure logic.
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
  parsePrice, printingOptions, prefillFromPrinting,
  normalizeSearchResults, apiCacheGet, apiCachePut, API_CACHE_TTL_MS,
  priceForCard, buildPriceDiffs, applyPriceDiffs, priceLookupNames, priceRefreshPrompt, placeholderHTML, thumbHTML,
  buildBackup, parseBackup, mergeBackupData, normalizeBackupData,
  BACKUP_EXCLUDED_KEYS,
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

describe("search-and-add price honesty", () => {
  const apiCard = {
    name: "Dark Magician", type: "Normal Monster",
    card_images: [{ image_url_small: "https://images.ygoprodeck.com/images/cards_small/46986414.jpg" }],
    card_sets: [
      { set_name: "2016 Mega-Tins", set_code: "CT13-EN003", set_rarity: "Ultra Rare", set_price: "6.97" },
      { set_name: "No Price Set", set_code: "XXX-EN001", set_rarity: "Common", set_price: "0.00" },
      { set_name: "Missing Price", set_code: "YYY-EN002", set_rarity: "Rare" },
    ],
    card_prices: [{ tcgplayer_price: "0.34" }],
  };

  test("parsePrice: 0.00/missing/junk are no-price, never $0", () => {
    assert.equal(parsePrice("0.00"), null);
    assert.equal(parsePrice("0"), null);
    assert.equal(parsePrice(""), null);
    assert.equal(parsePrice(undefined), null);
    assert.equal(parsePrice(null), null);
    assert.equal(parsePrice("junk"), null);
    assert.equal(parsePrice("-5"), null);
    assert.equal(parsePrice("6.97"), 6.97);
    assert.equal(parsePrice("$1,200.50"), 1200.5);
  });

  test("printingOptions maps set_code/rarity/price, nulls fake prices", () => {
    const opts = printingOptions(apiCard);
    assert.equal(opts.length, 3);
    assert.deepEqual(opts[0], { setCode: "CT13-EN003", setName: "2016 Mega-Tins",
                                rarity: "Ultra Rare", price: 6.97 });
    assert.equal(opts[1].price, null);
    assert.equal(opts[2].price, null);
    assert.deepEqual(printingOptions({}), []);
    assert.deepEqual(printingOptions(null), []);
  });

  test("prefill uses the printing's set price when listed", () => {
    const pre = prefillFromPrinting(apiCard, printingOptions(apiCard)[0]);
    assert.equal(pre.name, "Dark Magician");
    assert.equal(pre.setCode, "CT13-EN003");
    assert.equal(pre.rarity, "Ultra Rare");
    assert.equal(pre.value, 6.97);
    assert.match(pre.valueSource, /set price \(CT13-EN003\)/);
  });

  test("prefill falls back to labeled cheapest-reprint only", () => {
    const pre = prefillFromPrinting(apiCard, printingOptions(apiCard)[1]);
    assert.equal(pre.value, 0.34);
    assert.match(pre.valueSource, /cheapest-reprint/);
    assert.match(pre.valueSource, /may not match this printing/);
  });

  test("prefill has no value when no honest price exists", () => {
    const bare = { name: "Obscure Card", card_sets: [], card_prices: [{ tcgplayer_price: "0.00" }] };
    const pre = prefillFromPrinting(bare, null);
    assert.equal(pre.value, null);
    assert.equal(pre.valueSource, "");
  });

  test("normalizeSearchResults shapes art/name/type and caps results", () => {
    const json = { data: Array.from({ length: 25 }, (_, i) => ({
      id: i, name: `Card ${i}`, type: "Spell Card",
      card_images: [{ image_url_small: `https://images.ygoprodeck.com/x/${i}.jpg` }],
    })) };
    const out = normalizeSearchResults(json);
    assert.equal(out.length, 20);
    assert.equal(out[0].name, "Card 0");
    assert.equal(out[0].type, "Spell Card");
    assert.match(out[0].image, /0\.jpg$/);
    assert.deepEqual(normalizeSearchResults({ error: "none" }), []);
    assert.deepEqual(normalizeSearchResults(null), []);
  });
});

describe("API response cache (2-day TTL, LRU)", () => {
  test("get hits inside TTL, misses after, and touches LRU order", () => {
    const now = 1_000_000_000_000;
    let cache = apiCachePut({}, "a", { data: [1] }, now - 1000);
    cache = apiCachePut(cache, "b", { data: [2] }, now - 500);
    const hit = apiCacheGet(cache, "a", now);
    assert.deepEqual(hit.data, { data: [1] });
    assert.deepEqual(Object.keys(hit.cache), ["b", "a"]);   // a now newest
    const stale = apiCacheGet(cache, "a", now + API_CACHE_TTL_MS);
    assert.equal(stale.data, null);
    assert.equal("a" in stale.cache, false);
    assert.equal(apiCacheGet({}, "nope", now).data, null);
    assert.equal(API_CACHE_TTL_MS, 2 * 24 * 60 * 60 * 1000);
  });

  test("put caps at ~200 entries, evicting least-recently-used", () => {
    let cache = {};
    for (let i = 0; i < 205; i++) cache = apiCachePut(cache, `q${i}`, i, 1000 + i);
    assert.equal(Object.keys(cache).length, 200);
    assert.equal("q0" in cache, false);
    assert.equal("q204" in cache, true);
    // Re-putting an existing key refreshes it instead of duplicating.
    cache = apiCachePut(cache, "q5", "fresh", 9999);
    assert.equal(Object.keys(cache).length, 200);
    assert.equal(Object.keys(cache).at(-1), "q5");
  });
});

describe("price refresh (diff, never silent)", () => {
  const apiCard = {
    name: "Dark Magician",
    card_sets: [
      { set_name: "2016 Mega-Tins", set_code: "CT13-EN003", set_rarity: "Ultra Rare", set_price: "6.97" },
      { set_name: "No Price", set_code: "XXX-EN001", set_rarity: "Common", set_price: "0.00" },
    ],
    card_prices: [{ tcgplayer_price: "0.34" }],
  };
  const cards = [
    { id: 1, name: "Dark Magician", setCode: "CT13-EN003", value: 5 },
    { id: 2, name: "Dark Magician", setCode: "XXX-EN001", value: 9 },
    { id: 3, name: "Dark Magician", setCode: "ZZZ-EN999", value: 6.97 },
    { id: 4, name: "Unknown Card", setCode: "", value: 3 },
  ];
  const apiByKey = { "dark magician": apiCard };

  test("priceForCard: matching printing first, labeled fallback otherwise", () => {
    assert.deepEqual(priceForCard(cards[0], apiCard),
      { price: 6.97, source: "YGOPRODeck set price (CT13-EN003)" });
    const noSetPrice = priceForCard(cards[1], apiCard);
    assert.equal(noSetPrice.price, 0.34);
    assert.match(noSetPrice.source, /cheapest-reprint.*no set price/);
    const noMatch = priceForCard(cards[2], apiCard);
    assert.match(noMatch.source, /cheapest-reprint.*no matching printing/);
    assert.equal(priceForCard(cards[0], null), null);
    assert.equal(priceForCard(cards[0],
      { card_sets: [], card_prices: [{ tcgplayer_price: "0.00" }] }), null);
  });

  test("buildPriceDiffs proposes only real changes, lists no-price cards", () => {
    const { diffs, noPrice } = buildPriceDiffs(cards, apiByKey);
    assert.deepEqual(diffs.map((d) => [d.id, d.oldValue, d.newValue]),
      [[1, 5, 6.97], [2, 9, 0.34], [3, 6.97, 0.34]]);
    assert.deepEqual(noPrice, [4]);
    // Already at the set price: no diff proposed.
    const settled = buildPriceDiffs(
      [{ id: 9, name: "Dark Magician", setCode: "CT13-EN003", value: 6.97 }], apiByKey);
    assert.deepEqual(settled.diffs, []);
    assert.deepEqual(buildPriceDiffs(cards, {}).noPrice, [1, 2, 3, 4]);
  });

  test("applyPriceDiffs apply-all stamps value, source and date", () => {
    const { diffs } = buildPriceDiffs(cards, apiByKey);
    const out = applyPriceDiffs(cards, diffs, null, "2026-12-27T12:00:00.000Z");
    assert.equal(out[0].value, 6.97);
    assert.equal(out[0].valueUpdatedAt, "2026-12-27T12:00:00.000Z");
    assert.match(out[0].valueSource, /set price/);
    assert.equal(out[3], cards[3]);          // untouched, same object
    assert.equal(cards[0].value, 5);          // input not mutated
  });

  test("applyPriceDiffs per-card applies only the chosen ids", () => {
    const { diffs } = buildPriceDiffs(cards, apiByKey);
    const out = applyPriceDiffs(cards, diffs, [2], "2026-12-27T12:00:00.000Z");
    assert.equal(out[0].value, 5);
    assert.equal(out[1].value, 0.34);
    assert.match(out[1].valueSource, /cheapest-reprint/);
    assert.equal(out[2].value, 6.97);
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

  test("value source stamps survive normalization, default empty", () => {
    const c = normalizeCard({ id: 1, name: "A", value: 5,
      valueSource: "YGOPRODeck set price (LOB-EN005)",
      valueUpdatedAt: "2026-12-27T00:00:00.000Z" }, 1);
    assert.equal(c.valueSource, "YGOPRODeck set price (LOB-EN005)");
    assert.equal(c.valueUpdatedAt, "2026-12-27T00:00:00.000Z");
    const old = normalizeCard({ id: 2, name: "B" }, 2);   // pre-Phase-1 save
    assert.equal(old.valueSource, "");
    assert.equal(old.valueUpdatedAt, "");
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
    assert.equal(KEYS.apiCache, "ygo-api-cache-v1");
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

describe("backup / restore", () => {
  const sampleState = () => ({
    cards: [
      { id: 1, name: "Red-Eyes Black Dragon", setCode: "lob-en070", rarity: "Ultra Rare",
        quantity: 2, paid: 40, value: 55.5, condition: "Near Mint", edition: "1st Edition",
        forTrade: true, forSale: false, notes: "Binder 1",
        valueUpdatedAt: "2026-12-27T00:00:00.000Z", valueSource: "YGOPRODeck set price (LOB-EN070)" },
      { id: 7, name: "Kuriboh", setCode: "", rarity: "Common", quantity: 3, paid: 0, value: 1 },
    ],
    deck: ["Red-Eyes Black Dragon", "Red-Eyes Black Dragon", "Kuriboh"],
    wishlist: [{ name: "Dark Magician", price: 25 }],
    history: [
      { date: "2026-12-26", value: 100, sample: true },
      { date: "2026-12-27", value: 114 },
    ],
    prefs: { view: "gallery", sort: "name", tab: "collection" },
  });

  test("buildBackup wraps user-owned data in the versioned envelope", () => {
    const backup = buildBackup(sampleState(), new Date("2026-12-27T12:00:00.000Z"));
    assert.equal(backup.app, "pyros-collection");
    assert.equal(backup.schemaVersion, 1);
    assert.equal(backup.exportedAt, "2026-12-27T12:00:00.000Z");
    assert.deepEqual(Object.keys(backup.data).sort(),
      ["cards", "deck", "history", "prefs", "wishlist"]);
    assert.equal(backup.data.cards[0].setCode, "LOB-EN070");   // normalized
  });

  test("regenerable caches are excluded, however the input is keyed", () => {
    const caches = {
      [KEYS.imgCache]: { Kuriboh: "https://images.ygoprodeck.com/x.jpg" },
      [KEYS.banlist]: { format: "tcg", entries: { "pot of greed": "Forbidden" } },
      [KEYS.apiCache]: { "fname:kuriboh": { at: 1, data: {} } },
    };
    assert.deepEqual(BACKUP_EXCLUDED_KEYS,
      ["ygo-img-cache", "ygo-banlist-v1", "ygo-api-cache-v1"]);
    // State-like input carrying cache fields:
    const fromState = buildBackup({ ...sampleState(), imgCache: caches[KEYS.imgCache],
      banlist: caches[KEYS.banlist], apiCache: caches[KEYS.apiCache] });
    // Storage-keyed input (parsed localStorage) carrying the cache keys:
    const fromStorage = buildBackup({
      [KEYS.cards]: sampleState().cards, [KEYS.deck]: sampleState().deck,
      [KEYS.wishlist]: sampleState().wishlist, [KEYS.history]: sampleState().history,
      [KEYS.prefs]: sampleState().prefs, ...caches,
    });
    for (const backup of [fromState, fromStorage]) {
      const json = JSON.stringify(backup);
      for (const key of BACKUP_EXCLUDED_KEYS) assert.equal(json.includes(key), false, key);
      assert.equal(backup.data.cards.length, 2);
      assert.equal(backup.data.deck.length, 3);
    }
    assert.deepEqual(fromStorage.data, fromState.data);
  });

  test("round-trip: export -> wipe -> import restores identical normalized state", () => {
    const original = normalizeBackupData(sampleState());
    const json = JSON.stringify(buildBackup(sampleState(), "2026-12-27T12:00:00.000Z"));
    let current = { cards: [], deck: [], wishlist: [], history: [],
                    prefs: { view: "table", sort: "value-desc", tab: "dashboard" } };  // wiped
    const result = parseBackup(json);
    assert.equal(result.ok, true);
    assert.deepEqual(result.errors, []);
    current = result.data;   // replace import
    assert.deepEqual(current, original);
    // Preview counts + history date range for the import dialog.
    assert.equal(result.preview.cards, 2);
    assert.equal(result.preview.copies, 5);
    assert.equal(result.preview.deck, 3);
    assert.equal(result.preview.deckUnique, 2);
    assert.equal(result.preview.wishlist, 1);
    assert.equal(result.preview.history, 2);
    assert.deepEqual(result.preview.dateRange, { from: "2026-12-26", to: "2026-12-27" });
    assert.equal(result.preview.exportedAt, "2026-12-27T12:00:00.000Z");
  });

  test("wrong-app backups are rejected with no data to apply", () => {
    const backup = buildBackup(sampleState());
    backup.app = "some-other-app";
    const result = parseBackup(JSON.stringify(backup));
    assert.equal(result.ok, false);
    assert.equal(result.data, undefined);
    assert.equal(result.preview, null);
    assert.match(result.errors[0], /Wrong app/);
    assert.match(result.errors[0], /pyros-collection/);
  });

  test("future schema versions are rejected, current/older accepted", () => {
    const backup = buildBackup(sampleState());
    const future = parseBackup({ ...backup, schemaVersion: 2 });
    assert.equal(future.ok, false);
    assert.equal(future.data, undefined);
    assert.match(future.errors[0], /schema version 2/);
    assert.equal(parseBackup({ ...backup, schemaVersion: 1 }).ok, true);
    assert.equal(parseBackup({ ...backup, schemaVersion: "1" }).ok, false);
    assert.equal(parseBackup({ ...backup, schemaVersion: undefined }).ok, false);
  });

  test("malformed files are rejected: bad JSON, no data, wrong field types", () => {
    assert.equal(parseBackup("{not json").ok, false);
    assert.equal(parseBackup("[]").ok, false);
    assert.equal(parseBackup(null).ok, false);
    const noData = parseBackup({ app: "red-eyes-vault", schemaVersion: 1 });
    assert.equal(noData.ok, false);
    assert.match(noData.errors[0], /no data/);
    const badCards = parseBackup({ app: "red-eyes-vault", schemaVersion: 1,
      data: { cards: "lots" } });
    assert.equal(badCards.ok, false);
    assert.match(badCards.errors[0], /"cards" should be a list/);
    // Missing optional sections default instead of failing.
    const partial = parseBackup({ app: "red-eyes-vault", schemaVersion: 1,
      data: { cards: [{ id: 3, name: "Kuriboh" }] } });
    assert.equal(partial.ok, true);
    assert.deepEqual(partial.data.deck, []);
    assert.deepEqual(partial.data.wishlist, []);
    assert.equal(partial.preview.dateRange, null);
  });

  test("import normalizes records and ignores cache keys inside data", () => {
    const result = parseBackup({ app: "red-eyes-vault", schemaVersion: 1, data: {
      [KEYS.cards]: [{ id: 1, name: " Kuriboh ", quantity: 0, value: -5 }],
      [KEYS.imgCache]: { Kuriboh: "https://example.invalid/x.jpg" },
      [KEYS.banlist]: { entries: {} },
    }});
    assert.equal(result.ok, true);
    assert.equal(result.data.cards[0].name, "Kuriboh");
    assert.equal(result.data.cards[0].quantity, 1);
    assert.equal(result.data.cards[0].value, 0);
    assert.equal(JSON.stringify(result.data).includes("example.invalid"), false);
  });

  test("merge dedupes cards by id (current wins) and unions the rest", () => {
    const current = sampleState();
    const incoming = {
      cards: [
        { id: 1, name: "Red-Eyes Black Dragon", value: 999 },   // dup id: skipped
        { id: 9, name: "Dark Magician", quantity: 1, value: 30 }, // new: added
      ],
      deck: ["Kuriboh", "Kuriboh", "Dark Magician"],  // Kuriboh x2 beats current x1
      wishlist: [{ name: "dark magician", price: 1 }, { name: "Blue-Eyes White Dragon", price: 50 }],
      history: [{ date: "2026-12-27", value: 1 }, { date: "2026-12-28", value: 130 }],
      prefs: { view: "table", sort: "value-desc", tab: "dashboard" },
    };
    const { data, added } = mergeBackupData(current, incoming);
    assert.deepEqual(data.cards.map((c) => c.id), [1, 7, 9]);
    assert.equal(data.cards[0].value, 55.5);        // current card kept, not 999
    assert.equal(added.cards, 1);
    assert.equal(added.skippedCards, 1);
    assert.deepEqual([...data.deck].sort(),
      ["Dark Magician", "Kuriboh", "Kuriboh", "Red-Eyes Black Dragon", "Red-Eyes Black Dragon"]);
    assert.deepEqual(data.wishlist.map((w) => w.name),
      ["Dark Magician", "Blue-Eyes White Dragon"]);  // case-insensitive dedupe
    assert.equal(data.wishlist[0].price, 25);        // current price wins
    assert.deepEqual(data.history.map((h) => [h.date, h.value]),
      [["2026-12-26", 100], ["2026-12-27", 114], ["2026-12-28", 130]]);
    assert.equal(data.prefs.view, "gallery");        // prefs stay current
    assert.equal(current.cards.length, 2);           // inputs not mutated
  });
});

describe("PWA shell (static files)", () => {
  const fs = require("node:fs");
  const path = require("node:path");
  const root = path.join(__dirname, "..");
  const read = (name) => fs.readFileSync(path.join(root, name), "utf8");

  test("manifest is valid, standalone, and fully relative (Pages subpath)", () => {
    const manifest = JSON.parse(read("manifest.webmanifest"));
    assert.equal(manifest.name, "Pyros Collection");
    assert.ok(manifest.short_name);
    assert.equal(manifest.display, "standalone");
    assert.equal(manifest.start_url, ".");
    assert.equal(manifest.scope, ".");
    assert.match(manifest.theme_color, /^#[0-9a-f]{6}$/i);
    assert.match(manifest.background_color, /^#[0-9a-f]{6}$/i);
    assert.ok(Array.isArray(manifest.icons) && manifest.icons.length > 0);
    for (const icon of manifest.icons) {
      assert.equal(icon.src.startsWith("/"), false, icon.src);
      assert.equal(/^https?:/.test(icon.src), false, icon.src);
      assert.ok(fs.existsSync(path.join(root, icon.src)), `missing ${icon.src}`);
    }
    assert.ok(manifest.icons.some((i) => (i.purpose || "").includes("maskable")));
  });

  test("icon.svg is a self-contained scalable icon", () => {
    const svg = read("icon.svg");
    assert.match(svg, /<svg[^>]+viewBox="0 0 512 512"/);
    // No external references (the xmlns namespace URI is not a fetch).
    assert.equal(/href\s*=/.test(svg), false);
    assert.equal(svg.includes("<image"), false);
  });

  test("service worker: versioned caches, relative precache, API bypass", () => {
    const sw = read("sw.js");
    assert.match(sw, /rev-shell-\$\{SW_VERSION\}/);
    assert.match(sw, /rev-art-\$\{SW_VERSION\}/);
    for (const file of ["./index.html", "./style.css?v=20261227-collection-layout", "./app.js?v=20261227-collection-layout",
                        "./manifest.webmanifest", "./icon.svg",
                        "./banlist-snapshot.json"]) {
      assert.ok(sw.includes(`"${file}"`), `precache missing ${file}`);
    }
    assert.equal(/"\/(index\.html|app\.js|style\.css)"/.test(sw), false,
      "precache paths must be relative, not root-absolute");
    // The YGOPRODeck API is bypassed entirely, never SW-cached.
    assert.match(sw, /url\.hostname === "db\.ygoprodeck\.com"\) return;/);
    // Card art gets its own capped runtime cache.
    assert.match(sw, /images\.ygoprodeck\.com/);
    assert.match(sw, /ART_CACHE_CAP = 300/);
    // Activate cleans up caches from older versions.
    assert.match(sw, /caches\.delete/);
  });

  test("index.html links the manifest and registers the SW guarded", () => {
    const html = read("index.html");
    assert.ok(html.includes('<link rel="manifest" href="manifest.webmanifest">'));
    assert.match(html, /<meta name="theme-color" content="#[0-9a-f]{6}">/i);
    assert.ok(html.includes('"serviceWorker" in navigator'));
    assert.ok(html.includes('navigator.serviceWorker.register("sw.js")'));
    assert.ok(html.includes("location.protocol"));   // http(s)-only guard
  });
});

describe("price-refresh alias merge + art placeholder (Darkweb QA)", () => {
  test("alias and canonical entries dedupe to one lookup", () => {
    const cards = [{ name: "Master of Dragon Soldier" }, { name: "Dragon Master Knight" }, { name: "Dark Magician" }];
    assert.deepEqual(priceLookupNames(cards), ["Dragon Master Knight", "Dark Magician"]);
    assert.match(priceRefreshPrompt(cards),
      /2 unique card names to look up \(3 collection entries; name aliases merged\)/);
  });
  test("no merge, no parenthetical", () => {
    assert.doesNotMatch(priceRefreshPrompt([{ name: "Dark Magician" }]), /aliases merged/);
  });
  test("initials placeholder renders immediately behind loading art", () => {
    assert.match(placeholderHTML("Master of Dragon Soldier"), /ph-initials">MD</);
    const html = thumbHTML({ id: 1, name: "Dark Magician" });
    assert.ok(html.indexOf("thumb-placeholder") < html.indexOf("<img"), html);
    assert.match(html, /ph-initials">DM</);
  });
});

// Gallery double-image regression (Para phone screenshot, Dec 27):
// placeholder + art must overlap in one clipped fixed-ratio stack,
// never lay out side by side or spill into the next column.
test("gallery art-stack overlaps and clips (no double images)", () => {
  const fs2 = require("node:fs"); const path2 = require("node:path"); const read2 = (n) => fs2.readFileSync(path2.join(__dirname, "..", n), "utf8"); const css = read2("style.css");
  assert.match(css, /\.art-stack \{[^}]*display: block;[^}]*overflow: hidden;/s);
  assert.match(css, /\.art-stack > img \{[^}]*position: absolute; inset: 0;/s);
  assert.match(css, /\.gallery-card \{ min-width: 0; overflow: hidden; \}/);
  const app = read2("app.js");
  assert.ok(app.includes(":not(.art-stack > .thumb-placeholder)"), "lookup must skip art-stack placeholders");
  assert.equal(app.includes("placeholderHTML(card.name, cls)"), false,
    "placeholder must not carry the img sizing class");
});

test("hero art is straight and hi-res (no tilt, no pixelation)", () => {
  const fs2 = require("node:fs"); const path2 = require("node:path");
  const css = fs2.readFileSync(path2.join(__dirname, "..", "style.css"), "utf8");
  assert.equal(/\.hero-spotlight img \{[^}]*rotate\(/.test(css), false);
  const { hiResArt } = require("../app.js");
  assert.equal(hiResArt("https://images.ygoprodeck.com/images/cards_small/89631139.jpg"),
               "https://images.ygoprodeck.com/images/cards/89631139.jpg");
});

test("theme is black / orange / white (owner request)", () => {
  const fs2 = require("node:fs"); const path2 = require("node:path");
  const css = fs2.readFileSync(path2.join(__dirname, "..", "style.css"), "utf8");
  assert.match(css, /--bg: #050505;/);
  assert.match(css, /--crimson: #f97316;/); // orange accent token
  assert.match(css, /--text: #ffffff;/);
  assert.equal(css.includes("#dc2626"), false, "old crimson red gone");
});

test("rename: Pyros Collection, legacy red-eyes-vault backups still import", () => {
  const legacy = parseBackup({ app: "red-eyes-vault", schemaVersion: 1,
    data: { cards: [], deck: [], wishlist: [], history: [], prefs: {} } });
  assert.equal(legacy.ok, true);
  const fs2 = require("node:fs"); const path2 = require("node:path");
  const html = fs2.readFileSync(path2.join(__dirname, "..", "index.html"), "utf8");
  assert.match(html, /<title>Pyros Collection/);
  assert.equal(html.includes("Red-Eyes Vault"), false);
});

test("mobile collection entries are full-width card rows (no column squeeze)", () => {
  const fs2 = require("node:fs"); const path2 = require("node:path");
  const css = fs2.readFileSync(path2.join(__dirname, "..", "style.css"), "utf8");
  assert.match(css, /\.table-wrap tbody tr \{[^}]*display: grid;[^}]*width: 100%;/s);
  assert.equal(css.includes("table-layout: fixed"), false);
  const app = fs2.readFileSync(path2.join(__dirname, "..", "app.js"), "utf8");
  assert.match(app, /data-label="Qty"/);
  assert.match(app, /data-label="Value"/);
});
