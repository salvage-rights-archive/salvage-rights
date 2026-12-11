// A BattleSpace (FASA 1680, 1993) fighter built as a new unit. The Rulebook prints no fighter construction of its own: its fighters are AeroTech fighters carried over by the
// conversion rules (pp. 78-79), and the Sourcebook (pp. 36-41) prints each one's figures. So a fighter is built here from the figures the book names, and the ones it derives
// say where from:
//   - Maximum Thrust is the AeroTech Overthrust (p. 78: "the Overthrust Value becomes the Maximum Thrust Value"), which the AeroTech books take as Safe Thrust times 1.5 rounded up
//     (rules/aero.ts `maxThrust`). The Rulebook never repeats the 1.5, so using it for a BattleSpace fighter is our reading.
//   - The fuel's Thrust Points a ton "remain the same" (p. 78). The Sourcebook's 45 fighters all print 15 points a ton, so 15 is the figure a new fighter starts with (our reading).
//   - The Armor Value is the AeroTech armor points of every location but the cockpit, divided by 4 and by ten (p. 79; rules/battlespace-copy.ts `bsFighterArmorValue`).
//   - The weapon lines are bays built from the Master Weapons Table (pp. 69-71; rules/battlespace-bays.ts), a fighter's line carrying how many weapons stand behind it.
//   - The cost: the book prints no cost for a fighter (the Construction Cost Table, p. 77, prices a ship's components), only each weapon's price in the Master Weapons Table.
import { bsWeaponById } from "../data/battlespace-weapons";
import type { AeroRecord } from "./aero";
import type { BsSection } from "./battlespace-section";

export const BS_FIGHTER_PAGES = "BattleSpace Rulebook, p. 78";

/** The fuel points a ton of a fighter's fuel gives, as every fighter of the Sourcebook prints (pp. 36-41). */
export const BS_FIGHTER_FUEL_POINTS_PER_TON = 15;

/** The lightest and heaviest fighters the Sourcebook prints (the Rulebook names no limit). */
export const BS_FIGHTER_MASS = { min: 20, max: 100 } as const;

const tidy = (x: number): number => Math.round(x * 1e6) / 1e6;

/** A fighter's Maximum Thrust: its AeroTech Overthrust, Safe Thrust times 1.5 rounded up (p. 78 and the AeroTech books; the factor is our reading for BattleSpace). */
export const bsFighterMaxThrust = (safe: number): number => Math.ceil(tidy(safe * 1.5));

/** The fuel points of this many tons of fighter fuel at the Sourcebook's 15 a ton (our reading). */
export const bsFighterFuelPoints = (tons: number): number => tidy(tons * BS_FIGHTER_FUEL_POINTS_PER_TON);

/** The Armor Value of this many AeroTech armor points but the cockpit's (p. 79): divided by 4 and by ten, to the nearest whole number, halves up. */
export const bsArmorValueOfPoints = (points: number): number => Math.round(tidy(points / 40));

/** What a built fighter's Safe Thrust gives for Maximum Thrust and what a printed design's slip looks like. */
export interface BsFighterThrust {
  derived: number;
  /** The Maximum Thrust the section holds; undefined when none is set. */
  held: number | undefined;
  /** The held figure differs from the derived one. */
  differs: boolean;
}

export function bsFighterThrust(record: Pick<AeroRecord, "thrust">, bs: Pick<BsSection, "maxThrust">): BsFighterThrust {
  const derived = bsFighterMaxThrust(record.thrust.safe);
  return { derived, held: bs.maxThrust, differs: bs.maxThrust !== undefined && record.thrust.safe > 0 && bs.maxThrust !== derived };
}

/** The Master Weapons Table's price of every weapon in the fighter's built bays, and how many lines are a printed class with no weapons to price. */
export function bsFighterWeaponsCost(bs: Pick<BsSection, "weapons">): { cost: number; unpricedLines: number } {
  let cost = 0;
  let unpricedLines = 0;
  for (const line of bs.weapons) {
    if (line.parts === undefined || line.parts.length === 0) {
      unpricedLines += 1;
      continue;
    }
    for (const part of line.parts) cost += (bsWeaponById(part.weapon)?.cost ?? 0) * part.count;
  }
  return { cost, unpricedLines };
}
