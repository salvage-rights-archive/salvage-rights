// The fixed infantry and battle armor entries of BattleTech Master Rules, Revised Edition (FanPro 35000), read against the page images (audit D sections 1 and 2; pages are printed
// pages). The book builds neither family: a conventional platoon is one of 15 types (Infantry Units Table, p. 61) and a battle armor unit is one of the named suits (pp. 63-71); each has a
// fixed price (p. 150) and Battle Value (p. 155), which live in data/cost-master-rules.ts and data/bv1.ts and are keyed by the ids here. Plain data; nothing here runs.
// Where a line says "our reading", the page leaves the point open and the reading is ours. Notes are our own words, each with its page. A figure the book does not print is absent.

export type PlatoonMotive = "foot" | "motorized" | "jump";
export type PlatoonWeapon = "rifle" | "machine-gun" | "flamer" | "laser" | "srm";
/** The book's cost rows: one price serves machine gun and flamer platoons (p. 150). */
export type PlatoonPriceRow = "rifle" | "mg-flamer" | "laser" | "srm";
/** The damage table's three columns (p. 62): SRM platoons use the laser column. */
export type DamageColumn = "rifle" | "mg-flamer" | "laser-srm";

export interface PlatoonEntry {
  /** `${motive}-${weapon}` for the book's fifteen; a Level Three entry names its own (`motorized-engineers`). */
  id: string;
  motive: PlatoonMotive;
  /** "lrm" is a Level Three platoon's (Maximum Tech p. 40): it has no column of its own on the damage table and deals the rifle column's. */
  weapon: PlatoonWeapon | "lrm";
  /** The combat engineer platoon (Maximum Tech p. 41): standard motorized rifle infantry that may carry no special equipment. */
  engineers?: true;
  mp: { ground: number; jump?: number };
  /** The movement as the edition's own table words it, where that is not "jump / ground" from `mp` (the 1998 book's table, as its FASA errata corrects it, gives a jump platoon the jump figure alone). Absent: built from `mp`. */
  moveText?: string;
  /** The troopers a platoon of the type starts with, by tech base (p. 61): the Clan platoon is 25 in every row. */
  troopers: { "inner-sphere": number; clan: number };
  /** The book's relative cost, which it names as the unit's theoretical tonnage when balancing a scenario (CityTech's Infantry Units Table, p. 36,
   * the only balance figure either of the Second Edition's books prints). Absent: the book prints a price instead (The BattleTech Manual's p. 86). */
  costTonnage?: number;
  /** The squads a platoon of the type is divided into, by tech base (Maximum Tech p. 93 divides a platoon's Battle Value by them; p. 40 gives a Narc launcher to each squad, up to four for foot and motorized platoons and three for a jump platoon). The Master
   * Rules book's table prints the troopers and no squads (p. 61): 28 in four squads of 7 and 21 in three of 7 are the book's, and a Clan platoon of 25 as 5 squads of 5 is our reading. */
  squads: { "inner-sphere": number; clan: number };
}

/** What the sheet draws boxes for: the salvos or shots a weapon has (a salvo box is crossed off when it is fired), once for each of `count` weapons, and for each trooper present when `perTrooper`. */
interface SuitWeaponShots {
  shots?: number;
  perTrooper?: true;
}
export type SuitWeapon =
  /** A catalog row the edition lists: its figures under the edition print. `count` is how many a trooper or the squad carries. */
  | ({ row: string; count?: number } & SuitWeaponShots)
  /** A weapon the catalog has no row for under the edition, as the suit's entry prints it. `minimum` is its minimum range in hexes. */
  | ({ name: string; damage: string; range?: readonly [short: string, medium: string, long: string]; minimum?: number; count?: number; page: number } & SuitWeaponShots)
  /** A weapon that attacks as the platoon weapon of that name does, on the Standard Infantry Damage Table (p. 62): the Gray Death Light Scout, whose entry prints no damage of its own. */
  | ({ name: string; infantry: PlatoonWeapon; count?: number; page: number } & SuitWeaponShots);

/** One piece of special equipment of Maximum Tech, Revised (pp. 38-42), Level Three: who may have it, what it adds to the price and to the Battle Value (p. 93), and the page of its entry. Where it multiplies the price, `last` says
 * the factor is worked after every other modifier (the ECM and camo suits, p. 38); a factor with none is applied to the base price (paratroops, p. 40; submersible units, p. 42: our reading of those two). */
export interface UnitOption {
  id: string;
  name: string;
  for: readonly (PlatoonMotive | "suit")[];
  page: number;
  cost: { times: number; last?: true } | { plus: number } | { perLauncher: number } | "field-gun";
  bv: { plus: number } | { perLauncher: number } | "field-gun";
  /** A platoon of one of these weapons only (TAG: laser platoons, p. 40). */
  weapons?: readonly PlatoonWeapon[];
}

/** What Maximum Tech, Revised adds to the fixed entries at Level Three (plan 9, task 9). Each entry and option is a part of the edition's list (`platoon:*`, `unit-option:*`, data/chassis.ts PARTS_IN_BOOK), so its level and page come from there. */
export interface EditionUnitsLevelThree {
  book: string;
  /** The LRM platoons (p. 40) and the combat engineers (p. 41). */
  platoons: readonly PlatoonEntry[];
  /** The Infantry Range Modifier Table's row for LRM launchers (p. 40): the to-hit number by range, hexes 0 to 12. */
  lrmRange: readonly number[];
  options: readonly UnitOption[];
  /** The Narc launchers a platoon may carry, one a squad (p. 40): up to four for foot and motorized platoons, three for a jump platoon. */
  narcMost: Record<PlatoonMotive, number>;
  /** The page of the price table that holds the platoon prices (p. 88). */
  costPage: number;
  /** The page that says combat engineers carry no special equipment (p. 41). */
  engineersPage: number;
}

export interface SuitOption {
  /** "small-laser", "flamer", "tag", ... */
  id: string;
  name: string;
  /** The weapon A and B lines of the record form. */
  weapons: readonly SuitWeapon[];
  /** The Battle Value row this option shares, where the book prints one figure for several options (the Gray Death Light Scout's rifle and flamer): a key under `BV1_UNITS.suits`, after the suit's id. Absent: the option's own id. */
  bv?: string;
  /** Carries a TAG (the Fa Shih's and Purifier's light TAG, the Kage's compact one): the Arrow IV note of pp. 157-158 may add 200 to its Battle Value. */
  tag?: true;
}

export interface SuitMove {
  ground?: number;
  jump?: number;
  /** Moves under water at this many MP (the Undine). */
  submerged?: number;
  mode?: "vtol" | "underwater";
}

export interface SuitEntry {
  /** "elemental", "gnome", "standard-is", "cavalier", ... */
  id: string;
  name: string;
  techBase: "inner-sphere" | "clan";
  /** The bases the book gives the unit, where one unit is both bases' (The BattleTech Compendium's point, p. 46): the player picks the base, and the entry's `techBase` is the default. Absent: `techBase` alone. */
  techBases?: readonly ("inner-sphere" | "clan")[];
  /** 5 for a Clan Point, 4 for an Inner Sphere squad (pp. 61, 150). */
  troopers: number;
  /** Absent: the standard row of the Infantry Units Table (p. 61), 3 Jump and 1 Ground. */
  move?: SuitMove;
  /** The entry says the suit is faster or the like and prints no figure, so the standard row is our reading (the Infiltrator Mk. II, pp. 66 and 69). */
  standardRowReading?: true;
  /** Four-legged (Fenrir, Sloth). */
  quad?: true;
  /** The suit's armor points; the trooper's own point is added by the sheet (p. 63). */
  armor: number;
  /** One entry for a suit with a fixed weapon. */
  options: readonly SuitOption[];
  /** May make leg and swarm attacks (p. 72), unless its entry bars them. The sheet draws the leg and swarm tables for it only. */
  antiMech: boolean;
  /** Makes a leg attack, and no other, against a target standing in deep water (the Undine, p. 66). */
  legInWater?: true;
  /** Added to the to-hit number at short, medium and long range (null: none printed for short), or the Purifier's mimetic armor. A copy out of the edition cannot carry it, and says so. */
  stealth?: readonly [short: number | null, medium: number, long: number] | "mimetic";
  notes: readonly { text: string; page: number }[];
  /** The special rules of the entry that the current rules' record has no place for, each named when the suit is copied out of the edition. */
  uncarried?: readonly { what: string; page: number }[];
  /** Where the suit's rules are. */
  pages: readonly number[];
  /** What a current-rules readout prints that the edition's own entry does not: Technical Readout: 3058 Upgrade for the four suits it prints for the current rules. Read only when the suit is copied out of the edition (rules/listed-copy.ts). */
  current?: {
    weightClass?: "light" | "medium" | "heavy" | "assault";
    armorType?: string;
    manipulators?: { la: string; ra: string };
    rulesLevel?: "experimental";
    /** Catalog rows the readout fits and the edition's entry does not name. */
    mounts?: readonly string[];
  };
}

export interface EditionUnits {
  /** What its second book adds at Level Three. Absent: nothing. */
  levelThree?: EditionUnitsLevelThree;
  /** The book that prints these platoons, where it is not the edition's play book (CityTech, 1986): their tables and cites name it. */
  citeBook?: string;
  platoons: {
    entries: readonly PlatoonEntry[];
    /** The Infantry Units Table. */
    unitsPage: number;
    /** Per damage value 1, 2, 3...: the most troopers that still deal it (p. 62). */
    damage: Record<DamageColumn, readonly number[]>;
    /** To-hit modifier by range 0 to 6 hexes; null is out of range (p. 62). */
    range: Record<PlatoonWeapon, readonly (number | null)[]>;
    /** The damage and range tables. */
    tablesPage: number;
    /** Where the damage by the men left is printed, where it is not on `tablesPage` (the Rules of Warfare prints it on its Infantry Record Sheet, p. 158). */
    damagePage?: number;
    /** Where the to-hit numbers by range are printed, where they are not on `tablesPage` (the Rules of Warfare, p. 67). */
    rangePage?: number;
    /** The troopers a Clan platoon starts with, where the book prints a Clan column (p. 61: 25): the sheet marks where it starts. Absent where the book prints one column of men (the Rules of Warfare, p. 66). */
    clanStart?: number;
    /** The tons of cargo space a transport must give a platoon of each motive type (The BattleTech Compendium, p. 44). Absent: the book prints no figure. */
    cargoTons?: Record<PlatoonMotive, number>;
  };
  /** The battle armor the book lists; absent where it lists none (The BattleTech Manual, 1987). */
  suits?: {
    entries: readonly SuitEntry[];
    /** Troopers hitting: 2D6 rows 2 to 12 by active troopers 1 to 5 (p. 63). */
    attack: readonly (readonly number[])[];
    /** Missiles hitting: 2D6 rows 2 to 12 by active troopers 1 to 5 (p. 63). */
    missiles: readonly (readonly number[])[];
    /** The page of the suit tables, which is also where the suits start (p. 63). */
    tablesPage: number;
    /** The last page that has a suit's entry (p. 71). */
    lastPage: number;
    /** The tons of cargo space a transport must give a battle armor unit (The BattleTech Compendium, p. 44). Absent: the book prints no figure. */
    cargoTons?: number;
  };
  antiMech: {
    /** Base to-hit by the troopers left, from the most troopers that give it; null is no attack. The book prints no modifier for a prone or immobile 'Mech on a leg attack (p. 72), so none is stored. */
    leg: { platoon: readonly (readonly [fromTroopers: number, toHit: number | null])[]; suit: readonly (readonly [fromTroopers: number, toHit: number | null])[] };
    swarm: { platoon: readonly (readonly [number, number | null])[]; suit: readonly (readonly [number, number | null])[]; proneOrImmobile?: number };
    /** The Swarm Hit Location Table, 2D6 rows 2 to 12 (p. 73). */
    swarmHits: readonly string[];
    /** The modifier against a prone or immobile 'Mech on a swarm attack (p. 73). Absent where the edition's rules pages are not read yet. */
    proneOrImmobile?: number;
    /** Where the leg and swarm tables are printed: the rules pages, or the record sheets where the book prints them there. */
    pages: readonly number[];
  };
}

const MOTIVES: readonly PlatoonMotive[] = ["foot", "motorized", "jump"];
const WEAPONS: readonly PlatoonWeapon[] = ["rifle", "machine-gun", "flamer", "laser", "srm"];
/** The motorized and jump rows of the Infantry Units Table give lasers and SRMs 2 MP and the other weapons 3 (p. 61, with the errata that restate them). */
const slow = (weapon: PlatoonWeapon | "lrm"): boolean => weapon === "laser" || weapon === "srm";

const platoon = (motive: PlatoonMotive, weapon: PlatoonWeapon | "lrm"): PlatoonEntry => ({
  id: `${motive}-${weapon}`,
  motive,
  weapon,
  mp: motive === "foot" ? { ground: 1 } : motive === "motorized" ? { ground: slow(weapon) ? 2 : 3 } : { ground: 1, jump: slow(weapon) ? 2 : 3 },
  troopers: { "inner-sphere": motive === "jump" ? 21 : 28, clan: 25 },
  squads: { "inner-sphere": motive === "jump" ? 3 : 4, clan: 5 },
});

const standardRange = [-2, 0, 2, 4, null, null, null] as const;

const SMALL_LASER = { name: "Small laser", damage: "3", range: ["1", "2", "3"], page: 63 } as const;
const STANDARD_IS_OPTIONS: readonly SuitOption[] = [
  { id: "small-laser", name: "Small laser", weapons: [{ row: "small-laser-is" }] },
  { id: "flamer", name: "Flamer", weapons: [{ row: "flamer-is" }] },
  { id: "machine-gun", name: "Machine gun", weapons: [{ row: "machine-gun-is" }] },
  // Our reading of p. 67: the book prints the standard suit an "SRM" option and no launcher size (it says only that no heavy launcher is carried), so it is the SRM 2 the Elemental carries (p. 63), fired in two-shot salvos.
  { id: "srm", name: "SRM", weapons: [{ row: "srm-2-is", shots: 2 }] },
];
const TAG_RANGE = ["1-3", "4-6", "7-9"] as const;

const suit = (entry: Omit<SuitEntry, "troopers" | "antiMech"> & { troopers?: number; antiMech?: boolean }): SuitEntry => ({
  troopers: entry.techBase === "clan" ? 5 : 4,
  antiMech: true,
  ...entry,
});

export const MASTER_RULES_REVISED_UNITS: EditionUnits = {
  levelThree: {
    book: "Maximum Tech, Revised",
    platoons: [
      // The LRM Infantry Table (p. 40): foot 1 MP and 28 troopers, motorized 3 and 28, jump 3 and 21. A jump platoon walks 1 as the Infantry Units Table's jump rows do (p. 61); a Clan platoon is 25, as every row there.
      platoon("foot", "lrm"), platoon("motorized", "lrm"), platoon("jump", "lrm"),
      // Combat engineers are standard motorized rifle infantry (p. 41).
      { ...platoon("motorized", "rifle"), id: "motorized-engineers", engineers: true },
    ],
    lrmRange: [8, 6, 4, 2, 0, 0, 0, 2, 2, 2, 4, 4, 5],
    narcMost: { foot: 4, motorized: 4, jump: 3 },
    costPage: 88,
    engineersPage: 41,
    options: [
      { id: "ecm", name: "ECM suits", for: ["foot", "motorized", "jump"], page: 38, cost: { times: 2, last: true }, bv: { plus: 1 } },
      { id: "camo", name: "Camo suits", for: ["foot", "motorized", "jump"], page: 38, cost: { times: 2, last: true }, bv: { plus: 1 } },
      { id: "field-gun", name: "Field guns", for: ["motorized"], page: 38, cost: "field-gun", bv: "field-gun" },
      { id: "heavy-armor", name: "Heavy armor", for: ["foot"], page: 39, cost: { plus: 100_000 }, bv: { plus: 14 } },
      { id: "narc", name: "Narc launchers", for: ["foot", "motorized", "jump"], page: 40, cost: { perLauncher: 10_000 }, bv: { perLauncher: 1 } },
      { id: "tag", name: "TAG", for: ["foot", "motorized", "jump"], page: 40, cost: { plus: 50_000 }, bv: { plus: 1 }, weapons: ["laser"] },
      { id: "paratroops", name: "Paratroops", for: ["foot", "motorized", "jump"], page: 40, cost: { times: 2 }, bv: { plus: 1 } },
      { id: "submersible", name: "Submersible", for: ["foot", "suit"], page: 42, cost: { times: 2 }, bv: { plus: 1 } },
    ],
  },
  platoons: {
    entries: MOTIVES.flatMap((motive) => WEAPONS.map((weapon) => platoon(motive, weapon))),
    unitsPage: 61,
    clanStart: 25,
    damage: {
      rifle: [4, 8, 12, 16, 20, 24, 28],
      "mg-flamer": [4, 7, 10, 13, 16, 19, 22, 25, 27, 28],
      "laser-srm": Array.from({ length: 14 }, (_, i) => 2 * (i + 1)),
    },
    // The machine gun and the portable laser print the same row (p. 62), so it is stored once.
    range: { rifle: [-2, 0, 2, null, null, null, null], "machine-gun": standardRange, flamer: [-1, 0, 2, null, null, null, null], laser: standardRange, srm: [-1, 0, 0, 2, 2, 4, 4] },
    tablesPage: 62,
  },
  suits: {
    entries: [
      // ---- Clan Points of five (pp. 61-66) ----
      suit({
        id: "elemental", name: "Elemental", techBase: "clan", armor: 10, pages: [61, 63],
        // Every trooper carries one SRM-2 launcher (two salvos of two) and one anti-'Mech weapon, the same for the whole Point (p. 63). The small laser is the standard Inner Sphere one, not an ER or pulse laser.
        options: [
          { id: "small-laser", name: "Small laser", weapons: [{ row: "srm-2-clan", shots: 2 }, SMALL_LASER] },
          { id: "flamer", name: "Flamer", weapons: [{ row: "srm-2-clan", shots: 2 }, { row: "flamer-clan" }] },
          { id: "machine-gun", name: "Machine gun", weapons: [{ row: "srm-2-clan", shots: 2 }, { row: "machine-gun-clan" }] },
        ],
        notes: [{ text: "Makes leg and swarm attacks, and may ride an OmniMech.", page: 63 }],
      }),
      suit({
        id: "gnome", name: "Gnome", techBase: "clan", uncarried: [{ what: "Weapons that are not modular", page: 64 }], armor: 14, move: { jump: 2 }, antiMech: false, pages: [64],
        options: [{ id: "standard", name: "ER small laser and SRM-2", weapons: [{ row: "er-small-laser-clan" }, { name: "Advanced SRM-2 (2 shots)", damage: "2 a missile", range: ["1-4", "5-8", "9-12"], shots: 2, page: 64 }] }],
        notes: [
          { text: "Right arm carries the laser, left arm an articulated claw; the weapons are not modular.", page: 64 },
          { text: "When the SRM-2 hits with an odd number of missiles, one more hits.", page: 64 },
          { text: "Makes no leg or swarm attack; may ride an OmniMech.", page: 64 },
        ],
      }),
      suit({
        id: "salamander", name: "Salamander", techBase: "clan", uncarried: [{ what: "Doubled flamer hits", page: 65 }, { what: "Immunity to fire", page: 65 }, { what: "Claws and magnetic boots", page: 65 }], armor: 7, pages: [64, 65],
        options: [{ id: "standard", name: "Two flamers and an inferno SRM", weapons: [{ row: "flamer-clan", count: 2 }, { name: "Inferno SRM (once a battle)", damage: "by the Attack Table", shots: 1, page: 65 }] }],
        notes: [
          { text: "Doubles the Attack Table result for its flamers.", page: 65 },
          { text: "Immune to fire: flamers and inferno missiles do it no damage.", page: 65 },
          { text: "Claws and magnetic boots: -1 to the base to-hit number of leg and swarm attacks; +1 to the number for removing a swarming Salamander.", page: 65 },
        ],
      }),
      suit({
        id: "sylph", name: "Sylph", techBase: "clan", uncarried: [{ what: "Jumping attacker modifier when flying", page: 65 }], armor: 5, move: { ground: 1, mode: "vtol" }, pages: [65, 66],
        options: [{ id: "standard", name: "Micro pulse laser and bomb rack", weapons: [{ row: "micro-pulse-laser-clan" }, { name: "Bomb rack (once a battle)", damage: "2 a surviving trooper in the target hex, 1 beside it", shots: 1, page: 66 }] }],
        notes: [
          { text: "Flies as a VTOL (the book prints no MP for it) and moves 1 MP on the ground, like foot infantry; it may hover and disembark from an airborne VTOL.", page: 65 },
          { text: "Takes the jumping attacker movement modifier on weapon attacks when it moves as a VTOL (the book's errata settle a second sentence on the page that says otherwise).", page: 65 },
          { text: "The bomb rack needs the suit at least 1 level above its hex and has no range; a miss scatters 1 hex.", page: 66 },
        ],
      }),
      suit({
        id: "undine", name: "Undine", techBase: "clan", uncarried: [{ what: "Self-sealing armor", page: 66 }, { what: "Pooled missile hits", page: 66 }], armor: 8, move: { ground: 1, submerged: 3, mode: "underwater" }, antiMech: false, legInWater: true, pages: [66],
        options: [{ id: "standard", name: "ER micro laser and torpedo rack", weapons: [{ row: "er-micro-laser-clan" }, { name: "Torpedo rack (one salvo, as an LRM 5)", damage: "1 a missile", range: ["1-7", "8-14", "15-21"], minimum: 6, shots: 1, page: 66 }] }],
        notes: [
          { text: "Moves as a submarine at 3 MP in water of Depth 1 or more, and 1 MP on land; the two may be mixed up to 3 in all, at most 1 on land.", page: 66 },
          { text: "Self-sealing: the Hull Breach rules do not apply. It makes no swarm attack, and leg attacks only against a target standing in Depth 1 or deeper water.", page: 66 },
          { text: "Missile hits are pooled: the missiles all the troopers fire are added up (5 a trooper) and read in the Missile Hits Table column for that total.", page: 66 },
        ],
      }),
      // ---- Inner Sphere squads of four (pp. 61, 66-71) ----
      suit({
        id: "standard-is", name: "Standard Inner Sphere suit", techBase: "inner-sphere", armor: 9, pages: [67], options: STANDARD_IS_OPTIONS,
        notes: [{ text: "One anti-'Mech weapon a trooper and no heavy SRM launcher. The Raiden and the Cavalier are named as examples.", page: 67 }],
      }),
      suit({
        id: "achileus", name: "Achileus", techBase: "inner-sphere", armor: 6, stealth: [1, 4, 7], pages: [67],
        options: STANDARD_IS_OPTIONS.filter((o) => o.id !== "srm"),
        notes: [{ text: "Stealth armor adds 4 to the to-hit number at medium range and 7 at long range, 1 at short range; Beagle and Clan probes cannot find it. No SRM launcher.", page: 67 }],
      }),
      suit({
        id: "cavalier", name: "Cavalier", techBase: "inner-sphere", armor: 9, pages: [67, 150], options: STANDARD_IS_OPTIONS,
        // TRO 3058 Upgrade p. 19: right arm Battle Claw, left arm none; medium class, 1 Ground and 3 Jump MP (the standard row the edition's own entry leaves to the book).
        current: { manipulators: { la: "none", ra: "battle-claw" } },
        // Our reading of p. 67: the Cavalier is named as an example of the standard suit, and the book gives it a price and no rules or Battle Value of its own.
        notes: [{ text: "Played as the standard Inner Sphere suit (our reading of p. 67); the book prints no Battle Value for it.", page: 67 }],
      }),
      suit({
        id: "fa-shih", name: "Fa Shih", techBase: "inner-sphere", uncarried: [{ what: "Minefields", page: 68 }, { what: "Mounting BattleMechs and vehicles", page: 68 }], armor: 7, pages: [67, 68],
        options: [
          { id: "small-laser", name: "Small laser", weapons: [{ row: "small-laser-is" }] },
          { id: "flamer", name: "Flamer", weapons: [{ row: "flamer-is" }] },
          { id: "machine-gun", name: "Machine gun", weapons: [{ row: "machine-gun-is" }] },
          { id: "tag", name: "Light TAG", tag: true, weapons: [{ name: "Light TAG", damage: "Designates", range: TAG_RANGE, page: 68 }] },
        ],
        notes: [
          { text: "Each trooper carries a 10-point minefield (conventional, command-detonated or Vibrabomb) and may clear minefields.", page: 68 },
          { text: "Mounts any BattleMech or vehicle, as an OmniMech's torsos do.", page: 68 },
        ],
      }),
      suit({
        id: "fenrir", name: "Fenrir", techBase: "inner-sphere", uncarried: [{ what: "Hit resolution by weapon", page: 68 }], armor: 5, move: { ground: 4 }, quad: true, antiMech: false, pages: [68],
        options: [
          { id: "medium-pulse-laser", name: "Medium pulse laser", weapons: [{ row: "medium-pulse-laser-is" }] },
          { id: "small-pulse-lasers", name: "Two small pulse lasers", weapons: [{ row: "small-pulse-laser-is", count: 2 }] },
          { id: "small-lasers", name: "Three small lasers", weapons: [{ row: "small-laser-is", count: 3 }] },
          { id: "machine-guns", name: "Three machine guns", weapons: [{ row: "machine-gun-is", count: 3 }] },
          { id: "srm-4", name: "SRM 4", weapons: [{ row: "srm-4-is", shots: 4 }] },
        ],
        notes: [
          { text: "Four-legged, 4 MP, cannot jump. The SRM 4 has four salvos of four missiles. No leg or swarm attack and no riding an OmniMech.", page: 68 },
          { text: "Hits depend on the weapon: the medium pulse laser is rolled on the Attack Table, two small pulse lasers on the Battle Armor Missiles Table, three small lasers or machine guns on the Missile Hits Table of p. 32 at three times the troopers left (a hit for each missile hit), and the SRM 4 on the Battle Armor Missiles Table with the result doubled.", page: 68 },
        ],
      }),
      suit({
        id: "gray-death-light-scout", name: "Gray Death Light Scout", techBase: "inner-sphere", uncarried: [{ what: "Attacks as unarmored infantry", page: 68 }, { what: "Communications and probe sensors", page: 69 }], armor: 4, move: { jump: 4 }, pages: [68, 69],
        // TRO 3058 Upgrade p. 13: both arms Armored Gloves, an Active Probe and a Jump Booster (the booster carrying its fourth jump MP), 1 Ground and 4 Jump.
        current: { manipulators: { la: "armored-glove", ra: "armored-glove" }, mounts: ["ba-active-probe-is", "ba-jump-booster-is"] },
        // The scout carries any standard infantry weapon and attacks as unarmored infantry, one attack with one damage figure from the troopers left (p. 68). The entry prints no damage per trooper, so the figure
        // is read from the Standard Infantry Damage Table of p. 62 by the weapon's column (the book's rule for the platoon weapons; our reading for the scout). The book prints one Battle Value for rifle and flamer and one for laser and SRM.
        options: [
          { id: "rifle", name: "Rifle", bv: "rifle-flamer", weapons: [{ name: "Rifle", infantry: "rifle", page: 62 }] },
          { id: "flamer", name: "Flamer", bv: "rifle-flamer", weapons: [{ name: "Flamer", infantry: "flamer", page: 62 }] },
          { id: "machine-gun", name: "Machine gun", weapons: [{ name: "Machine gun", infantry: "machine-gun", page: 62 }] },
          { id: "laser", name: "Portable laser", bv: "laser-srm", weapons: [{ name: "Portable laser", infantry: "laser", page: 62 }] },
          { id: "srm", name: "SRM", bv: "laser-srm", weapons: [{ name: "SRM", infantry: "srm", page: 62 }] },
        ],
        notes: [
          { text: "Attacks as unarmored infantry, one attack with the damage of the troopers left read from the infantry damage table of p. 62; it carries no anti-'Mech weapon.", page: 68 },
          { text: "Carries long-range communications and a sensor pack that works as a Beagle active probe.", page: 69 },
        ],
      }),
      suit({
        id: "gray-death-standard", name: "Gray Death Standard", techBase: "inner-sphere", armor: 9, pages: [68, 150], options: STANDARD_IS_OPTIONS,
        // Our reading of p. 68: it is called "a standard model", so it plays as the standard Inner Sphere suit; the book gives it a price and no Battle Value.
        notes: [{ text: "Played as the standard Inner Sphere suit (our reading of p. 68); the book prints no Battle Value for it.", page: 68 }],
      }),
      suit({
        id: "infiltrator-stealth", name: "Infiltrator Stealth", techBase: "inner-sphere", uncarried: [{ what: "Grenade hits of 1D6 against infantry", page: 69 }], armor: 5, move: { ground: 2 }, antiMech: false, stealth: [null, 3, 6], pages: [69, 161],
        // TRO 3058 Upgrade p. 15: left arm Basic Manipulator, right arm none, Prototype Stealth armor, 2 Ground MP (the Mk. I of the readout).
        current: { manipulators: { la: "basic", ra: "none" }, armorType: "stealth-prototype", rulesLevel: "experimental" },
        options: [{ id: "standard", name: "Auto grenade launcher", weapons: [{ name: "Auto grenade launcher (played as a machine gun)", damage: "1 a hit", page: 69 }] }],
        notes: [
          { text: "2 MP, no jump. Stealth armor adds 3 to the to-hit number at medium range and 6 at long range; Beagle and Clan probes cannot find it.", page: 69 },
          { text: "The auto grenade launcher plays as a machine gun that does 1 point a hit; against unarmored infantry each hit does 1D6.", page: 69 },
          { text: "No leg or swarm attack and no riding an OmniMech.", page: 69 },
          { text: "It is no longer limited to four shots (the book's Rules Changes).", page: 161 },
        ],
      }),
      suit({
        id: "infiltrator-mk-ii", name: "Infiltrator Mk. II", techBase: "inner-sphere", uncarried: [{ what: "Limited ECM", page: 69 }, { what: "Assault drop landing", page: 69 }], armor: 6, standardRowReading: true, stealth: [1, 3, 6], pages: [69],
        options: [{ id: "standard", name: "Magshot Gauss rifle", weapons: [{ name: "Magshot Gauss rifle", damage: "2", range: TAG_RANGE, page: 69 }] }],
        notes: [
          // Our reading of pp. 66 and 69: p. 66 gives every suit the standard battle armor rules unless its entry says otherwise, p. 69 calls the Mk. II "faster" than the Stealth and gives it an integral jump pack
          // and no figure, so it has the standard row of p. 61 (3 Jump, 1 Ground).
          { text: "Faster than the Infiltrator Stealth, but the book prints no MP, so the standard row is used (our reading of pp. 66 and 69). No SRM launcher.", page: 69 },
          { text: "Stealth armor adds 1 at short, 3 at medium and 6 at long range. Limited ECM on its own hex, working as a Guardian ECM Suite. Lands an assault drop on 3 or better.", page: 69 },
        ],
      }),
      suit({
        id: "kage", name: "Kage", techBase: "inner-sphere", uncarried: [{ what: "Support trooper with a compact TAG", page: 70 }], armor: 5, move: { jump: 4 }, stealth: [null, 3, 6], pages: [69, 70],
        options: [
          { id: "small-laser", name: "Small laser", weapons: [{ row: "small-laser-is" }] },
          { id: "flamer", name: "Flamer", weapons: [{ row: "flamer-is" }] },
          { id: "machine-gun", name: "Machine gun", weapons: [{ row: "machine-gun-is" }] },
          { id: "tag", name: "Compact TAG", tag: true, weapons: [{ name: "Compact TAG", damage: "Designates", range: TAG_RANGE, page: 70 }] },
        ],
        notes: [
          { text: "Jumps up to 4. Stealth armor adds 3 at medium range and 6 at long range. The weapon is trooper 1's alone; the compact TAG works once a turn while trooper 1 lives.", page: 70 },
          { text: "Beagle active probes and their Clan equivalents cannot find a hidden Kage.", page: 70 },
        ],
      }),
      suit({
        id: "kanazuchi", name: "Kanazuchi", techBase: "inner-sphere", uncarried: [{ what: "SRM racks that fire once", page: 70 }], armor: 15, move: { ground: 1 }, antiMech: false, pages: [70],
        options: [{ id: "standard", name: "Medium laser and two SRM-2 racks", weapons: [{ row: "medium-laser-is" }, { row: "srm-2-is", count: 2, shots: 1 }] }],
        notes: [{ text: "1 MP, no jump. The racks fire once each a scenario; the laser and one or both racks may fire in a turn. No leg or swarm attack and no riding an OmniMech.", page: 70 }],
      }),
      suit({
        id: "longinus", name: "Longinus", techBase: "inner-sphere", uncarried: [{ what: "SRM-2 that bars jumping and anti-'Mech attacks", page: 70 }], armor: 9, pages: [70],
        options: STANDARD_IS_OPTIONS.filter((o) => o.id !== "srm"),
        notes: [{ text: "May carry one SRM-2 with one salvo. While it still carries it, the suit may not jump or make leg or swarm attacks.", page: 70 }],
      }),
      suit({
        id: "raiden", name: "Raiden", techBase: "inner-sphere", armor: 9, pages: [67, 150], options: STANDARD_IS_OPTIONS,
        // Our reading of p. 67, as for the Cavalier.
        notes: [{ text: "Played as the standard Inner Sphere suit (our reading of p. 67); the book prints no Battle Value for it.", page: 67 }],
      }),
      suit({
        id: "purifier", name: "Purifier", techBase: "inner-sphere", uncarried: [{ what: "Narc launcher limits", page: 71 }], armor: 6, stealth: "mimetic", pages: [71],
        options: [
          { id: "er-small-laser", name: "ER small laser", weapons: [{ row: "er-small-laser-is" }] },
          { id: "tag", name: "Light TAG", tag: true, weapons: [{ name: "Light TAG", damage: "Designates", range: TAG_RANGE, page: 71 }] },
          { id: "narc", name: "Compact Narc launcher", weapons: [{ name: "Compact Narc launcher (two salvos)", damage: "Narc beacon", range: ["1-2", "3-4", "5"], shots: 2, page: 71 }] },
        ],
        notes: [
          { text: "Mimetic armor: the target movement modifier is +0 if it moved 3 hexes, +1 for 2, +2 for 1 and +3 for 0, in place of the standard ones.", page: 71 },
          { text: "With the Narc launcher it moves as foot infantry and may not jump or make leg or swarm attacks until both salvos are fired and the launcher dropped.", page: 71 },
        ],
      }),
      suit({
        id: "sloth", name: "Sloth", techBase: "inner-sphere", uncarried: [{ what: "Lasers or mines in a phase, not both", page: 71 }], armor: 5, move: { ground: 3 }, quad: true, antiMech: false, pages: [71],
        // TRO 3058 Upgrade p. 35: Heavy class, 3 Ground MP, two Small Lasers and a Pop-Up Mine (an OS launcher of one mine).
        current: { weightClass: "heavy", mounts: ["ba-pop-up-mine-is"] },
        options: [{ id: "standard", name: "Two small lasers and a magnetic mine launcher", weapons: [{ row: "small-laser-is", count: 2 }, { name: "Magnetic mine launcher (1 mine a trooper)", damage: "4 a mine", shots: 1, perTrooper: true, page: 71 }] }],
        notes: [
          { text: "Four-legged, 3 MP, no jump. Fires its lasers or its mines in a phase, not both. No leg or swarm attack and no riding an OmniMech.", page: 71 },
          { text: "Small laser hits are rolled on the Battle Armor Missiles Table; a magnetic mine needs 8 to hit, modified for movement and terrain as usual.", page: 71 },
        ],
      }),
    ],
    // The Battle Armor Attack Table (p. 63): troopers that hit, rows 2 to 12 by 1 to 5 active troopers. The sheet prints rows 2 to 11 only; row 12 is the book's own.
    attack: [[1, 1, 1, 1, 1], [1, 1, 1, 2, 2], [1, 1, 2, 2, 2], [1, 1, 2, 2, 3], [1, 1, 2, 2, 3], [1, 2, 2, 3, 3], [1, 2, 2, 3, 4], [1, 2, 3, 3, 4], [1, 2, 3, 4, 4], [1, 2, 3, 4, 5], [1, 2, 3, 4, 5]],
    // The Battle Armor Missiles Table (p. 63): missiles that hit, columns 2, 4, 6, 8 and 10 missiles fired.
    missiles: [[1, 1, 2, 2, 3], [1, 2, 2, 3, 3], [1, 2, 3, 3, 4], [1, 2, 3, 4, 6], [1, 2, 4, 4, 6], [1, 3, 4, 5, 6], [2, 3, 4, 5, 6], [2, 3, 5, 6, 8], [2, 3, 5, 7, 8], [2, 4, 6, 8, 10], [2, 4, 6, 8, 10]],
    tablesPage: 63,
    lastPage: 71,
  },
  antiMech: {
    leg: { platoon: [[22, 4], [16, 7], [10, 10], [5, 12], [1, null]], suit: [[4, 4], [3, 7], [2, 10], [1, 12]] },
    swarm: { platoon: [[22, 7], [16, 10], [1, null]], suit: [[4, 7], [1, 10]], proneOrImmobile: -4 },
    swarmHits: ["HD", "CT (rear)", "RT (rear)", "RT", "RA", "CT", "LA", "LT", "LT (rear)", "CT (rear)", "HD"],
    pages: [72, 73],
  },
};

/** The fixed entries of an edition as keys of its parts list: each suit (`suit:<id>`) on the first page of its entry, and each fixed platoon (`platoon:<id>`) on the page of the Infantry Units Table. Level Three platoons are listed by the second book. */
export function unitListing(units: EditionUnits): [key: string, page: number][] {
  return [
    ...(units.suits?.entries ?? []).map((suit): [string, number] => {
      const page = suit.pages[0];
      if (page === undefined) throw new Error(`suit ${suit.id} has no page`);
      return [`suit:${suit.id}`, page];
    }),
    ...units.platoons.entries.map((platoon): [string, number] => [`platoon:${platoon.id}`, units.platoons.unitsPage]),
  ];
}
