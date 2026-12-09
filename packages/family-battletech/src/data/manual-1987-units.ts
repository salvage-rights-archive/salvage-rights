// The fixed infantry entries of The BattleTech Manual: The Rules of Warfare (FASA 1626, 1987), read against the printed pages: the Infantry
// Units Table (p. 36), the to-hit numbers of infantry weapons by range (p. 37), the Anti-'Mech Attack Table (p. 47) and the damage by the men
// left on the Infantry Record Form (p. 93). The book builds no infantry and lists no battle armor: a platoon is one of fifteen types. Figures
// from `edition-manual-1987-audit.md` sections 3 and 5; the damage track and the to-hit numbers are read from the pages that print them.
import type { EditionUnits, PlatoonEntry, PlatoonWeapon } from "./master-rules-units";

/** The five ways the book arms a platoon (p. 36). */
const WEAPONS: readonly PlatoonWeapon[] = ["rifle", "machine-gun", "flamer", "laser", "srm"];

/** One row of the Infantry Units Table (p. 36): foot 1 MP; motorized and jump 3, or 2 with portable lasers or SRMs; 28 men, or 21 for a jump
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

export const MANUAL_1987_UNITS: EditionUnits = {
  platoons: {
    entries: (["foot", "motorized", "jump"] as const).flatMap((motive) => WEAPONS.map((weapon) => rowPlatoon(motive, weapon))),
    unitsPage: 36,
    // The Infantry Record Form (p. 93) prints the damage by the men left: the full rifle platoon does 7, an 11-man laser platoon 6 (its own
    // example on p. 93). In three rows: rifle; machine gun or flamer; laser or SRM.
    damage: {
      rifle: [4, 8, 12, 16, 20, 24, 28],
      "mg-flamer": [4, 7, 10, 13, 16, 19, 22, 25, 27, 28],
      "laser-srm": [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28],
    },
    // The to-hit numbers by range of p. 37, over the book's base of 4: rifle 2/4/6, machine gun 2/4/6/8, flamer 3/4/6, portable laser
    // 2/4/6/8, SRMs 3/4/4/6/6/8/8.
    range: {
      rifle: [-2, 0, 2, null, null, null, null],
      "machine-gun": [-2, 0, 2, 4, null, null, null],
      flamer: [-1, 0, 2, null, null, null, null],
      laser: [-2, 0, 2, 4, null, null, null],
      srm: [-1, 0, 0, 2, 2, 4, 4],
    },
    tablesPage: 93,
    damagePage: 93,
    rangePage: 37,
  },
  // The book lists no battle armor of any kind, so there is no suit to offer; the family is not one it builds.
  suits: { entries: [], attack: [], missiles: [], tablesPage: 93, lastPage: 93 },
  antiMech: {
    // The Anti-'Mech Attack Table (p. 47): 28-22 men give 4, 21-16 give 7, 15-10 give 10, 9-5 give 12, and 4 or fewer cannot attack.
    leg: {
      platoon: [[28, 4], [22, 4], [21, 7], [16, 7], [15, 10], [10, 10], [9, 12], [5, 12], [4, null], [1, null]],
      suit: [],
    },
    // The book prints no swarm attack: it has no battle armor to make one.
    swarm: { platoon: [], suit: [] },
    swarmHits: [],
    pages: [47],
  },
};
