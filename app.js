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

function cleanName(n){ return n.replace(/\s*\[.*?\]\s*/g,"").trim(); }

const IMG_MAP = {"Blue-Eyes White Dragon": "https://images.ygoprodeck.com/images/cards_small/89631139.jpg", "Injection Fairy Lily": "https://images.ygoprodeck.com/images/cards_small/79575620.jpg", "Helpoemer": "https://images.ygoprodeck.com/images/cards_small/76052811.jpg", "Tyrant Dragon": "https://images.ygoprodeck.com/images/cards_small/94568601.jpg", "Dark Magician": "https://images.ygoprodeck.com/images/cards_small/46986414.jpg", "Dark Magician Girl": "https://images.ygoprodeck.com/images/cards_small/38033121.jpg", "Red-Eyes Black Dragon": "https://images.ygoprodeck.com/images/cards_small/74677422.jpg", "Exodia the Forbidden One": "https://images.ygoprodeck.com/images/cards_small/33396948.jpg", "Ash Blossom & Joyous Spring": "https://images.ygoprodeck.com/images/cards_small/14558127.jpg", "Monster Reborn": "https://images.ygoprodeck.com/images/cards_small/83764719.jpg", "Pot of Greed": "https://images.ygoprodeck.com/images/cards_small/55144522.jpg", "Kuriboh": "https://images.ygoprodeck.com/images/cards_small/40640057.jpg", "Summoned Skull": "https://images.ygoprodeck.com/images/cards_small/70781052.jpg", "Celtic Guardian": "https://images.ygoprodeck.com/images/cards_small/91152256.jpg", "Gaia The Fierce Knight": "https://images.ygoprodeck.com/images/cards_small/6368038.jpg", "Curse of Dragon": "https://images.ygoprodeck.com/images/cards_small/28279543.jpg", "Mystical Elf": "https://images.ygoprodeck.com/images/cards_small/15025844.jpg", "Feral Imp": "https://images.ygoprodeck.com/images/cards_small/41392891.jpg", "Giant Soldier of Stone": "https://images.ygoprodeck.com/images/cards_small/13039848.jpg", "Beaver Warrior": "https://images.ygoprodeck.com/images/cards_small/32452818.jpg", "Silver Fang": "https://images.ygoprodeck.com/images/cards_small/90357090.jpg", "Mammoth Graveyard": "https://images.ygoprodeck.com/images/cards_small/40374923.jpg", "Great White": "https://images.ygoprodeck.com/images/cards_small/13429800.jpg", "Doma The Angel of Silence": "https://images.ygoprodeck.com/images/cards_small/16972957.jpg", "Ancient Elf": "https://images.ygoprodeck.com/images/cards_small/93221206.jpg", "Dragon Zombie": "https://images.ygoprodeck.com/images/cards_small/66672569.jpg", "Clown Zombie": "https://images.ygoprodeck.com/images/cards_small/92667214.jpg", "Armored Lizard": "https://images.ygoprodeck.com/images/cards_small/15480588.jpg", "Tiger Axe": "https://images.ygoprodeck.com/images/cards_small/49791927.jpg", "Griffore": "https://images.ygoprodeck.com/images/cards_small/53829412.jpg", "Torike": "https://images.ygoprodeck.com/images/cards_small/80813021.jpg", "Saggi the Dark Clown": "https://images.ygoprodeck.com/images/cards_small/66602787.jpg", "Dragon Piper": "https://images.ygoprodeck.com/images/cards_small/55763552.jpg", "Illusionist Faceless Mage": "https://images.ygoprodeck.com/images/cards_small/28546905.jpg", "Karbonala Warrior": "https://images.ygoprodeck.com/images/cards_small/54541900.jpg", "Rogue Doll": "https://images.ygoprodeck.com/images/cards_small/91939608.jpg", "Oscillo Hero": "https://images.ygoprodeck.com/images/cards_small/82065276.jpg", "Griggle": "https://images.ygoprodeck.com/images/cards_small/95744531.jpg", "Bone Mouse": "https://images.ygoprodeck.com/images/cards_small/21239280.jpg", "Dark Gray": "https://images.ygoprodeck.com/images/cards_small/9159938.jpg", "White Magical Hat": "https://images.ygoprodeck.com/images/cards_small/15150365.jpg", "Cannon Soldier": "https://images.ygoprodeck.com/images/cards_small/11384280.jpg", "Castle of Dark Illusions": "https://images.ygoprodeck.com/images/cards_small/62121.jpg", "Man-Eater Bug": "https://images.ygoprodeck.com/images/cards_small/54652250.jpg", "Trap Hole": "https://images.ygoprodeck.com/images/cards_small/4206964.jpg", "Two-Pronged Attack": "https://images.ygoprodeck.com/images/cards_small/83887306.jpg", "De-Spell": "https://images.ygoprodeck.com/images/cards_small/19159413.jpg", "Remove Trap": "https://images.ygoprodeck.com/images/cards_small/51482758.jpg", "Dark Hole": "https://images.ygoprodeck.com/images/cards_small/53129443.jpg", "Raigeki": "https://images.ygoprodeck.com/images/cards_small/12580477.jpg", "Change of Heart": "https://images.ygoprodeck.com/images/cards_small/4031928.jpg", "Swords of Revealing Light": "https://images.ygoprodeck.com/images/cards_small/72302403.jpg", "Mirror Force": "https://images.ygoprodeck.com/images/cards_small/44095762.jpg", "Magic Jammer": "https://images.ygoprodeck.com/images/cards_small/77414722.jpg", "Seven Tools of the Bandit": "https://images.ygoprodeck.com/images/cards_small/3819470.jpg", "Horn of Heaven": "https://images.ygoprodeck.com/images/cards_small/98069388.jpg", "Tribute to the Doomed": "https://images.ygoprodeck.com/images/cards_small/79759861.jpg", "Soul Exchange": "https://images.ygoprodeck.com/images/cards_small/68005187.jpg", "Card Destruction": "https://images.ygoprodeck.com/images/cards_small/72892473.jpg", "Last Will": "https://images.ygoprodeck.com/images/cards_small/85602018.jpg", "Waboku": "https://images.ygoprodeck.com/images/cards_small/12607053.jpg", "Reinforcements": "https://images.ygoprodeck.com/images/cards_small/17814387.jpg", "Stim-Pack": "https://images.ygoprodeck.com/images/cards_small/83225447.jpg", "Malevolent Nuzzler": "https://images.ygoprodeck.com/images/cards_small/99597615.jpg", "Violet Crystal": "https://images.ygoprodeck.com/images/cards_small/15052462.jpg", "Book of Secret Arts": "https://images.ygoprodeck.com/images/cards_small/91595718.jpg", "Dragon Treasure": "https://images.ygoprodeck.com/images/cards_small/1435851.jpg", "Laser Cannon Armor": "https://images.ygoprodeck.com/images/cards_small/77007920.jpg", "Insect Armor with Laser Cannon": "https://images.ygoprodeck.com/images/cards_small/3492538.jpg", "Elf's Light": "https://images.ygoprodeck.com/images/cards_small/39897277.jpg", "Beast Fangs": "https://images.ygoprodeck.com/images/cards_small/46009906.jpg", "Steel Shell": "https://images.ygoprodeck.com/images/cards_small/2370081.jpg", "Vile Germs": "https://images.ygoprodeck.com/images/cards_small/39774685.jpg", "Black Pendant": "https://images.ygoprodeck.com/images/cards_small/65169794.jpg", "Silver Bow and Arrow": "https://images.ygoprodeck.com/images/cards_small/1557499.jpg", "Horn of Light": "https://images.ygoprodeck.com/images/cards_small/38552107.jpg", "Horn of the Unicorn": "https://images.ygoprodeck.com/images/cards_small/64047146.jpg", "Jinzo": "https://images.ygoprodeck.com/images/cards_small/77585513.jpg", "Buster Blader": "https://images.ygoprodeck.com/images/cards_small/78193831.jpg", "Black Luster Soldier": "https://images.ygoprodeck.com/images/cards_small/5405694.jpg", "Magician of Black Chaos": "https://images.ygoprodeck.com/images/cards_small/30208479.jpg", "Relinquished": "https://images.ygoprodeck.com/images/cards_small/64631466.jpg", "Thousand-Eyes Restrict": "https://images.ygoprodeck.com/images/cards_small/63519819.jpg", "Dark Necrofear": "https://images.ygoprodeck.com/images/cards_small/31829185.jpg", "Dark Ruler Ha Des": "https://images.ygoprodeck.com/images/cards_small/53982768.jpg", "Guardian Sphinx": "https://images.ygoprodeck.com/images/cards_small/40659562.jpg", "Barrel Dragon": "https://images.ygoprodeck.com/images/cards_small/81480461.jpg", "Machine King": "https://images.ygoprodeck.com/images/cards_small/46700124.jpg", "Perfectly Ultimate Great Moth": "https://images.ygoprodeck.com/images/cards_small/48579379.jpg", "Gate Guardian": "https://images.ygoprodeck.com/images/cards_small/25833572.jpg", "Kazejin": "https://images.ygoprodeck.com/images/cards_small/62340868.jpg", "Suijin": "https://images.ygoprodeck.com/images/cards_small/98434877.jpg", "Sanga of the Thunder": "https://images.ygoprodeck.com/images/cards_small/25955164.jpg", "Blue-Eyes Ultimate Dragon": "https://images.ygoprodeck.com/images/cards_small/23995346.jpg", "Five-Headed Dragon": "https://images.ygoprodeck.com/images/cards_small/99267150.jpg", "Dragon Master Knight": "https://images.ygoprodeck.com/images/cards_small/62873545.jpg", "Black Skull Dragon": "https://images.ygoprodeck.com/images/cards_small/11901678.jpg", "Meteor Black Dragon": "https://images.ygoprodeck.com/images/cards_small/90660762.jpg", "Twin-Headed Thunder Dragon": "https://images.ygoprodeck.com/images/cards_small/54752875.jpg", "Rabid Horseman": "https://images.ygoprodeck.com/images/cards_small/94905343.jpg", "Punished Eagle": "https://images.ygoprodeck.com/images/cards_small/74703140.jpg", "Skull Knight": "https://images.ygoprodeck.com/images/cards_small/2504891.jpg", "Zoa": "https://images.ygoprodeck.com/images/cards_small/24311372.jpg", "Metalzoa": "https://images.ygoprodeck.com/images/cards_small/50705071.jpg", "Harpie Lady": "https://images.ygoprodeck.com/images/cards_small/76812113.jpg", "Harpie's Pet Dragon": "https://images.ygoprodeck.com/images/cards_small/52040216.jpg", "Cyber Harpie Lady": "https://images.ygoprodeck.com/images/cards_small/80316585.jpg", "Elegant Egotist": "https://images.ygoprodeck.com/images/cards_small/90219263.jpg", "Harpie's Feather Duster": "https://images.ygoprodeck.com/images/cards_small/18144507.jpg", "Amazoness Swords Woman": "https://images.ygoprodeck.com/images/cards_small/94004268.jpg"};
function cleanName(n){ return n.replace(/\s*\[.*?\]\s*/g,"").trim(); }

const KEY = "yugioh-collection-v3";
let cards = load();
const $ = (id) => document.getElementById(id);
const form = $("card-form");

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(saved) && saved.length ? saved : [...SAMPLE];
  } catch {
    return [...SAMPLE];
  }
}

function save() { localStorage.setItem(KEY, JSON.stringify(cards)); }
function money(n) { return `$${Number(n).toFixed(2)}`; }
function totalValue(c) { return c.value * c.quantity; }
function totalPaid(c) { return (c.paid || 0) * c.quantity; }
function gain(c) { return totalValue(c) - totalPaid(c); }

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

function render() {
  const q = $("search").value.trim().toLowerCase();
  const sort = $("sort").value;
  let visible = cards.filter((c) =>
    !q || [c.name, c.setCode, c.rarity].join(" ").toLowerCase().includes(q));

  const sorters = {
    "value-desc": (a, b) => totalValue(b) - totalValue(a),
    "value-asc": (a, b) => totalValue(a) - totalValue(b),
    "name": (a, b) => a.name.localeCompare(b.name),
    "gain-desc": (a, b) => gain(b) - gain(a),
  };
  visible = [...visible].sort(sorters[sort]);

  $("cards-body").innerHTML = visible.map((c) => `
    <tr>
      <td><div class="card-cell"><img class="thumb" alt="" loading="lazy" src="${IMG_MAP[cleanName(c.name)]||""}" data-card="${escapeHtml(c.name)}" onclick="showCard(this)" onerror="this.style.visibility='hidden'"><span>${escapeHtml(c.name)}</span></div></td>
      <td>${escapeHtml(c.setCode || "-")}</td>
      <td>${escapeHtml(c.rarity)}</td>
      <td>${c.quantity}</td>
      <td>${c.paid ? money(totalPaid(c)) : "-"}</td>
      <td>${money(totalValue(c))}</td>
      <td>${c.paid ? (gain(c) >= 0 ? "+" : "-") + money(Math.abs(gain(c))) : "-"}</td>
      <td>
        <button class="small" onclick="addDeck(${c.id})">Deck</button><button class="small secondary" onclick="editCard(${c.id})">Edit</button>
        <button class="small secondary" onclick="deleteCard(${c.id})">Delete</button>
      </td>
    </tr>`).join("");

  $("empty").hidden = visible.length > 0;
  $("count").textContent = `(${visible.length} of ${cards.length})`;
  const value = cards.reduce((s, c) => s + totalValue(c), 0);
  const paid = cards.reduce((s, c) => s + totalPaid(c), 0);
  const top = [...cards].sort((a, b) => totalValue(b) - totalValue(a))[0];
  $("summary").textContent =
    `Total value ${money(value)}` +
    (paid ? ` • Paid ${money(paid)} • Gain/loss ${value - paid >= 0 ? "+" : "-"}${money(Math.abs(value - paid))}` : "") +
    (top ? ` • Top card: ${top.name} (${money(totalValue(top))})` : "");
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const id = $("card-id").value;
  const data = {
    name: $("name").value.trim(),
    setCode: $("set-code").value.trim().toUpperCase(),
    rarity: $("rarity").value,
    quantity: Math.max(1, Number($("quantity").value) || 1),
    paid: Number($("paid").value) || 0,
    value: Number($("value").value) || 0,
  };
  if (!data.name) return;
  if (id) {
    cards = cards.map((c) => c.id === Number(id) ? { ...c, ...data } : c);
  } else {
    cards.push({ id: Date.now(), ...data });
  }
  save();
  resetForm();
  render();
});

function resetForm() {
  form.reset();
  $("card-id").value = "";
  $("quantity").value = 1;
  $("form-title").textContent = "Add Card";
  $("save-btn").textContent = "Add Card";
  $("cancel-btn").hidden = true;
}

window.editCard = function (id) {
  const c = cards.find((x) => x.id === id);
  if (!c) return;
  $("card-id").value = c.id;
  $("name").value = c.name;
  $("set-code").value = c.setCode || "";
  $("rarity").value = c.rarity;
  $("quantity").value = c.quantity;
  $("paid").value = c.paid || "";
  $("value").value = c.value;
  $("form-title").textContent = `Edit: ${c.name}`;
  $("save-btn").textContent = "Save Changes";
  $("cancel-btn").hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
};

window.deleteCard = function (id) {
  const c = cards.find((x) => x.id === id);
  if (!confirm(`Delete ${c?.name || "this card"}?`)) return;
  cards = cards.filter((x) => x.id !== id);
  save();
  render();
};

$("cancel-btn").addEventListener("click", resetForm);
$("search").addEventListener("input", render);
$("sort").addEventListener("change", render);

$("reset-btn").addEventListener("click", () => {
  if (!confirm("Reset to the sample collection?")) return;
  cards = [...SAMPLE];
  save();
  resetForm();
  render();
});

$("export-btn").addEventListener("click", () => {
  const rows = [["Card", "Set Code", "Rarity", "Quantity", "Paid Each", "Value Each", "Total Value"],
    ...cards.map((c) => [c.name, c.setCode || "", c.rarity, c.quantity,
      Number(c.paid || 0).toFixed(2), Number(c.value).toFixed(2), totalValue(c).toFixed(2)])];
  const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  link.download = "yugioh-collection.csv";
  link.click();
  URL.revokeObjectURL(link.href);
});

render();

// Card images from the free YGOPRODeck database, cached in the browser
const imgCache = JSON.parse(localStorage.getItem("ygo-img-cache") || "{}");
async function loadImages(){
  for (const img of document.querySelectorAll("img.thumb[data-card]")) { if (img.getAttribute("src")) continue;
    const name = cleanName(img.dataset.card);
    if (imgCache[name]) { img.src = imgCache[name]; continue; }
    try {
      const res = await fetch("https://db.ygoprodeck.com/api/v7/cardinfo.php?name=" + encodeURIComponent(name));
      const data = await res.json();
      const url = data.data?.[0]?.card_images?.[0]?.image_url_small;
      if (url) { img.src = url; imgCache[name] = url; localStorage.setItem("ygo-img-cache", JSON.stringify(imgCache)); }
      else img.style.display = "none";
    } catch { img.style.display = "none"; }
  }
}
window.showCard = function(img){
  if(!img.src) return;
  const big = img.src.replace("_small","");
  const overlay = document.createElement("div");
  overlay.className = "overlay";
  overlay.innerHTML = `<img src="${big}" alt="${escapeHtml(img.dataset.card)}"><p>${escapeHtml(img.dataset.card)} — tap to close</p>`;
  overlay.onclick = () => overlay.remove();
  document.body.appendChild(overlay);
};
const _render = render;
render = function(){ _render(); loadImages(); };
render();

// ===== Dashboard + price history =====
function renderDashboard(){
  const value=cards.reduce((s,c)=>s+totalValue(c),0);
  const paid=cards.reduce((s,c)=>s+totalPaid(c),0);
  const count=cards.reduce((s,c)=>s+c.quantity,0);
  const profit=value-paid, pct=paid?profit/paid*100:0;
  const top=[...cards].sort((a,b)=>totalValue(b)-totalValue(a))[0];
  const stats=[["Total Value",money(value)],["Total Paid",money(paid)],
    ["Profit / Loss",(profit>=0?"+":"-")+money(Math.abs(profit))],
    ["Return",(pct>=0?"+":"")+pct.toFixed(1)+"%"],
    ["Cards Owned",count],["Unique Cards",cards.length],
    ["Top Card",top?money(totalValue(top)):"-"]];
  document.getElementById("stats").innerHTML=stats.map(([l,v])=>
    `<div class="stat"><div class="stat-value">${v}</div><div class="stat-label">${l}</div></div>`).join("");
  const rar={}; cards.forEach(c=>rar[c.rarity]=(rar[c.rarity]||0)+c.quantity);
  const max=Math.max(1,...Object.values(rar));
  document.getElementById("rarity-chart").innerHTML=Object.entries(rar).sort((a,b)=>b[1]-a[1]).map(([r,n])=>
    `<div class="bar-row"><span class="bar-label">${escapeHtml(r)}</span><span class="bar-track"><span class="bar" style="width:${Math.round(n/max*100)}%"></span></span><span class="bar-count">${n}</span></div>`).join("");
  document.getElementById("top5").innerHTML=[...cards].sort((a,b)=>totalValue(b)-totalValue(a)).slice(0,5)
    .map((c,i)=>`<div class="check-row"><span>${i+1}. ${escapeHtml(c.name)}</span><b>${money(totalValue(c))}</b></div>`).join("");
  drawChart(value);
}
function drawChart(currentValue){
  let hist=JSON.parse(localStorage.getItem("ygo-value-history")||"null");
  if(!hist){
    // Sample 30-day history for the demo; real snapshots replace it going forward.
    hist=[]; let v=currentValue*0.88;
    for(let d=30;d>=1;d--){ v*=1+(Math.sin(d)*0.006+0.004); hist.push({date:new Date(Date.now()-d*864e5).toISOString().slice(0,10),value:Math.round(v*100)/100,sample:true}); }
  }
  const today=new Date().toISOString().slice(0,10);
  const last=hist[hist.length-1];
  if(!last||last.date!==today) hist.push({date:today,value:currentValue});
  else last.value=currentValue;
  localStorage.setItem("ygo-value-history",JSON.stringify(hist.slice(-90)));
  document.getElementById("chart-note").textContent="Daily snapshots save automatically. Early points are sample history for the demo.";
  const cv=document.getElementById("price-chart"),ctx=cv.getContext("2d");
  const W=cv.width,H=cv.height,pad=46; ctx.clearRect(0,0,W,H);
  const vals=hist.map(h=>h.value),min=Math.min(...vals)*0.98,max=Math.max(...vals)*1.02;
  ctx.strokeStyle="#334155";ctx.fillStyle="#94a3b8";ctx.font="13px system-ui";
  for(let i=0;i<=4;i++){const y=pad+(H-2*pad)*i/4;const val=max-(max-min)*i/4;
    ctx.beginPath();ctx.moveTo(pad,y);ctx.lineTo(W-pad,y);ctx.stroke();
    ctx.fillText("$"+Math.round(val),4,y+4);}
  ctx.beginPath();ctx.strokeStyle="#f59e0b";ctx.lineWidth=3;
  hist.forEach((h,i)=>{const x=pad+(W-2*pad)*i/Math.max(1,hist.length-1);
    const y=pad+(H-2*pad)*(1-(h.value-min)/(max-min)); i?ctx.lineTo(x,y):ctx.moveTo(x,y);});
  ctx.stroke();
  ctx.lineTo(W-pad,H-pad);ctx.lineTo(pad,H-pad);ctx.closePath();
  ctx.fillStyle="rgba(245,158,11,.18)";ctx.fill();
  ctx.fillStyle="#e2e8f0";ctx.fillText(hist[0].date,pad,H-14);
  const lastDate=hist[hist.length-1].date;ctx.fillText(lastDate,W-pad-72,H-14);
}
const _renderDash=render;
render=function(){_renderDash();renderDashboard();};
render();

// ===== Advanced: deck, wishlist, sets, gallery, import =====
let deck=JSON.parse(localStorage.getItem("ygo-deck")||"[]");
let wishlist=JSON.parse(localStorage.getItem("ygo-wishlist")||"[]");
const BANLIST={"Pot of Greed":"Forbidden","Graceful Charity":"Forbidden","Monster Reborn":"Limited","Change of Heart":"Limited","Raigeki":"Limited","Dark Hole":"Limited","Harpie's Feather Duster":"Limited","Card Destruction":"Limited"};
window.addDeck=function(id){const c=cards.find(x=>x.id===id);if(!c)return;
  if(deck.filter(n=>n===c.name).length>=3)return alert("Max 3 copies of a card in a deck");
  deck.push(c.name);localStorage.setItem("ygo-deck",JSON.stringify(deck));renderAdvanced();};
function renderAdvanced(){
  document.getElementById("deck-count").textContent=deck.length;
  const counts={};deck.forEach(n=>counts[n]=(counts[n]||0)+1);
  document.getElementById("deck").innerHTML=deck.length?Object.entries(counts).map(([n,c])=>
    `<div class="check-row"><span>${escapeHtml(n)} x${c} ${BANLIST[n]?`<b style="color:#fca5a5">${BANLIST[n]}</b>`:""}</span><button class="small secondary" onclick="removeDeck('${escapeHtml(n).replace(/'/g,"\\'")}')">Remove</button></div>`).join("")
    +`<p class="muted">${deck.length>=40&&deck.length<=60?"Legal deck size ✓":"Deck must be 40-60 cards"}</p>`
    :"<p class='muted'>Deck is empty.</p>";
  document.getElementById("wishlist").innerHTML=wishlist.length?wishlist.map((w,i)=>
    `<div class="check-row"><span>${escapeHtml(w.name)}</span><b>Target ${money(w.price)}</b><button class="small secondary" onclick="removeWish(${i})">Remove</button></div>`).join("")
    :"<p class='muted'>No wishlist cards yet.</p>";
  const sets={};cards.forEach(c=>{const s=(c.setCode||"").split("-")[0];if(s)sets[s]=(sets[s]||0)+1;});
  document.getElementById("sets").innerHTML=Object.entries(sets).sort((a,b)=>b[1]-a[1]).slice(0,10).map(([s,n])=>
    `<div class="bar-row"><span class="bar-label">${escapeHtml(s)}</span><span class="bar-track"><span class="bar" style="width:${Math.min(100,n*8)}%"></span></span><span class="bar-count">${n}</span></div>`).join("");
}
window.removeDeck=function(name){const i=deck.indexOf(name);if(i>=0)deck.splice(i,1);localStorage.setItem("ygo-deck",JSON.stringify(deck));renderAdvanced();};
window.removeWish=function(i){wishlist.splice(i,1);localStorage.setItem("ygo-wishlist",JSON.stringify(wishlist));renderAdvanced();};
document.getElementById("wish-add").onclick=()=>{
  const name=document.getElementById("wish-name").value.trim();if(!name)return;
  wishlist.push({name,price:Number(document.getElementById("wish-price").value)||0});
  localStorage.setItem("ygo-wishlist",JSON.stringify(wishlist));renderAdvanced();};
document.getElementById("gallery-btn").onclick=()=>document.body.classList.toggle("gallery");
document.getElementById("ygo-import").addEventListener("change",e=>{
  const f=e.target.files[0];if(!f)return;f.text().then(t=>{
    let added=0;t.trim().split(/\r?\n/).slice(1).forEach(line=>{
      const c=line.split(",").map(x=>x.replace(/^"|"$/g,"").trim());
      if(c[0]){cards.push({id:Date.now()+added,name:c[0],setCode:c[1]||"",rarity:c[2]||"Common",quantity:Number(c[3])||1,paid:Number(c[4])||0,value:Number(c[5])||0});added++;}});
    save();render();alert(`Imported ${added} cards`);});});
const _renderAdv=render;render=function(){_renderAdv();renderAdvanced();};render();
