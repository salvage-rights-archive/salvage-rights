// BattleTech, Second Edition (FASA 1604, 1985), declared as the differences from The BattleTech Manual (plan second-edition, task 1). The book
// is the 1985 box alone: 'Mechs of 10 to 100 tons on the pull-out Weapons Table, no Clan, no advanced equipment, no Land-Air 'Mech, no price and
// no Battle Value. CityTech (FASA 1608, 1986) is the edition's second book and joins with its vehicles and infantry (plan tasks 3-4). Nothing
// here quotes the book; every page is a printed page read against the page images (edition-2nd-1985-citytech-1986-audit.md sections 1.1 to 1.9).
import { PARTS_IN_EDITION } from "./chassis";
import type { EditionDiff } from "./edition-diff";
import { SECOND_EDITION_READY_MADE_LIST } from "./second-edition-ready-made";
import { SECOND_EDITION_UNITS } from "./second-edition-units";

const BOOK = "BattleTech (Second Edition)";
/** CityTech (FASA 1608, 1986), the edition's second book: its vehicles and infantry are printed there (plan tasks 3-4). */
const CITYTECH = "CityTech";
/** The pull-out Weapons Table (audit s. 1.5) is an unnumbered sheet, so it is cited by its PDF index, as every sheet is. */
const SHEET = 27;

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

/** CityTech's page for each vehicle finding (audit s. 2.3): its Vehicle Table and the steps that build a vehicle, pp. 30-33. */
const VEHICLE_PAGES = {
  type: 30,
  weight: 30,
  "engine-rating": 31,
  engine: 31,
  // The Engine Table of p. 31 serves the vehicles, fusion and internal combustion in its two columns.
  "engine-table": 31,
  armor: 32,
  heat: 32,
  turret: 32,
  // A ton of ammunition for each launcher or ballistic weapon, the machine gun's ton holding 200 shots (p. 32).
  "minimum-ammo": 32,
  "equipment-ammo": 32,
  equipment: 32,
  "equipment-place": 32,
  // The table's own lines beside the three types: the ground each may not enter (p. 30).
  "table-limits": 30,
} as const;

/** The book's page for each finding of the design chapter (audit s. 1.3): steps 1 to 11 on pp. 37 to 40. */
const CHECK_PAGES = {
  weight: 37,
  engine: 37,
  "engine-rating": 37,
  "unit-type": 37,
  configuration: 37,
  "heat-sinks": 39,
  jump: 39,
  "placement-jump": 39,
  // Weapons in the rear torso fire to the rear, which the sheets print as "CT (R)" (audit s. 1.3); the chapter itself is p. 40.
  "placement-rear": 20,
  "minimum-ammo": 39,
  ammunition: 39,
  armor: 40,
  slots: 37,
} as const;

export const SECOND_EDITION: EditionDiff = {
  edition: "second-edition",
  base: "manual-1987",
  name: BOOK,
  book: BOOK,
  printing: "FASA 1604, 1985",
  // The 1985 box for play and construction, and CityTech as the edition's second book: its vehicle and infantry pages are printed there.
  books: [
    { role: "play", title: BOOK, printing: "FASA 1604, 1985" },
    { role: "construction", title: BOOK, printing: "FASA 1604, 1985" },
    { role: "companion", title: CITYTECH, printing: "FASA 1608, 1986" },
  ],
  // No Battle Value, Combat Value or other balance figure of any kind (audit s. 1.7): no label and no stand-in.
  noBattleValue: true,
  // The book shares no page numbering with the Manual, so nothing is mapped page for page: every page is given by path.
  pages: {
    map: {},
    byPath: {
      constructionPage: 37,
      "typePages.mech": 37,
      "tonnage.page": 37,
      // Front and rear armor are allocated apart, each at most twice the location's structure, with no limit on a torso's two faces together.
      "rearArmorOwnMaximum.page": 40,
      "minimumAmmo.page": 39,
      "structure.page": 38,
      "typePages.vehicle": 30,
      "vehicle.ammoLot.page": 32,
      "vehicle.hoverEngine.page": 31,
      "vehicle.heatSinkField.page": 32,
      "vehicle.mechOnly.0.page": 30,
      // CityTech builds no VTOL, so its table has no turret line for one.
      "vehicle.checkPages.type-vtol-turret": "absent",
      // CityTech's fifteen platoons (p. 36), their to-hit numbers (p. 35) and the damage by the men left on its Infantry Record Form (PDF index 24).
      // The ready-made list carries its own page for each design, the 1985 book or CityTech: the walk leaves it as it is.
      readyMade: "own",
      "units.platoons.unitsPage": 36,
      "units.platoons.tablesPage": 24,
      "units.platoons.damagePage": 24,
      "units.platoons.rangePage": 35,
      ...Object.fromEntries(Object.entries(VEHICLE_PAGES).map(([key, page]) => [`vehicle.checkPages.${key}`, page])),
      ...Object.fromEntries(Object.entries(CHECK_PAGES).map(([key, page]) => [`checkPages.${key}`, page])),
    },
  },
  // The pull-out Weapons Table and its bins, the two construction items the design text gives outside it - the single heat sink and the
  // jump jet (p. 39) - and CityTech's Weapons Table rows this book adds: the three larger autocannon and their bins (p. 34). The machine gun's
  // weight prints "5" with no decimal point at 600 dpi (audit s. 4); the catalog keeps .5, as CityTech prints it.
  equipment: {
    only: [],
    plus: [
      ...rowsAt(SHEET, [...ROWS, ...AMMO]),
      ...rowsAt(39, ["heat-sink-is", "jump-jet-is"]),
      ...(["ac-2-is", "ac-10-is", "ac-20-is", "ammo-ac-2-is", "ammo-ac-10-is", "ammo-ac-20-is"] as const).map((id) => [id, 34, CITYTECH] as const),
    ],
  },
  // The design chapter prints the standard fusion engine and gyro (pp. 37-38), the cockpit (p. 38), standard structure (p. 38), the single heat
  // sink (p. 39), standard armor (p. 40) and the biped body (p. 37). No XL or Light engine, no endo steel, no ferro-fibrous, no double sink, no
  // MASC or TSM, no quad and no Land-Air 'Mech.
  parts: {
    only: [],
    plus: [...(PARTS_IN_EDITION["second-edition"] ?? [])],
  },
  // The 1985 book builds the BattleMech, and CityTech builds its vehicles and lists its fifteen infantry platoons. It has no battle armor.
  unitTypes: { only: ["mech", "vehicle", "infantry"] },
  // Inner Sphere only: the Clans came later than this book (audit s. 1.9).
  techBases: ["inner-sphere"],
  // The book prints no level word at all, so the ladder's first rung is the app's own name rather than a borrowed level.
  ruleset: { levels: ["standard", "licensed-noncanon", "fan-made", "unlimited"], levelLabels: { standard: "Standard" } },
  rules: {
    // Nothing is tested for a level: the book marks none (audit s. 1.9).
    levels: false,
    // 10 to 100 tons in 5-ton steps (p. 37). The book prints no under-weight rule at all, so unused tonnage is legal.
    tonnage: { min: 10, max: 100, step: 5, page: 37 },
    // No weapon may split between two locations: the book prints no split rule and asks for that many blank spaces in one location (p. 40).
    splitOnly: [],
    // The checks the book has no rules for: no level, era, shields, superheavy or primitive 'Mech, quadvee, patchwork, FrankenMech, OmniMech,
    // Artemis, myomer choice, stealth, AES, UMU, Clan CASE or pairing.
    checksOff: ["era", "level", "shields", "superheavy", "primitive", "quadvee", "patchwork", "frankenmech", "omni", "artemis", "myomer", "stealth", "aes", "umu", "clan-case", "pairing"],
    // The Engine Table prints its makers on p. 37, and spells this one "Nisson" at ratings 195 and 200 (audit s. 1.3), where the later books
    // print "Nissan": the book's own spelling stands for its own edition.
    engineMakers: { 195: "Nisson", 200: "Nisson" },
    // At least a ton of ammunition for each missile launcher or ballistic weapon, and the machine gun's ton holds 200 shots (p. 39). The book
    // asks it of each weapon, so two launchers need two tons, and it prints no half-ton machine-gun lot.
    minimumAmmo: { tons: 1, machineGunTons: 1, perWeapon: true, page: 39 },
    // The Internal Structure Table of p. 38 prints 15 boxes for a 60 ton 'Mech's legs and 14 for a 65 tonner: the two rows swapped. The worked
    // example of p. 38 reads a 60-ton leg as 14, the 1987 Manual, the Compendium, CityTech and the later tables read 14 and 15, and the legs would
    // otherwise fall as the weight rises. The shared table stands (no row is overridden, the page is kept for the cite), noted on the designs it touches.
    structure: { page: 38, rows: {} },
    // The engine holds all ten of its free heat sinks (p. 39): the book prints no rating / 25 rule, so none of them waits for a slot.
    sinksInEngine: 10,
    // The heat scale of the book's own pull-out sheet (PDF index 1, unnumbered), read on the page image: boxes 00 to 30 with no Overflow box, in
    // the sheet's own words. Its sheet prints the fire modifiers with a minus sign ("-1 Modifier to Fire"); the rule of p. 28 adds the number to
    // the to-hit number, so the sign here is the rule's, as the later books print it. The triggers equal every edition's table (audit s. 1.8).
    heat: {
      cite: { book: BOOK, page: 1 },
      top: 30,
      overflow: false,
      rows: [
        { level: 30, effect: "Shutdown" },
        { level: 28, effect: "Ammo Explosion, avoid on 8+" },
        { level: 26, effect: "Shutdown, avoid on 10+" },
        { level: 25, effect: "-5 Movement Points" },
        { level: 24, effect: "+4 Modifier to Fire" },
        { level: 23, effect: "Ammo Explosion, avoid on 6+" },
        { level: 22, effect: "Shutdown, avoid on 8+" },
        { level: 20, effect: "-4 Movement Points" },
        { level: 19, effect: "Ammo Explosion, avoid on 4+" },
        { level: 18, effect: "Shutdown, avoid on 6+" },
        { level: 17, effect: "+3 Modifier to Fire" },
        { level: 15, effect: "-3 Movement Points" },
        { level: 14, effect: "Shutdown, avoid on 4+" },
        { level: 13, effect: "+2 Modifier to Fire" },
        { level: 10, effect: "-2 Movement Points" },
        { level: 8, effect: "+1 Modifier to Fire" },
        { level: 5, effect: "-1 Movement Points" },
      ],
    },
    // CityTech's Vehicle Table and steps (pp. 30-33): three types, internal combustion or the standard fusion engine, standard armor alone, a power
    // amplifier a ton for each 10 tons of energy weapons, a turret a tenth of its weapons, and the single heat sink a field rather than an item. Its
    // pages, and the book its findings cite, are CityTech's.
    vehicle: {
      motives: ["tracked", "wheeled", "hover"],
      citeBook: CITYTECH,
      checkPages: VEHICLE_PAGES,
      // A ton of ammunition for each launcher or ballistic weapon; the machine gun's ton holds 200 shots (p. 32).
      ammoLot: { tons: 1, machineGunTons: 1, page: 32 },
      // The note under the engine rating formula: the least engine of a hovercraft is 20% of the final vehicle tonnage (p. 31).
      hoverEngine: { page: 31 },
      // The table's own lines beside the three types, in its own words (p. 30).
      terrain: { tracked: "heavy woods or water hexes", wheeled: "rough terrain, light woods, heavy woods or water hexes", hover: "light or heavy woods" },
      heatSinkField: { stems: ["heat-sink"], page: 32 },
      // Its vehicle chapter gives no jump jets: they are the BattleMech's (p. 30).
      mechOnly: [{ what: "jump jets", stems: ["jump-jet"], page: 30 }],
    },
    // CityTech's fifteen fixed platoons, their cost/tonnage (p. 36), their to-hit numbers by range (p. 35) and the damage by the men left on its
    // Infantry Record Form (PDF index 24). The book lists no battle armor. Its pages and cites are CityTech's.
    units: SECOND_EDITION_UNITS,
    // The 1985 book sample Mechs and CityTech Mechs and vehicles, figures only (data/second-edition-ready-made.ts).
    readyMade: SECOND_EDITION_READY_MADE_LIST,
    // The page of each finding, on this book's own pages (design 2.4).
    checkPages: CHECK_PAGES,
  },
  // The Manual's material this book does not have: its Land-Air 'Mech, its cost charts, its anti-'Mech attack table (CityTech prints none) and its
  // free actuators (the 1985 sheet prints the hand and lower arm and no rule takes them off, audit s. 1.3).
  drop: ["lam", "cost", "units.antiMech", "armActuatorsFree", "fixedDropShips"],
};
