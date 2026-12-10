// BattleSpace weapon bays built from single weapons (Rulebook pp. 68-71, 78): a bay's heat and its Fire Factor at each of the four ranges come from the
// Master Weapons Table (data/battlespace-weapons.ts). The rule, in our words (p. 68; the same text on p. 74 for JumpShips and WarShips):
//  - a bay holds one class of weapon (particle cannons, autocannons with Ultras and Gauss, LRMs, SRMs, lasers, LBX cannons, pulse lasers, point defense;
//    for a WarShip also naval autocannons, PPCs, lasers, Gauss and missiles), and a firing arc has at most one bay of each class;
//  - a standard bay holds at most eight weapons, a capital bay at most 70 Fire Factors (700 AeroTech points), and a capital missile bay one kind of missile;
//  - the bay's Fire Factor at a range is the sum of the Fire Factors of the weapons that reach that range (a weapon reaches its max. range and every nearer
//    one; point defense reaches the short range only), rounded to the nearest whole number; a weapon that fires fewer than 10 shots a round adds 75 percent;
//  - the bay's heat is the sum of its weapons' heat.
// A range no weapon of the bay reaches is the dash (null) the sheet prints. The 75 percent rule is applied to the parts the player marks `fewShots`: the book does
// not say which weapons fire fewer than 10 shots a round, so the app does not decide it (the Carrier's printed bays, which the Rulebook's own example builds,
// are worked out without it).
import type { BsBay, BsBayPart } from "../data/battlespace-types";
import {
  BS_RANGES,
  bsBayWeapons,
  bsWeaponById,
} from "../data/battlespace-weapons";
import type { BsWeapon } from "../data/battlespace-weapons";

export const BS_BAY_MAX_WEAPONS = 8;
/** A capital bay's limit: 70 Fire Factors, which the book also gives as 700 AeroTech damage points (Rulebook p. 78). */
export const BS_CAPITAL_BAY_MAX_FIRE_FACTOR = 70;
/** What a weapon that fires fewer than 10 shots a round adds of its Fire Factor (p. 68). */
export const BS_FEW_SHOTS_SHARE = 0.75;

export interface BsBayFigures {
  heat: number;
  s: number | null;
  m: number | null;
  l: number | null;
  e: number | null;
}

/** A number rounded to the nearest whole, halves up (the book's "nearest whole number"); a fraction lost to floating point is not counted. */
const roundHalfUp = (x: number): number =>
  Math.round(Math.round(x * 1e6) / 1e6);

/** The rows of a bay's parts, in order; a part naming no row is returned in `unknown`. */
export function bsPartRows(parts: readonly BsBayPart[]): {
  rows: { part: BsBayPart; weapon: BsWeapon }[];
  unknown: string[];
} {
  const rows: { part: BsBayPart; weapon: BsWeapon }[] = [];
  const unknown: string[] = [];
  for (const part of parts) {
    const weapon = bsWeaponById(part.weapon);
    if (weapon === undefined) unknown.push(part.weapon);
    else rows.push({ part, weapon });
  }
  return { rows, unknown };
}

/** The heat and Fire Factors of a bay built from these parts; an unknown part counts as nothing (the check names it). */
export function bsBayFigures(parts: readonly BsBayPart[]): BsBayFigures {
  const { rows } = bsPartRows(parts);
  const heat = rows.reduce(
    (sum, { part, weapon }) => sum + (weapon.heat ?? 0) * part.count,
    0,
  );
  const fire = BS_RANGES.map((_range, index) => {
    let total = 0;
    let reached = false;
    for (const { part, weapon } of rows) {
      if (weapon.fireFactor === null) continue;
      // Point defense (the table prints no range for the Anti-Missile System) and anything with no max. range add to the short range only.
      const farthest =
        weapon.maxRange === null ? 0 : BS_RANGES.indexOf(weapon.maxRange);
      if (farthest < index) continue;
      reached = true;
      total +=
        weapon.fireFactor *
        part.count *
        (part.fewShots === true ? BS_FEW_SHOTS_SHARE : 1);
    }
    return reached ? roundHalfUp(total) : null;
  });
  return {
    heat,
    s: fire[0] ?? null,
    m: fire[1] ?? null,
    l: fire[2] ?? null,
    e: fire[3] ?? null,
  };
}

/** The class of a bay built from these parts: the class of its first weapon (the check names a mix). */
export function bsBayClass(parts: readonly BsBayPart[]): string | undefined {
  return (
    bsPartRows(parts).rows.find(({ weapon }) => weapon.bayClass !== null)
      ?.weapon.bayClass ?? undefined
  );
}

/** How many weapons stand in the bay. */
export const bsBayWeaponCount = (parts: readonly BsBayPart[]): number =>
  parts.reduce((sum, part) => sum + part.count, 0);

/** The bay's unrounded Fire Factor at its longest range, which a capital bay's 70-point limit counts. */
export function bsBayCapitalFireFactor(parts: readonly BsBayPart[]): number {
  return bsPartRows(parts).rows.reduce(
    (sum, { part, weapon }) => sum + (weapon.fireFactor ?? 0) * part.count,
    0,
  );
}

/** A weapons line built from these parts, in this arc: the class, heat and four Fire Factors come from the table. `mounts` is set for a fighter's line (the weapons behind it). */
export function bsBuiltBay(
  arc: string,
  parts: BsBayPart[],
  mounts?: boolean,
): BsBay {
  const figures = bsBayFigures(parts);
  const line: BsBay = {
    arc,
    weaponClass: bsBayClass(parts) ?? "",
    heat: figures.heat,
    s: figures.s,
    m: figures.m,
    l: figures.l,
    e: figures.e,
    parts: parts.map((part) => ({ ...part })),
  };
  if (mounts === true) line.mounts = bsBayWeaponCount(parts);
  return line;
}

/** A built line with its figures worked out again from its parts (after the parts changed). A printed line is returned as it is. */
export function bsRefreshBay(line: BsBay, mounts = false): void {
  if (line.parts === undefined) return;
  const figures = bsBayFigures(line.parts);
  line.weaponClass = bsBayClass(line.parts) ?? line.weaponClass;
  line.heat = figures.heat;
  line.s = figures.s;
  line.m = figures.m;
  line.l = figures.l;
  line.e = figures.e;
  if (mounts) line.mounts = bsBayWeaponCount(line.parts);
}

/** The weapons a bay of this class could be built from, for the editor's list: the class's rows when the bay already has one, else every bay weapon. */
export function bsWeaponsForBay(
  parts: readonly BsBayPart[],
  capital: boolean,
): BsWeapon[] {
  const bayClass = bsBayClass(parts);
  return bsBayWeapons().filter(
    (row) =>
      row.capital === capital &&
      (bayClass === undefined || row.bayClass === bayClass),
  );
}

/** Adds `count` of a weapon to the parts (merging with the part for the same weapon and the same 75 percent mark). */
export function bsAddPart(
  parts: BsBayPart[],
  weapon: string,
  count = 1,
): BsBayPart[] {
  const next = parts.map((part) => ({ ...part }));
  const same = next.find(
    (part) => part.weapon === weapon && part.fewShots !== true,
  );
  if (same === undefined) next.push({ weapon, count });
  else same.count += count;
  return next;
}
