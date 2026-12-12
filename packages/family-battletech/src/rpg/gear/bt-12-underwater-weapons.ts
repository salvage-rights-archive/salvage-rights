// The MechWarrior columns of the underwater charts of BattleTechnology Issue 12 (February 3046 on the masthead, copyright 1990): Chart 5, Underwater Weapons for MechWarrior and BattleTroops
// (p. 43), and Chart 6, Hand-to-Hand Weapons Underwater (p. 44). Each block was read on its page image. The chart prints three ranges (short, medium, long, in MechWarrior's own units, no unit
// named) and a dice expression for a weapon, and nothing else: no weight and no price, so `unprinted` names both. The BattleTroops columns are BattleTroops data
// (data/battletechnology-underwater.ts) and the Classic BattleTech figures are converted from those (data/equipment/battletechnology.ts), never taken from this column. The items are one table for
// every RPG edition (rpg/engine/catalog.ts): canon in the editions printed in or after 1990, Licensed non-canon in the later ones, by the year of the issue.
import { BATTLETECHNOLOGY_ISSUES, battletechnologyBook } from "../../data/battletechnology-books";
import type { ItemDef } from "../engine/module";

const ISSUE = "12";
const year = BATTLETECHNOLOGY_ISSUES.find((i) => i.id === ISSUE)?.year ?? 0;
const book = battletechnologyBook(ISSUE);

const item = (id: string, name: string, page: string, stats: ItemDef["stats"], extra: Partial<ItemDef> = {}): ItemDef => ({
  id: `bt-${ISSUE}-${id}`,
  name: `${name} (underwater)`,
  list: "equipment",
  category: "weapon",
  stats,
  unprinted: ["weight-kg", "cost"],
  source: { book, issue: ISSUE, page, year },
  cite: { book, page },
  ...extra,
});
const ranged = (id: string, name: string, short: number, medium: number, long: number, damage: string): ItemDef => item(id, name, "p. 43", { short, medium, long, damage });
const melee = (id: string, name: string, damage: string, extra: Partial<ItemDef> = {}, stats: ItemDef["stats"] = {}): ItemDef => item(id, name, "p. 44", { damage, ...stats }, extra);

/** Chart 5 (p. 43), the MechWarrior ranges and damage, in the chart's order. */
export const UNDERWATER_RANGED_12: ItemDef[] = [
  ranged("light-spear-gun", "Light Spear Gun", 1, 2, 5, "1D6"),
  ranged("heavy-spear-gun", "Heavy Spear Gun", 2, 4, 7, "1D6 +2"),
  ranged("tranq-gun", "Tranq Gun", 1, 2, 3, "special (see 3025 equipment guide)"),
  ranged("laser-pistol", "Laser Pistol", 2, 3, 6, "4D6"),
  ranged("laser-rifle", "Laser Rifle", 4, 11, 24, "4D6 +2"),
  ranged("blazer", "Blazer", 4, 11, 24, "8D6 +4"),
  ranged("srt-pack", "SRT Pack", 10, 36, 54, "5D6 + 6"),
  ranged("man-pack-ppc", "Man Pack PPC", 8, 17, 28, "5D6 + 9"),
  ranged("semi-portable-ppc", "Semi Portable PPC", 15, 35, 50, "10D6 +6"),
  ranged("semi-portable-laser", "Semi Portable Laser", 10, 30, 60, "7D6 + 12"),
  ranged("semi-portable-heavy-laser", "Semi Portable Heavy Laser", 15, 40, 70, "10D6 +12"),
  ranged("law-t", "LAW-T", 3, 9, 20, "4D6 +6"),
  ranged("vlaw-t", "VLAW-T", 2, 6, 13, "2D6 +3"),
  ranged("heavy-srt-pack", "Heavy SRT-Pack", 13, 40, 48, "10D6 +6"),
];

/** Chart 6 (p. 44), the MechWarrior damage of the hand-to-hand weapons, in the chart's order. Close range only, so no range figures. */
export const UNDERWATER_MELEE_12: ItemDef[] = [
  melee(
    "dagger",
    "Dagger",
    "1D6-3",
    { slip: "The chart prints the damage as 21D6-3 (min of 1). The minimum of 1 fits only a 1D6-3 and the other lines read as plain dice, so the damage is 1D6-3 with a minimum of 1; the print is kept in `printed-damage`." },
    { "damage-min": 1, "printed-damage": "21D6-3 (min of 1)" },
  ),
  melee("sword", "Sword", "1D6 +1"),
  melee("vibrodagger", "Vibrodagger", "2D6"),
  melee("vibroblade", "Vibroblade", "3D6"),
  melee("stunstick", "Stunstick", "1D6 -2"),
  melee("bang-stick", "Bang Stick", "3D6 +2", {}, { "uses-per-melee": 1 }),
];

export const UNDERWATER_WEAPONS_12: ItemDef[] = [...UNDERWATER_RANGED_12, ...UNDERWATER_MELEE_12];
