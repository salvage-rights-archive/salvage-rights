// BattleTech, Second Edition (FASA 1604, 1985), declared as the differences from The BattleTech Manual (plan second-edition, task 1). The book
// is the 1985 box alone: 'Mechs of 10 to 100 tons on the pull-out Weapons Table, no Clan, no advanced equipment, no Land-Air 'Mech, no price and
// no Battle Value. CityTech (FASA 1608, 1986) is the edition's second book and joins with its vehicles and infantry (plan tasks 3-4). Nothing
// here quotes the book; every page is a printed page read against the page images (edition-2nd-1985-citytech-1986-audit.md sections 1.1 to 1.9).
import { PARTS_IN_EDITION } from "./chassis";
import type { EditionDiff } from "./edition-diff";

const BOOK = "BattleTech (Second Edition)";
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
  // No Battle Value, Combat Value or other balance figure of any kind (audit s. 1.7): no label and no stand-in.
  noBattleValue: true,
  // The book shares no page numbering with the Manual, so nothing is mapped page for page: every page is given by path.
  pages: {
    map: {},
    byPath: {
      constructionPage: 37,
      "typePages.mech": 37,
      "tonnage.page": 37,
      "minimumAmmo.page": 39,
      "structure.page": 38,
      ...Object.fromEntries(Object.entries(CHECK_PAGES).map(([key, page]) => [`checkPages.${key}`, page])),
    },
  },
  // The pull-out Weapons Table and its bins, and the two construction items the design text gives outside it: the single heat sink and the
  // jump jet (p. 39). The machine gun's row prints "5" with no decimal point at 600 dpi (audit s. 4); the catalog keeps .5, as CityTech prints.
  equipment: {
    only: [],
    plus: [...rowsAt(SHEET, [...ROWS, ...AMMO]), ...rowsAt(39, ["heat-sink-is", "jump-jet-is"])],
  },
  // The design chapter prints the standard fusion engine and gyro (pp. 37-38), the cockpit (p. 38), standard structure (p. 38), the single heat
  // sink (p. 39), standard armor (p. 40) and the biped body (p. 37). No XL or Light engine, no endo steel, no ferro-fibrous, no double sink, no
  // MASC or TSM, no quad and no Land-Air 'Mech.
  parts: {
    only: [],
    plus: [...(PARTS_IN_EDITION["second-edition"] ?? [])],
  },
  // The 1985 book builds the BattleMech alone; CityTech's vehicles and infantry join with their own tasks (plan tasks 3-4).
  unitTypes: { only: ["mech"] },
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
    // The Internal Structure Table of p. 38 prints 15 boxes for a 60 ton 'Mech's legs and 14 for a 65 tonner, where the shared table (and the
    // worked example of p. 38) say the reverse. The printed table is the construction rule the chapter gives.
    structure: { page: 38, rows: { 60: { leg: 15 }, 65: { leg: 14 } } },
    // The engine holds all ten of its free heat sinks (p. 39): the book prints no rating / 25 rule, so none of them waits for a slot.
    sinksInEngine: 10,
    // The heat scale is the same as the later books' (audit s. 1.8), cited to this book's heat rules (pp. 26-28), whose text adds the fire modifiers
    // that its sheet prints with a minus sign (a slip the sheet makes). The sheet's own wording is read with the sheet (plan task 5).
    heat: { cite: { book: BOOK, page: 27 } },
    // The page of each finding, on this book's own pages (design 2.4).
    checkPages: CHECK_PAGES,
  },
  // The Manual's material this book does not have: its Land-Air 'Mech, its cost charts, its fixed infantry and battle armor, its vehicles, its free
  // actuators (the 1985 sheet prints the hand and lower arm and no rule takes them off, audit s. 1.3), and the page of the vehicle type, which this
  // book has none of.
  drop: ["lam", "cost", "units", "vehicle", "armActuatorsFree", "typePages.vehicle"],
};
