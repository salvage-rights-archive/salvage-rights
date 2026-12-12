// The underwater combat article of BattleTechnology issue 12 (February 3046 on the masthead, copyright 1990): the gear list of pp. 43-45 as the issue prints it, figures only.
// Chart 5 prints two scales for a weapon, BattleTroops (the infantry game, on the BattleTroops map: two ranges in dots of 2.5 m and a damage in "L" points) and MechWarrior (the
// roleplaying game: three ranges and a dice expression). Neither is a Classic BattleTech figure, and this file holds only the first. Every figure below is read on the page image.
//
// Three homes, one scale each:
//   - BattleTroops: here (`battleTroops`), as printed. VLAW-T 4/44 is as printed, no slip claimed; `open` records the question that awaits the owner.
//   - MechWarrior: the shared RPG gear (rpg/gear/bt-12-underwater-weapons.ts), canon by year like the other magazine gear.
//   - Classic BattleTech: the infantry rows of the catalog (data/equipment/battletechnology.ts) read `classicOf` below. The printed rule is BattleTroops p. 24 ('Mech Weapon Table):
//     a BattleTech range is multiplied by 12 to give dots, a BattleTech point of damage is 4 BattleTroops "L" (Small Laser 3 is 12L, PPC 10 is 40L), so the conversion back is
//     dots / 12 (whole hexes, rounded down) and L / 4. The article's own Chart 2 (p. 43) is the printed Classic rule for infantry underwater: Laser platoons reach hex 0 to 2 (to-hit
//     2, 5, 7), SMT Launchers hex 0 to 6 (3, 4, 4, 6, 6, 8, 8), Rifle, Machine Gun and Flamer are illegal; a converted range never passes the cap of its class. The infantry of Classic BattleTech
//     are rated by platoon class, not by weapon, so a per-weapon figure is our reconstruction and is marked so: it is never listed as canon in any edition.
//
// Print slips, named here: the Dagger's damage reads "21D6-3 (min of 1)" in the MechWarrior column (in the RPG gear). The article prints no weight, price or year for any weapon.
import { battletechnologyBook } from "./battletechnology-books";

const BOOK = battletechnologyBook("12");
/** The article's pages: Chart 5 and the Chart 3 torpedo table are on p. 43, Chart 6 on p. 44, the equipment text on p. 45. */
export const UNDERWATER_PAGES = { chart5: 43, chart6: 44, equipment: 45 } as const;

/** BattleTroops p. 24: all BattleTech ranges are multiplied by 12 to give BattleTroops dots. */
export const BATTLETROOPS_DOTS_PER_HEX = 12;
/** BattleTroops p. 24 ('Mech Weapon Table): one BattleTech point of damage is 4 BattleTroops Lethal points (Small Laser 3 is 12L, Medium Laser 5 is 20L, PPC 10 is 40L). */
export const BATTLETROOPS_L_PER_POINT = 4;
/** Chart 2, Infantry Weapon Underwater To-Hit (p. 43), the Classic rule: the base to-hit number at hex 0, 1, 2 ... of the two weapon types that work underwater. Rifle, Machine Gun and Flamer are "Illegal Weapon". */
export const UNDERWATER_TO_HIT = { laser: [2, 5, 7], smt: [3, 4, 4, 6, 6, 8, 8] } as const;
export type UnderwaterClass = keyof typeof UNDERWATER_TO_HIT;

export interface UnderwaterWeapon {
  /** The name the chart prints. */
  name: string;
  /** The catalog row of the same weapon, or the row this article introduces (`new`). */
  row?: string;
  /** BattleTroops: short and long range (dots), then damage as printed ("1L", or the impact dot and each dot out: "7,3,1L"). */
  battleTroops: { range: readonly [number, number]; damage: string };
  /** The Chart 2 weapon type the weapon is fired as in Classic BattleTech: our reading, set only where a type fits (the spear guns and the tranquilizer gun fit neither). */
  fires?: UnderwaterClass;
  /** A line printed beside the figures. */
  note?: string;
  /** A question about the printed figures that awaits the owner. Nothing is decided in the data. */
  open?: string;
  page: number;
  /** True where the article introduces the weapon (it is a catalog row of its own). */
  introduced?: true;
}
const w = (name: string, bt: readonly [number, number], btDamage: string, extra: Partial<UnderwaterWeapon> = {}): UnderwaterWeapon => ({
  name,
  battleTroops: { range: bt, damage: btDamage },
  page: UNDERWATER_PAGES.chart5,
  ...extra,
});

/** Chart 5, Underwater Weapons for MechWarrior and BattleTroops (p. 43): the BattleTroops columns. The MechWarrior columns are the RPG gear's. */
export const UNDERWATER_WEAPONS: readonly UnderwaterWeapon[] = [
  w("Light Spear Gun", [2, 7], "1L", { row: "underwater-light-spear-gun-is", introduced: true }),
  w("Heavy Spear Gun", [4, 9], "2L", { row: "underwater-heavy-spear-gun-is", introduced: true }),
  w("Tranq Gun", [2, 6], "special", { note: "The chart sends the damage to the 3025 equipment guide." }),
  w("Laser Pistol", [4, 8], "4L", { fires: "laser" }),
  w("Laser Rifle", [8, 36], "5L", { fires: "laser" }),
  w("Blazer", [8, 36], "10L", { fires: "laser" }),
  w("SRT Pack", [20, 90], "8,4,2 L", { row: "underwater-srt-pack-is", introduced: true, fires: "smt" }),
  w("Man Pack PPC", [14, 45], "8L", { fires: "laser" }),
  w("Semi Portable PPC", [30, 80], "12L", { fires: "laser" }),
  w("Semi Portable Laser", [20, 80], "11L", { fires: "laser" }),
  w("Semi Portable Heavy Laser", [30, 100], "14L", { fires: "laser" }),
  w("LAW-T", [6, 24], "7,3,1L", { row: "underwater-law-t-is", introduced: true, fires: "smt" }),
  w("VLAW-T", [4, 44], "3/2/1L", {
    row: "underwater-vlaw-t-is",
    introduced: true,
    fires: "smt",
    note: "BattleTroops range as printed, 4/44. No slip is claimed.",
    open: "Awaits the owner: the long range is eleven times the short, the widest spread of the chart, and above the LAW-T's 24 although the weapon is the lighter. Nothing is decided in the data.",
  }),
  w("Heavy SRT-Pack", [26, 80], "12,6,3,1L", { row: "underwater-heavy-srt-pack-is", introduced: true, fires: "smt" }),
];

/** Chart 6, Hand-to-Hand Weapons Underwater (p. 44), the BattleTroops column: close range only. The MechWarrior column is the RPG gear's. */
export const UNDERWATER_MELEE: readonly { name: string; row?: string; battleTroops: string; note?: string }[] = [
  { name: "Dagger", battleTroops: "1L" },
  { name: "Sword", battleTroops: "2L" },
  { name: "Vibrodagger", battleTroops: "2L" },
  { name: "Vibroblade", battleTroops: "3L" },
  { name: "Stunstick", battleTroops: "1L" },
  { name: "Bang Stick", row: "underwater-bang-stick-is", battleTroops: "4L", note: "May only be used once per melee; a handheld stick that fires a shotgun shell into a target when its front is placed on it." },
];

/** The numbers of a printed BattleTroops damage: the impact dot, then each dot out ("8,4,2 L" is 8, 4, 2; "special" is none). */
export const damageDots = (printed: string): number[] => (printed.match(/\d+/g) ?? []).map(Number);

export interface ClassicFigures {
  /** BattleTech points of damage: the printed BattleTroops damage divided by 4, the impact dot first. Empty where the chart prints "special". */
  damage: readonly number[];
  /** The BattleTroops short and long ranges in whole hexes (dots / 12, rounded down), before the cap of the weapon's Chart 2 type. */
  hexes: readonly [short: number, long: number];
  /** The longest range, in hexes: the converted long range, held to the cap of the Chart 2 type (laser 2, SMT launcher 6) where the weapon has one. 0 is its own hex only. */
  maxHexes: number;
  /** Chart 2's base to-hit number at hex 0 up to the longest range, where the weapon is fired as one of its two types. Classic infantry have no short, medium and long bands
   * (the Compendium, p. 23, sends infantry to its per-hex chart, p. 45), so this is the row's range. */
  toHit?: readonly number[];
}

/** The Classic BattleTech figures of a Chart 5 weapon, converted from its printed BattleTroops figures (see the header). Reconstructed: no edition prints them. */
export function classicOf(weapon: UnderwaterWeapon): ClassicFigures {
  const [short, long] = weapon.battleTroops.range;
  const hexes: [number, number] = [Math.floor(short / BATTLETROOPS_DOTS_PER_HEX), Math.floor(long / BATTLETROOPS_DOTS_PER_HEX)];
  const cap = weapon.fires === undefined ? Infinity : UNDERWATER_TO_HIT[weapon.fires].length - 1;
  const maxHexes = Math.min(hexes[1], cap);
  const damage = damageDots(weapon.battleTroops.damage).map((l) => l / BATTLETROOPS_L_PER_POINT);
  return { damage, hexes, maxHexes, ...(weapon.fires === undefined ? {} : { toHit: UNDERWATER_TO_HIT[weapon.fires].slice(0, maxHexes + 1) }) };
}

/** The Classic conversion of a printed BattleTroops damage, impact dot first, as the catalog row prints it ("1.75"); "special" where the chart prints no figure. */
export const classicDamageOfPrinted = (printed: string): string => {
  const lethal = damageDots(printed)[0];
  return lethal === undefined ? "special" : String(lethal / BATTLETROOPS_L_PER_POINT);
};
export const classicDamageText = (weapon: UnderwaterWeapon): string => classicDamageOfPrinted(weapon.battleTroops.damage);

/** The equipment text of p. 45: figures the article prints for the gear. Prices are in C-bills. */
export const UNDERWATER_EQUIPMENT = {
  scuba: { row: "underwater-scuba-is", kg: 8, hours: 4 },
  wetSuit: { row: "underwater-wet-suit-is", cost: 75 },
  jumpPack: { row: "underwater-jump-pack-is", cost: 10_500 },
  /** The trained Terran dolphin: 2.5 million C-bills to train, 7,500 a month to keep; BattleTroops 3 hexes a turn, MechWarrior 16 MPs, bite hits on 8 or better on 2D6 for 2D6 (MechWarrior) or 2L (BattleTroops). */
  mammal: { row: "underwater-aquatic-mammal-is", cost: 2_500_000, monthly: 7_500, battleTroopsHexes: 3, mechWarriorMps: 16, biteTarget: 8, biteMechWarrior: "2D6", biteBattleTroops: "2L" },
} as const;

/** The catalog ids the article introduces, with the printed page of each. The weapons are reconstructed in the Classic scale, so they are rows of every edition at Licensed non-canon and no book lists them (`BATTLETECHNOLOGY_UNDERWATER`). */
export const UNDERWATER_ROWS: readonly (readonly [id: string, page: number])[] = [
  ...UNDERWATER_WEAPONS.flatMap((weapon): [string, number][] => (weapon.introduced === true && weapon.row !== undefined ? [[weapon.row, weapon.page]] : [])),
  ["underwater-bang-stick-is", UNDERWATER_PAGES.chart6],
  ["underwater-scuba-is", UNDERWATER_PAGES.equipment],
  ["underwater-wet-suit-is", UNDERWATER_PAGES.equipment],
  ["underwater-jump-pack-is", UNDERWATER_PAGES.equipment],
  ["underwater-aquatic-mammal-is", UNDERWATER_PAGES.equipment],
];

const UNDERWATER_GEAR_IDS: ReadonlySet<string> = new Set([UNDERWATER_EQUIPMENT.scuba.row, UNDERWATER_EQUIPMENT.wetSuit.row, UNDERWATER_EQUIPMENT.jumpPack.row, UNDERWATER_EQUIPMENT.mammal.row]);
/** The gear the books list (`equipment.plus`): the books printed in 1990 or after list the SCUBA gear, wet suit, jump pack and dolphin as canon, the later ones reach them at Licensed non-canon.
 * The weapons are left out: their Classic figures are converted from the BattleTroops ones, not printed. */
export const BATTLETECHNOLOGY_UNDERWATER: readonly (readonly [id: string, page: number, book: string])[] = UNDERWATER_ROWS.filter(([id]) => UNDERWATER_GEAR_IDS.has(id)).map(([id, page]) => [id, page, BOOK]);

/** The article's own title and book, for citing the figures above. */
export const UNDERWATER_BOOK = BOOK;
