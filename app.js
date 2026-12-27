"use strict";
/* ============================================================
   Pyros Collection — Yu-Gi-Oh! Collection Tracker
   Vanilla JS, no build step. Architecture:
     1. Seed data & constants   4. Derived values / insights
     2. Utilities (pure)        5. Rendering (dashboard/collection/deck)
     3. Store (localStorage)    6. Actions, dialogs, CSV, events, init
   Existing localStorage keys/shapes are preserved; new card
   fields (condition, edition, forTrade, forSale, notes) are
   optional and default safely for older saved data.
   ============================================================ */

/* ---------- 1. Seed data & constants ---------- */
// The first four cards are the owner's real cards. Everything after
// them is a clearly-labeled sample placeholder for the demo.
const SAMPLE = [
  { id: 1, name: "Blue-Eyes White Dragon [Ghost]", setCode: "20AP-JP000", rarity: "Ghost Rare", quantity: 1, paid: 0, value: 717.00 },
  { id: 2, name: "Injection Fairy Lily", setCode: "RP02-EN065", rarity: "Ultra Rare", quantity: 1, paid: 0, value: 399.80 },
  { id: 3, name: "Helpoemer", setCode: "RP02-EN074", rarity: "Ultra Rare", quantity: 1, paid: 0, value: 350.00 },
  { id: 4, name: "Tyrant Dragon", setCode: "RP02-EN056", rarity: "Ultra Rare", quantity: 1, paid: 0, value: 169.00 },
  // Sample cards below show a fuller collection — edit or delete them and add your own.
  { id: 5, name: "Dark Magician", setCode: "LOB-EN005", rarity: "Ultra Rare", quantity: 1, paid: 45.00, value: 85.00 },
  { id: 6, name: "Dark Magician Girl", setCode: "MFC-EN000", rarity: "Secret Rare", quantity: 1, paid: 60.00, value: 120.00 },
  { id: 7, name: "Red-Eyes Black Dragon", setCode: "LOB-EN070", rarity: "Ultra Rare", quantity: 1, paid: 30.00, value: 65.00 },
  { id: 8, name: "Exodia the Forbidden One", setCode: "LOB-EN124", rarity: "Ultra Rare", quantity: 1, paid: 25.00, value: 55.00 },
  { id: 9, name: "Ash Blossom & Joyous Spring", setCode: "MACR-EN036", rarity: "Secret Rare", quantity: 3, paid: 18.00, value: 24.50 },
  { id: 10, name: "Monster Reborn", setCode: "LOB-EN118", rarity: "Ultra Rare", quantity: 2, paid: 8.00, value: 15.00 },
  { id: 11, name: "Pot of Greed", setCode: "LOB-EN119", rarity: "Rare", quantity: 1, paid: 5.00, value: 12.00 },
  { id: 12, name: "Kuriboh", setCode: "MRD-EN071", rarity: "Super Rare", quantity: 2, paid: 3.50, value: 7.25 },
  // 100 additional sample cards for a fuller demo collection.
  { id: 13, name: "Summoned Skull", setCode: "DCR-EN033", rarity: "Super Rare", quantity: 1, paid: 10.40, value: 11.17 },
  { id: 14, name: "Celtic Guardian", setCode: "GLAS-EN032", rarity: "Ultra Rare", quantity: 2, paid: 12.01, value: 17.99 },
  { id: 15, name: "Gaia The Fierce Knight", setCode: "ETCO-EN084", rarity: "Secret Rare", quantity: 3, paid: 27.64, value: 51.94 },
  { id: 16, name: "Curse of Dragon", setCode: "PHHY-EN057", rarity: "Common", quantity: 2, paid: 0.89, value: 1.05 },
  { id: 17, name: "Mystical Elf", setCode: "ABPF-EN018", rarity: "Starlight Rare", quantity: 1, paid: 105.04, value: 111.92 },
  { id: 18, name: "Feral Imp", setCode: "SOFU-EN019", rarity: "Super Rare", quantity: 2, paid: 5.75, value: 7.25 },
  { id: 19, name: "Winged Dragon Guardian of the Fortress", setCode: "LON-EN100", rarity: "Common", quantity: 2, paid: 0.41, value: 0.65 },
  { id: 20, name: "Giant Soldier of Stone", setCode: "DANE-EN007", rarity: "Super Rare", quantity: 1, paid: 3.19, value: 4.52 },
  { id: 21, name: "Beaver Warrior", setCode: "CBLZ-EN114", rarity: "Common", quantity: 2, paid: 0.59, value: 1.17 },
  { id: 22, name: "Silver Fang", setCode: "INOV-EN046", rarity: "Super Rare", quantity: 1, paid: 5.17, value: 8.09 },
  { id: 23, name: "Mammoth Graveyard", setCode: "CYHO-EN008", rarity: "Common", quantity: 1, paid: 0.27, value: 0.44 },
  { id: 24, name: "Great White", setCode: "SOD-EN043", rarity: "Rare", quantity: 1, paid: 1.53, value: 1.81 },
  { id: 25, name: "Doma The Angel of Silence", setCode: "ABPF-EN102", rarity: "Rare", quantity: 1, paid: 0.92, value: 1.41 },
  { id: 26, name: "Ancient Elf", setCode: "FLOD-EN016", rarity: "Super Rare", quantity: 1, paid: 7.02, value: 11.05 },
  { id: 27, name: "Dragon Zombie", setCode: "RIRA-EN070", rarity: "Super Rare", quantity: 2, paid: 8.01, value: 13.40 },
  { id: 28, name: "Clown Zombie", setCode: "PTDN-EN038", rarity: "Secret Rare", quantity: 1, paid: 32.19, value: 64.16 },
  { id: 29, name: "Armored Lizard", setCode: "TDIL-EN095", rarity: "Super Rare", quantity: 1, paid: 6.60, value: 12.83 },
  { id: 30, name: "Tiger Axe", setCode: "BODE-EN025", rarity: "Common", quantity: 2, paid: 0.98, value: 1.11 },
  { id: 31, name: "Griffore", setCode: "PRIO-EN106", rarity: "Common", quantity: 1, paid: 0.41, value: 0.47 },
  { id: 32, name: "Torike", setCode: "AST-EN038", rarity: "Secret Rare", quantity: 1, paid: 40.46, value: 42.73 },
  { id: 33, name: "Saggi the Dark Clown", setCode: "RGBT-EN077", rarity: "Common", quantity: 1, paid: 0.89, value: 1.15 },
  { id: 34, name: "Dragon Piper", setCode: "SAST-EN060", rarity: "Rare", quantity: 1, paid: 1.76, value: 2.21 },
  { id: 35, name: "Illusionist Faceless Mage", setCode: "FLOD-EN105", rarity: "Common", quantity: 1, paid: 1.02, value: 1.18 },
  { id: 36, name: "Karbonala Warrior", setCode: "MFC-EN116", rarity: "Ultra Rare", quantity: 1, paid: 18.44, value: 28.40 },
  { id: 37, name: "Rogue Doll", setCode: "SOVR-EN056", rarity: "Common", quantity: 1, paid: 0.56, value: 0.72 },
  { id: 38, name: "Oscillo Hero", setCode: "SHSP-EN118", rarity: "Rare", quantity: 2, paid: 0.74, value: 1.36 },
  { id: 39, name: "Griggle", setCode: "GLAS-EN057", rarity: "Common", quantity: 3, paid: 0.81, value: 0.98 },
  { id: 40, name: "Bone Mouse", setCode: "LIOV-EN007", rarity: "Secret Rare", quantity: 2, paid: 42.28, value: 57.56 },
  { id: 41, name: "Dark Gray", setCode: "DANE-EN099", rarity: "Common", quantity: 1, paid: 0.67, value: 1.14 },
  { id: 42, name: "White Magical Hat", setCode: "PTDN-EN021", rarity: "Rare", quantity: 1, paid: 1.74, value: 2.39 },
  { id: 43, name: "Cannon Soldier", setCode: "LVAL-EN061", rarity: "Common", quantity: 1, paid: 0.31, value: 0.52 },
  { id: 44, name: "Castle of Dark Illusions", setCode: "PGD-EN090", rarity: "Rare", quantity: 2, paid: 1.11, value: 2.08 },
  { id: 45, name: "Man-Eater Bug", setCode: "DANE-EN012", rarity: "Ultra Rare", quantity: 3, paid: 10.94, value: 12.51 },
  { id: 46, name: "Trap Hole", setCode: "COTD-EN120", rarity: "Rare", quantity: 1, paid: 2.00, value: 3.57 },
  { id: 47, name: "Two-Pronged Attack", setCode: "ABYR-EN080", rarity: "Ultimate Rare", quantity: 1, paid: 53.02, value: 71.82 },
  { id: 48, name: "De-Spell", setCode: "GENF-EN103", rarity: "Starlight Rare", quantity: 2, paid: 84.26, value: 128.54 },
  { id: 49, name: "Remove Trap", setCode: "DAMA-EN072", rarity: "Rare", quantity: 3, paid: 2.71, value: 3.41 },
  { id: 50, name: "Dark Hole", setCode: "EXVC-EN083", rarity: "Ghost Rare", quantity: 1, paid: 78.95, value: 120.15 },
  { id: 51, name: "Raigeki", setCode: "GLAS-EN015", rarity: "Common", quantity: 1, paid: 0.41, value: 0.66 },
  { id: 52, name: "Change of Heart", setCode: "ANPR-EN101", rarity: "Rare", quantity: 1, paid: 2.63, value: 3.12 },
  { id: 53, name: "Swords of Revealing Light", setCode: "RIRA-EN102", rarity: "Common", quantity: 1, paid: 0.22, value: 0.39 },
  { id: 54, name: "Mirror Force", setCode: "STBL-EN069", rarity: "Super Rare", quantity: 3, paid: 11.80, value: 12.45 },
  { id: 55, name: "Magic Jammer", setCode: "CRV-EN011", rarity: "Common", quantity: 1, paid: 0.24, value: 0.46 },
  { id: 56, name: "Seven Tools of the Bandit", setCode: "DIFO-EN020", rarity: "Ultra Rare", quantity: 1, paid: 25.94, value: 34.91 },
  { id: 57, name: "Horn of Heaven", setCode: "SAST-EN033", rarity: "Common", quantity: 1, paid: 0.82, value: 0.98 },
  { id: 58, name: "Tribute to the Doomed", setCode: "MRL-EN048", rarity: "Rare", quantity: 1, paid: 2.65, value: 3.83 },
  { id: 59, name: "Soul Exchange", setCode: "CDIP-EN023", rarity: "Common", quantity: 1, paid: 0.23, value: 0.39 },
  { id: 60, name: "Card Destruction", setCode: "LOD-EN048", rarity: "Common", quantity: 2, paid: 0.49, value: 0.56 },
  { id: 61, name: "Last Will", setCode: "ABYR-EN036", rarity: "Super Rare", quantity: 1, paid: 3.90, value: 4.93 },
  { id: 62, name: "Waboku", setCode: "SECE-EN065", rarity: "Ultra Rare", quantity: 1, paid: 9.36, value: 14.40 },
  { id: 63, name: "Reinforcements", setCode: "DUEA-EN109", rarity: "Rare", quantity: 3, paid: 1.17, value: 1.69 },
  { id: 64, name: "Stim-Pack", setCode: "DOCS-EN111", rarity: "Super Rare", quantity: 1, paid: 9.53, value: 14.15 },
  { id: 65, name: "Malevolent Nuzzler", setCode: "PTDN-EN099", rarity: "Common", quantity: 1, paid: 0.20, value: 0.36 },
  { id: 66, name: "Violet Crystal", setCode: "PRIO-EN043", rarity: "Ultra Rare", quantity: 1, paid: 23.96, value: 33.23 },
  { id: 67, name: "Book of Secret Arts", setCode: "IOC-EN064", rarity: "Ultra Rare", quantity: 3, paid: 8.80, value: 16.24 },
  { id: 68, name: "Dragon Treasure", setCode: "MRD-EN083", rarity: "Common", quantity: 1, paid: 0.24, value: 0.33 },
  { id: 69, name: "Laser Cannon Armor", setCode: "MRL-EN040", rarity: "Super Rare", quantity: 3, paid: 5.22, value: 6.35 },
  { id: 70, name: "Insect Armor with Laser Cannon", setCode: "CIBR-EN071", rarity: "Super Rare", quantity: 1, paid: 8.91, value: 12.41 },
  { id: 71, name: "Elf's Light", setCode: "GAOV-EN072", rarity: "Super Rare", quantity: 1, paid: 7.09, value: 9.41 },
  { id: 72, name: "Beast Fangs", setCode: "PHHY-EN109", rarity: "Common", quantity: 1, paid: 0.49, value: 0.96 },
  { id: 73, name: "Steel Shell", setCode: "MFC-EN029", rarity: "Rare", quantity: 1, paid: 2.31, value: 2.72 },
  { id: 74, name: "Vile Germs", setCode: "LOD-EN065", rarity: "Super Rare", quantity: 2, paid: 13.27, value: 14.09 },
  { id: 75, name: "Black Pendant", setCode: "EXFO-EN091", rarity: "Super Rare", quantity: 1, paid: 4.91, value: 5.63 },
  { id: 76, name: "Silver Bow and Arrow", setCode: "BOSH-EN120", rarity: "Secret Rare", quantity: 3, paid: 27.87, value: 33.16 },
  { id: 77, name: "Horn of Light", setCode: "MACR-EN093", rarity: "Rare", quantity: 1, paid: 1.36, value: 1.49 },
  { id: 78, name: "Horn of the Unicorn", setCode: "CYHO-EN054", rarity: "Ultra Rare", quantity: 1, paid: 9.78, value: 15.33 },
  { id: 79, name: "Jinzo", setCode: "TDGS-EN013", rarity: "Common", quantity: 2, paid: 0.49, value: 0.64 },
  { id: 80, name: "Buster Blader", setCode: "PGD-EN118", rarity: "Common", quantity: 1, paid: 0.82, value: 0.96 },
  { id: 81, name: "Black Luster Soldier", setCode: "MACR-EN120", rarity: "Common", quantity: 1, paid: 0.28, value: 0.40 },
  { id: 82, name: "Magician of Black Chaos", setCode: "INOV-EN082", rarity: "Rare", quantity: 1, paid: 2.15, value: 2.68 },
  { id: 83, name: "Relinquished", setCode: "LON-EN110", rarity: "Common", quantity: 2, paid: 0.84, value: 1.03 },
  { id: 84, name: "Thousand-Eyes Restrict", setCode: "PHNI-EN103", rarity: "Rare", quantity: 1, paid: 1.12, value: 1.32 },
  { id: 85, name: "Dark Necrofear", setCode: "FOTB-EN036", rarity: "Ultra Rare", quantity: 1, paid: 18.75, value: 22.14 },
  { id: 86, name: "Dark Ruler Ha Des", setCode: "DANE-EN058", rarity: "Super Rare", quantity: 2, paid: 6.67, value: 8.96 },
  { id: 87, name: "Guardian Sphinx", setCode: "DUNE-EN105", rarity: "Super Rare", quantity: 2, paid: 7.59, value: 10.98 },
  { id: 88, name: "Barrel Dragon", setCode: "SOVR-EN061", rarity: "Super Rare", quantity: 1, paid: 10.45, value: 13.09 },
  { id: 89, name: "Machine King", setCode: "ROTD-EN107", rarity: "Ultra Rare", quantity: 1, paid: 23.92, value: 34.74 },
  { id: 90, name: "Perfectly Ultimate Great Moth", setCode: "TSHD-EN073", rarity: "Ultra Rare", quantity: 2, paid: 19.11, value: 23.42 },
  { id: 91, name: "Gate Guardian", setCode: "JOTL-EN032", rarity: "Super Rare", quantity: 3, paid: 9.28, value: 12.04 },
  { id: 92, name: "Kazejin", setCode: "CSOC-EN049", rarity: "Ultra Rare", quantity: 1, paid: 15.81, value: 29.06 },
  { id: 93, name: "Suijin", setCode: "REDU-EN063", rarity: "Common", quantity: 2, paid: 0.62, value: 1.19 },
  { id: 94, name: "Sanga of the Thunder", setCode: "COTD-EN055", rarity: "Ultra Rare", quantity: 1, paid: 9.61, value: 10.52 },
  { id: 95, name: "Blue-Eyes Ultimate Dragon", setCode: "RATE-EN057", rarity: "Common", quantity: 1, paid: 0.28, value: 0.40 },
  { id: 96, name: "Master of Dragon Soldier", setCode: "CYHO-EN051", rarity: "Super Rare", quantity: 2, paid: 7.66, value: 9.55 },
  { id: 97, name: "Five-Headed Dragon", setCode: "IGAS-EN050", rarity: "Ultra Rare", quantity: 1, paid: 15.17, value: 17.01 },
  { id: 98, name: "Dragon Master Knight", setCode: "CYAC-EN030", rarity: "Common", quantity: 1, paid: 0.47, value: 0.56 },
  { id: 99, name: "Black Skull Dragon", setCode: "CRV-EN054", rarity: "Rare", quantity: 1, paid: 2.66, value: 3.20 },
  { id: 100, name: "Meteor Black Dragon", setCode: "CYAC-EN094", rarity: "Ultimate Rare", quantity: 1, paid: 73.26, value: 85.03 },
  { id: 101, name: "Twin-Headed Thunder Dragon", setCode: "LOB-EN018", rarity: "Ultra Rare", quantity: 3, paid: 19.86, value: 24.28 },
  { id: 102, name: "Rabid Horseman", setCode: "DABL-EN068", rarity: "Super Rare", quantity: 1, paid: 10.58, value: 11.89 },
  { id: 103, name: "Punished Eagle", setCode: "ABPF-EN019", rarity: "Ultra Rare", quantity: 1, paid: 8.51, value: 13.03 },
  { id: 104, name: "Skull Knight", setCode: "TDGS-EN039", rarity: "Common", quantity: 1, paid: 0.38, value: 0.47 },
  { id: 105, name: "Zoa", setCode: "DANE-EN097", rarity: "Super Rare", quantity: 1, paid: 4.16, value: 7.27 },
  { id: 106, name: "Metalzoa", setCode: "PGD-EN042", rarity: "Common", quantity: 3, paid: 0.31, value: 0.50 },
  { id: 107, name: "Harpie Lady", setCode: "JOTL-EN054", rarity: "Super Rare", quantity: 1, paid: 9.38, value: 13.97 },
  { id: 108, name: "Harpie's Pet Dragon", setCode: "NECH-EN079", rarity: "Rare", quantity: 3, paid: 3.52, value: 4.50 },
  { id: 109, name: "Cyber Harpie Lady", setCode: "ANPR-EN077", rarity: "Starlight Rare", quantity: 1, paid: 295.58, value: 338.66 },
  { id: 110, name: "Elegant Egotist", setCode: "PHHY-EN094", rarity: "Ultra Rare", quantity: 1, paid: 9.50, value: 12.55 },
  { id: 111, name: "Harpie's Feather Duster", setCode: "REDU-EN118", rarity: "Common", quantity: 2, paid: 0.89, value: 0.96 },
  { id: 112, name: "Amazoness Swords Woman", setCode: "SHVI-EN027", rarity: "Common", quantity: 1, paid: 0.44, value: 0.70 },
];

// Card art loads directly from YGOPRODeck (remote-first). There is no
// local images/ folder in the repo, so trying one first only 404s on
// the live site; if remote art fails, the styled placeholder shows.
const IMG_MAP = {"Blue-Eyes White Dragon": "https://images.ygoprodeck.com/images/cards_small/89631139.jpg", "Injection Fairy Lily": "https://images.ygoprodeck.com/images/cards_small/79575620.jpg", "Helpoemer": "https://images.ygoprodeck.com/images/cards_small/76052811.jpg", "Tyrant Dragon": "https://images.ygoprodeck.com/images/cards_small/94568601.jpg", "Dark Magician": "https://images.ygoprodeck.com/images/cards_small/46986414.jpg", "Dark Magician Girl": "https://images.ygoprodeck.com/images/cards_small/38033121.jpg", "Red-Eyes Black Dragon": "https://images.ygoprodeck.com/images/cards_small/74677422.jpg", "Exodia the Forbidden One": "https://images.ygoprodeck.com/images/cards_small/33396948.jpg", "Ash Blossom & Joyous Spring": "https://images.ygoprodeck.com/images/cards_small/14558127.jpg", "Monster Reborn": "https://images.ygoprodeck.com/images/cards_small/83764719.jpg", "Pot of Greed": "https://images.ygoprodeck.com/images/cards_small/55144522.jpg", "Kuriboh": "https://images.ygoprodeck.com/images/cards_small/40640057.jpg", "Summoned Skull": "https://images.ygoprodeck.com/images/cards_small/70781052.jpg", "Celtic Guardian": "https://images.ygoprodeck.com/images/cards_small/91152256.jpg", "Gaia The Fierce Knight": "https://images.ygoprodeck.com/images/cards_small/6368038.jpg", "Curse of Dragon": "https://images.ygoprodeck.com/images/cards_small/28279543.jpg", "Mystical Elf": "https://images.ygoprodeck.com/images/cards_small/15025844.jpg", "Feral Imp": "https://images.ygoprodeck.com/images/cards_small/41392891.jpg", "Giant Soldier of Stone": "https://images.ygoprodeck.com/images/cards_small/13039848.jpg", "Beaver Warrior": "https://images.ygoprodeck.com/images/cards_small/32452818.jpg", "Silver Fang": "https://images.ygoprodeck.com/images/cards_small/90357090.jpg", "Mammoth Graveyard": "https://images.ygoprodeck.com/images/cards_small/40374923.jpg", "Great White": "https://images.ygoprodeck.com/images/cards_small/13429800.jpg", "Doma The Angel of Silence": "https://images.ygoprodeck.com/images/cards_small/16972957.jpg", "Ancient Elf": "https://images.ygoprodeck.com/images/cards_small/93221206.jpg", "Dragon Zombie": "https://images.ygoprodeck.com/images/cards_small/66672569.jpg", "Clown Zombie": "https://images.ygoprodeck.com/images/cards_small/92667214.jpg", "Armored Lizard": "https://images.ygoprodeck.com/images/cards_small/15480588.jpg", "Tiger Axe": "https://images.ygoprodeck.com/images/cards_small/49791927.jpg", "Griffore": "https://images.ygoprodeck.com/images/cards_small/53829412.jpg", "Torike": "https://images.ygoprodeck.com/images/cards_small/80813021.jpg", "Saggi the Dark Clown": "https://images.ygoprodeck.com/images/cards_small/66602787.jpg", "Dragon Piper": "https://images.ygoprodeck.com/images/cards_small/55763552.jpg", "Illusionist Faceless Mage": "https://images.ygoprodeck.com/images/cards_small/28546905.jpg", "Karbonala Warrior": "https://images.ygoprodeck.com/images/cards_small/54541900.jpg", "Rogue Doll": "https://images.ygoprodeck.com/images/cards_small/91939608.jpg", "Oscillo Hero": "https://images.ygoprodeck.com/images/cards_small/82065276.jpg", "Griggle": "https://images.ygoprodeck.com/images/cards_small/95744531.jpg", "Bone Mouse": "https://images.ygoprodeck.com/images/cards_small/21239280.jpg", "Dark Gray": "https://images.ygoprodeck.com/images/cards_small/9159938.jpg", "White Magical Hat": "https://images.ygoprodeck.com/images/cards_small/15150365.jpg", "Cannon Soldier": "https://images.ygoprodeck.com/images/cards_small/11384280.jpg", "Castle of Dark Illusions": "https://images.ygoprodeck.com/images/cards_small/62121.jpg", "Man-Eater Bug": "https://images.ygoprodeck.com/images/cards_small/54652250.jpg", "Trap Hole": "https://images.ygoprodeck.com/images/cards_small/4206964.jpg", "Two-Pronged Attack": "https://images.ygoprodeck.com/images/cards_small/83887306.jpg", "De-Spell": "https://images.ygoprodeck.com/images/cards_small/19159413.jpg", "Remove Trap": "https://images.ygoprodeck.com/images/cards_small/51482758.jpg", "Dark Hole": "https://images.ygoprodeck.com/images/cards_small/53129443.jpg", "Raigeki": "https://images.ygoprodeck.com/images/cards_small/12580477.jpg", "Change of Heart": "https://images.ygoprodeck.com/images/cards_small/4031928.jpg", "Swords of Revealing Light": "https://images.ygoprodeck.com/images/cards_small/72302403.jpg", "Mirror Force": "https://images.ygoprodeck.com/images/cards_small/44095762.jpg", "Magic Jammer": "https://images.ygoprodeck.com/images/cards_small/77414722.jpg", "Seven Tools of the Bandit": "https://images.ygoprodeck.com/images/cards_small/3819470.jpg", "Horn of Heaven": "https://images.ygoprodeck.com/images/cards_small/98069388.jpg", "Tribute to the Doomed": "https://images.ygoprodeck.com/images/cards_small/79759861.jpg", "Soul Exchange": "https://images.ygoprodeck.com/images/cards_small/68005187.jpg", "Card Destruction": "https://images.ygoprodeck.com/images/cards_small/72892473.jpg", "Last Will": "https://images.ygoprodeck.com/images/cards_small/85602018.jpg", "Waboku": "https://images.ygoprodeck.com/images/cards_small/12607053.jpg", "Reinforcements": "https://images.ygoprodeck.com/images/cards_small/17814387.jpg", "Stim-Pack": "https://images.ygoprodeck.com/images/cards_small/83225447.jpg", "Malevolent Nuzzler": "https://images.ygoprodeck.com/images/cards_small/99597615.jpg", "Violet Crystal": "https://images.ygoprodeck.com/images/cards_small/15052462.jpg", "Book of Secret Arts": "https://images.ygoprodeck.com/images/cards_small/91595718.jpg", "Dragon Treasure": "https://images.ygoprodeck.com/images/cards_small/1435851.jpg", "Laser Cannon Armor": "https://images.ygoprodeck.com/images/cards_small/77007920.jpg", "Insect Armor with Laser Cannon": "https://images.ygoprodeck.com/images/cards_small/3492538.jpg", "Elf's Light": "https://images.ygoprodeck.com/images/cards_small/39897277.jpg", "Beast Fangs": "https://images.ygoprodeck.com/images/cards_small/46009906.jpg", "Steel Shell": "https://images.ygoprodeck.com/images/cards_small/2370081.jpg", "Vile Germs": "https://images.ygoprodeck.com/images/cards_small/39774685.jpg", "Black Pendant": "https://images.ygoprodeck.com/images/cards_small/65169794.jpg", "Silver Bow and Arrow": "https://images.ygoprodeck.com/images/cards_small/1557499.jpg", "Horn of Light": "https://images.ygoprodeck.com/images/cards_small/38552107.jpg", "Horn of the Unicorn": "https://images.ygoprodeck.com/images/cards_small/64047146.jpg", "Jinzo": "https://images.ygoprodeck.com/images/cards_small/77585513.jpg", "Buster Blader": "https://images.ygoprodeck.com/images/cards_small/78193831.jpg", "Black Luster Soldier": "https://images.ygoprodeck.com/images/cards_small/5405694.jpg", "Magician of Black Chaos": "https://images.ygoprodeck.com/images/cards_small/30208479.jpg", "Relinquished": "https://images.ygoprodeck.com/images/cards_small/64631466.jpg", "Thousand-Eyes Restrict": "https://images.ygoprodeck.com/images/cards_small/63519819.jpg", "Dark Necrofear": "https://images.ygoprodeck.com/images/cards_small/31829185.jpg", "Dark Ruler Ha Des": "https://images.ygoprodeck.com/images/cards_small/53982768.jpg", "Guardian Sphinx": "https://images.ygoprodeck.com/images/cards_small/40659562.jpg", "Barrel Dragon": "https://images.ygoprodeck.com/images/cards_small/81480461.jpg", "Machine King": "https://images.ygoprodeck.com/images/cards_small/46700124.jpg", "Perfectly Ultimate Great Moth": "https://images.ygoprodeck.com/images/cards_small/48579379.jpg", "Gate Guardian": "https://images.ygoprodeck.com/images/cards_small/25833572.jpg", "Kazejin": "https://images.ygoprodeck.com/images/cards_small/62340868.jpg", "Suijin": "https://images.ygoprodeck.com/images/cards_small/98434877.jpg", "Sanga of the Thunder": "https://images.ygoprodeck.com/images/cards_small/25955164.jpg", "Blue-Eyes Ultimate Dragon": "https://images.ygoprodeck.com/images/cards_small/23995346.jpg", "Five-Headed Dragon": "https://images.ygoprodeck.com/images/cards_small/99267150.jpg", "Dragon Master Knight": "https://images.ygoprodeck.com/images/cards_small/62873545.jpg", "Black Skull Dragon": "https://images.ygoprodeck.com/images/cards_small/11901678.jpg", "Meteor Black Dragon": "https://images.ygoprodeck.com/images/cards_small/90660762.jpg", "Twin-Headed Thunder Dragon": "https://images.ygoprodeck.com/images/cards_small/54752875.jpg", "Rabid Horseman": "https://images.ygoprodeck.com/images/cards_small/94905343.jpg", "Punished Eagle": "https://images.ygoprodeck.com/images/cards_small/74703140.jpg", "Skull Knight": "https://images.ygoprodeck.com/images/cards_small/2504891.jpg", "Zoa": "https://images.ygoprodeck.com/images/cards_small/24311372.jpg", "Metalzoa": "https://images.ygoprodeck.com/images/cards_small/50705071.jpg", "Harpie Lady": "https://images.ygoprodeck.com/images/cards_small/76812113.jpg", "Harpie's Pet Dragon": "https://images.ygoprodeck.com/images/cards_small/52040216.jpg", "Cyber Harpie Lady": "https://images.ygoprodeck.com/images/cards_small/80316585.jpg", "Elegant Egotist": "https://images.ygoprodeck.com/images/cards_small/90219263.jpg", "Harpie's Feather Duster": "https://images.ygoprodeck.com/images/cards_small/18144507.jpg", "Amazoness Swords Woman": "https://images.ygoprodeck.com/images/cards_small/94004268.jpg", "Master of Dragon Soldier": "https://images.ygoprodeck.com/images/cards_small/62873545.jpg", "Winged Dragon Guardian of the Fortress": "https://images.ygoprodeck.com/images/cards_small/87796900.jpg", "Winged Dragon, Guardian of the Fortress #1": "https://images.ygoprodeck.com/images/cards_small/87796900.jpg", "The Winged Dragon of Ra - Sphere Mode": "https://images.ygoprodeck.com/images/cards_small/10000080.jpg"};
// "Master of Dragon Soldier" is the anime/video-game name for Dragon
// Master Knight (62873545); the Winged Dragon's printed name is
// "Winged Dragon, Guardian of the Fortress #1".
// Names YGOPRODeck indexes under a different printed name.
const NAME_ALIASES = {
  "Master of Dragon Soldier": "Dragon Master Knight",
  "Winged Dragon Guardian of the Fortress": "Winged Dragon, Guardian of the Fortress #1",
};

const BANLIST = {
  "Pot of Greed": "Forbidden",
  "Graceful Charity": "Forbidden",
  "Monster Reborn": "Limited",
  "Change of Heart": "Limited",
  "Raigeki": "Limited",
  "Dark Hole": "Limited",
  "Harpie's Feather Duster": "Limited",
  "Card Destruction": "Limited",
};
const RARITIES = [
  "Common", "Rare", "Super Rare", "Ultra Rare", "Secret Rare",
  "Ultimate Rare", "Ghost Rare", "Starlight Rare",
  "Quarter Century Secret Rare", "Collector's Rare", "Other",
];
const KEYS = {
  cards: "yugioh-collection-v3",   // [{id,name,setCode,rarity,quantity,paid,value,...}]
  deck: "ygo-deck",                // ["Card Name", ...] one entry per copy
  wishlist: "ygo-wishlist",        // [{name, price}]
  history: "ygo-value-history",    // [{date, value, sample?}]
  imgCache: "ygo-img-cache",       // {cardName: imageUrl}
  prefs: "ygo-ui-prefs",           // {view, sort, tab}
  banlist: "ygo-banlist-v1",       // {format:"tcg", fetchedAt, entries:{imgKey:status}}
  apiCache: "ygo-api-cache-v1",    // {queryKey:{at,data}} search/price, 2-day TTL, LRU ~200
};

/* ---------- 2. Utilities (pure, unit-testable) ---------- */
const cleanName = (n) => String(n || "").replace(/\s*\[.*?\]\s*/g, "").trim();
const slug = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const num = (v) => { const n = Number(String(v ?? "").replace(/[$,]/g, "")); return Number.isFinite(n) ? n : 0; };
const moneyFmt = typeof Intl !== "undefined"
  ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }) : null;
const money = (n) => moneyFmt ? moneyFmt.format(Number(n) || 0) : `$${(Number(n) || 0).toFixed(2)}`;
const signedMoney = (n) => `${n >= 0 ? "+" : "−"}${money(Math.abs(n))}`;
const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

function escapeHtml(text) {
  return String(text ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

const totalValue = (c) => num(c.value) * Math.max(0, num(c.quantity));
const totalPaid = (c) => num(c.paid) * Math.max(0, num(c.quantity));
const hasPaid = (c) => num(c.paid) > 0;
const gain = (c) => totalValue(c) - totalPaid(c);
const gainPct = (c) => (hasPaid(c) ? (gain(c) / totalPaid(c)) * 100 : null);
/* Banlist entries are keyed by imgKey (lowercase, dash/apostrophe
   variants folded) so "Harpie’s Feather Duster", bracketed suffixes
   and NAME_ALIASES all resolve. banStatus/deckReport accept any
   banlist map (display-name or normalized keys) and stay pure. */
const BAN_STATUSES = ["Forbidden", "Limited", "Semi-Limited"];
const BANLIST_TTL_MS = 7 * 24 * 60 * 60 * 1000;
function normalizeBanlistEntries(raw) {
  const out = {};
  if (!raw || typeof raw !== "object") return out;
  for (const [name, status] of Object.entries(raw)) {
    if (BAN_STATUSES.includes(status) && name) out[imgKey(name)] = status;
  }
  // Alias keys: if the canonical name is listed, its alias resolves too.
  for (const [alias, canonical] of Object.entries(NAME_ALIASES)) {
    const st = out[imgKey(canonical)];
    if (st && !out[imgKey(alias)]) out[imgKey(alias)] = st;
  }
  return out;
}
function banStatus(name, banlist = BANLIST) {
  if (!banlist || typeof banlist !== "object") return null;
  return banlist[cleanName(name)]
    || banlist[imgKey(name)]
    || banlist[imgKey(NAME_ALIASES[cleanName(name)] || "")]
    || null;
}
/** YGOPRODeck cardinfo.php?banlist=tcg payload -> normalized entries. */
function parseBanlistResponse(json) {
  const out = {};
  for (const card of Array.isArray(json?.data) ? json.data : []) {
    const status = card?.banlist_info?.ban_tcg;
    if (card?.name && BAN_STATUSES.includes(status)) out[imgKey(card.name)] = status;
  }
  return normalizeBanlistEntries(out);
}
/** Validate a cached/snapshot banlist object; null if unusable. */
function validateBanlistRecord(record, now = Date.now()) {
  if (!record || typeof record !== "object" || record.format !== "tcg") return null;
  const entries = normalizeBanlistEntries(record.entries);
  const at = Date.parse(record.fetchedAt || record.generatedAt || "");
  if (!Object.keys(entries).length || !Number.isFinite(at)) return null;
  return { entries, fetchedAt: new Date(at).toISOString(),
           fresh: now - at >= 0 && now - at < BANLIST_TTL_MS };
}
/** Priority: fresh cache > stale cache > bundled snapshot > hardcoded 8. */
function resolveBanlist({ cache = null, snapshot = null, now = Date.now() } = {}) {
  const c = validateBanlistRecord(cache, now);
  if (c) return { ...c, source: c.fresh ? "YGOPRODeck API (cached)" : "YGOPRODeck API (stale cache)",
                  full: true, stale: !c.fresh };
  const snap = validateBanlistRecord(snapshot, now);
  if (snap) return { ...snap, source: "bundled snapshot", full: true, stale: true };
  return { entries: normalizeBanlistEntries(BANLIST), fetchedAt: null,
           source: "hardcoded fallback (8 cards)", full: false, stale: true, fresh: false };
}

/* ---------- YGOPRODeck search / price helpers (pure) ----------
   Price honesty: a printing's set_price is the value source.
   "0.00"/missing/invalid means NO price (null), never $0. The
   card-level tcgplayer_price is the cheapest reprint and is only
   ever used as a labeled fallback. */
const API_CACHE_TTL_MS = 2 * 24 * 60 * 60 * 1000;
const API_CACHE_CAP = 200;
function parsePrice(v) {
  if (v == null || v === "") return null;
  const n = Number(String(v).replace(/[$,]/g, ""));
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : null;
}
const cheapestReprintPrice = (apiCard) =>
  parsePrice(apiCard?.card_prices?.[0]?.tcgplayer_price);
function printingOptions(apiCard) {
  const sets = Array.isArray(apiCard?.card_sets) ? apiCard.card_sets : [];
  return sets.filter((x) => x && (x.set_code || x.set_name)).map((x) => ({
    setCode: String(x.set_code || "").trim().toUpperCase(),
    setName: String(x.set_name || "").trim(),
    rarity: String(x.set_rarity || "").trim(),
    price: parsePrice(x.set_price),
  }));
}
/** Form prefill for a chosen printing. value is null when no honest
 *  price exists — the user types their own instead of a fake $0. */
function prefillFromPrinting(apiCard, printing) {
  const base = { name: String(apiCard?.name || "").trim(),
                 setCode: printing?.setCode || "", rarity: printing?.rarity || "",
                 value: null, valueSource: "" };
  if (printing?.price != null) {
    base.value = printing.price;
    base.valueSource = `YGOPRODeck set price (${printing.setCode || printing.setName})`;
  } else {
    const fallback = cheapestReprintPrice(apiCard);
    if (fallback != null) {
      base.value = fallback;
      base.valueSource = "YGOPRODeck cheapest-reprint price (tcgplayer_price) — may not match this printing";
    }
  }
  return base;
}
function normalizeSearchResults(json, limit = 20) {
  return (Array.isArray(json?.data) ? json.data : [])
    .filter((c) => c && c.name)
    .slice(0, limit)
    .map((c) => ({ id: c.id ?? null, name: String(c.name),
      type: String(c.type || ""), image: c.card_images?.[0]?.image_url_small || "",
      raw: c }));
}
/* API response cache: {key:{at,data}}, 2-day TTL, LRU-capped.
   Pure: get returns {data, cache} with the entry touched to newest. */
function apiCacheGet(cache, key, now = Date.now()) {
  const c = cache && typeof cache === "object" ? { ...cache } : {};
  const hit = c[key];
  if (!hit || !Number.isFinite(hit.at) || now - hit.at >= API_CACHE_TTL_MS || now < hit.at) {
    delete c[key];
    return { data: null, cache: c };
  }
  delete c[key]; c[key] = hit;   // touch: most-recently-used last
  return { data: hit.data, cache: c };
}
function apiCachePut(cache, key, data, now = Date.now(), cap = API_CACHE_CAP) {
  const c = cache && typeof cache === "object" ? { ...cache } : {};
  delete c[key];
  c[key] = { at: now, data };
  const keys = Object.keys(c);
  for (const k of keys.slice(0, Math.max(0, keys.length - cap))) delete c[k];
  return c;
}

/* ---------- Price refresh (pure) ----------
   Opt-in only, never a silent overwrite: buildPriceDiffs proposes,
   the user applies all or per-card, applyPriceDiffs stamps
   valueUpdatedAt + valueSource. Same price honesty as search:
   matching printing's set_price first, labeled cheapest-reprint
   fallback second, no price = no proposal. */
function priceForCard(card, apiCard) {
  if (!apiCard) return null;
  const code = String(card?.setCode || "").trim().toUpperCase();
  const printings = printingOptions(apiCard);
  const match = code ? printings.find((pr) => pr.setCode === code) : null;
  if (match?.price != null) {
    return { price: match.price, source: `YGOPRODeck set price (${match.setCode})` };
  }
  const fallback = cheapestReprintPrice(apiCard);
  if (fallback != null) {
    return { price: fallback,
      source: match
        ? "YGOPRODeck cheapest-reprint price (tcgplayer_price) — this printing has no set price"
        : "YGOPRODeck cheapest-reprint price (tcgplayer_price) — no matching printing found" };
  }
  return null;
}
/** apiByKey: {imgKey(cardName): apiCard}. Only real changes proposed. */
function buildPriceDiffs(cards, apiByKey) {
  const diffs = [], noPrice = [];
  for (const card of cards) {
    const apiCard = apiByKey?.[imgKey(NAME_ALIASES[cleanName(card.name)] || card.name)]
      || apiByKey?.[imgKey(card.name)] || null;
    const found = priceForCard(card, apiCard);
    if (!found) { noPrice.push(card.id); continue; }
    if (Math.abs(found.price - num(card.value)) < 0.005) continue;
    diffs.push({ id: card.id, name: card.name, setCode: card.setCode || "",
                 oldValue: num(card.value), newValue: found.price, source: found.source });
  }
  return { diffs, noPrice };
}
/** ids=null applies every diff; otherwise only the listed card ids. */
function applyPriceDiffs(cards, diffs, ids = null, nowISO = new Date().toISOString()) {
  const wanted = ids == null ? null : new Set(ids.map(Number));
  const byId = new Map(diffs.filter((d) => !wanted || wanted.has(Number(d.id)))
                          .map((d) => [Number(d.id), d]));
  return cards.map((card) => {
    const d = byId.get(Number(card.id));
    return d ? { ...card, value: d.newValue, valueUpdatedAt: nowISO, valueSource: d.source }
             : card;
  });
}

/** Collection totals. Gain/return only count cards with a known cost
 *  basis (paid > 0), so cards with unknown cost don't fake a profit. */
function collectionTotals(cards) {
  const t = { value: 0, paidKnown: 0, valueKnown: 0, copies: 0, unique: cards.length,
              tradeValue: 0, saleValue: 0, unknownCost: 0 };
  for (const c of cards) {
    t.value += totalValue(c);
    t.copies += Math.max(0, num(c.quantity));
    if (hasPaid(c)) { t.paidKnown += totalPaid(c); t.valueKnown += totalValue(c); }
    else t.unknownCost += 1;
    if (c.forTrade) t.tradeValue += totalValue(c);
    if (c.forSale) t.saleValue += totalValue(c);
  }
  t.gainKnown = t.valueKnown - t.paidKnown;
  t.returnPct = t.paidKnown ? (t.gainKnown / t.paidKnown) * 100 : null;
  t.avgPerCopy = t.copies ? t.value / t.copies : 0;
  return t;
}

/** Deck legality + banlist violations from a list of card names. */
function deckReport(deck, banlist = BANLIST) {
  const counts = {};
  deck.forEach((n) => { counts[n] = (counts[n] || 0) + 1; });
  const violations = [];
  for (const [name, count] of Object.entries(counts)) {
    const status = banStatus(name, banlist);
    if (status === "Forbidden") violations.push(`${name} is Forbidden`);
    else if (status === "Limited" && count > 1) violations.push(`${name} is Limited (max 1, deck has ${count})`);
    else if (status === "Semi-Limited" && count > 2) violations.push(`${name} is Semi-Limited (max 2, deck has ${count})`);
    else if (count > 3) violations.push(`${name} exceeds 3 copies (${count})`);
  }
  return {
    counts, total: deck.length, unique: Object.keys(counts).length, violations,
    legalSize: deck.length >= 40 && deck.length <= 60,
  };
}

/** Minimal RFC-4180-style CSV parser: quoted cells, embedded commas,
 *  doubled quotes and newlines inside quotes all survive. */
function parseCSV(text) {
  const rows = []; let row = [], cell = "", quoted = false;
  const s = String(text || "").replace(/^\uFEFF/, "");
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (quoted) {
      if (ch === '"' && s[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && s[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.some((c) => c.trim() !== "")) rows.push(row);
      row = [];
    } else cell += ch;
  }
  row.push(cell);
  if (row.some((c) => c.trim() !== "")) rows.push(row);
  return rows;
}

const csvCell = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;
const truthy = (v) => /^(yes|true|1|y)$/i.test(String(v || "").trim());

/* ---------- 3. Store ---------- */
const storage = (() => {
  try { return typeof window !== "undefined" ? window.localStorage : null; }
  catch { return null; }
})();
const store = {
  get(key, fallback) {
    try { const raw = storage?.getItem(key); return raw == null ? fallback : JSON.parse(raw); }
    catch { return fallback; }
  },
  /** Returns true only if the write actually landed. On failure the
   *  app keeps running in memory, but the user is warned (see
   *  showStorageWarning) instead of silently losing data on reload. */
  set(key, value) {
    try {
      if (!storage) throw new Error("localStorage unavailable");
      storage.setItem(key, JSON.stringify(value));
      return true;
    } catch { showStorageWarning(); return false; }
  },
};

/** Persistent, dismissible warning shown whenever a save fails
 *  (quota full, private mode, blocked storage). Dismissing hides it
 *  until the next failed write, which shows it again. The Export CSV
 *  button in the banner is wired in bindEvents. No-op without a DOM
 *  (Node tests), where store.set still reports failure via its return. */
function showStorageWarning() {
  if (typeof document === "undefined") return;
  const el = document.getElementById("storage-warning");
  if (el) el.hidden = false;
}

let idCounter = 0;
function normalizeCard(raw, fallbackId) {
  const c = raw && typeof raw === "object" ? raw : {};
  return {
    id: Number.isFinite(Number(c.id)) && Number(c.id) > 0 ? Number(c.id) : fallbackId,
    name: String(c.name || "Unnamed card").trim() || "Unnamed card",
    setCode: String(c.setCode || "").trim().toUpperCase(),
    rarity: String(c.rarity || "Common").trim() || "Common",
    quantity: Math.max(1, Math.round(num(c.quantity)) || 1),
    paid: Math.max(0, num(c.paid)),
    value: Math.max(0, num(c.value)),
    condition: String(c.condition || ""),
    edition: String(c.edition || ""),
    forTrade: Boolean(c.forTrade),
    forSale: Boolean(c.forSale),
    notes: String(c.notes || ""),
    valueUpdatedAt: String(c.valueUpdatedAt || ""),
    valueSource: String(c.valueSource || ""),
  };
}
function normalizeCards(list) {
  const seen = new Set();
  return list.map((raw, i) => {
    const c = normalizeCard(raw, i + 1);
    while (seen.has(c.id)) c.id += 1;   // repair duplicate ids from old imports
    seen.add(c.id);
    return c;
  });
}

const normalizeDeck = (list) =>
  Array.isArray(list) ? list.filter((n) => typeof n === "string" && n.trim()).map((n) => n.trim()) : [];
const normalizeWishlist = (list) => Array.isArray(list)
  ? list.filter((x) => x && typeof x === "object" && String(x.name || "").trim())
        .map((x) => ({ name: String(x.name).trim(), price: Math.max(0, num(x.price)) }))
  : [];
/** Value-history points: [{date:"YYYY-MM-DD", value, sample?}]. */
function normalizeHistory(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((h) => h && typeof h === "object" && /^\d{4}-\d{2}-\d{2}$/.test(String(h.date || ""))
                   && Number.isFinite(Number(h.value)))
    .map((h) => {
      const point = { date: String(h.date), value: Number(h.value) };
      if (h.sample) point.sample = true;
      return point;
    });
}
function normalizePrefs(raw) {
  const prefs = Object.assign({ view: "table", sort: "value-desc", tab: "dashboard" },
    raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {});
  if (typeof prefs.view !== "string" || !prefs.view) prefs.view = "table";
  if (typeof prefs.sort !== "string" || !prefs.sort) prefs.sort = "value-desc";
  if (typeof prefs.tab !== "string" || !prefs.tab) prefs.tab = "dashboard";
  return prefs;
}

/* ---------- Backup / restore (pure) ----------
   Envelope: {app:"pyros-collection", schemaVersion:1, exportedAt,
   data:{cards, deck, wishlist, history, prefs}}. Only user-owned
   storage is exported (KEYS.cards/deck/wishlist/history/prefs,
   parsed). Regenerable caches are excluded and never restored:
   ygo-img-cache, ygo-banlist-v1, ygo-api-cache-v1 — they rebuild
   themselves from YGOPRODeck, so carrying them would only bloat
   the file and risk restoring stale prices/banlist data.
   buildBackup accepts a state-like object ({cards, deck, ...}),
   a storage-keyed map ({[KEYS.cards]: [...], ...}), or an
   envelope; parseBackup also accepts storage-keyed `data`. */
const BACKUP_APP = "pyros-collection";
const BACKUP_LEGACY_APPS = ["red-eyes-vault"]; // pre-rename backups still import
const BACKUP_SCHEMA_VERSION = 1;
const BACKUP_INCLUDED_KEYS = [KEYS.cards, KEYS.deck, KEYS.wishlist, KEYS.history, KEYS.prefs];
const BACKUP_EXCLUDED_KEYS = [KEYS.imgCache, KEYS.banlist, KEYS.apiCache];
const BACKUP_FIELDS = ["cards", "deck", "wishlist", "history", "prefs"];

function backupFieldSource(input) {
  const src = input && typeof input === "object" && !Array.isArray(input) ? input : {};
  // Envelope (or {data:{...}}) unwraps to its data payload.
  const data = src.data && typeof src.data === "object" && !Array.isArray(src.data)
    && (src.app !== undefined || src.schemaVersion !== undefined
        || BACKUP_FIELDS.some((f) => f in src.data)
        || BACKUP_INCLUDED_KEYS.some((k) => k in src.data))
    ? src.data : src;
  const pick = (field) => field in data ? data[field] : data[KEYS[field]];
  return Object.fromEntries(BACKUP_FIELDS.map((f) => [f, pick(f)]));
}
/** Normalize a state-like / storage-keyed object to backup `data`. */
function normalizeBackupData(input) {
  const raw = backupFieldSource(input);
  return {
    cards: normalizeCards(Array.isArray(raw.cards) ? raw.cards : []),
    deck: normalizeDeck(raw.deck),
    wishlist: normalizeWishlist(raw.wishlist),
    history: normalizeHistory(raw.history),
    prefs: normalizePrefs(raw.prefs),
  };
}
function buildBackup(input, now = new Date()) {
  const at = now instanceof Date ? now : new Date(now);
  return {
    app: BACKUP_APP,
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: Number.isFinite(at.getTime()) ? at.toISOString() : new Date().toISOString(),
    data: normalizeBackupData(input),
  };
}
function backupPreview(data, exportedAt = null) {
  const dates = data.history.map((h) => h.date).sort();
  return {
    cards: data.cards.length,
    copies: data.cards.reduce((s, c) => s + c.quantity, 0),
    deck: data.deck.length,
    deckUnique: new Set(data.deck).size,
    wishlist: data.wishlist.length,
    history: data.history.length,
    totalValue: collectionTotals(data.cards).value,
    exportedAt: exportedAt || null,
    dateRange: dates.length ? { from: dates[0], to: dates[dates.length - 1] } : null,
  };
}
/** Validate + normalize a backup (JSON string or parsed object).
 *  Returns {ok, errors, preview, data?}; on any error ok=false and
 *  no data is returned, so callers cannot half-apply a bad file. */
function parseBackup(json) {
  const fail = (errors) => ({ ok: false, errors, preview: null });
  let parsed = json;
  if (typeof json === "string") {
    try { parsed = JSON.parse(json.replace(/^\uFEFF/, "")); }
    catch { return fail(["That file is not valid JSON, so it is not a Pyros Collection backup."]); }
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return fail(["That file is not a Pyros Collection backup (expected a JSON object)."]);
  }
  const errors = [];
  if (parsed.app !== BACKUP_APP && !BACKUP_LEGACY_APPS.includes(parsed.app)) {
    errors.push(`Wrong app: this backup is for "${String(parsed.app ?? "unknown")}", not "${BACKUP_APP}". Nothing was imported.`);
  }
  if (!Number.isInteger(parsed.schemaVersion) || parsed.schemaVersion < 1) {
    errors.push("Missing or invalid schemaVersion in that backup. Nothing was imported.");
  } else if (parsed.schemaVersion > BACKUP_SCHEMA_VERSION) {
    errors.push(`That backup uses schema version ${parsed.schemaVersion}, newer than this app understands (version ${BACKUP_SCHEMA_VERSION}). Update Pyros Collection first. Nothing was imported.`);
  }
  if (!parsed.data || typeof parsed.data !== "object" || Array.isArray(parsed.data)) {
    errors.push("That backup has no data section. Nothing was imported.");
  }
  if (errors.length) return fail(errors);
  const raw = backupFieldSource(parsed);
  for (const field of ["cards", "deck", "wishlist", "history"]) {
    if (raw[field] !== undefined && !Array.isArray(raw[field])) {
      errors.push(`Backup field "${field}" should be a list. Nothing was imported.`);
    }
  }
  if (raw.prefs !== undefined
      && (!raw.prefs || typeof raw.prefs !== "object" || Array.isArray(raw.prefs))) {
    errors.push('Backup field "prefs" should be an object. Nothing was imported.');
  }
  if (errors.length) return fail(errors);
  const data = normalizeBackupData(parsed);
  const exportedAt = typeof parsed.exportedAt === "string" && parsed.exportedAt
    ? parsed.exportedAt : null;
  return { ok: true, errors: [], preview: backupPreview(data, exportedAt), data };
}
/** Merge incoming backup data into current data without duplicates:
 *  cards dedupe by id (current card wins, new ids are added), deck
 *  takes the larger copy count per name, wishlist unions by name,
 *  history unions by date (current point wins), prefs stay current.
 *  Pure: inputs are normalized copies, never mutated. */
function mergeBackupData(current, incoming) {
  const cur = normalizeBackupData(current);
  const inc = normalizeBackupData(incoming);
  const cardIds = new Set(cur.cards.map((c) => c.id));
  const addedCards = inc.cards.filter((c) => !cardIds.has(c.id));
  const deckCounts = {};
  for (const deck of [cur.deck, inc.deck]) {
    const counts = {};
    deck.forEach((n) => { counts[n] = (counts[n] || 0) + 1; });
    for (const [name, count] of Object.entries(counts)) {
      deckCounts[name] = Math.max(deckCounts[name] || 0, count);
    }
  }
  const deck = Object.entries(deckCounts)
    .flatMap(([name, count]) => Array(count).fill(name));
  const wishNames = new Set(cur.wishlist.map((w) => w.name.toLowerCase()));
  const addedWishlist = inc.wishlist.filter((w) => !wishNames.has(w.name.toLowerCase()));
  const historyByDate = new Map(inc.history.map((h) => [h.date, h]));
  cur.history.forEach((h) => historyByDate.set(h.date, h));   // current wins
  const history = [...historyByDate.values()].sort((a, b) => a.date.localeCompare(b.date));
  return {
    data: {
      cards: [...cur.cards, ...addedCards],
      deck,
      wishlist: [...cur.wishlist, ...addedWishlist],
      history,
      prefs: cur.prefs,
    },
    added: {
      cards: addedCards.length,
      skippedCards: inc.cards.length - addedCards.length,
      deck: Math.max(0, deck.length - cur.deck.length),
      wishlist: addedWishlist.length,
      history: Math.max(0, history.length - cur.history.length),
    },
  };
}

const state = {
  cards: (() => {
    const saved = store.get(KEYS.cards, null);
    // Respect a saved empty collection — deleting every card must not
    // resurrect the sample data on next load.
    return normalizeCards(Array.isArray(saved) ? saved : SAMPLE);
  })(),
  deck: normalizeDeck(store.get(KEYS.deck, [])),
  wishlist: normalizeWishlist(store.get(KEYS.wishlist, [])),
  imgCache: (() => { const c = store.get(KEYS.imgCache, {}); return c && typeof c === "object" ? c : {}; })(),
  prefs: normalizePrefs(store.get(KEYS.prefs, {})),
  banlist: { entries: BANLIST, fetchedAt: null, source: "hardcoded fallback (8 cards)", full: false, stale: true },
  tab: "dashboard",
  chartPoints: [],
};
idCounter = state.cards.reduce((m, c) => Math.max(m, c.id), 0);
const nextId = () => ++idCounter;

const saveCards = () => store.set(KEYS.cards, state.cards);
const saveDeck = () => store.set(KEYS.deck, state.deck);
const saveWishlist = () => store.set(KEYS.wishlist, state.wishlist);
const savePrefs = () => store.set(KEYS.prefs, state.prefs);
const cardById = (id) => state.cards.find((c) => c.id === Number(id));

/** How many seeded sample placeholders are still present (honesty banner). */
function samplePlaceholderCount() {
  const sampleNames = new Map(SAMPLE.slice(4).map((c) => [c.id, c.name]));
  return state.cards.filter((c) => sampleNames.get(c.id) === c.name).length;
}

/* ---------- Card art ---------- */
// Lookup keys ignore dash/apostrophe variants and extra spacing, so
// "The Winged Dragon of Ra – Sphere Mode" (en dash, as typed or pasted
// from some sites) still finds the hyphenated YGOPRODeck entry.
const imgKey = (name) => cleanName(name).toLowerCase()
  .replace(/[‘’]/g, "'").replace(/[‐-―]/g, "-").replace(/\s+/g, " ").trim();
const IMG_MAP_NORM = Object.fromEntries(
  Object.entries(IMG_MAP).map(([name, url]) => [imgKey(name), url]));
function mappedImage(name) {
  return IMG_MAP_NORM[imgKey(name)]
    || IMG_MAP_NORM[imgKey(NAME_ALIASES[cleanName(name)] || "")]
    || "";
}
function remoteImage(name) { return mappedImage(name) || state.imgCache[cleanName(name)] || ""; }

/* ---------- Full TCG banlist (YGOPRODeck, cached) ----------
   Priority: fresh cache > stale cache > bundled snapshot >
   hardcoded 8. Stale-while-revalidate: whatever we have renders
   immediately; a background fetch refreshes it when the cache is
   missing or older than 7 days. One API request, cached locally. */
const banlistEntries = () => state.banlist.entries;
function banlistMetaText() {
  const b = state.banlist;
  const date = b.fetchedAt ? b.fetchedAt.slice(0, 10) : null;
  return b.full
    ? `Banlist: TCG, updated ${date} (${b.source}, ${Object.keys(b.entries).length} cards). Always check the official list before an event.`
    : `Banlist: partial fallback list only (${b.source}) — the full TCG list could not be loaded yet. Always check the official list before an event.`;
}
function renderBanlistMeta() {
  if (typeof document === "undefined") return;
  const el = document.getElementById("banlist-meta");
  if (el) el.textContent = banlistMetaText();
}
async function loadBanlist() {
  const cache = store.get(KEYS.banlist, null);
  let resolved = resolveBanlist({ cache });
  if (resolved.full) { state.banlist = resolved; renderAll(); }
  if (resolved.full && !resolved.stale) return;   // fresh cache: done
  // No usable cache: try the bundled snapshot while the API loads.
  if (!resolved.full) {
    try {
      const snap = await fetch("banlist-snapshot.json").then((r) => (r.ok ? r.json() : null));
      const withSnap = resolveBanlist({ cache, snapshot: snap });
      if (withSnap.full) { state.banlist = withSnap; resolved = withSnap; renderAll(); }
    } catch { /* file:// or offline: hardcoded fallback stays, labeled */ }
  }
  try {
    const json = await fetch("https://db.ygoprodeck.com/api/v7/cardinfo.php?banlist=tcg")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))));
    const entries = parseBanlistResponse(json);
    if (!Object.keys(entries).length) return;
    const record = { format: "tcg", fetchedAt: new Date().toISOString(), entries };
    store.set(KEYS.banlist, record);
    state.banlist = { entries, fetchedAt: record.fetchedAt,
      source: "YGOPRODeck API", full: true, stale: false };
    renderAll();
  } catch { /* keep stale cache / snapshot / hardcoded, honestly labeled */ }
}
/** "Master of Dragon Soldier" -> "MD"; skips filler words. */
function cardInitials(name) {
  const words = cleanName(name).split(/[^A-Za-z0-9]+/)
    .filter((w) => w && !/^(the|of|a|an)$/i.test(w));
  return (words.slice(0, 2).map((w) => w.charAt(0).toUpperCase()).join("") || "?");
}
/** Styled no-art tile: initials + full card name, never a blank box. */
function placeholderHTML(name, extraCls = "") {
  const clean = cleanName(name);
  return `<span class="thumb-placeholder is-loading ${extraCls}" data-img-name="${escapeHtml(clean)}" aria-hidden="true">` +
    `<span class="ph-initials">${escapeHtml(cardInitials(clean))}</span>` +
    `<span class="ph-name">${escapeHtml(clean)}</span></span>`;
}
const hiResArt = (src) => String(src || "").replace("/cards_small/", "/cards/");
function thumbHTML(card, { button = true, cls = "thumb", eager = false } = {}) {
  const large = cls === "hero-img" || cls === "";
  const src = large ? hiResArt(remoteImage(card.name)) : remoteImage(card.name);
  // Initials placeholder renders immediately behind the art, so a
  // slow load never shows a blank red tile; art covers it on paint.
  const inner = src
    ? `<span class="art-stack">${placeholderHTML(card.name)}<img class="${cls}" src="${escapeHtml(src)}"
         data-img-name="${escapeHtml(cleanName(card.name))}" alt="${escapeHtml(cleanName(card.name))} card art" loading="${eager ? "eager" : "lazy"}"${eager ? ` fetchpriority="high"` : ""} decoding="async"></span>`
    : placeholderHTML(card.name);
  return button
    ? `<button type="button" class="thumb-btn" data-action="details" data-id="${card.id}" aria-label="View ${escapeHtml(card.name)} details">${inner}</button>`
    : inner;
}
const imgLookupQueue = [], imgLookupActive = new Set(), imgLookupFailed = new Set();
function queueUnknownImages() {
  if (typeof document === "undefined") return;
  document.querySelectorAll(".thumb-placeholder[data-img-name]:not(.art-stack > .thumb-placeholder)").forEach((el) => {
    const name = el.dataset.imgName;
    if (!name) return;
    if (imgLookupFailed.has(name)) { el.classList.remove("is-loading"); return; }
    if (!imgLookupActive.has(name) && !imgLookupQueue.includes(name)) {
      imgLookupQueue.push(name);
    }
  });
  pumpImageQueue();
}
async function lookupCardImage(name) {
  const api = "https://db.ygoprodeck.com/api/v7/cardinfo.php";
  const exact = NAME_ALIASES[name] || name;
  const byName = await fetch(`${api}?name=${encodeURIComponent(exact)}`)
    .then((r) => r.json()).catch(() => null);
  let url = byName?.data?.[0]?.card_images?.[0]?.image_url_small;
  if (url) return url;
  // Exact-name miss (alternate/partial name): fuzzy search, but only
  // accept a normalized-equal match or a single unambiguous result so
  // a tile never gets the wrong card's art.
  const fuzzy = await fetch(`${api}?fname=${encodeURIComponent(name)}`)
    .then((r) => r.json()).catch(() => null);
  const results = Array.isArray(fuzzy?.data) ? fuzzy.data : [];
  const match = results.find((c) => imgKey(c.name) === imgKey(name))
    || (results.length === 1 ? results[0] : null);
  url = match?.card_images?.[0]?.image_url_small;
  if (!url) throw new Error("no image");
  return url;
}
function pumpImageQueue() {
  while (imgLookupActive.size < 3 && imgLookupQueue.length) {
    const name = imgLookupQueue.shift();
    imgLookupActive.add(name);
    lookupCardImage(name)
      .then((url) => {
        state.imgCache[name] = url;
        store.set(KEYS.imgCache, state.imgCache);
        document.querySelectorAll(`.thumb-placeholder[data-img-name="${CSS.escape(name)}"]:not(.art-stack > .thumb-placeholder)`).forEach((el) => {
          const img = document.createElement("img");
          // Keep the sizing the placeholder had in this context.
          img.className = el.closest(".hero-spotlight") ? "hero-img"
            : el.closest(".rank-row") ? "rank-thumb"
            : el.closest(".card-dialog-layout") ? "" : "thumb";
          img.src = url; img.alt = `${name} card art`;
          img.loading = "lazy"; img.dataset.imgName = name;
          el.replaceWith(img);
        });
      })
      .catch(() => {
        imgLookupFailed.add(name);
        // Lookup settled with no art: stop shimmering, keep the
        // initials + name tile as the permanent fallback.
        document.querySelectorAll(`.thumb-placeholder[data-img-name="${CSS.escape(name)}"]:not(.art-stack > .thumb-placeholder)`)
          .forEach((el) => el.classList.remove("is-loading"));
      })
      .finally(() => { imgLookupActive.delete(name); pumpImageQueue(); });
  }
}

/* ---------- 4/5. Rendering ---------- */
const $ = (id) => document.getElementById(id);
const rarityBadge = (r) => `<span class="badge badge-${slug(r)}">${escapeHtml(r)}</span>`;
function flagBadges(c) {
  const flags = [];
  const ban = banStatus(c.name, banlistEntries());
  if (ban) flags.push(`<span class="badge badge-ban">${ban}</span>`);
  if (c.forTrade) flags.push(`<span class="badge badge-flag">For trade</span>`);
  if (c.forSale) flags.push(`<span class="badge badge-flag-sale">For sale</span>`);
  return flags.length ? `<span class="flag-row">${flags.join("")}</span>` : "";
}
const gainHTML = (c) => hasPaid(c)
  ? `<span class="${gain(c) >= 0 ? "gain" : "loss"}">${signedMoney(gain(c))}</span>`
  : `<span class="muted" title="No cost recorded">—</span>`;

function renderDashboard() {
  const cards = state.cards, t = collectionTotals(cards);
  const top = [...cards].sort((a, b) => totalValue(b) - totalValue(a))[0];

  $("hero-total").textContent = money(t.value);
  $("hero-meta").textContent = cards.length
    ? `${t.copies} copies · ${t.unique} unique` +
      (t.paidKnown ? ` · ${signedMoney(t.gainKnown)} (${t.returnPct >= 0 ? "+" : ""}${t.returnPct.toFixed(1)}%) on known cost` : "")
    : "Your vault is empty — add your first card.";
  $("hero-spotlight").innerHTML = top
    ? `<button type="button" data-action="details" data-id="${top.id}" aria-label="View top card ${escapeHtml(top.name)}">
         ${thumbHTML(top, { button: false, cls: "hero-img", eager: true })}
       </button>
       <figcaption>Top card<strong>${escapeHtml(top.name)}</strong>${money(totalValue(top))}${top.quantity > 1 ? ` · ×${top.quantity}` : ""}</figcaption>`
    : `<figcaption>No cards yet.<strong>Red-Eyes awaits.</strong></figcaption>`;

  const placeholders = samplePlaceholderCount();
  const notice = $("sample-notice");
  notice.hidden = placeholders === 0;
  if (placeholders) {
    notice.innerHTML = `<strong>Demo data:</strong> the top 4 cards are the owner's real cards. ` +
      `${placeholders} seeded card${placeholders === 1 ? " is a" : "s are"} sample placeholder${placeholders === 1 ? "" : "s"} ` +
      `with invented prices — edit or delete them and add your own.`;
  }

  const stats = [
    ["Total value", money(t.value), ""],
    ["Cost basis (known)", t.paidKnown ? money(t.paidKnown) : "—", ""],
    ["Gain / loss (known cost)", t.paidKnown ? signedMoney(t.gainKnown) : "—", t.gainKnown >= 0 ? "gain" : "loss"],
    ["Return", t.returnPct == null ? "—" : `${t.returnPct >= 0 ? "+" : ""}${t.returnPct.toFixed(1)}%`, (t.returnPct ?? 0) >= 0 ? "gain" : "loss"],
    ["Cards owned", String(t.copies), ""],
    ["Unique cards", String(t.unique), ""],
    ["Avg value / copy", money(t.avgPerCopy), ""],
    ["For trade / sale", money(t.tradeValue + t.saleValue), ""],
  ];
  $("stats").innerHTML = stats.map(([label, value, cls]) =>
    `<div class="stat"><div class="stat-value ${cls}">${escapeHtml(value)}</div><div class="stat-label">${label}</div></div>`).join("");

  $("top5").innerHTML = cards.length
    ? [...cards].sort((a, b) => totalValue(b) - totalValue(a)).slice(0, 5).map((c, i) => `
      <button type="button" class="rank-row" data-action="details" data-id="${c.id}">
        <span class="rank-num">${i + 1}</span>${thumbHTML(c, { button: false, cls: "rank-thumb" })}
        <span class="rank-main"><span class="rank-name">${escapeHtml(c.name)}</span>
        <span class="rank-sub">${escapeHtml(c.setCode || "No set")} · ${escapeHtml(c.rarity)}${c.quantity > 1 ? ` · ×${c.quantity}` : ""}</span></span>
        <span class="rank-value">${money(totalValue(c))}<span class="sub muted">${t.value ? (totalValue(c) / t.value * 100).toFixed(1) : "0.0"}% of vault</span></span>
      </button>`).join("")
    : `<p class="empty-note">No cards yet.</p>`;

  const withPaid = cards.filter(hasPaid);
  const rankByGain = (list, emptyText) => list.length ? list.map((c) => `
      <button type="button" class="rank-row" data-action="details" data-id="${c.id}">
        ${thumbHTML(c, { button: false, cls: "rank-thumb" })}
        <span class="rank-main"><span class="rank-name">${escapeHtml(c.name)}</span>
        <span class="rank-sub">Paid ${money(totalPaid(c))} → ${money(totalValue(c))}</span></span>
        <span class="rank-value ${gain(c) >= 0 ? "gain" : "loss"}">${signedMoney(gain(c))}
        <span class="sub">${gainPct(c) >= 0 ? "+" : ""}${gainPct(c).toFixed(0)}%</span></span>
      </button>`).join("") : `<p class="empty-note">${emptyText}</p>`;
  $("gainers").innerHTML = rankByGain(
    [...withPaid].filter((c) => gain(c) > 0).sort((a, b) => gain(b) - gain(a)).slice(0, 5),
    "No cards in profit yet — add a “paid” price to track gains.");
  $("losers").innerHTML = rankByGain(
    [...withPaid].filter((c) => gain(c) < 0).sort((a, b) => gain(a) - gain(b)).slice(0, 5),
    "Nothing under water. The dragon approves.");

  const byRarity = {};
  cards.forEach((c) => {
    byRarity[c.rarity] ??= { copies: 0, value: 0 };
    byRarity[c.rarity].copies += c.quantity;
    byRarity[c.rarity].value += totalValue(c);
  });
  const rarityRows = Object.entries(byRarity).sort((a, b) => b[1].value - a[1].value);
  $("rarity-value").innerHTML = rarityRows.length ? rarityRows.map(([r, d]) => `
    <div class="bar-row"><span class="bar-label">${escapeHtml(r)}</span>
      <span class="bar-track"><span class="bar" style="width:${t.value ? Math.max(2, d.value / t.value * 100) : 0}%"></span></span>
      <span class="bar-count">${money(d.value)}</span></div>`).join("")
    : `<p class="empty-note">No cards yet.</p>`;
  const maxCopies = Math.max(1, ...Object.values(byRarity).map((d) => d.copies));
  $("rarity-chart").innerHTML = rarityRows.length
    ? [...rarityRows].sort((a, b) => b[1].copies - a[1].copies).map(([r, d]) => `
      <div class="bar-row"><span class="bar-label">${escapeHtml(r)}</span>
        <span class="bar-track"><span class="bar" style="width:${Math.round(d.copies / maxCopies * 100)}%"></span></span>
        <span class="bar-count">${d.copies}</span></div>`).join("")
    : `<p class="empty-note">No cards yet.</p>`;

  drawChart(t.value);
  queueUnknownImages();
}

/* Value-history chart: daily snapshots, seeded sample history is
   labeled as such; real snapshots replace it going forward. */
function valueHistory(currentValue) {
  let hist = store.get(KEYS.history, null);
  if (!Array.isArray(hist)) {
    hist = [];
    if (currentValue > 0) {
      let v = currentValue * 0.88;
      for (let d = 30; d >= 1; d--) {
        v *= 1 + (Math.sin(d) * 0.006 + 0.004);
        hist.push({ date: new Date(Date.now() - d * 864e5).toISOString().slice(0, 10),
                    value: Math.round(v * 100) / 100, sample: true });
      }
    }
  }
  hist = hist.filter((h) => h && h.date && Number.isFinite(Number(h.value)));
  const today = new Date().toISOString().slice(0, 10);
  const last = hist[hist.length - 1];
  if (!last || last.date !== today) hist.push({ date: today, value: currentValue });
  else last.value = currentValue;
  hist = hist.slice(-90);
  store.set(KEYS.history, hist);
  return hist;
}

function drawChart(currentValue) {
  const cv = $("price-chart");
  if (!cv || !cv.clientWidth) return;   // hidden tab: redrawn when shown
  const hist = valueHistory(currentValue);
  const samplePoints = hist.filter((h) => h.sample).length;
  $("chart-note").textContent = hist.length < 2
    ? "Daily snapshots save automatically — check back tomorrow to see the line grow."
    : `Daily snapshots save automatically.${samplePoints ? ` The first ${samplePoints} points are sample history for the demo; real snapshots replace them.` : ""} Hover the chart for values.`;
  $("chart-range").textContent = hist.length ? `${hist[0].date} → ${hist[hist.length - 1].date}` : "";

  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = cv.clientWidth, H = cv.clientHeight;
  cv.width = W * dpr; cv.height = H * dpr;
  const ctx = cv.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  state.chartPoints = [];
  if (!hist.length) return;

  const padL = 58, padR = 16, padT = 16, padB = 30;
  const vals = hist.map((h) => Number(h.value));
  let min = Math.min(...vals), max = Math.max(...vals);
  if (min === max) { min *= 0.95; max = max * 1.05 + 1; }
  const span = max - min; min -= span * 0.06; max += span * 0.06;
  const x = (i) => padL + (W - padL - padR) * (hist.length === 1 ? 0.5 : i / (hist.length - 1));
  const y = (v) => padT + (H - padT - padB) * (1 - (v - min) / (max - min));

  ctx.font = "12px system-ui"; ctx.fillStyle = "#f0a8a8"; ctx.strokeStyle = "rgba(153,27,27,.55)"; ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const val = max - (max - min) * i / 4, yy = y(val);
    ctx.beginPath(); ctx.moveTo(padL, yy); ctx.lineTo(W - padR, yy); ctx.stroke();
    ctx.fillText(`$${Math.round(val).toLocaleString()}`, 6, yy + 4);
  }
  const grad = ctx.createLinearGradient(0, padT, 0, H - padB);
  grad.addColorStop(0, "rgba(249,115,22,.45)"); grad.addColorStop(1, "rgba(220,38,38,.04)");
  ctx.beginPath();
  hist.forEach((h, i) => { const px = x(i), py = y(Number(h.value)); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    state.chartPoints.push({ x: px, y: py, date: h.date, value: Number(h.value), sample: Boolean(h.sample) }); });
  ctx.strokeStyle = "#f97316"; ctx.lineWidth = 3; ctx.lineJoin = "round"; ctx.stroke();
  ctx.lineTo(x(hist.length - 1), H - padB); ctx.lineTo(x(0), H - padB); ctx.closePath();
  ctx.fillStyle = grad; ctx.fill();
  const lastPt = state.chartPoints[state.chartPoints.length - 1];
  ctx.beginPath(); ctx.arc(lastPt.x, lastPt.y, 5, 0, Math.PI * 2);
  ctx.fillStyle = "#fff"; ctx.fill(); ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "#f0a8a8";
  ctx.fillText(hist[0].date, padL, H - 10);
  const endLabel = hist[hist.length - 1].date;
  ctx.fillText(endLabel, W - padR - ctx.measureText(endLabel).width, H - 10);
}

/* ---------- Collection ---------- */
function visibleCards() {
  const q = $("search").value.trim().toLowerCase();
  const rarity = $("rarity-filter").value;
  const flag = $("flag-filter").value;
  const sort = $("sort").value;
  const sorters = {
    "value-desc": (a, b) => totalValue(b) - totalValue(a),
    "value-asc": (a, b) => totalValue(a) - totalValue(b),
    "name": (a, b) => a.name.localeCompare(b.name),
    "gain-desc": (a, b) => (hasPaid(b) ? gain(b) : -Infinity) - (hasPaid(a) ? gain(a) : -Infinity),
    "gain-pct-desc": (a, b) => (gainPct(b) ?? -Infinity) - (gainPct(a) ?? -Infinity),
    "qty-desc": (a, b) => b.quantity - a.quantity || totalValue(b) - totalValue(a),
    "rarity": (a, b) => a.rarity.localeCompare(b.rarity) || totalValue(b) - totalValue(a),
  };
  return state.cards.filter((c) => {
    if (rarity && c.rarity !== rarity) return false;
    if (flag === "trade" && !c.forTrade) return false;
    if (flag === "sale" && !c.forSale) return false;
    if (flag === "trade-sale" && !c.forTrade && !c.forSale) return false;
    if (flag === "banlist" && !banStatus(c.name, banlistEntries())) return false;
    if (flag === "gainers" && !(hasPaid(c) && gain(c) > 0)) return false;
    if (flag === "losers" && !(hasPaid(c) && gain(c) < 0)) return false;
    if (q && ![c.name, c.setCode, c.rarity, c.condition, c.edition, c.notes]
      .join(" ").toLowerCase().includes(q)) return false;
    return true;
  }).sort(sorters[sort] || sorters["value-desc"]);
}

function rowActions(c) {
  return `<div class="row-actions">
    <button type="button" class="btn-mini primary" data-action="deck-add" data-id="${c.id}" aria-label="Add ${escapeHtml(c.name)} to deck">+ Deck</button>
    <button type="button" class="btn-mini" data-action="edit" data-id="${c.id}">Edit</button>
    <button type="button" class="btn-mini danger" data-action="delete" data-id="${c.id}" aria-label="Delete ${escapeHtml(c.name)}">Delete</button>
  </div>`;
}

function renderCollection() {
  const visible = visibleCards();
  const t = collectionTotals(state.cards);
  const view = state.prefs.view === "gallery" ? "gallery" : "table";
  $("view-table-btn").setAttribute("aria-pressed", String(view === "table"));
  $("view-gallery-btn").setAttribute("aria-pressed", String(view === "gallery"));
  $("table-wrap").hidden = view !== "table" || visible.length === 0;
  $("gallery").hidden = view !== "gallery" || visible.length === 0;

  $("cards-body").innerHTML = visible.map((c) => `
    <tr>
      <td><div class="card-cell">${thumbHTML(c)}
        <div><button type="button" class="card-name-btn" data-action="details" data-id="${c.id}">${escapeHtml(c.name)}</button>
        ${c.condition || c.edition ? `<div class="card-sub">${escapeHtml([c.edition, c.condition].filter(Boolean).join(" · "))}</div>` : ""}
        ${flagBadges(c)}</div></div></td>
      <td class="col-set" data-label="Set">${escapeHtml(c.setCode || "—")}</td>
      <td class="col-rarity" data-label="Rarity">${rarityBadge(c.rarity)}</td>
      <td class="num" data-label="Qty"><span class="qty-stepper">
        <button type="button" data-action="qty-dec" data-id="${c.id}" aria-label="Decrease quantity of ${escapeHtml(c.name)}">−</button>
        <span>${c.quantity}</span>
        <button type="button" data-action="qty-inc" data-id="${c.id}" aria-label="Increase quantity of ${escapeHtml(c.name)}">+</button>
      </span></td>
      <td class="num col-paid" data-label="Paid">${hasPaid(c) ? money(totalPaid(c)) : "—"}</td>
      <td class="num" data-label="Value"><strong>${money(totalValue(c))}</strong>${c.quantity > 1 ? `<div class="card-sub">${money(c.value)} ea</div>` : ""}</td>
      <td class="num col-gain" data-label="Gain / loss">${gainHTML(c)}${gainPct(c) != null ? `<div class="card-sub">${gainPct(c) >= 0 ? "+" : ""}${gainPct(c).toFixed(0)}%</div>` : ""}</td>
      <td>${rowActions(c)}</td>
    </tr>`).join("");

  $("gallery").innerHTML = visible.map((c) => `
    <article class="gallery-card">
      ${thumbHTML(c)}
      <div><span class="gallery-name">${escapeHtml(c.name)}</span>
      <div class="gallery-meta">${escapeHtml(c.setCode || "No set")} · ×${c.quantity}</div></div>
      <div>${rarityBadge(c.rarity)} ${flagBadges(c)}</div>
      <div class="gallery-value">${money(totalValue(c))} <span class="small">${gainHTML(c)}</span></div>
      ${rowActions(c)}
    </article>`).join("");

  const empty = $("empty");
  empty.hidden = visible.length > 0;
  if (!visible.length) {
    const noCards = state.cards.length === 0;
    $("empty-title").textContent = noCards ? "Your vault is empty" : "No cards match";
    $("empty-text").textContent = noCards
      ? "Add your first card, import a CSV, or reset to the sample collection."
      : "Try a different search, or clear the filters.";
    $("clear-filters-btn").hidden = noCards;
  }

  $("count").textContent = `${visible.length} of ${state.cards.length}`;
  const visibleValue = visible.reduce((s, c) => s + totalValue(c), 0);
  $("summary").textContent = state.cards.length
    ? `Showing ${visible.length} card${visible.length === 1 ? "" : "s"} worth ${money(visibleValue)} · ` +
      `Full collection ${money(t.value)}` +
      (t.paidKnown ? ` · Cost basis (known) ${money(t.paidKnown)} · Gain/loss ${signedMoney(t.gainKnown)}` : "") +
      (t.unknownCost ? ` · ${t.unknownCost} card${t.unknownCost === 1 ? "" : "s"} with no cost recorded` : "")
    : "";
  queueUnknownImages();
}

/* ---------- Deck, wishlist, sets ---------- */
function deckCardValue(name) {
  const match = state.cards.find((c) => c.name === name)
    || state.cards.find((c) => cleanName(c.name) === cleanName(name));
  return match ? match.value : null;
}

function renderDeckView() {
  const report = deckReport(state.deck, banlistEntries());
  $("deck-count").textContent = `${report.total} / 40–60`;
  $("deck-meter-fill").style.width = `${Math.min(100, report.total / 60 * 100)}%`;
  const status = $("deck-status");
  if (!report.total) { status.textContent = "Deck is empty — add cards from your collection."; status.className = "deck-status warn"; }
  else if (report.violations.length) { status.textContent = `⚠ ${report.violations.join("; ")}`; status.className = "deck-status bad"; }
  else if (report.legalSize) { status.textContent = state.banlist.full
      ? "✓ Legal deck size, no banlist violations."
      : "✓ Legal deck size, no flags in the partial banlist — check the official list."; status.className = "deck-status ok"; }
  else { status.textContent = report.total < 40
      ? `${40 - report.total} more card${40 - report.total === 1 ? "" : "s"} to reach the 40-card minimum.`
      : `${report.total - 60} over the 60-card maximum.`; status.className = "deck-status warn"; }

  let estValue = 0, unmatched = 0;
  const rarityMix = {};
  for (const [name, count] of Object.entries(report.counts)) {
    const v = deckCardValue(name);
    if (v == null) unmatched += count; else estValue += v * count;
    const match = state.cards.find((c) => cleanName(c.name) === cleanName(name));
    if (match) rarityMix[match.rarity] = (rarityMix[match.rarity] || 0) + count;
  }
  const copiesHist = [1, 2, 3].map((n) => Object.values(report.counts).filter((c) => c === n).length);
  const topRarity = Object.entries(rarityMix).sort((a, b) => b[1] - a[1])[0];
  $("deck-stats").innerHTML = [
    ["Deck cards", String(report.total)],
    ["Unique", String(report.unique)],
    ["Est. value", report.total ? money(estValue) : "—"],
    ["Copies ×1/×2/×3", copiesHist.join(" / ")],
    ["Top rarity", topRarity ? `${topRarity[0]} (${topRarity[1]})` : "—"],
    ["Not in collection", String(unmatched)],
  ].map(([l, v]) => `<div class="stat"><div class="stat-value" style="font-size:1.1rem">${escapeHtml(v)}</div><div class="stat-label">${l}</div></div>`).join("");

  $("deck").innerHTML = report.total
    ? Object.entries(report.counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([name, count]) => {
        const ban = banStatus(name, banlistEntries()), v = deckCardValue(name);
        const match = state.cards.find((c) => cleanName(c.name) === cleanName(name));
        return `<div class="rank-row">
          ${match ? thumbHTML(match, { button: false, cls: "rank-thumb" }) : placeholderHTML(name, "rank-thumb")}
          <span class="rank-main"><span class="rank-name">${escapeHtml(name)}</span>
          <span class="rank-sub">${v == null ? "Not in collection" : `${money(v)} each`}${ban ? ` · <span class="loss"><strong>${ban}</strong></span>` : ""}</span></span>
          <span class="qty-stepper">
            <button type="button" data-action="deck-dec" data-name="${escapeHtml(name)}" aria-label="Remove one ${escapeHtml(name)} from deck">−</button>
            <span>×${count}</span>
            <button type="button" data-action="deck-inc" data-name="${escapeHtml(name)}" aria-label="Add one ${escapeHtml(name)} to deck">+</button>
          </span>
        </div>`;
      }).join("")
    : `<p class="empty-note">No deck yet. Use “+ Deck” on any card in your collection.</p>`;

  const wishTotal = state.wishlist.reduce((s, w) => s + w.price, 0);
  $("wish-total").textContent = state.wishlist.length
    ? `${state.wishlist.length} card${state.wishlist.length === 1 ? "" : "s"} · target total ${money(wishTotal)}` : "";
  $("wishlist").innerHTML = state.wishlist.length
    ? state.wishlist.map((w, i) => {
        const owned = state.cards.some((c) => cleanName(c.name).toLowerCase() === cleanName(w.name).toLowerCase());
        return `<div class="rank-row">
          <span class="rank-main"><span class="rank-name">${escapeHtml(w.name)}</span>
          <span class="rank-sub">${owned ? "Already in your collection" : "Not owned yet"}</span></span>
          <span class="rank-value">${w.price ? money(w.price) : "—"}<span class="sub muted">target</span></span>
          <button type="button" class="btn-mini primary" data-action="wish-acquired" data-index="${i}">Acquired</button>
          <button type="button" class="btn-mini danger" data-action="wish-remove" data-index="${i}" aria-label="Remove ${escapeHtml(w.name)} from wishlist">Remove</button>
        </div>`;
      }).join("")
    : `<p class="empty-note">No wishlist cards yet — add the next chase card above.</p>`;

  const sets = {};
  state.cards.forEach((c) => {
    const prefix = (c.setCode || "").split("-")[0];
    if (!prefix) return;
    sets[prefix] ??= { unique: 0, copies: 0, value: 0 };
    sets[prefix].unique += 1; sets[prefix].copies += c.quantity; sets[prefix].value += totalValue(c);
  });
  const setRows = Object.entries(sets).sort((a, b) => b[1].value - a[1].value).slice(0, 12);
  const maxSetValue = Math.max(1, ...setRows.map(([, d]) => d.value));
  $("sets").innerHTML = setRows.length ? setRows.map(([prefix, d]) => `
    <div class="set-row">
      <div class="set-row-head"><span class="set-code">${escapeHtml(prefix)}</span>
      <span>${d.unique} unique · ${d.copies} copies · <strong>${money(d.value)}</strong></span></div>
      <div class="bar-track" style="margin-top:6px"><span class="bar" style="width:${Math.max(2, d.value / maxSetValue * 100)}%"></span></div>
    </div>`).join("")
    : `<p class="empty-note">Add set codes to your cards to see set insights.</p>`;
  queueUnknownImages();
}

function renderNavCounts() {
  $("nav-collection-count").textContent = state.cards.length ? `(${state.cards.length})` : "";
  $("nav-deck-count").textContent = state.deck.length ? `(${state.deck.length})` : "";
}
function renderAll() { renderDashboard(); renderCollection(); renderDeckView(); renderNavCounts(); renderBanlistMeta(); }

/* ---------- 6. Toasts, confirm, dialogs ---------- */
function toast(message, action) {
  const region = $("toast-region");
  const el = document.createElement("div");
  el.className = "toast";
  el.innerHTML = `<span>${escapeHtml(message)}</span>`;
  let timer;
  const dismiss = () => { clearTimeout(timer); el.classList.add("leaving"); setTimeout(() => el.remove(), 250); };
  if (action) {
    const btn = document.createElement("button");
    btn.type = "button"; btn.textContent = action.label;
    btn.addEventListener("click", () => { action.fn(); dismiss(); });
    el.appendChild(btn);
  }
  const close = document.createElement("button");
  close.type = "button"; close.textContent = "✕"; close.setAttribute("aria-label", "Dismiss notification");
  close.addEventListener("click", dismiss);
  el.appendChild(close);
  region.appendChild(el);
  timer = setTimeout(dismiss, action ? 8000 : 4500);
}

let confirmResolve = null;
function confirmDialog(title, text, yesLabel = "Confirm") {
  const dlg = $("confirm-dialog");
  if (!dlg.showModal) return Promise.resolve(window.confirm(`${title}\n${text}`));
  $("confirm-title").textContent = title;
  $("confirm-text").textContent = text;
  $("confirm-yes").textContent = yesLabel;
  return new Promise((resolve) => { confirmResolve = resolve; dlg.showModal(); $("confirm-no").focus(); });
}

function openCardDialog(card) {
  const t = collectionTotals(state.cards);
  const ban = banStatus(card.name, banlistEntries());
  const deckCopies = state.deck.filter((n) => n === card.name).length;
  $("dialog-body").innerHTML = `
    <button type="button" class="btn btn-ghost btn-icon dialog-close" data-action="dialog-close" aria-label="Close card details">✕</button>
    <div class="card-dialog-layout">
      <div>${thumbHTML(card, { button: false, cls: "" })}</div>
      <div>
        <p class="eyebrow">${escapeHtml(card.setCode || "No set code")}</p>
        <h3 id="dialog-title">${escapeHtml(card.name)}</h3>
        <div>${rarityBadge(card.rarity)} ${flagBadges(card)}</div>
        <dl class="detail-list">
          <dt>Quantity</dt><dd>${card.quantity}</dd>
          <dt>Value each</dt><dd>${money(card.value)}${card.valueSource ? `<div class="card-sub">${escapeHtml(card.valueSource)}${card.valueUpdatedAt ? ` · updated ${card.valueUpdatedAt.slice(0, 10)}` : ""}</div>` : ""}</dd>
          <dt>Total value</dt><dd><strong>${money(totalValue(card))}</strong>${t.value ? ` (${(totalValue(card) / t.value * 100).toFixed(1)}% of vault)` : ""}</dd>
          <dt>Paid each</dt><dd>${hasPaid(card) ? money(card.paid) : "Not recorded"}</dd>
          <dt>Gain / loss</dt><dd>${hasPaid(card) ? `${signedMoney(gain(card))} (${gainPct(card) >= 0 ? "+" : ""}${gainPct(card).toFixed(1)}%)` : "—"}</dd>
          ${card.edition ? `<dt>Edition</dt><dd>${escapeHtml(card.edition)}</dd>` : ""}
          ${card.condition ? `<dt>Condition</dt><dd>${escapeHtml(card.condition)}</dd>` : ""}
          ${ban ? `<dt>Banlist</dt><dd><strong class="loss">${ban}</strong> (TCG, ${escapeHtml(state.banlist.source)}${state.banlist.fetchedAt ? `, updated ${state.banlist.fetchedAt.slice(0, 10)}` : ""} — check official)</dd>` : ""}
          <dt>In deck</dt><dd>${deckCopies} cop${deckCopies === 1 ? "y" : "ies"}</dd>
          ${card.notes ? `<dt>Notes</dt><dd>${escapeHtml(card.notes)}</dd>` : ""}
        </dl>
        <div class="form-actions" style="margin-top:0">
          <button type="button" class="btn btn-primary btn-small" data-action="deck-add" data-id="${card.id}">+ Add to deck</button>
          <button type="button" class="btn btn-ghost btn-small" data-action="toggle-trade" data-id="${card.id}">${card.forTrade ? "Unmark trade" : "Mark for trade"}</button>
          <button type="button" class="btn btn-ghost btn-small" data-action="toggle-sale" data-id="${card.id}">${card.forSale ? "Unmark sale" : "Mark for sale"}</button>
          <button type="button" class="btn btn-ghost btn-small" data-action="edit" data-id="${card.id}">Edit</button>
          <button type="button" class="btn btn-ghost btn-small btn-danger-ghost" data-action="delete" data-id="${card.id}">Delete</button>
        </div>
      </div>
    </div>`;
  const dlg = $("card-dialog");
  if (!dlg.open) dlg.showModal();
  queueUnknownImages();
}

/* ---------- Card form ---------- */
function buildRarityOptions() {
  const present = [...new Set([...RARITIES, ...state.cards.map((c) => c.rarity)])];
  $("rarity").innerHTML = present.map((r) => `<option>${escapeHtml(r)}</option>`).join("");
  const filter = $("rarity-filter"), current = filter.value;
  const inCollection = [...new Set(state.cards.map((c) => c.rarity))].sort();
  filter.innerHTML = `<option value="">All rarities</option>` +
    inCollection.map((r) => `<option${r === current ? " selected" : ""}>${escapeHtml(r)}</option>`).join("");
}
let pendingValueMeta = null;   // {value, valueSource} from search-and-add
function openForm(card = null, prefill = {}) {
  showView("collection", { scrollTop: false }); // form scrolls itself into view below
  const form = $("card-form");
  form.reset();
  $("form-error").hidden = true;
  $("card-id").value = card ? card.id : "";
  $("name").value = card?.name ?? prefill.name ?? "";
  $("set-code").value = card?.setCode ?? prefill.setCode ?? "";
  buildRarityOptions();
  const wantRarity = card?.rarity ?? prefill.rarity ?? "Common";
  if (wantRarity && ![...$("rarity").options].some((o) => o.value === wantRarity)) {
    const opt = document.createElement("option");
    opt.textContent = wantRarity; $("rarity").appendChild(opt);
  }
  $("rarity").value = wantRarity || "Common";
  $("condition").value = card?.condition ?? "";
  $("edition").value = card?.edition ?? "";
  $("quantity").value = card?.quantity ?? 1;
  $("paid").value = card && hasPaid(card) ? card.paid : "";
  $("value").value = card?.value ?? prefill.value ?? "";
  $("notes").value = card?.notes ?? "";
  $("for-trade").checked = Boolean(card?.forTrade);
  $("for-sale").checked = Boolean(card?.forSale);
  pendingValueMeta = (!card && prefill.valueSource)
    ? { value: prefill.value, valueSource: prefill.valueSource } : null;
  renderValueSourceNote(card);
  $("api-results").innerHTML = "";
  $("api-search-status").textContent = "";
  if (!card) $("api-search").value = "";
  $("form-title").textContent = card ? `Edit: ${card.name}` : "Add card";
  $("save-btn").textContent = card ? "Save changes" : "Add card";
  $("cancel-btn").hidden = !card;
  $("form-panel").hidden = false;
  $("form-panel").scrollIntoView({ behavior: "smooth", block: "start" });
  $("name").focus({ preventScroll: true });
}
function closeForm() { $("form-panel").hidden = true; $("card-form").reset(); $("card-id").value = ""; }

function renderValueSourceNote(card = null) {
  const note = $("value-source-note");
  if (!note) return;
  if (pendingValueMeta) {
    note.textContent = `Value pre-filled from ${pendingValueMeta.valueSource}. Edit it freely — your number wins.`;
    note.hidden = false;
  } else if (card?.valueSource) {
    note.textContent = `Value source: ${card.valueSource}` +
      (card.valueUpdatedAt ? ` (updated ${card.valueUpdatedAt.slice(0, 10)})` : "") + ".";
    note.hidden = false;
  } else note.hidden = true;
}

/* Search-and-add: fname= search (debounced 300ms, min 3 chars),
   pick a printing, form pre-fills. Responses cached 2 days. */
let apiSearchSeq = 0, apiSearchCards = [];
async function fetchApiCached(cacheKey, url) {
  const { data, cache } = apiCacheGet(store.get(KEYS.apiCache, {}), cacheKey);
  if (data != null) { store.set(KEYS.apiCache, cache); return data; }
  const json = await fetch(url).then((r) => r.json()).catch(() => null);
  if (json && Array.isArray(json.data)) {
    store.set(KEYS.apiCache, apiCachePut(store.get(KEYS.apiCache, {}), cacheKey, json));
  }
  return json;
}
async function runApiSearch(query) {
  const seq = ++apiSearchSeq;
  const status = $("api-search-status"), box = $("api-results");
  status.textContent = "Searching YGOPRODeck…";
  const json = await fetchApiCached(`fname:${query.toLowerCase()}`,
    `https://db.ygoprodeck.com/api/v7/cardinfo.php?fname=${encodeURIComponent(query)}`);
  if (seq !== apiSearchSeq) return;   // a newer search superseded this one
  apiSearchCards = normalizeSearchResults(json);
  if (!apiSearchCards.length) {
    box.innerHTML = "";
    status.textContent = json?.error
      ? `No cards match “${query}”.` : "Search failed (offline?) — add the card manually below.";
    return;
  }
  status.textContent = `${apiSearchCards.length} result${apiSearchCards.length === 1 ? "" : "s"} — pick your card, then its printing.`;
  box.innerHTML = apiSearchCards.map((c, i) => `
    <button type="button" class="rank-row" data-action="api-pick" data-index="${i}">
      ${c.image ? `<span class="art-stack">${placeholderHTML(c.name, "rank-thumb")}<img class="rank-thumb" src="${escapeHtml(c.image)}" data-img-name="${escapeHtml(c.name)}" alt="" loading="lazy"></span>` : placeholderHTML(c.name, "rank-thumb")}
      <span class="rank-main"><span class="rank-name">${escapeHtml(c.name)}</span>
      <span class="rank-sub">${escapeHtml(c.type)}</span></span>
    </button>`).join("");
}
function showPrintingPicker(index) {
  const picked = apiSearchCards[Number(index)];
  if (!picked) return;
  const printings = printingOptions(picked.raw);
  const fallback = cheapestReprintPrice(picked.raw);
  $("api-search-status").textContent = printings.length
    ? `Printings of ${picked.name} — pick yours. Prices are per-printing set prices where listed.`
    : `${picked.name} has no listed printings.`;
  const rows = printings.map((pr, i) => `
    <button type="button" class="rank-row" data-action="api-printing" data-index="${index}" data-printing="${i}">
      <span class="rank-main"><span class="rank-name">${escapeHtml(pr.setCode || pr.setName)}</span>
      <span class="rank-sub">${escapeHtml([pr.setName, pr.rarity].filter(Boolean).join(" · "))}</span></span>
      <span class="rank-value">${pr.price != null ? money(pr.price)
        : fallback != null ? `${money(fallback)}<span class="sub muted">cheapest reprint — fallback</span>`
        : `<span class="sub muted">no price listed</span>`}</span>
    </button>`);
  if (!printings.length) {
    rows.push(`<button type="button" class="rank-row" data-action="api-printing" data-index="${index}" data-printing="-1">
      <span class="rank-main"><span class="rank-name">Add ${escapeHtml(picked.name)} without a printing</span>
      <span class="rank-sub">You set the value yourself</span></span>
      <span class="rank-value">${fallback != null ? `${money(fallback)}<span class="sub muted">cheapest reprint — fallback</span>` : ""}</span>
    </button>`);
  }
  $("api-results").innerHTML = rows.join("") +
    `<button type="button" class="btn btn-ghost btn-small" data-action="api-back">← Back to results</button>`;
}
function applyPrintingPick(index, printingIndex) {
  const picked = apiSearchCards[Number(index)];
  if (!picked) return;
  const printing = Number(printingIndex) >= 0
    ? printingOptions(picked.raw)[Number(printingIndex)] : null;
  const prefill = prefillFromPrinting(picked.raw, printing);
  if (picked.image) { state.imgCache[picked.name] = picked.image; store.set(KEYS.imgCache, state.imgCache); }
  openForm(null, { ...prefill, value: prefill.value ?? "" });
  toast(prefill.value != null
    ? `Pre-filled ${prefill.name} (${prefill.setCode || "no set"}) at ${money(prefill.value)}.`
    : `Pre-filled ${prefill.name} — no honest price listed, enter your value.`);
}

function submitCardForm(event) {
  event.preventDefault();
  const name = $("name").value.trim();
  const quantity = Math.round(num($("quantity").value));
  const valueRaw = $("value").value.trim(), paidRaw = $("paid").value.trim();
  const error = $("form-error");
  const fail = (msg) => { error.textContent = msg; error.hidden = false; };
  if (!name) return fail("Give the card a name.");
  if (!quantity || quantity < 1) return fail("Quantity must be at least 1.");
  if (valueRaw === "" || num(valueRaw) < 0) return fail("Enter the current value each (0 is allowed).");
  if (paidRaw !== "" && num(paidRaw) < 0) return fail("Paid each can't be negative — leave it blank if unknown.");
  error.hidden = true;

  const editingCard = $("card-id").value ? cardById($("card-id").value) : null;
  const valueNum = num(valueRaw);
  const stamps = pendingValueMeta && valueNum === pendingValueMeta.value
    ? { valueSource: pendingValueMeta.valueSource, valueUpdatedAt: new Date().toISOString() }
    : editingCard && valueNum === editingCard.value
      ? { valueSource: editingCard.valueSource, valueUpdatedAt: editingCard.valueUpdatedAt }
      : { valueSource: "", valueUpdatedAt: "" };
  const data = normalizeCard({
    id: $("card-id").value ? Number($("card-id").value) : nextId(),
    name, setCode: $("set-code").value, rarity: $("rarity").value,
    condition: $("condition").value, edition: $("edition").value,
    quantity, paid: paidRaw === "" ? 0 : num(paidRaw), value: num(valueRaw),
    notes: $("notes").value.trim(),
    forTrade: $("for-trade").checked, forSale: $("for-sale").checked,
    ...stamps,
  }, nextId());
  pendingValueMeta = null;
  const editing = Boolean($("card-id").value);
  if (editing) state.cards = state.cards.map((c) => (c.id === data.id ? data : c));
  else state.cards.push(data);
  saveCards(); buildRarityOptions(); closeForm(); renderAll();
  toast(editing ? `Saved ${data.name}.` : `Added ${data.name} to your vault.`);
}

/* ---------- Actions ---------- */
async function addToDeck(name) {
  const copies = state.deck.filter((n) => n === name).length;
  const ban = banStatus(name, banlistEntries());
  if (copies >= 3) return toast(`Max 3 copies of ${name} in a deck.`);
  if (ban === "Forbidden" || (ban === "Limited" && copies >= 1)
      || (ban === "Semi-Limited" && copies >= 2)) {
    const ok = await confirmDialog("Banlist warning",
      `${name} is ${ban} on the ${state.banlist.full ? "TCG" : "partial fallback"} banlist. Add it anyway (casual play)?`, "Add anyway");
    if (!ok) return;
  }
  state.deck.push(name);
  saveDeck(); renderDeckView(); renderNavCounts();
  toast(`${name} added to deck (${state.deck.length} cards).`);
}

async function deleteCard(id) {
  const index = state.cards.findIndex((c) => c.id === Number(id));
  if (index < 0) return;
  const card = state.cards[index];
  const ok = await confirmDialog("Delete card?", `Remove ${card.name} from your collection?`, "Delete");
  if (!ok) return;
  state.cards.splice(index, 1);
  saveCards(); buildRarityOptions(); renderAll();
  if ($("card-dialog").open) $("card-dialog").close();
  toast(`Deleted ${card.name}.`, { label: "Undo", fn: () => {
    state.cards.splice(Math.min(index, state.cards.length), 0, card);
    saveCards(); buildRarityOptions(); renderAll();
  }});
}

function summaryText() {
  const t = collectionTotals(state.cards);
  const top = [...state.cards].sort((a, b) => totalValue(b) - totalValue(a))[0];
  return [
    "🔥 Pyros Collection — Yu-Gi-Oh! Collection Summary",
    `Total value: ${money(t.value)} (${t.copies} copies, ${t.unique} unique)`,
    t.paidKnown ? `Cost basis (known): ${money(t.paidKnown)} · Gain/loss: ${signedMoney(t.gainKnown)} (${t.returnPct >= 0 ? "+" : ""}${t.returnPct.toFixed(1)}%)` : null,
    top ? `Top card: ${top.name} — ${money(totalValue(top))}` : null,
    state.deck.length ? `Deck: ${state.deck.length} cards` : null,
    state.wishlist.length ? `Wishlist: ${state.wishlist.length} cards, target total ${money(state.wishlist.reduce((s, w) => s + w.price, 0))}` : null,
  ].filter(Boolean).join("\n");
}
async function copyText(text, doneMsg) {
  try { await navigator.clipboard.writeText(text); toast(doneMsg); }
  catch {
    const ta = document.createElement("textarea");
    ta.value = text; document.body.appendChild(ta); ta.select();
    document.execCommand("copy"); ta.remove(); toast(doneMsg);
  }
}

/* ---------- Price refresh (opt-in, diff review) ---------- */
let pendingPriceDiffs = [];
/** Canonical names to look up: aliases (e.g. "Master of Dragon
    Soldier" -> "Dragon Master Knight") and duplicate entries merge
    into one lookup, so this can be fewer than the entry count. */
function priceLookupNames(cards) {
  return [...new Map((cards || []).map((c) => {
    const canonical = NAME_ALIASES[cleanName(c.name)] || cleanName(c.name);
    return [imgKey(canonical), canonical];
  })).values()];
}
function priceRefreshPrompt(cards) {
  const names = priceLookupNames(cards);
  const entries = (cards || []).length;
  const merged = entries > names.length
    ? ` (${entries} collection entr${entries === 1 ? "y" : "ies"}; name aliases merged)` : "";
  return `Look up current YGOPRODeck prices for ${names.length} unique card name${names.length === 1 ? "" : "s"} to look up${merged} ` +
    `(cached responses are reused for 2 days). Nothing changes until you review the old \u2192 new list and apply it.`;
}
async function refreshPrices() {
  if (!state.cards.length) return toast("No cards to refresh yet.");
  const names = priceLookupNames(state.cards);
  const ok = await confirmDialog("Refresh prices?", priceRefreshPrompt(state.cards),
    "Look up prices");
  if (!ok) return;
  toast("Looking up prices…");
  const apiByKey = {};
  let cursor = 0;
  async function worker() {
    while (cursor < names.length) {
      const name = names[cursor++];
      const json = await fetchApiCached(`name:${name.toLowerCase()}`,
        `https://db.ygoprodeck.com/api/v7/cardinfo.php?name=${encodeURIComponent(name)}`);
      const hit = Array.isArray(json?.data)
        ? json.data.find((c) => imgKey(c.name) === imgKey(name)) || json.data[0] : null;
      if (hit) apiByKey[imgKey(name)] = hit;
    }
  }
  await Promise.all(Array.from({ length: Math.min(3, names.length) }, worker));
  const { diffs, noPrice } = buildPriceDiffs(state.cards, apiByKey);
  pendingPriceDiffs = diffs;
  if (!diffs.length) {
    return toast(noPrice.length === state.cards.length
      ? "No prices found (offline, or no listed prices) — nothing changed."
      : "Prices are already up to date — no changes to apply.");
  }
  renderPriceDiffs(noPrice.length);
  $("price-dialog").showModal();
}
function renderPriceDiffs(noPriceCount = 0) {
  $("price-diff-note").textContent =
    `${pendingPriceDiffs.length} proposed change${pendingPriceDiffs.length === 1 ? "" : "s"}. ` +
    `Apply all, apply per card, or close to keep your current values.` +
    (noPriceCount ? ` ${noPriceCount} card${noPriceCount === 1 ? " has" : "s have"} no listed price and will not change.` : "");
  $("price-diff-list").innerHTML = pendingPriceDiffs.length
    ? pendingPriceDiffs.map((d) => `
      <div class="rank-row">
        <span class="rank-main"><span class="rank-name">${escapeHtml(d.name)}</span>
        <span class="rank-sub">${escapeHtml(d.setCode || "No set code")} · ${escapeHtml(d.source)}</span></span>
        <span class="rank-value">${money(d.oldValue)} → ${money(d.newValue)}
        <span class="sub ${d.newValue >= d.oldValue ? "gain" : "loss"}">${signedMoney(d.newValue - d.oldValue)}</span></span>
        <button type="button" class="btn-mini primary" data-action="price-apply-one" data-id="${d.id}">Apply</button>
      </div>`).join("")
    : `<p class="empty-note">All proposed changes applied.</p>`;
  $("price-apply-all").hidden = !pendingPriceDiffs.length;
}
function applyPendingPrices(ids = null) {
  const count = ids == null ? pendingPriceDiffs.length : ids.length;
  state.cards = applyPriceDiffs(state.cards, pendingPriceDiffs, ids);
  pendingPriceDiffs = ids == null ? []
    : pendingPriceDiffs.filter((d) => !ids.map(Number).includes(Number(d.id)));
  saveCards(); renderAll(); renderPriceDiffs();
  toast(`Updated ${count} price${count === 1 ? "" : "s"}.`);
  if (!pendingPriceDiffs.length) $("price-dialog").close();
}

/* ---------- CSV import / export ---------- */
function exportCSV() {
  const rows = [["Card", "Set Code", "Rarity", "Quantity", "Paid Each", "Value Each", "Total Value",
                 "Condition", "Edition", "For Trade", "For Sale", "Notes"],
    ...state.cards.map((c) => [c.name, c.setCode, c.rarity, c.quantity,
      c.paid.toFixed(2), c.value.toFixed(2), totalValue(c).toFixed(2),
      c.condition, c.edition, c.forTrade ? "Yes" : "", c.forSale ? "Yes" : "", c.notes])];
  const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  link.download = "yugioh-collection.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  toast(`Exported ${state.cards.length} cards to CSV.`);
}

function importCSV(file) {
  file.text().then((text) => {
    const rows = parseCSV(text);
    if (rows.length < 2) return toast("That CSV has no card rows to import.");
    const header = rows[0].map((h) => h.trim().toLowerCase());
    const col = (...names) => header.findIndex((h) => names.includes(h));
    const idx = {
      name: col("card", "name", "card name"), setCode: col("set code", "set", "setcode"),
      rarity: col("rarity"), quantity: col("quantity", "qty"),
      paid: col("paid each", "paid", "cost"), value: col("value each", "value", "price"),
      condition: col("condition"), edition: col("edition"),
      forTrade: col("for trade"), forSale: col("for sale"), notes: col("notes"),
    };
    if (idx.name < 0) return toast("Couldn't find a Card/Name column in that CSV.");
    const before = state.cards;
    const imported = [];
    let skipped = 0;
    for (const row of rows.slice(1)) {
      const name = (row[idx.name] || "").trim();
      if (!name) { skipped++; continue; }
      const get = (i) => (i >= 0 ? (row[i] || "").trim() : "");
      imported.push(normalizeCard({
        id: nextId(), name, setCode: get(idx.setCode), rarity: get(idx.rarity) || "Common",
        quantity: num(get(idx.quantity)) || 1, paid: num(get(idx.paid)), value: num(get(idx.value)),
        condition: get(idx.condition), edition: get(idx.edition),
        forTrade: truthy(get(idx.forTrade)), forSale: truthy(get(idx.forSale)), notes: get(idx.notes),
      }, nextId()));
    }
    if (!imported.length) return toast("No valid cards found in that CSV.");
    state.cards = [...before, ...imported];
    saveCards(); buildRarityOptions(); renderAll();
    toast(`Imported ${imported.length} card${imported.length === 1 ? "" : "s"}${skipped ? `, skipped ${skipped} blank row${skipped === 1 ? "" : "s"}` : ""}.`,
      { label: "Undo", fn: () => { state.cards = before; saveCards(); buildRarityOptions(); renderAll(); } });
  }).catch(() => toast("Couldn't read that file."));
}

/* ---------- Backup / restore UI ---------- */
const backupFilename = (suffix = "") =>
  `pyros-collection-backup-${new Date().toISOString().slice(0, 10)}${suffix}.json`;
/** Current user-owned data, exactly as buildBackup expects it.
 *  History lives only in storage (the chart owns it), so read it back. */
function currentBackupData() {
  return {
    cards: state.cards, deck: state.deck, wishlist: state.wishlist,
    history: store.get(KEYS.history, []), prefs: state.prefs,
  };
}
function downloadBackup(suffix = "") {
  const backup = buildBackup(currentBackupData());
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" }));
  link.download = backupFilename(suffix);
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  return backup;
}
function exportBackup() {
  downloadBackup();
  toast(`Backup exported: ${state.cards.length} cards, deck of ${state.deck.length}, ` +
        `${state.wishlist.length} wishlist items. Keep the file somewhere safe.`);
}

let pendingBackup = null;   // {data, preview} awaiting replace/merge confirm
function showBackupDialog(html, { canImport = false } = {}) {
  $("backup-preview").innerHTML = html;
  $("backup-choices").hidden = !canImport;
  $("backup-confirm-btn").hidden = !canImport;
  const dlg = $("backup-dialog");
  if (!dlg.open) dlg.showModal();
  (canImport ? $("backup-confirm-btn") : $("backup-cancel-btn")).focus();
}
function importBackupFile(file) {
  file.text().then((text) => {
    const result = parseBackup(text);
    if (!result.ok) {
      pendingBackup = null;
      showBackupDialog(
        `<p class="form-error" role="alert">${result.errors.map(escapeHtml).join("<br>")}</p>` +
        `<p class="muted small">Your current collection was not changed.</p>`);
      return;
    }
    pendingBackup = result;
    const p = result.preview;
    const rows = [
      ["Exported", p.exportedAt ? p.exportedAt.slice(0, 10) : "date not recorded"],
      ["Cards", `${p.cards} unique (${p.copies} copies, ${money(p.totalValue)})`],
      ["Deck", `${p.deck} cards (${p.deckUnique} unique)`],
      ["Wishlist", `${p.wishlist} item${p.wishlist === 1 ? "" : "s"}`],
      ["Value history", p.dateRange
        ? `${p.history} points, ${p.dateRange.from} → ${p.dateRange.to}` : "none"],
      ["You have now", `${state.cards.length} cards, deck of ${state.deck.length}, ` +
                       `${state.wishlist.length} wishlist items`],
    ];
    showBackupDialog(
      `<dl class="detail-list">${rows.map(([k, v]) =>
        `<dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd>`).join("")}</dl>`,
      { canImport: true });
  }).catch(() => toast("Couldn't read that file."));
}
function applyBackupImport() {
  if (!pendingBackup) return;
  const mode = document.querySelector('input[name="backup-mode"]:checked')?.value || "replace";
  // Safety net first: download a backup of the current vault BEFORE
  // touching anything, so a wrong import is always undoable by
  // re-importing that file.
  downloadBackup("-pre-import");
  const merged = mode === "merge"
    ? mergeBackupData(currentBackupData(), pendingBackup.data) : null;
  const data = merged ? merged.data : pendingBackup.data;
  state.cards = data.cards;
  state.deck = data.deck;
  state.wishlist = data.wishlist;
  state.prefs = data.prefs;
  idCounter = Math.max(idCounter, state.cards.reduce((m, c) => Math.max(m, c.id), 0));
  store.set(KEYS.history, data.history);
  saveCards(); saveDeck(); saveWishlist(); savePrefs();
  if ([...$("sort").options].some((o) => o.value === state.prefs.sort)) {
    $("sort").value = state.prefs.sort;
  }
  buildRarityOptions(); closeForm(); renderAll();
  pendingBackup = null;
  $("backup-dialog").close();
  toast(mode === "merge"
    ? `Backup merged: ${merged.added.cards} new card${merged.added.cards === 1 ? "" : "s"} added` +
      `${merged.added.skippedCards ? `, ${merged.added.skippedCards} already here (kept yours)` : ""}. ` +
      `A pre-import backup was downloaded first.`
    : `Backup restored: ${data.cards.length} cards, deck of ${data.deck.length}. ` +
      `A pre-import backup of your previous vault was downloaded first.`);
}

/* ---------- Navigation ---------- */
const VIEWS = ["dashboard", "collection", "deck"];
function showView(name, { focusTab = false, scrollTop = true } = {}) {
  if (!VIEWS.includes(name)) name = "dashboard";
  state.tab = name;
  state.prefs.tab = name; savePrefs();
  VIEWS.forEach((v) => {
    $(`view-${v}`).hidden = v !== name;
    const tab = $(`tab-${v}`);
    tab.setAttribute("aria-selected", String(v === name));
    tab.tabIndex = v === name ? 0 : -1;
  });
  if (location.hash !== `#${name}`) history.replaceState(null, "", `#${name}`);
  // A tab switch starts at the top of the new section instead of
  // keeping the previous section's scroll position (which left
  // headings hidden under the sticky header). Instant, not the
  // page's smooth-scroll, so long pages don't animate past.
  if (scrollTop) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  if (focusTab) $(`tab-${name}`).focus();
  if (name === "dashboard") requestAnimationFrame(() => drawChart(collectionTotals(state.cards).value));
  queueUnknownImages();
}

/* ---------- Print ---------- */
function printSummary() {
  const t = collectionTotals(state.cards);
  const rows = [...state.cards].sort((a, b) => totalValue(b) - totalValue(a)).map((c) => `
    <tr><td>${escapeHtml(c.name)}</td><td>${escapeHtml(c.setCode || "—")}</td><td>${escapeHtml(c.rarity)}</td>
    <td class="num">${c.quantity}</td><td class="num">${hasPaid(c) ? money(totalPaid(c)) : "—"}</td>
    <td class="num">${money(totalValue(c))}</td><td class="num">${hasPaid(c) ? signedMoney(gain(c)) : "—"}</td></tr>`).join("");
  $("print-summary").innerHTML = `
    <h1>Pyros Collection — Collection Summary</h1>
    <p>${new Date().toLocaleDateString()} · ${t.copies} copies · ${t.unique} unique · Total value <strong>${money(t.value)}</strong>
    ${t.paidKnown ? `· Cost basis (known) ${money(t.paidKnown)} · Gain/loss ${signedMoney(t.gainKnown)}` : ""}</p>
    <table><thead><tr><th>Card</th><th>Set</th><th>Rarity</th><th class="num">Qty</th>
    <th class="num">Paid</th><th class="num">Value</th><th class="num">Gain/loss</th></tr></thead>
    <tbody>${rows}</tbody></table>`;
  window.print();
}

/* ---------- Events ---------- */
function bindEvents() {
  document.addEventListener("click", (event) => {
    const nav = event.target.closest("[data-nav]");
    if (nav) { event.preventDefault(); showView(nav.dataset.nav); return; }
    const el = event.target.closest("[data-action]");
    if (!el) return;
    const { action, id, name, index } = el.dataset;
    const card = id ? cardById(id) : null;
    switch (action) {
      case "details": if (card) openCardDialog(card); break;
      case "dialog-close": $("card-dialog").close(); break;
      case "edit": if (card) { if ($("card-dialog").open) $("card-dialog").close(); openForm(card); } break;
      case "delete": deleteCard(id); break;
      case "deck-add":
        if (card) addToDeck(card.name).then(() => {
          if ($("card-dialog").open) openCardDialog(card);  // refresh "in deck" count
        });
        break;
      case "qty-inc": case "qty-dec":
        if (card) {
          card.quantity = Math.max(1, card.quantity + (action === "qty-inc" ? 1 : -1));
          saveCards(); renderAll();
        } break;
      case "toggle-trade": case "toggle-sale":
        if (card) {
          if (action === "toggle-trade") card.forTrade = !card.forTrade; else card.forSale = !card.forSale;
          saveCards(); renderAll(); openCardDialog(card);
        } break;
      case "deck-inc": addToDeck(name); break;
      case "deck-dec": {
        const i = state.deck.lastIndexOf(name);
        if (i >= 0) { state.deck.splice(i, 1); saveDeck(); renderDeckView(); renderNavCounts(); }
      } break;
      case "price-apply-one": applyPendingPrices([Number(id)]); break;
      case "api-pick": showPrintingPicker(index); break;
      case "api-printing": applyPrintingPick(index, el.dataset.printing); break;
      case "api-back": if ($("api-search").value.trim().length >= 3) runApiSearch($("api-search").value.trim()); break;
      case "wish-remove": {
        const [removed] = state.wishlist.splice(Number(index), 1);
        saveWishlist(); renderDeckView();
        if (removed) toast(`Removed ${removed.name} from wishlist.`, { label: "Undo", fn: () => {
          state.wishlist.splice(Math.min(Number(index), state.wishlist.length), 0, removed);
          saveWishlist(); renderDeckView();
        }});
      } break;
      case "wish-acquired": {
        const wish = state.wishlist[Number(index)];
        if (wish) {
          state.wishlist.splice(Number(index), 1);
          saveWishlist(); renderDeckView();
          openForm(null, { name: wish.name, value: wish.price || "" });
          toast(`Nice pull! Add ${wish.name} to your vault.`);
        }
      } break;
    }
  });

  // Art finished loading: stop the shimmer skeleton behind it.
  document.addEventListener("load", (event) => {
    if (event.target instanceof HTMLImageElement) event.target.classList.add("is-loaded");
  }, true);

  // Broken remote art -> styled placeholder tile (no inline onerror)
  document.addEventListener("error", (event) => {
    const img = event.target;
    if (!(img instanceof HTMLImageElement)) return;
    const name = img.dataset.imgName || "Unknown card";
    const holder = document.createElement("span");
    holder.innerHTML = placeholderHTML(name,
      img.classList.contains("rank-thumb") ? "rank-thumb" : "");
    const ph = holder.firstElementChild;
    ph.classList.remove("is-loading"); // art is known-missing, tile is final
    (img.closest(".art-stack") || img).replaceWith(ph);
  }, true);

  document.querySelector(".nav-tabs").addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    const i = VIEWS.indexOf(state.tab);
    const next = VIEWS[(i + (event.key === "ArrowRight" ? 1 : VIEWS.length - 1)) % VIEWS.length];
    showView(next, { focusTab: true });
  });
  window.addEventListener("hashchange", () => showView(location.hash.slice(1)));

  $("header-add-btn").addEventListener("click", () => openForm());
  $("empty-add-btn").addEventListener("click", () => openForm());
  $("form-close-btn").addEventListener("click", closeForm);
  $("cancel-btn").addEventListener("click", closeForm);
  $("card-form").addEventListener("submit", submitCardForm);
  $("api-search").addEventListener("input", debounce((event) => {
    const q = event.target.value.trim();
    if (q.length < 3) {
      apiSearchSeq++;
      $("api-results").innerHTML = "";
      $("api-search-status").textContent = q ? "Type at least 3 characters to search." : "";
      return;
    }
    runApiSearch(q);
  }, 300));
  $("value").addEventListener("input", () => {
    if (pendingValueMeta && num($("value").value) !== pendingValueMeta.value) {
      pendingValueMeta = null; renderValueSourceNote();
    }
  });

  $("search").addEventListener("input", debounce(renderCollection, 150));
  $("rarity-filter").addEventListener("change", renderCollection);
  $("flag-filter").addEventListener("change", renderCollection);
  $("sort").addEventListener("change", (e) => { state.prefs.sort = e.target.value; savePrefs(); renderCollection(); });
  $("clear-filters-btn").addEventListener("click", () => {
    $("search").value = ""; $("rarity-filter").value = ""; $("flag-filter").value = "";
    renderCollection(); $("search").focus();
  });
  const setViewMode = (mode) => { state.prefs.view = mode; savePrefs(); renderCollection(); };
  $("view-table-btn").addEventListener("click", () => setViewMode("table"));
  $("view-gallery-btn").addEventListener("click", () => setViewMode("gallery"));

  $("export-btn").addEventListener("click", exportCSV);
  $("backup-export-btn").addEventListener("click", exportBackup);
  $("backup-import").addEventListener("change", (e) => {
    if (e.target.files[0]) importBackupFile(e.target.files[0]);
    e.target.value = "";
  });
  $("backup-confirm-btn").addEventListener("click", applyBackupImport);
  $("backup-cancel-btn").addEventListener("click", () => {
    pendingBackup = null; $("backup-dialog").close();
  });
  $("backup-dialog").addEventListener("cancel", () => { pendingBackup = null; });
  $("refresh-prices-btn").addEventListener("click", refreshPrices);
  $("price-apply-all").addEventListener("click", () => applyPendingPrices(null));
  $("price-close").addEventListener("click", () => $("price-dialog").close());
  $("storage-export-btn").addEventListener("click", exportCSV);
  $("storage-backup-btn").addEventListener("click", exportBackup);
  $("storage-warning-dismiss").addEventListener("click", () => { $("storage-warning").hidden = true; });
  $("ygo-import").addEventListener("change", (e) => {
    if (e.target.files[0]) importCSV(e.target.files[0]);
    e.target.value = "";
  });
  $("reset-btn").addEventListener("click", async () => {
    const ok = await confirmDialog("Reset to sample data?",
      "This replaces your current collection with the seeded sample (top 4 real cards + placeholders).", "Reset");
    if (!ok) return;
    const before = state.cards;
    state.cards = normalizeCards(SAMPLE);
    idCounter = Math.max(idCounter, state.cards.reduce((m, c) => Math.max(m, c.id), 0));
    saveCards(); buildRarityOptions(); closeForm(); renderAll();
    toast("Sample collection restored.", { label: "Undo", fn: () => {
      state.cards = before; saveCards(); buildRarityOptions(); renderAll();
    }});
  });

  $("share-btn").addEventListener("click", async () => {
    const text = summaryText();
    if (navigator.share) {
      try { await navigator.share({ title: "Pyros Collection summary", text }); return; }
      catch (err) { if (err?.name === "AbortError") return; }
    }
    copyText(text, "Summary copied to clipboard.");
  });
  $("print-btn").addEventListener("click", printSummary);

  $("wish-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const name = $("wish-name").value.trim();
    if (!name) return;
    if (state.wishlist.some((w) => w.name.toLowerCase() === name.toLowerCase())) {
      return toast(`${name} is already on your wishlist.`);
    }
    state.wishlist.push({ name, price: Math.max(0, num($("wish-price").value)) });
    saveWishlist(); renderDeckView();
    $("wish-name").value = ""; $("wish-price").value = "";
    toast(`${name} added to wishlist.`);
  });

  $("deck-clear-btn").addEventListener("click", async () => {
    if (!state.deck.length) return toast("Deck is already empty.");
    const ok = await confirmDialog("Clear deck?", `Remove all ${state.deck.length} cards from your deck?`, "Clear deck");
    if (!ok) return;
    const before = state.deck;
    state.deck = []; saveDeck(); renderDeckView(); renderNavCounts();
    toast("Deck cleared.", { label: "Undo", fn: () => { state.deck = before; saveDeck(); renderDeckView(); renderNavCounts(); } });
  });
  $("deck-copy-btn").addEventListener("click", () => {
    if (!state.deck.length) return toast("Deck is empty — nothing to copy.");
    const { counts } = deckReport(state.deck);
    const text = Object.entries(counts).sort((a, b) => a[0].localeCompare(b[0]))
      .map(([n, c]) => `${c} ${n}`).join("\n");
    copyText(text, "Deck list copied.");
  });
  $("deck-download-btn").addEventListener("click", () => {
    if (!state.deck.length) return toast("Deck is empty — nothing to download.");
    const { counts } = deckReport(state.deck);
    const text = Object.entries(counts).sort((a, b) => a[0].localeCompare(b[0]))
      .map(([n, c]) => `${c} ${n}`).join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    link.download = "yugioh-deck.txt"; link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  });

  $("confirm-yes").addEventListener("click", () => { $("confirm-dialog").close(); confirmResolve?.(true); confirmResolve = null; });
  $("confirm-no").addEventListener("click", () => { $("confirm-dialog").close(); confirmResolve?.(false); confirmResolve = null; });
  $("confirm-dialog").addEventListener("cancel", () => { confirmResolve?.(false); confirmResolve = null; });
  $("shortcuts-btn").addEventListener("click", () => $("shortcuts-dialog").showModal());
  $("shortcuts-close").addEventListener("click", () => $("shortcuts-dialog").close());

  // Chart hover tooltip
  const cv = $("price-chart"), tip = $("chart-tooltip");
  cv.addEventListener("pointermove", (event) => {
    if (!state.chartPoints.length) return;
    const rect = cv.getBoundingClientRect();
    const mx = event.clientX - rect.left;
    const pt = state.chartPoints.reduce((best, p) =>
      Math.abs(p.x - mx) < Math.abs(best.x - mx) ? p : best);
    tip.hidden = false;
    // Clamp so the tooltip never spills past the chart (or viewport) edge.
    tip.style.left = `${Math.max(72, Math.min(rect.width - 72, pt.x))}px`;
    tip.style.top = `${pt.y}px`;
    tip.textContent = `${pt.date} · ${money(pt.value)}${pt.sample ? " (sample)" : ""}`;
  });
  cv.addEventListener("pointerleave", () => { tip.hidden = true; });
  if (typeof ResizeObserver !== "undefined") {
    let first = true;
    new ResizeObserver(debounce(() => {
      if (first) { first = false; return; }
      if (state.tab === "dashboard") drawChart(collectionTotals(state.cards).value);
    }, 150)).observe(cv);
  }

  document.addEventListener("keydown", (event) => {
    const tag = event.target.tagName;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || event.target.isContentEditable) return;
    if (document.querySelector("dialog[open]")) return;
    if (event.key === "/") { event.preventDefault(); showView("collection", { scrollTop: false }); $("search").focus(); }
    else if (event.key.toLowerCase() === "n") { event.preventDefault(); openForm(); }
    else if (event.key.toLowerCase() === "g") {
      showView("collection");
      setViewMode(state.prefs.view === "gallery" ? "table" : "gallery");
    }
    else if (event.key === "?") $("shortcuts-dialog").showModal();
    else if (["1", "2", "3"].includes(event.key)) showView(VIEWS[Number(event.key) - 1]);
  });
}

/* ---------- Init ---------- */
function init() {
  buildRarityOptions();
  if ([...$("sort").options].some((o) => o.value === state.prefs.sort)) $("sort").value = state.prefs.sort;
  bindEvents();
  renderAll();
  loadBanlist();
  showView(location.hash.slice(1) || state.prefs.tab || "dashboard", { scrollTop: false });
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = { SAMPLE, IMG_MAP, NAME_ALIASES, BANLIST, cleanName, imgKey, cardInitials, slug, num, money, signedMoney,
    escapeHtml, totalValue, totalPaid, gain, gainPct, banStatus, collectionTotals,
    deckReport, hiResArt, parseCSV, csvCell, normalizeCard, normalizeCards, store, KEYS,
    BAN_STATUSES, BANLIST_TTL_MS, normalizeBanlistEntries, parseBanlistResponse,
    validateBanlistRecord, resolveBanlist,
    API_CACHE_TTL_MS, API_CACHE_CAP, parsePrice, cheapestReprintPrice,
    printingOptions, prefillFromPrinting, normalizeSearchResults,
    apiCacheGet, apiCachePut,
    priceForCard, buildPriceDiffs, applyPriceDiffs, priceLookupNames, priceRefreshPrompt,
    placeholderHTML, thumbHTML,
    normalizeDeck, normalizeWishlist, normalizeHistory, normalizePrefs,
    BACKUP_APP, BACKUP_SCHEMA_VERSION, BACKUP_INCLUDED_KEYS, BACKUP_EXCLUDED_KEYS,
    normalizeBackupData, buildBackup, parseBackup, backupPreview, mergeBackupData };
}
