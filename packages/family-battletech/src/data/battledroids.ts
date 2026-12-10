// Battledroids, A Game of Armored Combat (FASA 1604, 1984), declared as the differences from BattleTech, Second Edition (plan battledroids, task 1).
// One book for play and construction: Battledroids of 5 to 100 tons, the 13 rows of its Weapons Table (p. 20), the single heat sink and the jump jet
// its design chapter gives (p. 24), and nothing else. No price, no Battle Value, no levels and no dates. Nothing here quotes the book; every page is a
// printed page read against the page image (edition-battledroids-1984-audit.md sections 3, 5, 6 and 9).
import { PARTS_IN_EDITION } from "./chassis";
import type { EditionDiff } from "./edition-diff";

const BOOK = "Battledroids";
/** The Weapons Table (printed p. 20) is PDF index 29; the design chapter is pp. 23-25 (indices 32-34). */
const TABLE = 20;

/** The 13 rows of the table. Its one "Auto Cannon" row prints the AC/5's figures. */
const ROWS = [
  "small-laser-is", "medium-laser-is", "large-laser-is", "ppc-is", "flamer-is",
  "ac-5-is", "machine-gun-is",
  "lrm-5-is", "lrm-10-is", "lrm-15-is", "lrm-20-is", "srm-2-is", "srm-4-is", "srm-6-is",
] as const;
/** The bins the table gives: 20 shots a ton for the autocannon and 200 for the machine gun, none for the lasers, the PPC and the flamer. */
const AMMO = [
  "ammo-ac-5-is", "ammo-machine-gun-is",
  "ammo-lrm-5-is", "ammo-lrm-10-is", "ammo-lrm-15-is", "ammo-lrm-20-is",
  "ammo-srm-2-is", "ammo-srm-4-is", "ammo-srm-6-is",
] as const;

const rowsAt = (page: number, ids: readonly string[]): (readonly [string, number])[] => ids.map((id) => [id, page] as const);

/** The book's page for each finding of the design chapter (audit s. 3): steps 1 to 11 on pp. 23 to 25. */
const CHECK_PAGES = {
  weight: 23,
  engine: 23,
  "engine-rating": 23,
  "unit-type": 23,
  configuration: 23,
  "heat-sinks": 24,
  jump: 24,
  "placement-jump": 24,
  "placement-rear": 24,
  "minimum-ammo": 24,
  ammunition: 24,
  armor: 25,
  slots: 24,
} as const;

export const BATTLEDROIDS: EditionDiff = {
  edition: "battledroids",
  base: "second-edition",
  name: BOOK,
  book: BOOK,
  printing: "FASA 1604, 1984",
  // One book for play and construction.
  books: [
    { role: "play", title: BOOK, printing: "FASA 1604, 1984" },
    { role: "construction", title: BOOK, printing: "FASA 1604, 1984" },
  ],
  // No Battle Value, Combat Value or other balance figure of any kind (audit s. 6): no label and no stand-in.
  noBattleValue: true,
  // The book shares no page numbering with the Second Edition, so nothing is mapped page for page: every page is given by path.
  pages: {
    // The Second Edition's pages this book answers on its own: its heat scale (p. 1) is the heat scale of pp. 12-13, its design chapter (pp. 37-40)
    // is pp. 23-25, and the CityTech pages its vehicles and platoons came from (pp. 24, 30, 32, 35-36) are the tank, jeep and infantry pages (pp. 22-23).
    map: { 1: 12, 24: 23, 30: 22, 32: 22, 35: 23, 36: 23, 37: 23, 38: 24, 39: 24, 40: 25 },
    byPath: {
      constructionPage: 23,
      "typePages.mech": 23,
      "tonnage.page": 23,
      "minimumAmmo.page": 24,
      "structure.page": 24,
      "rearArmorOwnMaximum.page": 25,
      "heat.cite.page": 12,
      ...Object.fromEntries(Object.entries(CHECK_PAGES).map(([key, page]) => [`checkPages.${key}`, page])),
    },
  },
  // Its Weapons Table's 13 rows and 9 bins, and the two construction items its design chapter gives outside the table: the single heat sink and the
  // jump jet (p. 24). The book lists nothing else: no AC/2, 10 or 20, no vehicle flamer, no double sink, no ER or pulse, no Clan row.
  equipment: {
    only: [],
    plus: [...rowsAt(TABLE, [...ROWS, ...AMMO]), ...rowsAt(24, ["heat-sink-is", "jump-jet-is"])],
  },
  // The design chapter prints the standard fusion engine and gyro (p. 23), the cockpit and standard structure (p. 24), the single heat sink (p. 24),
  // standard armor (p. 25) and the biped body (p. 23). No XL or Light engine, no endo steel, no ferro-fibrous, no double sink, no MASC or TSM, no quad
  // and no Land-Air 'Mech.
  parts: {
    only: [],
    plus: [...(PARTS_IN_EDITION["battledroids"] ?? [])],
  },
  // The book builds the Battledroid alone: its tanks, jeeps and infantry squad are fixed units with no construction rules (audit s. 2).
  unitTypes: { only: ["mech"] },
  // Successor States only: the Clans came later than this book (audit s. 9).
  techBases: ["inner-sphere"],
  // The book prints no level word at all: its three tiers are play tiers, not rules levels (audit s. 9).
  ruleset: { levels: ["standard", "licensed-noncanon", "fan-made", "unlimited"], levelLabels: { standard: "Standard" } },
  rules: {
    // Nothing is tested for a level: the book marks none.
    levels: false,
    // 5 to 100 tons in 5-ton steps (p. 23). The book prints no under-weight rule, so unused tonnage is legal.
    tonnage: { min: 5, max: 100, step: 5, page: 23 },
    // No weapon may split between two locations: the book prints no split rule and asks for that many blank spaces in one location (p. 24).
    splitOnly: [],
    // The checks the book has no rules for: no level, era, shields, superheavy or primitive 'Mech, quadvee, patchwork, FrankenMech, OmniMech,
    // Artemis, myomer choice, stealth, AES, UMU, Clan CASE or pairing.
    checksOff: ["era", "level", "shields", "superheavy", "primitive", "quadvee", "patchwork", "frankenmech", "omni", "artemis", "myomer", "stealth", "aes", "umu", "clan-case", "pairing"],
    // At least a ton of ammunition for each missile launcher or ballistic weapon (p. 24), and the machine gun's ton holds 200 shots.
    minimumAmmo: { tons: 1, machineGunTons: 0.5, page: 24 },
    // The heat scale of pp. 12-13, whose thresholds equal the later books' (audit s. 7.5).
    heat: { cite: { book: BOOK, page: 12 } },
    // The page of each finding, on this book's own pages.
    checkPages: CHECK_PAGES,
  },
  // The Second Edition's material this book does not have: CityTech's vehicle construction and its platoons. Its price, its Land-Air 'Mech and its
  // free actuators are already gone from the Second Edition (the 1984 sheet prints the hand and lower arm and no rule takes them off, audit s. 3).
  drop: ["units", "vehicle"],
};
