// BattleTech, Fourth Edition (FASA 1604, 1996), declared as the differences from Master Rules (1998) (plan fourth-edition, task 1). The
// 1996 book is the Level One game: its Weapons and Equipment Table (r.p45) prints twenty rows, its construction chapter (pp. 40-43) the
// standard engine, gyro, cockpit, structure, armor, single heat sink, myomer and biped body, and its p.46 the one-shot launchers made from
// its launcher rows. Nothing here quotes the book; every page is a printed page read against the page images (edition-4th-1996-audit.md).
import type { EditionDiff } from "./edition-diff";
import { FOURTH_EDITION_READY_MADE_LIST } from "./fourth-edition-ready-made";
import { ENGINE_MAKERS, HEAT_EFFECTS } from "./sheet";
import { BATTLETECHNOLOGY_0101, BATTLETECHNOLOGY_1990_ITEMS, BATTLETECHNOLOGY_1991_ITEMS, BATTLETECHNOLOGY_MECH_ITEMS } from "./battletechnology-books";
import { OTHER_MAGAZINE_ITEMS, STARDATE_ITEMS, STARDATE_PARTS } from "./other-magazines-books";
import { battletechnologyNewItemsFor } from "./battletechnology-16-21";

/** The Weapons and Equipment Table's rows, r.p45. */
const ROWS = [
  "flamer-is", "large-laser-is", "medium-laser-is", "small-laser-is", "ppc-is",
  "ac-2-is", "ac-5-is", "ac-10-is", "ac-20-is", "vehicle-flamer-is", "machine-gun-is",
  "lrm-5-is", "lrm-10-is", "lrm-15-is", "lrm-20-is", "srm-2-is", "srm-4-is", "srm-6-is",
  "hatchet-is", "heat-sink-is",
] as const;
/** The Ammo column of the same table, r.p45. */
const AMMO = [
  "ammo-ac-2-is", "ammo-ac-5-is", "ammo-ac-10-is", "ammo-ac-20-is",
  "ammo-vehicle-flamer-is", "ammo-machine-gun-is", "ammo-machine-gun-half-is",
  "ammo-lrm-5-is", "ammo-lrm-10-is", "ammo-lrm-15-is", "ammo-lrm-20-is",
  "ammo-srm-2-is", "ammo-srm-4-is", "ammo-srm-6-is",
] as const;
/** The one-shot launchers the book makes from its launcher rows, r.p46. */
const ONESHOT = ["lrm-5-os-is", "lrm-10-os-is", "lrm-15-os-is", "lrm-20-os-is", "srm-2-os-is", "srm-4-os-is", "srm-6-os-is"] as const;

/** The book's page for each finding (design 2.3), by the check id or the rule the finding names. The pages are the book's own, so the walk is told each one
 * (`pages.byPath`): a check whose rule the book does not print is left out of the map, and its findings keep no cite. */
const CHECK_PAGES = {
  weight: 40,
  // Armor is bought in half-ton lots of 16 points a ton (r.p43) and capped at twice the location's boxes (r.p44).
  armor: 43,
  engine: 40,
  "heat-sinks": 43,
  jump: 43,
  "placement-jump": 43,
  // Only the torso, leg and head mounts may fire to the rear (r.p18); only an AC/20-type weapon may split (r.p44).
  "placement-rear": 18,
  split: 44,
  "minimum-ammo": 43,
  // A ton of ammunition takes one slot (r.p44); the book builds the biped BattleMech alone (r.p40).
  slots: 44,
  configuration: 40,
  "unit-type": 40,
} as const;

/** The one balance method the book prints: each side agrees a tonnage limit (r.p38). A screen says so where a Battle Value would go, and no figure is shown
 * (owner rulings 16 and 22). */
const BALANCE = { kind: "tonnage", page: 38 } as const;

export const FOURTH_EDITION: EditionDiff = {
  edition: "fourth-edition",
  base: "master-rules-1998",
  name: "BattleTech (Fourth Edition)",
  book: "BattleTech (Fourth Edition)",
  printing: "FASA 1604, 1996",
  // The book prints no Battle Value, Combat Value, point cost or other balance figure: forces are balanced by an agreed tonnage limit (r.p38, audit 7). No
  // figure stands in for one (owner rulings 16 and 22).
  noBattleValue: true,
  // The book has none of the 1998 book's pages: every page this edition uses is given by path, and nothing is mapped page for page.
  pages: {
    map: {},
    byPath: {
      constructionPage: 40,
      "typePages.mech": 40,
      // The book builds the BattleMech alone (its box has no vehicle chapter): its base's vehicle type page is not one of its pages.
      "typePages.vehicle": "absent",
      "tonnage.page": 40,
      "underweight.page": 40,
      "minimumAmmo.page": 43,
      // The box's sheets carry their own place in the box and name the book of sheets each comes from: the walk leaves the list as it is.
      readyMade: "own",
      // The two figures the patch writes in this book's pages: the balance page (r.p38) and the pages of the checks it cites (design 2.3).
      "balance.page": BALANCE.page,
      ...Object.fromEntries(Object.entries(CHECK_PAGES).map(([key, page]) => [`checkPages.${key}`, page])),
    },
    // The base describes its Level Two on its p. 6; this book's words for Level One have not been read, and a wrong cite is worse than none.
    byKey: { "levelText.standard": "absent" },
  },
  // The book lists the table's rows and nothing else, at the table's page, the ammunition with it, the jump jet on its own page (r.p43)
  // and the one-shot launchers with their rows' (r.p46). `only: []` keeps none of the 1998 list; the plus list is the whole of it.
  equipment: {
    only: [],
    plus: [
      ...ROWS.map((id) => [id, 45] as const),
      ...AMMO.map((id) => [id, 45] as const),
      ["jump-jet-is", 43],
      ...ONESHOT.map((id) => [id, 46] as const),
      // The Falcon's Light Laser (BattleTechnology issue 0101, p. 41): canon in the books printed in or after 1987, apocryphal in the later ones (data/apocryphal.ts).
      ["light-laser-is", 41, BATTLETECHNOLOGY_0101],
      ...BATTLETECHNOLOGY_MECH_ITEMS, ...BATTLETECHNOLOGY_1990_ITEMS, ...BATTLETECHNOLOGY_1991_ITEMS, ...battletechnologyNewItemsFor(1996, true), ...OTHER_MAGAZINE_ITEMS, ...STARDATE_ITEMS
    ],
  },
  // The construction chapter prints the standard engine, gyro, cockpit, structure, armor, single heat sink, myomer and biped body, on the
  // pages the test names (pp. 40-43). Nothing else of the parts list is in the book.
  parts: {
    only: [],
    plus: [
      ["engine:standard", 41],
      ["gyro:standard", 40],
      ["cockpit:standard", 40],
      ["structure:standard", 40],
      ["armor:standard", 43],
      ["heatSink:single", 43],
      ["myomer:standard", 40],
      ["configuration:biped", 40],
      ...STARDATE_PARTS,
    ],
  },
  // The book builds the BattleMech alone: no OmniMech, vehicle, ProtoMech, infantry or battle armor, whatever the base lists.
  unitTypes: { only: ["mech"] },
  // Level One's technology is the Inner Sphere's of 3025 (r.p4): the Clans and mixed bases came later than this book.
  techBases: ["inner-sphere"],
  // Level One, then the three the walk reaches (the book's p. 6 and the game's own ladder).
  ruleset: { levels: ["standard", "licensed-noncanon", "fan-made", "unlimited"], levelLabels: { standard: "Level One" } },
  rules: {
    // The book names the game's levels (r.p4: Level One is "the basic game of this book") and marks no item with one, so nothing is tested for a
    // level; its sheet therefore prints none. The selector still offers the ladder above, whose first step is the book's "Level One" (ruling 25).
    levels: false,
    // Step 1 of the construction chapter prints the tonnage: 10 to 100 tons in 5-ton steps (r.p40). The structure table already holds the 10
    // and 15 rows (r.p40); this is the range that lets a BattleMech use them.
    tonnage: { min: 10, max: 100, step: 5, page: 40 },
    // The Fusion Engine Table prints a manufacturer beside every rating (r.p41), a column the Master Rules tables do not have (audit 3.2; owner ruling 27).
    engineMakers: ENGINE_MAKERS,
    // Its heat scale stops at 30 and prints no box above it (r.p32, audit 9.5), so the sheet draws none: the book has no heat above 30. Its thresholds
    // are the scale's own, equal to every edition's table (audit 9.5), so the effects are not repeated here.
    heat: { cite: { book: "BattleTech (Fourth Edition)", page: 32 }, top: 30, overflow: false, rows: HEAT_EFFECTS.rows },
    // The book says the total "may not exceed" the tonnage and nothing of falling short (r.p40, step 1): unused tonnage is a note, not an error
    // (owner rulings 30 and 32).
    underweight: { level: "note", page: 40 },
    balance: BALANCE,
    // A ton of ammunition for each missile launcher or ballistic class, half a ton for a machine gun (r.p43, audit 3.5); the same figures
    // as the base's, on this book's page.
    minimumAmmo: { tons: 1, machineGunTons: 0.5, page: 43 },
    // The book lists no item a unit may carry only one of: the ECM suite, TAG and the targeting computer are all absent (audit 5).
    onePerUnit: [],
    // The rulebook prints no cost table and no C-bill figure (audit 6), so the edition's prices are the 1998 Master Rules' tables, cited to that book and
    // labelled as borrowed on the panel (owner ruling 21). The box's sheets print one total each, kept beside ours (ruling 28).
    costBorrowed: { edition: "master-rules-1998", note: "BattleTech (Fourth Edition) prints no cost table; priced by the Master Rules (FASA 1707) tables." },
    // What the book has no rules for: the checks of the parts and rules it lacks would only find nothing. `level` is here because the book marks no item with one
    // (design 2.2); `omni`, `myomer`, `stealth`, `aes`, `umu`, `clan-case` and `pairing` test parts the book does not list (design 2.2's list).
    checksOff: ["era", "level", "shields", "superheavy", "primitive", "quadvee", "patchwork", "frankenmech", "omni", "artemis", "myomer", "stealth", "aes", "umu", "clan-case", "pairing"],
    // The page of each finding, on the book's own pages (design 2.3): a check whose rule the book prints cites it; one it does not leaves the cite off.
    checkPages: CHECK_PAGES,
    // The box's twenty-four record sheets (S2-S14, S19-S29), figures only, each with its printed Technology Base year and price
    // (audit 8; owner rulings 15, 28, 29). The sheets print no page number, so the page field of each is its S page and is never mapped.
    readyMade: FOURTH_EDITION_READY_MADE_LIST,
  },
  // The base's Level Two and Level Three material, its prices, its type and check pages and its construction figures are not this book's:
  // the tasks that read them (2-8) add each with its own page, and none of the base's pages is carried over.
  drop: [
    "typePages.omnimech",
    "minimumAmmo",
    "munitionFills",
    "artemis",
    "bladePages",
    "onePerUnit",
    "checkPages",
    "cost",
    "levelThree",
    "vehicle",
    "units",
    "omni",
  ],
};
