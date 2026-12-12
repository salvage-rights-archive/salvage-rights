// Optional Rules Variant 0103-A, "Ranged Combat: Maximum Range": BattleTechnology Issue 0201 (February 3028, copyright 1988), printed pp. 44-49. Every figure below was read on the
// page image (pp. 46 and 48). The rule adds two range brackets beyond a weapon's long range, each with a hit number of its own, and a missile table for salvos at extreme range.
//
// Printed slip: the Extreme Range table (p. 46) prints the particle cannon's long range as "8", and its extreme range as 8 x 5 = 90. The basic range is 18 hexes (p. 44), and 18 x 5 is 90,
// so the 8 is a slip for 18; the board takes the weapon's own long range from the equipment table, so the multiplier does the work and the slip never enters a calculation.
//
// What the rule does not say, and what we did: the Maximum Range of an autocannon is "extreme range x 1.5" and of a machine gun "extreme range x 2" with no rounding named. Owner ruling
// 2026-12-12: a fraction is rounded down (AC/10 112, AC/20 67), and every figure follows the page's own formulas: a laser's or a PPC's maximum is the horizon by the page's formula, 376 hexes.
// The rule is written for a MechWarrior of Gunnery 4 to 5; the board's pilot is Gunnery 4, so the printed hit numbers of 12 and 15 are the Gunnery 4 base (+8 and +11 over the pilot's skill).
// The table of damage by distance (Beam Attenuation, p. 48) and the Area Effect Fire rules (pp. 46-47) are separate options the referee may use; this one is the ranges, the hit numbers and the missile table.
import type { PlayOption, RangeBracket } from "../play-options";
import { weaponKind, type WeaponKind } from "../weapons";

const BOOK = "BattleTechnology Issue 0201";

/** The extreme-range multiplier by weapon kind (p. 46). A kind the table does not print has none, and gets no extreme or maximum bracket. */
const EXTREME_MULTIPLIER: Partial<Record<WeaponKind, number>> = { laser: 5, ppc: 5, lrm: 5, srm: 5, ac: 5, mg: 10, flamer: 1 };

/** The horizon by the page's own formula (p. 47), in 30-metre hexes (owner ruling 2026-12-12). */
export const HORIZON_HEXES = 376;

/** The hit number of extreme range is 12 and of maximum range 15 (p. 46), over a Gunnery 4 pilot: +8 and +11. */
export const EXTREME_MODIFIER = 12 - 4;
export const MAXIMUM_MODIFIER = 15 - 4;

/** The maximum range of a weapon in hexes (p. 46), or undefined where the table prints a dash. */
export function maximumRange(kind: WeaponKind, extreme: number): number | undefined {
  if (kind === "laser" || kind === "ppc") return HORIZON_HEXES;
  if (kind === "ac") return Math.floor(extreme * 1.5);
  if (kind === "mg") return extreme * 2;
  return undefined;
}

/** The Missile Hit Table: Extreme Range (p. 48): the missiles that land for a salvo of the rack size, by 2D6 roll. Racks of 8, 30 and 40 are not printed. */
export const EXTREME_MISSILE_RACKS = [2, 4, 5, 6, 10, 15, 20] as const;
export const EXTREME_MISSILE_TABLE: readonly { roll: number; hits: readonly number[] }[] = [
  { roll: 2, hits: [1, 1, 1, 1, 2, 2, 3] },
  { roll: 3, hits: [1, 1, 1, 1, 2, 2, 3] },
  { roll: 4, hits: [1, 1, 1, 2, 2, 2, 3] },
  { roll: 5, hits: [1, 1, 1, 2, 2, 2, 5] },
  { roll: 6, hits: [1, 1, 2, 2, 2, 3, 5] },
  { roll: 7, hits: [1, 1, 2, 2, 3, 3, 5] },
  { roll: 8, hits: [1, 1, 2, 2, 3, 3, 5] },
  { roll: 9, hits: [1, 1, 2, 2, 3, 3, 5] },
  { roll: 10, hits: [1, 1, 2, 3, 3, 5, 8] },
  { roll: 11, hits: [1, 2, 3, 3, 3, 5, 8] },
  { roll: 12, hits: [1, 2, 3, 3, 5, 8, 10] },
];

/** The missiles that land at extreme range for a rack and a roll, or undefined where the rack has no column. */
export function extremeMissileHits(roll: number, rack: number): number | undefined {
  const column = (EXTREME_MISSILE_RACKS as readonly number[]).indexOf(rack);
  if (column < 0) return undefined;
  return EXTREME_MISSILE_TABLE.find((row) => row.roll === Math.min(12, Math.max(2, roll)))?.hits[column];
}

export const EXTENDED_RANGE_ID = "extended-range-0103-a";

export const EXTENDED_RANGE: PlayOption = {
  id: EXTENDED_RANGE_ID,
  label: "Extended range: extreme and maximum range",
  note: "Beyond a weapon's long range comes extreme range (a hit number of 12) and then maximum range (15), at distances that depend on the kind of weapon. Missile salvos at extreme range use a table of their own, and a weapon with no printed figure keeps its long range as its reach.",
  book: BOOK,
  page: 46,
  variant: "0103-A",
  year: 1988,
  level: "licensed-noncanon",
  defaultOn: false,
  roles: ["mech", "vehicle", "vtol", "artillery"],
  tables: [
    {
      id: "extreme",
      caption: "Extreme range: long range times a multiplier",
      columns: ["Weapon", "Multiplier"],
      rows: [
        ["Small, medium and large laser", "x 5"],
        ["Particle cannon", "x 5"],
        ["Long range missiles", "x 5"],
        ["Short range missiles", "x 5"],
        ["Autocannon", "x 5"],
        ["Machine gun", "x 10"],
        ["Flamer", "x 1"],
      ],
      cite: "p. 46",
    },
    {
      id: "maximum",
      caption: "Maximum range",
      columns: ["Weapon", "Maximum range"],
      rows: [
        ["Lasers and particle cannon", "the horizon: line of sight (376 hexes on the board)"],
        ["Autocannon", "extreme range x 1.5, rounded down"],
        ["Machine gun", "extreme range x 2"],
        ["Missiles and flamer", "none"],
      ],
      cite: "p. 46",
    },
    {
      id: "numbers",
      caption: "Hit number beyond long range (every other modifier applies as usual)",
      columns: ["Range", "Hit number", "Over Gunnery 4"],
      rows: [
        ["Extreme", 12, "+8"],
        ["Maximum", 15, "+11"],
      ],
      cite: "p. 46",
    },
    {
      id: "missiles",
      caption: "Missile Hit Table: Extreme Range (missiles that land, by rack size)",
      columns: ["Roll", ...EXTREME_MISSILE_RACKS.map(String)],
      rows: EXTREME_MISSILE_TABLE.map((row) => [row.roll, ...row.hits]),
      cite: "p. 48",
    },
  ],
  notModelled:
    "Fire at buildings and 30-metre hexes (the target-size table), Area Effect Fire and the Beam Attenuation damage table are the rule's referee options and are not part of this switch. A rack the extreme table does not print (8, 30 or 40) reads the ordinary Cluster Hits Table.",
  effects: {
    brackets(weapon, brackets) {
      const kind = weaponKind(weapon);
      const multiplier = EXTREME_MULTIPLIER[kind];
      if (multiplier === undefined || weapon.long <= 0) return [...brackets];
      const longest = brackets[brackets.length - 1];
      const extreme = weapon.long * multiplier;
      const out: RangeBracket[] = [...brackets];
      // A flamer's extreme range is its long range (x 1): it adds no hexes, so it adds no bracket.
      if (extreme > (longest?.upTo ?? 0)) out.push({ id: "extreme", label: "extreme", upTo: extreme, modifier: EXTREME_MODIFIER, cite: "p. 46" });
      const max = maximumRange(kind, extreme);
      if (max !== undefined && max > extreme) out.push({ id: "maximum", label: "maximum", upTo: max, modifier: MAXIMUM_MODIFIER, cite: "p. 46" });
      return out;
    },
    cluster(shot) {
      if (shot.bracket.id !== "extreme") return undefined;
      const hits = extremeMissileHits(shot.roll, shot.missiles);
      return hits === undefined ? undefined : { hits, cite: "p. 48, extreme range table" };
    },
  },
};
