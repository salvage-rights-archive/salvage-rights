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
  id: `${PlatoonMotive}-${PlatoonWeapon}`;
  motive: PlatoonMotive;
  weapon: PlatoonWeapon;
  mp: { ground: number; jump?: number };
  /** The troopers a platoon of the type starts with, by tech base (p. 61): the Clan platoon is 25 in every row. */
  troopers: { "inner-sphere": number; clan: number };
}

export type SuitWeapon =
  /** A catalog row the edition lists: its figures under the edition print. `count` is how many a trooper or the squad carries. */
  | { row: string; count?: number }
  /** A weapon the catalog has no row for under the edition, as the suit's entry prints it. */
  | { name: string; damage: string; range?: readonly [short: string, medium: string, long: string]; count?: number; page: number };

export interface SuitOption {
  /** "small-laser", "flamer", "tag", ... */
  id: string;
  name: string;
  /** The weapon A and B lines of the record form. */
  weapons: readonly SuitWeapon[];
  /** The Battle Value row this option shares, where the book prints one figure for several options (the Gray Death Light Scout's rifle and flamer): a key under `BV1_UNITS.suits`, after the suit's id. Absent: the option's own id. */
  bv?: string;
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
  /** 5 for a Clan Point, 4 for an Inner Sphere squad (pp. 61, 150). */
  troopers: number;
  /** Absent: the standard row of the Infantry Units Table (p. 61), 3 Jump and 1 Ground. "unprinted": the book gives the suit a speed but no figure (the Infiltrator Mk. II is "faster", p. 69). */
  move?: SuitMove | "unprinted";
  /** Four-legged (Fenrir, Sloth). */
  quad?: true;
  /** The suit's armor points; the trooper's own point is added by the sheet (p. 63). */
  armor: number;
  /** One entry for a suit with a fixed weapon. */
  options: readonly SuitOption[];
  /** May make leg and swarm attacks (p. 72), unless its entry bars them. */
  antiMech: boolean;
  /** May ride an OmniMech (p. 61). */
  mechanized: boolean;
  /** Added to the to-hit number at short, medium and long range (null: none printed for short), or the Purifier's mimetic armor. */
  stealth?: readonly [short: number | null, medium: number, long: number] | "mimetic";
  notes: readonly { text: string; page: number }[];
  /** Where the suit's rules are. */
  pages: readonly number[];
}

export interface EditionUnits {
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
  };
  suits: {
    entries: readonly SuitEntry[];
    /** Troopers hitting: 2D6 rows 2 to 12 by active troopers 1 to 5 (p. 63). */
    attack: readonly (readonly number[])[];
    /** Missiles hitting: 2D6 rows 2 to 12 by active troopers 1 to 5 (p. 63). */
    missiles: readonly (readonly number[])[];
    tablesPage: number;
  };
  antiMech: {
    /** Base to-hit by the troopers left, from the most troopers that give it; null is no attack. The book prints no modifier for a prone or immobile 'Mech on a leg attack (p. 72), so none is stored. */
    leg: { platoon: readonly (readonly [fromTroopers: number, toHit: number | null])[]; suit: readonly (readonly [fromTroopers: number, toHit: number | null])[] };
    swarm: { platoon: readonly (readonly [number, number | null])[]; suit: readonly (readonly [number, number | null])[]; proneOrImmobile: number };
    /** The Swarm Hit Location Table, 2D6 rows 2 to 12 (p. 73). */
    swarmHits: readonly string[];
    pages: readonly number[];
  };
}

const MOTIVES: readonly PlatoonMotive[] = ["foot", "motorized", "jump"];
const WEAPONS: readonly PlatoonWeapon[] = ["rifle", "machine-gun", "flamer", "laser", "srm"];
/** The motorized and jump rows of the Infantry Units Table give lasers and SRMs 2 MP and the other weapons 3 (p. 61, with the errata that restate them). */
const slow = (weapon: PlatoonWeapon): boolean => weapon === "laser" || weapon === "srm";

const platoon = (motive: PlatoonMotive, weapon: PlatoonWeapon): PlatoonEntry => ({
  id: `${motive}-${weapon}`,
  motive,
  weapon,
  mp: motive === "foot" ? { ground: 1 } : motive === "motorized" ? { ground: slow(weapon) ? 2 : 3 } : { ground: 1, jump: slow(weapon) ? 2 : 3 },
  troopers: { "inner-sphere": motive === "jump" ? 21 : 28, clan: 25 },
});

const standardRange = [-2, 0, 2, 4, null, null, null] as const;

const SMALL_LASER = { name: "Small laser", damage: "3", range: ["1", "2", "3"], page: 63 } as const;
const STANDARD_IS_OPTIONS: readonly SuitOption[] = [
  { id: "small-laser", name: "Small laser", weapons: [{ row: "small-laser-is" }] },
  { id: "flamer", name: "Flamer", weapons: [{ row: "flamer-is" }] },
  { id: "machine-gun", name: "Machine gun", weapons: [{ row: "machine-gun-is" }] },
  { id: "srm", name: "SRM", weapons: [{ row: "srm-2-is" }] },
];
const TAG_RANGE = ["1-3", "4-6", "7-9"] as const;

const suit = (entry: Omit<SuitEntry, "troopers" | "mechanized" | "antiMech"> & { troopers?: number; mechanized?: boolean; antiMech?: boolean }): SuitEntry => ({
  troopers: entry.techBase === "clan" ? 5 : 4,
  mechanized: true,
  antiMech: true,
  ...entry,
});

export const MASTER_RULES_REVISED_UNITS: EditionUnits = {
  platoons: {
    entries: MOTIVES.flatMap((motive) => WEAPONS.map((weapon) => platoon(motive, weapon))),
    unitsPage: 61,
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
          { id: "small-laser", name: "Small laser", weapons: [{ row: "srm-2-clan" }, SMALL_LASER] },
          { id: "flamer", name: "Flamer", weapons: [{ row: "srm-2-clan" }, { row: "flamer-clan" }] },
          { id: "machine-gun", name: "Machine gun", weapons: [{ row: "srm-2-clan" }, { row: "machine-gun-clan" }] },
        ],
        notes: [{ text: "Makes leg and swarm attacks, and may ride an OmniMech.", page: 63 }],
      }),
      suit({
        id: "gnome", name: "Gnome", techBase: "clan", armor: 14, move: { jump: 2 }, antiMech: false, pages: [64],
        options: [{ id: "standard", name: "ER small laser and SRM-2", weapons: [{ row: "er-small-laser-clan" }, { name: "Advanced SRM-2 (2 shots)", damage: "2 a missile", range: ["1-4", "5-8", "9-12"], page: 64 }] }],
        notes: [
          { text: "Right arm carries the laser, left arm an articulated claw; the weapons are not modular.", page: 64 },
          { text: "When the SRM-2 hits with an odd number of missiles, one more hits.", page: 64 },
          { text: "Makes no leg or swarm attack; may ride an OmniMech.", page: 64 },
        ],
      }),
      suit({
        id: "salamander", name: "Salamander", techBase: "clan", armor: 7, pages: [64, 65],
        options: [{ id: "standard", name: "Two flamers and an inferno SRM", weapons: [{ row: "flamer-clan", count: 2 }, { name: "Inferno SRM (once a battle)", damage: "by the Attack Table", page: 65 }] }],
        notes: [
          { text: "Doubles the Attack Table result for its flamers.", page: 65 },
          { text: "Immune to fire: flamers and inferno missiles do it no damage.", page: 65 },
          { text: "Claws and magnetic boots: -1 to the base to-hit number of leg and swarm attacks; +1 to the number for removing a swarming Salamander.", page: 65 },
        ],
      }),
      suit({
        id: "sylph", name: "Sylph", techBase: "clan", armor: 5, move: { ground: 1, mode: "vtol" }, pages: [65, 66],
        options: [{ id: "standard", name: "Micro pulse laser and bomb rack", weapons: [{ row: "micro-pulse-laser-clan" }, { name: "Bomb rack (once a battle)", damage: "2 a surviving trooper in the target hex, 1 beside it", page: 66 }] }],
        notes: [
          { text: "Flies as a VTOL (the book prints no MP for it) and moves 1 MP on the ground, like foot infantry; it may hover and disembark from an airborne VTOL.", page: 65 },
          { text: "Takes the standard attacker movement modifier on weapon attacks. The bomb rack needs the suit at least 1 level above its hex and has no range; a miss scatters 1 hex.", page: 66 },
        ],
      }),
      suit({
        id: "undine", name: "Undine", techBase: "clan", armor: 8, move: { ground: 1, submerged: 3, mode: "underwater" }, antiMech: false, pages: [66],
        options: [{ id: "standard", name: "ER micro laser and torpedo rack", weapons: [{ row: "er-micro-laser-clan" }, { name: "Torpedo rack (one salvo, as an LRM 5)", damage: "1 a missile", range: ["1-7", "8-14", "15-21"], page: 66 }] }],
        notes: [
          { text: "Moves as a submarine at 3 MP in water of Depth 1 or more, and 1 MP on land; the two may be mixed up to 3 in all, at most 1 on land.", page: 66 },
          { text: "Self-sealing: the Hull Breach rules do not apply. It makes no swarm attack, and leg attacks only against a target standing in Depth 1 or deeper water.", page: 66 },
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
        // Our reading of p. 67: the Cavalier is named as an example of the standard suit, and the book gives it a price and no rules or Battle Value of its own.
        notes: [{ text: "Played as the standard Inner Sphere suit (our reading of p. 67); the book prints no Battle Value for it.", page: 67 }],
      }),
      suit({
        id: "fa-shih", name: "Fa Shih", techBase: "inner-sphere", armor: 7, pages: [67, 68],
        options: [
          { id: "small-laser", name: "Small laser", weapons: [{ row: "small-laser-is" }] },
          { id: "flamer", name: "Flamer", weapons: [{ row: "flamer-is" }] },
          { id: "machine-gun", name: "Machine gun", weapons: [{ row: "machine-gun-is" }] },
          { id: "tag", name: "Light TAG", weapons: [{ name: "Light TAG", damage: "Designates", range: TAG_RANGE, page: 68 }] },
        ],
        notes: [
          { text: "Each trooper carries a 10-point minefield (conventional, command-detonated or Vibrabomb) and may clear minefields.", page: 68 },
          { text: "Mounts any BattleMech or vehicle, as an OmniMech's torsos do.", page: 68 },
        ],
      }),
      suit({
        id: "fenrir", name: "Fenrir", techBase: "inner-sphere", armor: 5, move: { ground: 4 }, quad: true, antiMech: false, mechanized: false, pages: [68],
        options: [
          { id: "medium-pulse-laser", name: "Medium pulse laser", weapons: [{ row: "medium-pulse-laser-is" }] },
          { id: "small-pulse-lasers", name: "Two small pulse lasers", weapons: [{ row: "small-pulse-laser-is", count: 2 }] },
          { id: "small-lasers", name: "Three small lasers", weapons: [{ row: "small-laser-is", count: 3 }] },
          { id: "machine-guns", name: "Three machine guns", weapons: [{ row: "machine-gun-is", count: 3 }] },
          { id: "srm-4", name: "SRM 4", weapons: [{ row: "srm-4-is" }] },
        ],
        notes: [{ text: "Four-legged, 4 MP, cannot jump. The SRM 4 has four salvos of four missiles. No leg or swarm attack and no riding an OmniMech.", page: 68 }],
      }),
      suit({
        id: "gray-death-light-scout", name: "Gray Death Light Scout", techBase: "inner-sphere", armor: 4, move: { jump: 4 }, pages: [68, 69],
        // The scout carries any standard infantry weapon, one attack with one damage figure from the troopers left (p. 68); the book prints one Battle Value for rifle and flamer and one for laser and SRM.
        options: [
          { id: "rifle", name: "Rifle", bv: "rifle-flamer", weapons: [{ name: "Rifle", damage: "Standard Infantry Damage Table", page: 62 }] },
          { id: "flamer", name: "Flamer", bv: "rifle-flamer", weapons: [{ name: "Flamer", damage: "Standard Infantry Damage Table", page: 62 }] },
          { id: "machine-gun", name: "Machine gun", weapons: [{ name: "Machine gun", damage: "Standard Infantry Damage Table", page: 62 }] },
          { id: "laser", name: "Portable laser", bv: "laser-srm", weapons: [{ name: "Portable laser", damage: "Standard Infantry Damage Table", page: 62 }] },
          { id: "srm", name: "SRM", bv: "laser-srm", weapons: [{ name: "SRM", damage: "Standard Infantry Damage Table", page: 62 }] },
        ],
        notes: [{ text: "Carries long-range communications and a sensor pack that works as a Beagle active probe.", page: 69 }],
      }),
      suit({
        id: "gray-death-standard", name: "Gray Death Standard", techBase: "inner-sphere", armor: 9, pages: [68, 150], options: STANDARD_IS_OPTIONS,
        // Our reading of p. 68: it is called "a standard model", so it plays as the standard Inner Sphere suit; the book gives it a price and no Battle Value.
        notes: [{ text: "Played as the standard Inner Sphere suit (our reading of p. 68); the book prints no Battle Value for it.", page: 68 }],
      }),
      suit({
        id: "infiltrator-stealth", name: "Infiltrator Stealth", techBase: "inner-sphere", armor: 5, move: { ground: 2 }, antiMech: false, mechanized: false, stealth: [null, 3, 6], pages: [69, 161],
        options: [{ id: "standard", name: "Auto grenade launcher", weapons: [{ name: "Auto grenade launcher (played as a machine gun)", damage: "1 a hit", page: 69 }] }],
        notes: [
          { text: "2 MP, no jump. Stealth armor adds 3 to the to-hit number at medium range and 6 at long range; Beagle and Clan probes cannot find it.", page: 69 },
          { text: "No leg or swarm attack and no riding an OmniMech. It is no longer limited to four shots (the book's Rules Changes).", page: 69 },
        ],
      }),
      suit({
        id: "infiltrator-mk-ii", name: "Infiltrator Mk. II", techBase: "inner-sphere", armor: 6, move: "unprinted", stealth: [1, 3, 6], pages: [69],
        options: [{ id: "standard", name: "Magshot Gauss rifle", weapons: [{ name: "Magshot Gauss rifle", damage: "2", range: TAG_RANGE, page: 69 }] }],
        notes: [
          { text: "Faster than the Infiltrator Stealth, but the book prints no MP. No SRM launcher.", page: 69 },
          { text: "Stealth armor adds 1 at short, 3 at medium and 6 at long range. Limited ECM on its own hex, working as a Guardian ECM Suite. Lands an assault drop on 3 or better.", page: 69 },
        ],
      }),
      suit({
        id: "kage", name: "Kage", techBase: "inner-sphere", armor: 5, move: { jump: 4 }, stealth: [null, 3, 6], pages: [69, 70],
        options: [
          { id: "small-laser", name: "Small laser", weapons: [{ row: "small-laser-is" }] },
          { id: "flamer", name: "Flamer", weapons: [{ row: "flamer-is" }] },
          { id: "machine-gun", name: "Machine gun", weapons: [{ row: "machine-gun-is" }] },
          { id: "tag", name: "Compact TAG", weapons: [{ name: "Compact TAG", damage: "Designates", range: TAG_RANGE, page: 70 }] },
        ],
        notes: [{ text: "Jumps up to 4. Stealth armor adds 3 at medium range and 6 at long range. The weapon is trooper 1's alone; the compact TAG works once a turn while trooper 1 lives.", page: 70 }],
      }),
      suit({
        id: "kanazuchi", name: "Kanazuchi", techBase: "inner-sphere", armor: 15, move: { ground: 1 }, antiMech: false, mechanized: false, pages: [70],
        options: [{ id: "standard", name: "Medium laser and two SRM-2 racks", weapons: [{ row: "medium-laser-is" }, { row: "srm-2-is", count: 2 }] }],
        notes: [{ text: "1 MP, no jump. The racks fire once each a scenario; the laser and one or both racks may fire in a turn. No leg or swarm attack and no riding an OmniMech.", page: 70 }],
      }),
      suit({
        id: "longinus", name: "Longinus", techBase: "inner-sphere", armor: 9, pages: [70],
        options: STANDARD_IS_OPTIONS.filter((o) => o.id !== "srm"),
        notes: [{ text: "May carry one SRM-2 with one salvo. While it still carries it, the suit may not jump or make leg or swarm attacks.", page: 70 }],
      }),
      suit({
        id: "raiden", name: "Raiden", techBase: "inner-sphere", armor: 9, pages: [67, 150], options: STANDARD_IS_OPTIONS,
        // Our reading of p. 67, as for the Cavalier.
        notes: [{ text: "Played as the standard Inner Sphere suit (our reading of p. 67); the book prints no Battle Value for it.", page: 67 }],
      }),
      suit({
        id: "purifier", name: "Purifier", techBase: "inner-sphere", armor: 6, stealth: "mimetic", pages: [71],
        options: [
          { id: "er-small-laser", name: "ER small laser", weapons: [{ row: "er-small-laser-is" }] },
          { id: "tag", name: "Light TAG", weapons: [{ name: "Light TAG", damage: "Designates", range: TAG_RANGE, page: 71 }] },
          { id: "narc", name: "Compact Narc launcher", weapons: [{ name: "Compact Narc launcher (two salvos)", damage: "Narc beacon", range: ["1-2", "3-4", "5"], page: 71 }] },
        ],
        notes: [
          { text: "Mimetic armor: the target movement modifier is +0 if it moved 3 hexes, +1 for 2, +2 for 1 and +3 for 0, in place of the standard ones.", page: 71 },
          { text: "With the Narc launcher it moves as foot infantry and may not jump or make leg or swarm attacks until both salvos are fired and the launcher dropped.", page: 71 },
        ],
      }),
      suit({
        id: "sloth", name: "Sloth", techBase: "inner-sphere", armor: 5, move: { ground: 3 }, quad: true, antiMech: false, mechanized: false, pages: [71],
        options: [{ id: "standard", name: "Two small lasers and a magnetic mine launcher", weapons: [{ row: "small-laser-is", count: 2 }, { name: "Magnetic mine launcher (1 mine a trooper)", damage: "4 a mine", page: 71 }] }],
        notes: [{ text: "Four-legged, 3 MP, no jump. Fires its lasers or its mines in a phase, not both. No leg or swarm attack and no riding an OmniMech.", page: 71 }],
      }),
    ],
    // The Battle Armor Attack Table (p. 63): troopers that hit, rows 2 to 12 by 1 to 5 active troopers. The sheet prints rows 2 to 11 only; row 12 is the book's own.
    attack: [[1, 1, 1, 1, 1], [1, 1, 1, 2, 2], [1, 1, 2, 2, 2], [1, 1, 2, 2, 3], [1, 1, 2, 2, 3], [1, 2, 2, 3, 3], [1, 2, 2, 3, 4], [1, 2, 3, 3, 4], [1, 2, 3, 4, 4], [1, 2, 3, 4, 5], [1, 2, 3, 4, 5]],
    // The Battle Armor Missiles Table (p. 63): missiles that hit, columns 2, 4, 6, 8 and 10 missiles fired.
    missiles: [[1, 1, 2, 2, 3], [1, 2, 2, 3, 3], [1, 2, 3, 3, 4], [1, 2, 3, 4, 6], [1, 2, 4, 4, 6], [1, 3, 4, 5, 6], [2, 3, 4, 5, 6], [2, 3, 5, 6, 8], [2, 3, 5, 7, 8], [2, 4, 6, 8, 10], [2, 4, 6, 8, 10]],
    tablesPage: 63,
  },
  antiMech: {
    leg: { platoon: [[22, 4], [16, 7], [10, 10], [5, 12], [1, null]], suit: [[4, 4], [3, 7], [2, 10], [1, 12]] },
    swarm: { platoon: [[22, 7], [16, 10], [1, null]], suit: [[4, 7], [1, 10]], proneOrImmobile: -4 },
    swarmHits: ["HD", "CT (rear)", "RT (rear)", "RT", "RA", "CT", "LA", "LT", "LT (rear)", "CT (rear)", "HD"],
    pages: [72, 73],
  },
};
