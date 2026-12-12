// The underwater combat article of BattleTechnology issue 12 (February 3046 on the masthead, copyright 1990): the gear list of pp. 43-45 as the issue prints it, figures only.
// The issue prints two scales for a weapon, BattleTroops (the infantry game: two ranges and a damage in "L" points) and MechWarrior (the roleplaying game: three ranges and a dice
// expression). Every figure below is read on the page image. Charts 5 and 6 name weapons the catalog already holds (the laser pistol, the PPC pack, the dagger); their underwater
// figures are kept here, keyed by the printed name, and only the gear the article introduces is a catalog row (data/equipment/battletechnology.ts).
//
// Print slips, named here: the Dagger's damage reads "21D6-3 (min of 1)" (the minimum of 1 and the other lines make it 1D6-3, which the record keeps, with the print noted and the
// minimum of 1 held as a figure of its own); the VLAW-T's BattleTroops range reads "4/44" (a long range eleven times the short one and larger than the LAW-T's 24): the owner ruled
// 4/14 (2026-12-12), which the record keeps, with the printed 44 held as `printedBattleTroopsRange`; the Light Spear Gun and Heavy Spear Gun ranges are as printed. The article prints no weight, price or year for any weapon.
import { battletechnologyBook } from "./battletechnology-books";

const BOOK = battletechnologyBook("12");
/** The article's pages: Chart 5 and the Chart 3 torpedo table are on p. 43, Chart 6 on p. 44, the equipment text on p. 45. */
export const UNDERWATER_PAGES = { chart5: 43, chart6: 44, equipment: 45 } as const;

export interface UnderwaterWeapon {
  /** The name the chart prints. */
  name: string;
  /** The catalog row of the same weapon, or the row this article introduces (`new`). */
  row?: string;
  /** BattleTroops: short and long range, then damage as printed. */
  battleTroops: { range: readonly [number, number]; damage: string };
  /** Set where the chart's BattleTroops range is a print slip: `battleTroops.range` then holds the corrected figure and this what the page prints. */
  printedBattleTroopsRange?: readonly [number, number];
  /** MechWarrior: short, medium and long range, then damage as printed. Absent where the chart only points to another book (the tranquilizer gun). */
  mechWarrior?: { range: readonly [number, number, number]; damage: string };
  /** A line printed beside the figures. */
  note?: string;
  page: number;
  /** True where the article introduces the weapon (it is a catalog row of its own). */
  introduced?: true;
}
const w = (name: string, bt: readonly [number, number], btDamage: string, mw: readonly [number, number, number] | undefined, mwDamage: string | undefined, extra: Partial<UnderwaterWeapon> = {}): UnderwaterWeapon => ({
  name,
  battleTroops: { range: bt, damage: btDamage },
  ...(mw === undefined || mwDamage === undefined ? {} : { mechWarrior: { range: mw, damage: mwDamage } }),
  page: UNDERWATER_PAGES.chart5,
  ...extra,
});

/** Chart 5, Underwater Weapons for MechWarrior and BattleTroops (p. 43). */
export const UNDERWATER_WEAPONS: readonly UnderwaterWeapon[] = [
  w("Light Spear Gun", [2, 7], "1L", [1, 2, 5], "1D6", { row: "underwater-light-spear-gun-is", introduced: true }),
  w("Heavy Spear Gun", [4, 9], "2L", [2, 4, 7], "1D6 +2", { row: "underwater-heavy-spear-gun-is", introduced: true }),
  w("Tranq Gun", [2, 6], "special", [1, 2, 3], "special", { note: "The chart sends the damage to the 3025 equipment guide." }),
  w("Laser Pistol", [4, 8], "4L", [2, 3, 6], "4D6"),
  w("Laser Rifle", [8, 36], "5L", [4, 11, 24], "4D6 +2"),
  w("Blazer", [8, 36], "10L", [4, 11, 24], "8D6 +4"),
  w("SRT Pack", [20, 90], "8,4,2 L", [10, 36, 54], "5D6 + 6", { row: "underwater-srt-pack-is", introduced: true }),
  w("Man Pack PPC", [14, 45], "8L", [8, 17, 28], "5D6 + 9"),
  w("Semi Portable PPC", [30, 80], "12L", [15, 35, 50], "10D6 +6"),
  w("Semi Portable Laser", [20, 80], "11L", [10, 30, 60], "7D6 + 12"),
  w("Semi Portable Heavy Laser", [30, 100], "14L", [15, 40, 70], "10D6 +12"),
  w("LAW-T", [6, 24], "7,3,1L", [3, 9, 20], "4D6 +6", { row: "underwater-law-t-is", introduced: true }),
  w("VLAW-T", [4, 14], "3/2/1L", [2, 6, 13], "2D6 +3", {
    row: "underwater-vlaw-t-is",
    introduced: true,
    printedBattleTroopsRange: [4, 44],
    note: "The BattleTroops long range prints 44, a slip (the LAW-T's is 24, and every other row's long range is under five times its short one); the owner ruled 14 (2026-12-12), so the range is 4/14.",
  }),
  w("Heavy SRT-Pack", [26, 80], "12,6,3,1L", [13, 40, 48], "10D6 +6", { row: "underwater-heavy-srt-pack-is", introduced: true }),
];

/** Chart 6, Hand-to-Hand Weapons Underwater (p. 44): close range only. */
export const UNDERWATER_MELEE: readonly { name: string; row?: string; battleTroops: string; mechWarrior: string; /** The least a hit does where the chart prints a minimum (the Dagger's "min of 1"); the dice expression does not hold it. */ mechWarriorMinimum?: number; /** The damage as the chart prints it where that is a slip. */ printedMechWarrior?: string; note?: string }[] = [
  { name: "Dagger", battleTroops: "1L", mechWarrior: "1D6-3", mechWarriorMinimum: 1, printedMechWarrior: "21D6-3 (min of 1)", note: "Printed 21D6-3 (min of 1); the minimum of 1 fits only a 1D6-3 and the print is read as that." },
  { name: "Sword", battleTroops: "2L", mechWarrior: "1D6 +1" },
  { name: "Vibrodagger", battleTroops: "2L", mechWarrior: "2D6" },
  { name: "Vibroblade", battleTroops: "3L", mechWarrior: "3D6" },
  { name: "Stunstick", battleTroops: "1L", mechWarrior: "1D6 -2" },
  { name: "Bang Stick", row: "underwater-bang-stick-is", battleTroops: "4L", mechWarrior: "3D6 +2", note: "May only be used once per melee; a handheld stick that fires a shotgun shell into a target when its front is placed on it." },
];

/** The equipment text of p. 45: figures the article prints for the gear. Prices are in C-bills. */
export const UNDERWATER_EQUIPMENT = {
  scuba: { row: "underwater-scuba-is", kg: 8, hours: 4 },
  wetSuit: { row: "underwater-wet-suit-is", cost: 75 },
  jumpPack: { row: "underwater-jump-pack-is", cost: 10_500 },
  /** The trained Terran dolphin: 2.5 million C-bills to train, 7,500 a month to keep; BattleTroops 3 hexes a turn, MechWarrior 16 MPs, bite hits on 8 or better on 2D6 for 2D6 (MechWarrior) or 2L (BattleTroops). */
  mammal: { row: "underwater-aquatic-mammal-is", cost: 2_500_000, monthly: 7_500, battleTroopsHexes: 3, mechWarriorMps: 16, biteTarget: 8, biteMechWarrior: "2D6", biteBattleTroops: "2L" },
} as const;

/** The catalog ids the article introduces, with the printed page of each (the lists of the books and the platoon editor read these). */
export const UNDERWATER_ROWS: readonly (readonly [id: string, page: number])[] = [
  ...UNDERWATER_WEAPONS.flatMap((weapon): [string, number][] => (weapon.introduced === true && weapon.row !== undefined ? [[weapon.row, weapon.page]] : [])),
  ["underwater-bang-stick-is", UNDERWATER_PAGES.chart6],
  ["underwater-scuba-is", UNDERWATER_PAGES.equipment],
  ["underwater-wet-suit-is", UNDERWATER_PAGES.equipment],
  ["underwater-jump-pack-is", UNDERWATER_PAGES.equipment],
  ["underwater-aquatic-mammal-is", UNDERWATER_PAGES.equipment],
];

/** The same rows as the books list them (`equipment.plus`): the books printed in 1990 or after list the gear as canon, the later ones reach it at Licensed non-canon. */
export const BATTLETECHNOLOGY_UNDERWATER: readonly (readonly [id: string, page: number, book: string])[] = UNDERWATER_ROWS.map(([id, page]) => [id, page, BOOK]);

/** The article's own title and book, for citing the figures above. */
export const UNDERWATER_BOOK = BOOK;
