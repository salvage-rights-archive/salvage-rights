// BattleTech Compendium: The Rules of Warfare (FASA 1691, third printing September 1995), with CityTech, Second Edition (FASA 1608,
// 1994) as the source of twelve ready-made units, declared as the differences from Master Rules (1998) (plan rules-of-warfare, task 1).
// The book prints two Weapons and Equipment Tables (pp. 104-106) of ninety rows, a construction chapter of pp. 99-109, and no Battle
// Value of any kind. Nothing here quotes the book; every page is a printed page read against the page images (rules-of-warfare-audit-A.md
// sections 5 and 7, -B.md sections 2 and 5, -C.md).
import { PARTS_IN_EDITION } from "./chassis";
import type { EditionDiff } from "./edition-diff";
import { MASTER_RULES_REVISED_LIST, MASTER_RULES_REVISED_VEHICLE_LIST } from "./equipment/master-rules";
import { ENGINE_MAKERS } from "./sheet";

/** The table rows the book does not print: 17 Inner Sphere and 9 Clan (audit A 5.1 and 5.2, audit B 2). Every other 1998 row is one of its 90. */
const ROWS_REMOVED = [
  "er-medium-laser-is", "er-small-laser-is", "light-gauss-rifle-is", "lb-2-x-ac-is", "lb-5-x-ac-is", "lb-20-x-ac-is",
  "ultra-ac-2-is", "ultra-ac-10-is", "ultra-ac-20-is", "mrm-10-is", "mrm-20-is", "mrm-30-is", "mrm-40-is",
  "streak-srm-4-is", "streak-srm-6-is", "a-pods-is", "sword-is",
  "er-micro-laser-clan", "heavy-large-laser-clan", "heavy-medium-laser-clan", "heavy-small-laser-clan",
  "micro-pulse-laser-clan", "heavy-machine-gun-clan", "light-machine-gun-clan", "light-active-probe-clan", "light-tag-clan",
] as const;
/** The standard ammunition of those rows: the book prints no bin without the weapon it feeds (design 2.2). */
const AMMO_REMOVED = [
  "ammo-light-gauss-rifle-is",
  "ammo-lb-2-x-is", "ammo-lb-2-x-cluster-is", "ammo-lb-5-x-is", "ammo-lb-5-x-cluster-is", "ammo-lb-20-x-is", "ammo-lb-20-x-cluster-is",
  "ammo-ultra-ac-2-is", "ammo-ultra-ac-10-is", "ammo-ultra-ac-20-is",
  "ammo-mrm-10-is", "ammo-mrm-20-is", "ammo-mrm-30-is", "ammo-mrm-40-is",
  "ammo-streak-srm-4-is", "ammo-streak-srm-6-is",
  "ammo-heavy-machine-gun-clan", "ammo-heavy-machine-gun-half-clan", "ammo-light-machine-gun-clan", "ammo-light-machine-gun-half-clan",
] as const;
/** The munitions the book has no text for (audit B D9, D15): Flare, Fragmentation, Incendiary, Semiguided, Swarm-I (both bases) and the explosive pods. */
const MUNITIONS_REMOVED = [
  "ammo-flare-lrm-is", "ammo-flare-lrm-clan", "ammo-fragmentation-is", "ammo-fragmentation-clan",
  "ammo-incendiary-lrm-is", "ammo-incendiary-lrm-clan", "ammo-semi-guided-is", "ammo-swarm-i-is", "ammo-swarm-i-clan",
  "ammo-narc-explosive-is", "ammo-narc-explosive-clan",
] as const;
/** The single-shot launchers the book does not name: the MRMs and the Narc beacon (audit B D8). The LRM and SRM ones stay (p. 120, rulings 7 and 26). */
const ONESHOT_REMOVED = ["mrm-10-os-is", "mrm-20-os-is", "mrm-30-os-is", "mrm-40-os-is", "narc-missile-beacon-os-is", "narc-missile-beacon-os-clan"] as const;

/**
 * The page the book prints each entry on, where its table's page would be wrong: its missile munitions (Inferno pp. 117-118, Swarm p. 120,
 * Thunder p. 121), the Artemis- and Narc-capable rounds (pp. 113, 119), the cluster rounds (p. 118), the homing and FASCAM Arrow IV rounds
 * (p. 113), the jump jets (p. 101), cargo (p. 115), and the single-shot launchers (p. 120).
 */
const TEXT_PAGES: Readonly<Record<string, number>> = {
  "ammo-inferno-is": 117, "ammo-inferno-clan": 117,
  "ammo-swarm-is": 120, "ammo-swarm-clan": 120,
  "ammo-thunder-is": 121, "ammo-thunder-clan": 121,
  "ammo-thunder-fascam-artillery-clan": 113,
  "ammo-artemis-capable-is": 113, "ammo-artemis-capable-clan": 113,
  "ammo-narc-capable-is": 119, "ammo-narc-capable-clan": 119,
  "ammo-lb-10-x-cluster-is": 118,
  "ammo-lb-2-x-cluster-clan": 118, "ammo-lb-5-x-cluster-clan": 118, "ammo-lb-10-x-cluster-clan": 118, "ammo-lb-20-x-cluster-clan": 118,
  "ammo-arrow-iv-homing-is": 113, "ammo-arrow-iv-homing-clan": 113,
  "jump-jet-is": 101, "jump-jet-clan": 101,
  "cargo-standard-is": 115, "cargo-standard-clan": 115,
};

/** A row's page: its own text page where it has one, else the page its table starts on (the Clan table pp. 104-105, the Inner Sphere pp. 105-106). */
const pageOf = (id: string): number => TEXT_PAGES[id] ?? (/-os-(is|clan)$/.test(id) ? 120 : id.endsWith("-clan") ? 104 : 105);

/** Every row, bin and part of the 1998 list, on this book's page (the book's pages are its own and no base page is carried over). */
const BY_KEY: Readonly<Record<string, number>> = {
  ...Object.fromEntries([...MASTER_RULES_REVISED_LIST, ...MASTER_RULES_REVISED_VEHICLE_LIST].map(([id]) => [id, pageOf(id)])),
  ...Object.fromEntries(PARTS_IN_EDITION["rules-of-warfare"] ?? []),
};

/** The rules the book prints not yet declared (plan tasks 2-9): what they cite keeps no page until the slice that reads it gives one. */
const NOT_YET = [
  "underweight",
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
] as const;

export const RULES_OF_WARFARE: EditionDiff = {
  edition: "rules-of-warfare",
  base: "master-rules-1998",
  name: "BattleTech Compendium: The Rules of Warfare",
  book: "BattleTech Compendium: The Rules of Warfare",
  printing: "FASA 1691, third printing September 1995",
  // The book prints a Combat Value on its record sheet and no Battle Value of any kind; the value is typed, never worked out (design s.5).
  noBattleValue: true,
  // The book shares none of the 1998 book's page numbering (its construction chapter runs backwards in the PDF: audit A s.0), so every page
  // is given by key or by path and nothing is mapped page for page. Its words for Level Two (p. 7) are not cited from the base's.
  pages: {
    map: {},
    byKey: { ...BY_KEY, "levelText.standard": "absent" },
    byPath: { constructionPage: 99, "typePages.mech": 99, "typePages.omnimech": 106 },
  },
  equipment: { minus: [...ROWS_REMOVED, ...AMMO_REMOVED, ...MUNITIONS_REMOVED, ...ONESHOT_REMOVED] },
  // Its construction chapter prints these twenty parts and no other (design 2.3): the Light engine, stealth armor and ProtoMech parts the
  // 1998 book already lacks stay out.
  parts: { only: [], plus: PARTS_IN_EDITION["rules-of-warfare"] ?? [] },
  // It builds BattleMechs, OmniMechs, vehicles, infantry and battle armor; only the BattleMech's rules are built yet, so the edition is
  // offered for the 'Mech alone and the other four wait for their slices (plan tasks 3, 6, 7).
  unitTypes: { only: ["mech", "omnimech", "vehicle", "infantry", "battlearmor"] },
  notReady: ["omnimech", "vehicle", "infantry", "battlearmor"],
  // Level Two, then the switches above it: the book says all its rules are Level Two and marks no item with a level (p. 7, ruling 11).
  ruleset: { levels: ["standard", "licensed-noncanon", "fan-made", "unlimited"], levelLabels: { standard: "Level Two" } },
  rules: {
    // Nothing is tested for a level: the book names Level Two once for the whole book (p. 7), as the Fourth Edition does.
    levels: false,
    // Each base keeps to its own table (p. 99, two tables pp. 104-106).
    starLeagueLending: false,
    // Ferro-fibrous armor rounds to the nearest point, a half down (p. 116); at half-ton lots no total lands on a half point (design 2.1).
    armorRounding: "nearest",
    // The Fusion Engine Table prints a manufacturer beside every rating (p. 103, audit A s.7); its one weight column is the standard one.
    engineMakers: ENGINE_MAKERS,
  },
  drop: [...NOT_YET],
};
