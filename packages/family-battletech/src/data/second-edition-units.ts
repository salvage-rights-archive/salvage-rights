// The fixed infantry entries of CityTech (FASA 1608, 1986), the Second Edition's second book, read against its printed pages: the Infantry Units
// Table (p. 36), the to-hit numbers of infantry weapons by range (p. 35) and the damage by the men left on the Infantry Record Form (PDF index 24,
// no folio). The book builds no infantry and lists no battle armor: a platoon is one of fifteen types, and its "cost/tonnage" figure is the only
// balance number either of the edition's books prints. Figures from `edition-2nd-1985-citytech-1986-audit.md` section 2.4; the book calls the
// second motive type "mechanized", the tool's id for it is "motorized".
import type { EditionUnits, PlatoonEntry, PlatoonWeapon } from "./master-rules-units";

/** The five ways the book arms a platoon (p. 36). */
const WEAPONS: readonly PlatoonWeapon[] = ["rifle", "machine-gun", "flamer", "laser", "srm"];

/** The book's cost/tonnage column, by motive and weapon (p. 36): foot 7, 10, 10, 14, 14; mechanized 21, 30, 30, 28, 28; jump 30, 28, 28, 33, 33. */
const COST_TONNAGE: Record<PlatoonEntry["motive"], Record<PlatoonWeapon, number>> = {
  foot: { rifle: 7, "machine-gun": 10, flamer: 10, laser: 14, srm: 14 },
  motorized: { rifle: 21, "machine-gun": 30, flamer: 30, laser: 28, srm: 28 },
  jump: { rifle: 30, "machine-gun": 28, flamer: 28, laser: 33, srm: 33 },
};

/** The movement column of the table (p. 36): foot 1; mechanized 3, or 2 with a portable laser or SRMs; jump 4 with rifles, 3 with machine guns or
 * flamers, 2 with a portable laser or SRMs. A platoon also walks its one hex, which the table does not print. */
const movement = (motive: PlatoonEntry["motive"], weapon: PlatoonWeapon): PlatoonEntry["mp"] => {
  const slow = weapon === "laser" || weapon === "srm";
  if (motive === "foot") return { ground: 1 };
  if (motive === "motorized") return { ground: slow ? 2 : 3 };
  return { ground: 1, jump: weapon === "rifle" ? 4 : slow ? 2 : 3 };
};

/** One row of the Infantry Units Table (p. 36): 28 men, or 21 for a jump platoon, and the book's cost/tonnage for the row. */
const rowPlatoon = (motive: PlatoonEntry["motive"], weapon: PlatoonWeapon): PlatoonEntry => {
  const men = motive === "jump" ? 21 : 28;
  return {
    id: `${motive}-${weapon}`,
    motive,
    weapon,
    mp: movement(motive, weapon),
    troopers: { "inner-sphere": men, clan: men },
    squads: { "inner-sphere": 1, clan: 1 },
    costTonnage: COST_TONNAGE[motive][weapon],
  };
};

export const SECOND_EDITION_UNITS: EditionUnits = {
  citeBook: "CityTech",
  platoons: {
    entries: (["foot", "motorized", "jump"] as const).flatMap((motive) => WEAPONS.map((weapon) => rowPlatoon(motive, weapon))),
    unitsPage: 36,
    // The Infantry Record Form's six blocks (PDF index 24) carry one box for each man, and the damage falls as they fall: the rifle column does 7
    // from 28 men down to 4, the machine gun and flamer 10, the portable laser and SRMs 14, and a jump platoon starts at its 21st box.
    damage: {
      rifle: [4, 8, 12, 16, 20, 24, 28],
      "mg-flamer": [4, 7, 10, 13, 16, 19, 22, 25, 27, 28],
      "laser-srm": [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28],
    },
    // The to-hit numbers by range of p. 35, over the book's base of 4: rifles 2/4/6, machine guns 2/4/6/8, flamers 3/4/6, portable lasers 2/4/6/8,
    // SRMs 3/4/4/6/6/8/8.
    range: {
      rifle: [-2, 0, 2, null, null, null, null],
      "machine-gun": [-2, 0, 2, 4, null, null, null],
      flamer: [-1, 0, 2, null, null, null, null],
      laser: [-2, 0, 2, 4, null, null, null],
      srm: [-1, 0, 0, 2, 2, 4, 4],
    },
    tablesPage: 24,
    damagePage: 24,
    rangePage: 35,
  },
  // The book lists no battle armor of any kind: no `suits` block, and the family is not one it builds.
  // It prints no anti-'Mech attack table either: a platoon's attacks on a 'Mech are the play rules of p. 23 (a kick at +3, a thrash when down),
  // which the tool does not model, so every table here is empty and no page is cited.
  antiMech: { leg: { platoon: [], suit: [] }, swarm: { platoon: [], suit: [] }, swarmHits: [], pages: [] },
};
