// Battledroids, A Game of Armored Combat (FASA 1604, 1984), declared as the differences from BattleTech, Second Edition (plan battledroids). One book
// for play and construction: Battledroids of 5 to 100 tons, the 14 rows of its Weapons Table (p. 20), the single heat sink and the jump jet its design
// chapter gives (pp. 24-25), and nothing else. No price, no Battle Value, no levels and no dates. Nothing here quotes the book; every page is a printed
// page read against the page image (edition-battledroids-1984-audit.md sections 3, 5, 6 and 9).
import { BATTLEDROIDS_TIERS } from "./battledroids-tiers";
import { BATTLEDROIDS_FIXED_UNITS, BATTLEDROIDS_KIT_BACKS, BATTLEDROIDS_KIT_BOOKLETS, BATTLEDROIDS_OTHER_DESIGNS_LIST, BATTLEDROIDS_READY_MADE_LIST } from "./battledroids-units";
import { PARTS_IN_EDITION } from "./chassis";
import type { EditionDiff } from "./edition-diff";

const BOOK = "Battledroids";
/** The Weapons Table (printed p. 20) is PDF index 29; the design chapter is pp. 23-25 (indices 32-34). */
const TABLE = 20;

/** The 14 rows of the table. Its one "Auto Cannon" row prints the AC/5's figures. */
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

/** The book's page for each finding of the design chapter (audit s. 3): step 1 and its Engine Table on p. 23, steps 3 to 7 on p. 24 (the cockpit and
 * gyro, the Internal Structure Table, the jump jets, the extra heat sinks and the armor), steps 8 to 10 on p. 25 (the weapons and their ammunition,
 * the Critical Hit Charts with a slot for every heat sink, and the armor's allocation). */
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
  "minimum-ammo": 25,
  ammunition: 25,
  armor: 25,
  slots: 25,
} as const;

/** The Engine Table's maker for each of its 79 ratings, as p. 23 prints them (read on the page image and the extract alike). Its 13 names are Omni,
 * GM, Pitban, Nissan, VOX, DAV, Leenex, Hermes, Vlar, Magna, LTV, CoreTek and Strand, and it spells 195 "Nisson" where every later book prints
 * "Nissan" (audit s. 3.3). The shared table prints Hermes at 135 and the 1985 book's own table differs again, so the book's column is kept whole. */
const ENGINE_MAKERS: Record<number, string> = {
  10: "Omni", 15: "GM", 20: "Pitban", 25: "Omni", 30: "Nissan", 35: "VOX", 40: "GM", 45: "GM", 50: "DAV", 55: "VOX",
  60: "Leenex", 65: "Nissan", 70: "Omni", 75: "GM", 80: "VOX", 85: "DAV", 90: "DAV", 95: "Nissan", 100: "Hermes",
  105: "DAV", 110: "GM", 115: "GM", 120: "GM", 125: "Nissan", 130: "Vlar", 135: "Magna", 140: "Hermes", 145: "Leenex",
  150: "Omni", 155: "Nissan", 160: "LTV", 165: "VOX", 170: "DAV", 175: "Omni", 180: "GM", 185: "GM", 190: "DAV",
  195: "Nisson", 200: "Nissan", 205: "Vlar", 210: "GM", 215: "CoreTek", 220: "DAV", 225: "VOX", 230: "Leenex",
  235: "GM", 240: "Pitban", 245: "Magna", 250: "Magna", 255: "Strand", 260: "Magna", 265: "Vlar", 270: "GM",
  275: "CoreTek", 280: "VOX", 285: "Pitban", 290: "Omni", 295: "GM", 300: "Vlar", 305: "GM", 310: "Magna", 315: "GM",
  320: "Pitban", 325: "VOX", 330: "VOX", 335: "Leenex", 340: "VOX", 345: "Vlar", 350: "Magna", 355: "LTV",
  360: "Hermes", 365: "Hermes", 370: "Magna", 375: "GM", 380: "GM", 385: "LTV", 390: "Magna", 395: "Hermes", 400: "LTV",
};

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
      // The book builds no vehicle: its tanks, jeeps and infantry are fixed units (audit s. 2).
      "typePages.vehicle": "absent",
      // The ten listings of pp. 16-17 and the fixed units of pp. 22-23 carry the book's own pages, which the map does not hold: the walk leaves
      // both lists as they are.
      readyMade: "own",
      // The designs printed outside that list carry their own books and pages too (the Merlin in this book, the Spider in Game News, the kit backs).
      otherDesigns: "own",
      fixedUnits: "own",
      // The tiers carry the book's own pages (pp. 1-6, 7-13, 14-25) and the statistics table's p. 6.
      tiers: "own",
      // The quad rules are the kit box back's, on its one side.
      quad: "own",
      "tonnage.page": 23,
      "minimumAmmo.page": 25,
      "structure.page": 24,
      // The jump jet's own page: the patch's 24 is a base page, and the map turns it into 23 without this.
      "jumpJet.page": 24,
      "rearArmorOwnMaximum.page": 25,
      "heat.cite.page": 12,
      ...Object.fromEntries(Object.entries(CHECK_PAGES).map(([key, page]) => [`checkPages.${key}`, page])),
    },
  },
  // Its Weapons Table's 14 rows and 9 bins, and the two construction items its design chapter gives outside the table: the single heat sink and the
  // jump jet (pp. 24-25). The book lists nothing else: no AC/2, 10 or 20, no vehicle flamer, no double sink, no ER or pulse, no Clan row.
  equipment: {
    only: [],
    plus: [...rowsAt(TABLE, [...ROWS, ...AMMO]), ...rowsAt(24, ["heat-sink-is", "jump-jet-is"])],
  },
  // The design chapter prints the standard fusion engine and gyro (pp. 23-24), the cockpit, standard structure and single heat sink (p. 24), standard
  // armor (p. 24) and the biped body (p. 23). No XL or Light engine, no endo steel, no ferro-fibrous, no double sink, no MASC or TSM, and no
  // Land-Air 'Mech.
  parts: {
    only: [],
    // The four-legged body is the one part the book does not print: the Crabgunner kit box back prints a four-legged droid and its special rules (page 1).
    plus: [...(PARTS_IN_EDITION["battledroids"] ?? []), ["configuration:quad", 1, BATTLEDROIDS_KIT_BACKS]],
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
    // No weapon may split between two locations: the book prints no split rule and asks for that many blank spaces in one location (p. 25).
    splitOnly: [],
    // The checks the book has no rules for: no level, era, shields, superheavy or primitive 'Mech, quadvee, patchwork, FrankenMech, OmniMech,
    // Artemis, myomer choice, stealth, AES, UMU, Clan CASE or pairing.
    checksOff: ["era", "level", "shields", "superheavy", "primitive", "quadvee", "patchwork", "frankenmech", "omni", "artemis", "myomer", "stealth", "aes", "umu", "clan-case", "pairing"],
    // Its Engine Table's maker for every rating, and its 170 engine at 6.5 tons where the shared table prints 6 (p. 23).
    engineMakers: ENGINE_MAKERS,
    engineWeight: { 170: 6.5 },
    // Jump jets weigh half a ton for each Jumping MP at every tonnage, and the book puts no cap on them: the Griffin walks 5 and jumps 6 (p. 24).
    jumpJet: { tonsPerMp: 0.5, cap: "none", page: 24 },
    // The Internal Structure Table prints a 5-ton row the shared table has not (p. 24). It also prints 15 boxes for a 60-ton leg and 14 for a 65-ton
    // leg, the two rows swapped: the 1987 Manual, the Compendium, CityTech and the later tables read 14 and 15, the legs would never fall as the
    // weight rises, and this book's own Merlin text (p. 24) reads a 60-ton leg as 14. The shared 14 and 15 stand, noted on the designs they touch.
    structure: { page: 24, rows: { 5: { ct: 3, side: 2, arm: 1, leg: 1 } } },
    // Every heat sink takes a critical slot, the ten free ones too: the engine holds none (pp. 24-25).
    sinksInEngine: 0,
    // A ton of ammunition for each kind of missile launcher or ballistic weapon, not each launcher (p. 25: the Crusader's two SRM 6 racks share
    // one ton), and the machine gun's ton holds 200 shots.
    minimumAmmo: { tons: 1, machineGunTons: 1, perWeapon: false, page: 25 },
    // The heat scale of pp. 12-13 as every sheet of the book prints it: boxes 0 to 30 with no Overflow box, in the sheet's own words ("Move", "Fire")
    // with the rule's signs, since the sheet leaves the sign off the number. The thresholds equal the later books' (audit s. 7.5).
    heat: {
      cite: { book: BOOK, page: 12 },
      top: 30,
      overflow: false,
      rows: [
        { level: 30, effect: "Shutdown" },
        { level: 28, effect: "Ammo explosion, avoid on 8+" },
        { level: 26, effect: "Shutdown, avoid on 10+" },
        { level: 25, effect: "-5 Move" },
        { level: 24, effect: "+4 Fire" },
        { level: 23, effect: "Ammo explosion, avoid on 6+" },
        { level: 22, effect: "Shutdown, avoid on 8+" },
        { level: 20, effect: "-4 Move" },
        { level: 19, effect: "Ammo explosion, avoid on 4+" },
        { level: 18, effect: "Shutdown, avoid on 6+" },
        { level: 17, effect: "+3 Fire" },
        { level: 15, effect: "-3 Move" },
        { level: 14, effect: "Shutdown, avoid on 4+" },
        { level: 13, effect: "+2 Fire" },
        { level: 10, effect: "-2 Move" },
        { level: 8, effect: "+1 Fire" },
        { level: 5, effect: "-1 Move" },
      ],
    },
    // The sheet of the box (audit s. 8): a grid of 30 heat sink boxes, ten to a row; the DroidWarrior block with a Pilot Skill and a Gunnery Skill and
    // hits 3, 5, 7, 10, 11, Dead; a critical chart whose two groups of six are marked 1 and 2; and three hit boxes (engine 3, gyro 2, sensors 2).
    sheetOwn: {
      heatSinkGrid: { columns: 10, rows: 3 },
      warrior: { title: "DROIDWARRIOR", pilot: "Pilot Skill:", gunnery: "Gunnery Skill:", hits: "DroidWarrior Hits" },
      groupMarks: ["1", "2"],
      hitBoxes: [
        { label: "Engine Hits", boxes: 3 },
        { label: "Gyro Hits", boxes: 2 },
        { label: "Sensor Hits", boxes: 2 },
      ],
    },
    // The page of each finding, on this book's own pages.
    checkPages: CHECK_PAGES,
    // The ten Battledroids its Expert chapter lists (pp. 16-17), figure for figure, each with the slip its own figures leave.
    readyMade: BATTLEDROIDS_READY_MADE_LIST,
    // The designs it prints outside that list: its own Merlin worked example, and the pages of Game News #3 and the 1984 TCI kit boxes.
    otherDesigns: BATTLEDROIDS_OTHER_DESIGNS_LIST,
    // The three tanks, two jeeps and one 9-man squad it prints with no construction rules (pp. 22-23).
    fixedUnits: BATTLEDROIDS_FIXED_UNITS,
    // Its three tiers (Basic pp. 1-6, Advanced pp. 7-13, Expert pp. 14-25) and the Basic Game Statistics table of p. 6.
    tiers: BATTLEDROIDS_TIERS,
    // The three special rules of the Crabgunner box back for four-legged walkers, and nothing else: it prints no construction rule for the body.
    quad: {
      cite: { book: BATTLEDROIDS_KIT_BACKS, page: 1 }, armsAsLegs: true, noJump: true, noPunch: true, fallingBonus: -3,
      // The Set 1 booklet's Scorpion sheet words the rules more fully (and takes the -3 on the Piloting Skill Roll Table where the box back says the Falling and Standing Table).
      booklet: {
        cite: { book: BATTLEDROIDS_KIT_BOOKLETS, page: 1 },
        lines: [
          "It may not make Death From Above attacks or use clubs.",
          "The booklet gives the -3 on the Piloting Skill Roll Table; the Crabgunner box back gives it on the Falling and Standing Table. Both are printed.",
          "With one leg blown off it may not run. With two legs lost it loses the -3 modifier to skill rolls. With three legs lost it may no longer move.",
        ],
      },
    },
  },
  // The Second Edition's material this book does not have: CityTech's vehicle construction and its platoons. Its price, its Land-Air 'Mech and its
  // free actuators are already gone from the Second Edition (the 1984 sheet prints the hand and lower arm and no rule takes them off, audit s. 3).
  drop: ["units", "vehicle"],
};
