// The fixed infantry and battle armor entries of The BattleTech Compendium (FASA 1640, Corrected Second Printing 1990), read against the printed
// pages: the Infantry chapter and its units table (pp. 44-48), the base to-hit numbers (p. 45), the BattleArmor attacks and damage (pp. 45-46), the
// anti-'Mech leg and swarm tables (pp. 47-48), the infantry record form (p. 144) and the BattleArmor record form (p. 145). The book builds neither
// family: a platoon is one of fifteen types and battle armor is one point of five, given to both technology bases (p. 46). Figures from
// `edition-compendium-1990-audit.md` section 4.3;
// the damage track and the to-hit numbers are read from the two forms, which print them. Notes are our own words, each with its page.
import type { EditionUnits, PlatoonEntry, PlatoonWeapon, SuitEntry, SuitOption } from "./master-rules-units";

/** The five ways the book arms a standard platoon (p. 44). */
const WEAPONS: readonly PlatoonWeapon[] = ["rifle", "machine-gun", "flamer", "laser", "srm"];

/** One row of the Infantry Units Table (p. 44): foot 1 MP; motorized and jump 3, or 2 with portable lasers or SRMs; 28 men, or 21 for a jump
 * platoon. The table prints one column of men and no squads, so a Clan platoon is the same size and a platoon is one unit. */
const rowPlatoon = (motive: PlatoonEntry["motive"], weapon: PlatoonWeapon): PlatoonEntry => {
  const slow = weapon === "laser" || weapon === "srm";
  const men = motive === "jump" ? 21 : 28;
  return {
    id: `${motive}-${weapon}`,
    motive,
    weapon,
    mp: motive === "foot" ? { ground: 1 } : motive === "motorized" ? { ground: slow ? 2 : 3 } : { ground: 1, jump: slow ? 2 : 3 },
    troopers: { "inner-sphere": men, clan: men },
    squads: { "inner-sphere": 1, clan: 1 },
  };
};

/** The point's one anti-'Mech weapon, the same for all five troopers (p. 44): the Inner Sphere models of the two tables, whose 3, 2 and 2 points
 * are the damage the book's example counts (p. 48). */
const SUIT_WEAPONS: readonly SuitOption[] = [
  { id: "small-laser", name: "Small laser", weapons: [{ row: "small-laser-is" }] },
  { id: "flamer", name: "Flamer", weapons: [{ row: "flamer-is" }] },
  { id: "machine-gun", name: "Machine gun", weapons: [{ row: "machine-gun-is" }] },
];

/** Every trooper carries the SRM 2 and two reloads (p. 44), four missiles in two salvos of two. */
const withMissiles = (option: SuitOption): SuitOption => ({ ...option, weapons: [{ row: "srm-2-clan", shots: 2 }, ...option.weapons] });

const POINT: SuitEntry = {
  id: "elemental",
  // The book's own word for the row (p. 44); a Clan unit is its Point, an Inner Sphere unit its squad of one to five.
  name: "BattleArmor",
  techBase: "clan",
  // p. 46 gives the Inner Sphere the same suit, with one hit marked on each suit at the start and one to five soldiers a unit.
  techBases: ["inner-sphere", "clan"],
  troopers: 5,
  armor: 11,
  antiMech: true,
  options: SUIT_WEAPONS.map(withMissiles),
  notes: [
    { text: "Every trooper carries an SRM 2 with two reloads, four missiles in two salvos of two, and the point's one anti-'Mech weapon is the same for all five (p. 44).", page: 44 },
    { text: "A point fires twice in a round, once with its SRMs and once with its other weapon, and has a 360 degree arc of fire (p. 45).", page: 45 },
    { text: "Each suit's armor is 11 points in a single location; when all of it is gone, the trooper inside is out of action (p. 46).", page: 46 },
    { text: "An Inner Sphere BattleArmor unit starts play with one hit assessed against each suit's armor, and may hold one to five soldiers (p. 46).", page: 46 },
  ],
  pages: [44, 45, 46],
};

export const COMPENDIUM_1990_UNITS: EditionUnits = {
  platoons: {
    entries: (["foot", "motorized", "jump"] as const).flatMap((motive) => WEAPONS.map((weapon) => rowPlatoon(motive, weapon))),
    unitsPage: 44,
    // The Infantry Record Form (p. 144) prints the damage by the men left, in three rows: rifle; machine gun or flamer; laser or SRM.
    damage: {
      rifle: [4, 8, 12, 16, 20, 24, 28],
      "mg-flamer": [4, 7, 10, 13, 16, 19, 22, 25, 27, 28],
      "laser-srm": [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28],
    },
    // The base to-hit numbers of p. 45, over the base of 4 that every book prints: rifle 2/4/6, machine gun 2/4/6/8, flamer 3/4/6,
    // portable laser 2/4/6/8, SRMs 3/4/4/6/6/8/8.
    range: {
      rifle: [-2, 0, 2, null, null, null, null],
      "machine-gun": [-2, 0, 2, 4, null, null, null],
      flamer: [-1, 0, 2, null, null, null, null],
      laser: [-2, 0, 2, 4, null, null, null],
      srm: [-1, 0, 0, 2, 2, 4, 4],
    },
    tablesPage: 144,
    damagePage: 144,
    rangePage: 45,
    // The infantry carriers rule (p. 44): a foot platoon takes 3 tons of cargo space, a motorized one 6 and a jump one 4, not reduced for losses.
    cargoTons: { foot: 3, motorized: 6, jump: 4 },
  },
  suits: {
    entries: [POINT],
    // The BattleArmor Missiles and Direct Fire tables (pp. 45-46): 2D6 rows 2 to 12 by the troopers active, 1 to 5.
    missiles: [[1, 1, 2, 2, 3], [1, 2, 2, 3, 3], [1, 2, 3, 3, 4], [1, 2, 3, 4, 6], [1, 2, 4, 4, 6], [1, 3, 4, 5, 6], [2, 3, 4, 5, 6], [2, 3, 5, 6, 8], [2, 3, 5, 7, 8], [2, 4, 6, 8, 10], [2, 4, 6, 8, 10]],
    attack: [[1, 1, 1, 1, 1], [1, 1, 1, 2, 2], [1, 1, 2, 2, 2], [1, 1, 2, 2, 3], [1, 1, 2, 2, 3], [1, 2, 2, 3, 3], [1, 2, 2, 3, 4], [1, 2, 3, 3, 4], [1, 2, 3, 4, 4], [1, 2, 3, 4, 5], [1, 2, 3, 4, 5]],
    tablesPage: 46,
    lastPage: 46,
    // A BattleArmor unit takes 1 ton of cargo space (p. 44).
    cargoTons: 1,
  },
  antiMech: {
    // The Leg Attacks and Swarm Attacks tables (pp. 47-48), and the -4 the book gives both against a prone or immobile 'Mech.
    leg: { platoon: [[22, 4], [16, 7], [10, 10], [5, 12], [1, null]], suit: [[4, 4], [3, 7], [2, 10], [1, 12]] },
    swarm: { platoon: [[22, 7], [16, 10], [1, null]], suit: [[4, 7], [1, 10]], proneOrImmobile: -4 },
    swarmHits: ["HD", "CT (rear)", "RT (rear)", "RT", "RA", "CT", "LA", "LT", "LT (rear)", "CT (rear)", "HD"],
    pages: [47, 48],
  },
};
