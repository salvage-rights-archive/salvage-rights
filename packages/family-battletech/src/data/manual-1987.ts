// The BattleTech Manual: The Rules of Warfare (FASA 1626, 1987), declared as the differences from The BattleTech Compendium (plan
// manual-1987, task 1). The book compiles BattleTech, CityTech and AeroTech for the Inner Sphere alone: 'Mechs of 10 to 100 tons, the
// seven vehicles, infantry and the LAM, with no Clan, no advanced equipment and no Battle Value. Nothing here quotes the book; every page
// is a printed page read against the page images (edition-manual-1987-audit.md sections 4, 7, 9 and 11).
import { MANUAL_LAM_MODES, MANUAL_LAM_MOVEMENT } from "./lam-books";
import { MANUAL_LAM_NOT_PRINTED, MANUAL_LAM_TABLES } from "./lam-tables";
import { PARTS_IN_EDITION } from "./chassis";
import type { EditionDiff } from "./edition-diff";
import { MANUAL_1987_COST } from "./cost-manual-1987";
import { MANUAL_1987_DROPSHIPS } from "./manual-1987-dropships";
import { MANUAL_1987_UNITS } from "./manual-1987-units";
import { BATTLETECHNOLOGY_0101 } from "./battletechnology-books";
import { STARDATE_ITEMS, STARDATE_PARTS } from "./other-magazines-books";

const BOOK = "The BattleTech Manual: The Rules of Warfare";

/** Rows of the Weapons Table, p. 87 (audit s. 7): the seventeen weapons and the three artillery pieces. */
const ROWS = [
  "small-laser-is", "medium-laser-is", "large-laser-is", "ppc-is", "flamer-is",
  "ac-2-is", "ac-5-is", "ac-10-is", "ac-20-is", "machine-gun-is",
  "lrm-5-is", "lrm-10-is", "lrm-15-is", "lrm-20-is", "srm-2-is", "srm-4-is", "srm-6-is",
  "long-tom-artillery-is", "sniper-artillery-is", "thumper-artillery-is",
] as const;
/** The bins the table gives each weapon with an Ammo Per Ton figure (p. 87). */
const AMMO = [
  "ammo-ac-2-is", "ammo-ac-5-is", "ammo-ac-10-is", "ammo-ac-20-is",
  "ammo-machine-gun-is", "ammo-machine-gun-half-is",
  "ammo-lrm-5-is", "ammo-lrm-10-is", "ammo-lrm-15-is", "ammo-lrm-20-is",
  "ammo-srm-2-is", "ammo-srm-4-is", "ammo-srm-6-is",
  "ammo-long-tom-artillery-is", "ammo-sniper-artillery-is", "ammo-thumper-artillery-is",
] as const;

const rowsAt = (page: number, ids: readonly string[]): (readonly [string, number])[] => ids.map((id) => [id, page] as const);

/** The book's own page for each vehicle finding (design 2.4): the Vehicle Table and the steps that build a vehicle, pp. 80-81. */
const VEHICLE_PAGES = {
  type: 80,
  // A VTOL carries no turret (p. 81).
  "type-vtol-turret": 81,
  weight: 80,
  equipment: 81,
  // A ton of ammunition for each launcher or ballistic class, half a ton for a machine gun: the 'Mech's own rule (p. 79).
  "equipment-ammo": 79,
  "equipment-place": 81,
  engine: 80,
  // The Engine Table of p. 88 serves the vehicles too.
  "engine-table": 88,
  armor: 81,
  heat: 81,
  turret: 81,
  "minimum-ammo": 79,
  // The table's own lines beside the types: the ground each may not enter, and a hovercraft's least engine (pp. 80-81).
  "table-limits": 80,
} as const;

/** The book's page for each finding (design 2.4): the construction procedure pp. 78-80. */
const CHECK_PAGES = {
  weight: 78,
  engine: 78,
  "engine-rating": 78,
  "unit-type": 78,
  configuration: 78,
  "heat-sinks": 79,
  jump: 79,
  "placement-jump": 79,
  // The torso, head and legs fire to the rear (pp. 18-19); the book prints no rear-mount rule and no split rule (audit s. 4).
  "placement-rear": 18,
  "minimum-ammo": 79,
  ammunition: 79,
  armor: 79,
  slots: 79,
} as const;

export const MANUAL_1987: EditionDiff = {
  edition: "manual-1987",
  base: "compendium-1990",
  name: BOOK,
  book: BOOK,
  printing: "FASA 1626, 1987",
  // No Battle Value, Combat Value or other balance figure of any kind (audit s. 9): no label and no stand-in.
  noBattleValue: true,
  // The book shares no page numbering with the Compendium, so nothing is mapped page for page: every page is given by path.
  pages: {
    map: {},
    byPath: {
      constructionPage: 78,
      "typePages.mech": 78,
      "typePages.vehicle": 80,
      "vehicle.ammoLot.page": 79,
      "vehicle.hoverEngine.page": 80,
      "vehicle.heatSinkField.page": 80,
      "vehicle.mechOnly.0.page": 79,
      ...Object.fromEntries(Object.entries(VEHICLE_PAGES).map(([key, page]) => [`vehicle.checkPages.${key}`, page])),
      // The fixed infantry of pp. 36-37 and its pages on the record form (p. 93) and the anti-'Mech table (p. 47).
      "units.platoons.unitsPage": 36,
      "units.platoons.tablesPage": 93,
      "units.platoons.damagePage": 93,
      "units.platoons.rangePage": 37,
      // The anti-'Mech tables are this book's own pages, and its list of them is a page list, not a number to map.
      "units.antiMech": "own",
      // The DropShip sheets' pages are this book's own PDF pages (95-97), not numbers to map from the Compendium's.
      fixedDropShips: "own",
      "tonnage.page": 78,
      "rearArmorOwnMaximum.page": 80,
      "minimumAmmo.page": 79,
      // The LAM: the 10 percent of p. 78 beside the BattleMech steps, priced on p. 84.
      "lam.page": 78,
      "lam.costPage": 84,
      "lam.modes.0.page": 74,
      "lam.modes.1.page": 74,
      "lam.modes.2.page": 75,
      "lam.modes.3.page": 74,
      "lam.movement.page": 74,
      "lam.tables.0.page": 74,
      "lam.tables.1.page": 74,
      "lam.tables.2.page": 75,
      // The cost charts are this book's own pages (pp. 84-86), not numbers to map from the base's.
      "cost": "own",
      // The heat scale is the one its own record sheet prints (p. 90), with the effects of pp. 29-30.
      "heat": "own",
      ...Object.fromEntries(Object.entries(CHECK_PAGES).map(([key, page]) => [`checkPages.${key}`, page])),
    },
  },
  // The Weapons Table of p. 87 and its bins, the vehicle flamer of p. 45 (printed at 5 tons on the page image, corrected to .5: see the row in data/equipment/weapons.ts), and the two
  // construction items the design text gives outside the table: the single heat sink and the jump jet (p. 79).
  equipment: {
    only: [],
    plus: [
      ...rowsAt(87, [...ROWS, ...AMMO]),
      // The vehicle flamer and the inferno round: their rules are with the special weapons (p. 45) and the price list prices both (p. 86).
      ...rowsAt(45, ["vehicle-flamer-is", "ammo-vehicle-flamer-is", "ammo-inferno-is"]),
      ...rowsAt(79, ["heat-sink-is", "jump-jet-is"]),
      // The Falcon's Light Laser (BattleTechnology issue 0101, p. 41): canon in the books printed in or after 1987, apocryphal in the later ones (data/apocryphal.ts).
      ["light-laser-is", 41, BATTLETECHNOLOGY_0101],
      ...STARDATE_ITEMS,
    ],
  },
  // The construction chapter prints the standard fusion engine, gyro, cockpit, standard structure and armor, the single heat sink, the
  // standard myomer, the biped body and the LAM body (pp. 78-79). It has no XL or Light engine, no endo steel, no ferro-fibrous, no
  // double sink, no MASC or TSM and no quad.
  parts: {
    only: [],
    plus: [...(PARTS_IN_EDITION["manual-1987"] ?? []), ...STARDATE_PARTS],
  },
  // The book builds the BattleMech and the seven vehicles, and lists fifteen infantry platoons as its own entries; the LAM is a 'Mech body
  // (task 5). It lists no battle armor.
  unitTypes: { only: ["mech", "vehicle", "infantry"] },
  // Inner Sphere only: the Clans came later than this book (audit s. 11).
  techBases: ["inner-sphere"],
  // The book prints no level word at all, so the ladder's first rung is the app's own name rather than a borrowed level.
  ruleset: { levels: ["standard", "licensed-noncanon", "fan-made", "unlimited"], levelLabels: { standard: "Standard" } },
  rules: {
    // The book lists no item a unit may carry only one of: ECM, TAG and the targeting computer came later.
    onePerUnit: [],
    // Nothing is tested for a level: the book marks none (audit s. 11).
    levels: false,
    // 10 to 100 tons in 5-ton steps (p. 78). The book prints no under-weight rule at all, so unused tonnage is legal.
    tonnage: { min: 10, max: 100, step: 5, page: 78 },
    // Front and rear armor are allocated apart, each location at most twice its structure, with no limit on a torso's two faces together (p. 80).
    rearArmorOwnMaximum: { page: 0 },
    // The construction procedure starts on p. 78, and the Vehicle Table on p. 80.
    typePages: { mech: 78, vehicle: 80 },
    // The upper arm, lower arm and hand actuators each come off on their own (p. 80). The upper and lower arm are needed to punch, a play
    // rule this tool does not model.
    armActuatorsFree: true,
    // No weapon may split between two locations, and no mount goes to the rear as a mount: the book prints neither rule, and its arcs give
    // the head, torso and legs a rearward shot (pp. 18-19).
    splitOnly: [],
    // The fifteen platoon types of the Infantry Units Table (p. 36), its to-hit numbers by range (p. 37), the damage by the men left on the
    // record form (p. 93) and the Anti-'Mech Attack Table (p. 47). The book lists no battle armor.
    units: MANUAL_1987_UNITS,
    // The three DropShip record sheets of its AeroTech chapter (PDF pages 95-97): the book has no DropShip construction, so they are fixed units.
    fixedDropShips: MANUAL_1987_DROPSHIPS,
    // The Land-Air 'Mech: 10 percent of the tonnage in conversion equipment (p. 78), which the chart of p. 84 prices at 75 percent of the weapons
    // and structure. The book prints no tonnage cap of its own, no minimum jump jets and no restriction of its own on engines, gyros, slots or the
    // actuators: its LAM adds that one line to the BattleMech rules. Its three modes (pp. 74-75) are kept as play text, and the AirMech and fighter figures are worked out from the BattleMech's.
    lam: { page: 78, costPage: 84, conversionPercent: 10, rounding: "half-ton", costFactor: 0.75, plain: true, modes: MANUAL_LAM_MODES, movement: MANUAL_LAM_MOVEMENT, tables: MANUAL_LAM_TABLES, notPrinted: MANUAL_LAM_NOT_PRINTED },
    // The checks the book has no rules for: no level, era, shields, superheavy or primitive 'Mech, quadvee, patchwork, FrankenMech, OmniMech,
    // Artemis, myomer choice, stealth, AES, UMU, Clan CASE or pairing.
    checksOff: ["era", "level", "shields", "superheavy", "primitive", "quadvee", "patchwork", "frankenmech", "omni", "artemis", "myomer", "stealth", "aes", "umu", "clan-case", "pairing"],
    // A ton of ammunition for each launcher or ballistic class, half a ton for a machine gun (p. 79).
    minimumAmmo: { tons: 1, machineGunTons: 0.5, page: 79 },
    // The seven vehicles of the Vehicle Table (pp. 80-81) and its steps: ICE or fusion and no XL or Light engine, standard armor alone, the
    // vehicle flamer counted ballistic, the turret a tenth of its weapons, a VTOL no turret, sixteen points of armor a ton, and no
    // item limit or total armor cap (audit s. 6).
    vehicle: {
      motives: ["tracked", "wheeled", "hover", "hydrofoil", "naval", "submarine", "vtol"],
      engines: ["ice", "standard"],
      armor: ["standard"],
      engineShare: {},
      // The Vehicle Table prints the hovercraft's Minimum Engine Weight, 20% of total Vehicle Weight (p. 80).
      hoverEngine: { share: 0.2, page: 80 },
      // Power amplifiers round up to a whole ton, one for each 10 tons of energy weapons (p. 81).
      amplifierStep: 1,
      armorCap: false,
      itemLimit: false,
      ballistic: ["vehicle-flamer"],
      turretCounts: "weapons",
      ammoItems: "per-class",
      ammoLot: { tons: 1, machineGunTons: 0.5, page: 79 },
      // The one item the book gives a BattleMech alone that its vehicle chapter does not: the jump jet (p. 79).
      mechOnly: [{ what: "jump jets", stems: ["jump-jet"], page: 79 }],
      // The single heat sink is the Heat sinks field's count, never an item (p. 80).
      heatSinkField: { stems: ["heat-sink"], page: 80 },
      // The Table's lines beside each type (pp. 80-81), in its own words: the VTOL's row prints none.
      terrain: {
        tracked: "heavy woods or water hexes",
        wheeled: "rough terrain, light or heavy woods, or water hexes",
        hover: "light or heavy woods",
        hydrofoil: "anything but water hexes of depth 1 or deeper",
        naval: "anything but water hexes of depth 1 or deeper",
        submarine: "anything but water hexes of depth 1 or deeper",
      },
      checkPages: VEHICLE_PAGES,
      // The book dates nothing, names no rules level and has no OmniVehicle rules.
      checksOff: ["time", "omni"],
    },
    // The Engine Table's manufacturers (p. 88) are the Compendium's own column, carried from the base: `engineMakers` is a rating-to-maker
    // record with no page to cite, so this book leaves it as it is (task 1's test pins the 79 makers and p. 88).
    // The heat scale of its own record sheet (p. 90, read on the page image): boxes 00 to 30 with no Overflow box, each level that has an effect
    // in the sheet's own words. The thresholds equal every edition's table (audit s. 10); the wording is this sheet's.
    heat: {
      cite: { book: BOOK, page: 90 },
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
        { level: 13, effect: "+2 Modifier to fire" },
        { level: 10, effect: "-2 Movement Points" },
        { level: 8, effect: "+1 Modifier to Fire" },
        { level: 5, effect: "-1 Movement Points" },
      ],
    },
    // The book's own cost charts (pp. 84-86): its 'Mech chart, its vehicle chart, its infantry prices and the Weapons Price List with its
    // reloads. Every figure equals the later books' where the two share a line, except the jump jets, which this chart squares as a product, so
    // the edition carries its pages and its one differing line and no borrow of another book.
    cost: MANUAL_1987_COST,
    // The page of each finding, on this book's own pages (design 2.4).
    checkPages: CHECK_PAGES,
  },
  // The base's material this book does not have: its Clan and advanced parts, its OmniMech, its vehicles, its fixed infantry and battle
  // armor, its LAM rules, its heat scale, its special rounds, its rear mounts and split rule, its own cost tables, and the page of every
  // check and unit type, which this book prints on its own pages (set in `rules`). Each slice adds back what it reads.
  drop: [
    "munitionFills",
    "artemis",
    "rearArms",
    "splitOnly",
    "unlistedWhy",
    "onePerUnit",
    "vehicle",
    "units",
    "omni",
    "lam",
    "heat",
    "cost",
    "checkPages",
    "typePages",
    "underweight",
  ],
};
