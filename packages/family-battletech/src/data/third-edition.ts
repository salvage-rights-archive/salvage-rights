// BattleTech, Third Edition (FASA 1604, 1992), declared as the differences from the Rules of Warfare (plan third-edition, task 1). The
// 1992 box is the Basic and Advanced game: one kind of 'Mech, 10 to 100 tons, 3025 Inner Sphere technology, the seventeen rows of its
// Inner Sphere Weapons Table (p. 44) and a construction chapter of pp. 42-44. It prints no Battle Value, no cost table, no levels and no
// unit but the BattleMech. Nothing here quotes the book; every page is a printed page read against the page images
// (edition-3rd-1992-audit.md sections 3, 5, 7, 8, 9 and 10).
import { PARTS_IN_EDITION } from "./chassis";
import type { EditionDiff } from "./edition-diff";
import { ENGINE_MAKERS, HEAT_EFFECTS } from "./sheet";
import { THIRD_EDITION_READY_MADE_LIST } from "./third-edition-ready-made";
import { BATTLETECHNOLOGY_0101, BATTLETECHNOLOGY_1990_ITEMS, BATTLETECHNOLOGY_1991_ITEMS, BATTLETECHNOLOGY_MECH_ITEMS } from "./battletechnology-books";
import { OTHER_MAGAZINE_ITEMS, STARDATE_ITEMS, STARDATE_PARTS } from "./other-magazines-books";
import { battletechnologyNewItemsFor } from "./battletechnology-16-21";

/** The seventeen rows of the Inner Sphere Weapons Table, p. 44 (audit s. 5). Every figure equals the 1998 catalog row's. */
const ROWS = [
  "flamer-is", "large-laser-is", "medium-laser-is", "small-laser-is", "ppc-is",
  "ac-2-is", "ac-5-is", "ac-10-is", "ac-20-is", "machine-gun-is",
  "lrm-5-is", "lrm-10-is", "lrm-15-is", "lrm-20-is", "srm-2-is", "srm-4-is", "srm-6-is",
] as const;
/** The bins those weapons use, p. 44: autocannon, machine gun (full and half ton), LRM and SRM. The book prints no other round. */
const AMMO = [
  "ammo-ac-2-is", "ammo-ac-5-is", "ammo-ac-10-is", "ammo-ac-20-is",
  "ammo-machine-gun-is", "ammo-machine-gun-half-is",
  "ammo-lrm-5-is", "ammo-lrm-10-is", "ammo-lrm-15-is", "ammo-lrm-20-is",
  "ammo-srm-2-is", "ammo-srm-4-is", "ammo-srm-6-is",
] as const;

/** The book's page for each finding (design 2.4): the construction procedure pp. 42-43, and the firing arcs of p. 13. A check whose rule
 * the book does not print is left out of the map, and its findings keep no cite. */
const CHECK_PAGES = {
  weight: 42,
  engine: 42,
  "engine-rating": 42,
  "unit-type": 42,
  configuration: 42,
  // Extra heat sinks are a ton each (p. 43); the jump jet weights are the table of p. 43.
  "heat-sinks": 43,
  jump: 43,
  "placement-jump": 43,
  // A ton of ammunition a launcher or ballistic class, half a ton for a machine gun; one slot a ton (p. 43).
  "minimum-ammo": 43,
  ammunition: 43,
  armor: 43,
  slots: 43,
  // Only the AC/20 may split (p. 43).
  split: 43,
  // The torso, legs and head fire rear only, an arm into its own side arc (p. 13).
  "placement-rear": 13,
} as const;

export const THIRD_EDITION: EditionDiff = {
  edition: "third-edition",
  base: "rules-of-warfare",
  name: "BattleTech (Third Edition)",
  book: "BattleTech (Third Edition)",
  printing: "FASA 1604, 1992",
  // The box prints no Battle Value, point value or other balance figure of any kind (audit s. 7): no label and no stand-in.
  noBattleValue: true,
  // The 1992 book shares no page numbering with the books already built, so nothing is mapped page for page: every page this edition uses
  // is given by path, and its description of Level Two (which it does not print) is not cited from the base's.
  pages: {
    map: {},
    byKey: { "levelText.standard": "absent" },
    byPath: {
      constructionPage: 42,
      "typePages.mech": 42,
      // The booklet's sheets carry their own place in the booklet, and the list names the book of sheets each comes from: the walk leaves the
      // ready-made list as it is.
      readyMade: "own",
      "tonnage.page": 42,
      "underweight.page": 42,
      "minimumAmmo.page": 43,
      ...Object.fromEntries(Object.entries(CHECK_PAGES).map(([key, page]) => [`checkPages.${key}`, page])),
    },
  },
  // The book lists the table's seventeen rows and the bins they use (p. 44), and beside them the two construction items its design text
  // gives: the heat sink and the jump jet (p. 43). No one-shot launcher, special round, CASE, MASC, TSM, hatchet, Artemis, ECM or artillery.
  equipment: {
    only: [],
    plus: [
      ...ROWS.map((id) => [id, 44] as const),
      ...AMMO.map((id) => [id, 44] as const),
      ["heat-sink-is", 43],
      ["jump-jet-is", 43],
      // The Falcon's Light Laser (BattleTechnology issue 0101, p. 41): canon in the books printed in or after 1987, apocryphal in the later ones (data/apocryphal.ts).
      ["light-laser-is", 41, BATTLETECHNOLOGY_0101],
      ...BATTLETECHNOLOGY_MECH_ITEMS, ...BATTLETECHNOLOGY_1990_ITEMS, ...BATTLETECHNOLOGY_1991_ITEMS, ...battletechnologyNewItemsFor(1992, true), ...OTHER_MAGAZINE_ITEMS, ...STARDATE_ITEMS
    ],
  },
  // The construction chapter prints the standard engine (its table p. 44), gyro, cockpit, structure, armor, single heat sink, myomer and
  // the biped body (pp. 42-43). Nothing else of the parts list is in the box.
  parts: {
    only: [],
    plus: [...(PARTS_IN_EDITION["third-edition"] ?? []), ...STARDATE_PARTS],
  },
  // The box builds the BattleMech alone: tanks, infantry and fighters are the fiction of pp. 49 and 52 (audit s. 2).
  unitTypes: { only: ["mech"] },
  // 3025 Inner Sphere technology: the Clans came later than this box (audit s. 9).
  techBases: ["inner-sphere"],
  // The book prints no level word at all, so the ladder's first rung is the app's own name rather than a borrowed "Level Two"; the
  // switches above it are every older edition's.
  ruleset: { levels: ["standard", "licensed-noncanon", "fan-made", "unlimited"], levelLabels: { standard: "Standard" } },
  rules: {
    // Nothing is tested for a level: the book marks none (audit s. 9).
    levels: false,
    constructionPage: 42,
    typePages: { mech: 42 },
    // Step 1 of the construction procedure prints the tonnage: 10 to 100 tons in 5-ton steps (p. 42). The structure table holds the 10
    // and 15 rows, and this book builds them without a note.
    tonnage: { min: 10, max: 100, step: 5, page: 42 },
    // The book says the total "may not exceed" the tonnage and nothing of falling short (p. 42): unused tonnage is a note, not an error.
    underweight: { level: "note", page: 42 },
    // A ton of ammunition for each launcher or ballistic class, half a ton for a machine gun (p. 43).
    minimumAmmo: { tons: 1, machineGunTons: 0.5, page: 43 },
    // The heat scale runs 0 to 30 and the book prints no box above it (its p. 4 sheet, the effects of pp. 20-22), so the sheet draws none. Its
    // thresholds are the scale's own, equal to every edition's table (audit s. 8), so the effects are not repeated here.
    heat: { cite: { book: "BattleTech (Third Edition)", page: 20 }, top: 30, overflow: false, rows: HEAT_EFFECTS.rows },
    // The book lists no item a unit may carry only one of: ECM, TAG and the targeting computer are all absent (audit s. 5).
    onePerUnit: [],
    // Only the AC/20 may split between two locations (p. 43), whatever the catalog marks: no Arrow IV, Gauss rifle or artillery does.
    splitExtra: [],
    splitOnly: ["ac-20"],
    // What the book has no rules for. `level` is here because it marks no item with one; `omni`, `myomer`, `artemis`, `clan-case`,
    // `pairing` and the rest test parts the book does not list (design 2.1).
    checksOff: ["era", "level", "shields", "superheavy", "primitive", "quadvee", "patchwork", "frankenmech", "omni", "artemis", "myomer", "stealth", "aes", "umu", "clan-case", "pairing"],
    // The page of each finding, on the book's own pages (design 2.4).
    checkPages: CHECK_PAGES,
    // The Fusion Engine Table prints a manufacturer beside every rating (p. 44), a column the other books' tables do not have.
    engineMakers: ENGINE_MAKERS,
    // The rulebook prints no cost table and no C-bill figure (audit s. 6), so the edition's prices are the 1998 Master Rules' tables,
    // cited to that book and labelled as borrowed on the panel (owner ruling 21). The box's fourteen sheets print one total each, kept
    // beside ours (rule 28).
    costBorrowed: { edition: "master-rules-1998", note: "BattleTech (Third Edition) prints no cost table; priced by the Master Rules (FASA 1707) tables." },
    // The booklet's fourteen pre-printed record sheets, figures only, each with its printed Technology Base year and printed cost
    // (audit s. 10; owner rulings 15, 28, 29). The sheets print no page number, so the page field of each is its place in the booklet and is
    // never mapped.
    readyMade: THIRD_EDITION_READY_MADE_LIST,
  },
  // The base's material this box does not have: its balance method and its Combat Value, its second book, its vehicles, fixed infantry,
  // OmniMechs, fighter, ready-made units, cost tables, check pages and type pages. Each slice adds back what it reads.
  drop: [
    "balance",
    "munitionFills",
    "artemis",
    "bladePages",
    "onePerUnit",
    "checkPages",
    "typePages",
    "cost",
    // `levelThree` is not dropped: the base has none (the Rules of Warfare carries no second book).
    "vehicle",
    "units",
    "omni",
    "fighter",
  ],
};
