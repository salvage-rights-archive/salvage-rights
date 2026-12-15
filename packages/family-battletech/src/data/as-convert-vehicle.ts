// BattleTech-to-Alpha Strike conversion tables for Combat Vehicles (ASC pp. 91-99, 125-133, errata v1.6). Figures, identifiers and
// page numbers only, each with the page it was read from; the rules that use them are in rules/as-convert-vehicle.ts.
import type { ArmorRule, AscCite } from "./as-convert";

const v = (page: number, errata?: "v1.6"): AscCite => (errata ? { book: "Alpha Strike Companion", page, errata, checked: "page" } : { book: "Alpha Strike Companion", page, checked: "page" });

/** The Alpha Strike type code of a Combat Vehicle (p. 91). */
export const VEHICLE_TYPE = { code: "CV", name: "Combat vehicle", cite: v(91) } as const;

/** Movement code by motive type (Movement Mode Table, p. 93), with the mode's name for the working. */
export const VEHICLE_MOVE_CODES: Record<string, { code: string; name: string; cite: AscCite }> = {
  tracked: { code: "t", name: "Tracked", cite: v(93) },
  wheeled: { code: "w", name: "Wheeled", cite: v(93) },
  hover: { code: "h", name: "Hover", cite: v(93) },
  vtol: { code: "v", name: "VTOL", cite: v(93) },
  wige: { code: "g", name: "Wing-in-Ground Effect", cite: v(93) },
  naval: { code: "n", name: "Naval (surface)", cite: v(93) },
  hydrofoil: { code: "n", name: "Naval (surface)", cite: v(93) },
  submarine: { code: "s", name: "Naval (submersible)", cite: v(93) },
};

/** How each Combat Vehicle armor type changes its armor factor before the division by 30 (ASC pp. 95-97, errata v1.6). */
export const VEHICLE_ARMOR_RULES: ArmorRule[] = [
  { armorType: "standard", multiplier: 1, round: "none", cite: v(95), checked: "page" },
  { armorType: "light-ferro-fibrous", multiplier: 1, round: "none", cite: v(95), checked: "page" },
  { armorType: "ferro-fibrous", multiplier: 1, round: "none", cite: v(95), checked: "page" },
  { armorType: "ferro-fibrous-clan", multiplier: 1, round: "none", cite: v(95), checked: "page" },
  { armorType: "heavy-ferro-fibrous", multiplier: 1, round: "none", cite: v(95), checked: "page" },
  { armorType: "hardened", multiplier: 2, round: "none", cite: v(96), checked: "page" },
  { armorType: "ferro-lamellor", multiplier: 1.2, round: "up", cite: v(96), checked: "page" },
  { armorType: "laser-reflective", multiplier: 1, round: "none", cite: v(97), checked: "page" },
  { armorType: "laser-reflective-clan", multiplier: 1, round: "none", cite: v(97), checked: "page" },
  { armorType: "reactive", multiplier: 1, round: "none", cite: v(97), checked: "page" },
  { armorType: "reactive-clan", multiplier: 1, round: "none", cite: v(97), checked: "page" },
  { armorType: "anti-penetrative-ablation", multiplier: 1, round: "none", cite: v(96), checked: "page" },
  { armorType: "ballistic-reinforced", multiplier: 1, round: "none", cite: v(96), checked: "page" },
  { armorType: "vehicular-stealth", multiplier: 1, round: "none", cite: v(96), checked: "page" },
  // Industrial armor on a Combat Vehicle: BAR 7 (Pleiades Mechworks Lugger sheet), the book's BAR 1-9 rule (p. 96): x 0.7, rounded normally.
  { armorType: "industrial", multiplier: 0.7, round: "normal", cite: v(96), checked: "page" },
  // Commercial armor: BAR 5 (p. 96): x 0.5, rounded normally.
  { armorType: "commercial", multiplier: 0.5, round: "normal", cite: v(96), checked: "page" },
];

/** Armor types whose special ability differs for a Combat Vehicle, or is not on the 'Mech list. */
export const VEHICLE_ARMOR_SPECIALS: Record<string, { code: string; cite: AscCite }> = {
  industrial: { code: "BAR", cite: v(120, "v1.6") },
  commercial: { code: "BAR", cite: v(120, "v1.6") },
  "vehicular-stealth": { code: "STL", cite: v(131, "v1.6") },
};

/** Cites for the vehicle-only pieces of the conversion. */
export const VEHICLE_CITES = {
  movement: v(92),
  roundMove: v(93, "v1.6"),
  penalties: v(94),
  ammo: v(101, "v1.6"),
  structure: v(99),
  armor: v(95),
  turret: v(133),
  pointDefense: v(128),
  rear: v(129, "v1.6"),
  infantryTransport: v(125),
  armoredMotive: v(119),
  armoredComponent: v(119),
  trailerHitch: v(132),
  omni: v(128, "v1.6"),
  large: v(125),
  engine: v(123),
  case: v(122, "v1.6"),
  ene: v(123, "v1.6"),
  artillery: v(120),
  heat: v(124),
} as const;
