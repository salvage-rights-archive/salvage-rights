// The C-bill cost of a gun emplacement or building: Tactical Operations: Advanced Rules p. 208. Base Unit Cost = (structure + generator + armor + weapons and equipment) x
// (1 + CF / 100); a static building has no motive system cost. The page names a "Structure Cost Multiplier" without defining it; by the owner's ruling (2026-12-09) it is read
// as the product of the structural options chosen (our reading, said on the line). The page prints no price for a turret, a pintle or power amplifiers of a building, so those
// are left out and listed in `unpriced`. Ammunition is bought to reload and is not in the unit cost (as for the vehicles). Rounded up to the cent.
import { BUILDING_COST, powerGeneratorOf, structuralOptionOf } from "../../data/building";
import type { BuildingCite } from "../../data/building";
import { perTonCost, priceOf, roundUpCents } from "../cost";
import type { Catalog } from "../catalog";
import { tidy } from "../walk";
import type { BuildingRecord } from "./building";
import { allFacts, amplifierTons, armorTons, turretTons } from "./construct";

export interface BuildingCostLine {
  label: string;
  cost: number;
  how: string;
  cite: BuildingCite;
}
export interface BuildingCost {
  total: number;
  lines: BuildingCostLine[];
  /** 1 plus CF over 100. */
  multiplier: number;
  /** The Structure Cost Multiplier as we read it. */
  structureMultiplier: number;
  unpriced: { name: string; why: string }[];
  /** Always true: the book prints this table for buildings, but its Structure Cost Multiplier is not defined. */
  ourReading: true;
}

const money = (x: number): string => String(Math.round(x * 1000) / 1000).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

export function buildingCost(record: BuildingRecord, catalog: Catalog): BuildingCost {
  const lines: BuildingCostLine[] = [];
  const unpriced: BuildingCost["unpriced"] = [];
  const s = record.structure;
  const cite = BUILDING_COST.cite;
  const add = (label: string, cost: number, how: string, at: BuildingCite = cite) => lines.push({ label, cost, how, cite: at });
  const hexes = Math.max(1, s?.hexes.length ?? 1);
  const mods = (s?.options ?? []).reduce((product, id) => product * (structuralOptionOf(id)?.costMultiplier ?? 1), 1);
  if (s) {
    const perLevel = s.classification === null ? undefined : BUILDING_COST.structurePerLevel[s.classification];
    if (perLevel === undefined) unpriced.push({ name: "the structure", why: "the cost table has no row for this classification" });
    else add("Structure", perLevel * mods * s.cf * s.levels * hexes, `${money(perLevel)} x ${String(tidy(mods))} x CF ${String(s.cf)} x ${String(s.levels)} level${s.levels === 1 ? "" : "s"}${hexes > 1 ? ` x ${String(hexes)} hexes` : ""}`);
  } else unpriced.push({ name: "the structure", why: "the record has none" });
  const armor = armorTons(record) * hexes;
  if (armor > 0) {
    const per = BUILDING_COST.armorPerTon[record.techBase === "clan" ? "clan" : "inner-sphere"];
    add("Armor", per * armor, `${money(per)} x ${String(armor)} t`);
  }
  for (const f of allFacts(record, catalog)) {
    if (f.generator) {
      const g = powerGeneratorOf(f.mount.generator);
      if (g && f.tons !== null) add(`${g.label} generator`, g.costPerTon * f.tons, `${money(g.costPerTon)} x ${String(f.tons)} t`);
      else unpriced.push({ name: f.mount.name, why: "the generator has no weight" });
      continue;
    }
    if (f.ammo) continue;
    const row = f.row;
    if (!row) {
      unpriced.push({ name: f.mount.name || "an unnamed item", why: "not in our equipment table" });
      continue;
    }
    const found = priceOf(row);
    if (!found) {
      unpriced.push({ name: row.name, why: "the cost tables print no price for it" });
      continue;
    }
    const each = found.price;
    const tons = f.tons ?? 0;
    const one = typeof each === "number" ? each : "perTon" in each ? perTonCost(each.perTon, tons) : "perWeight" in each ? each.perWeight * tons + (each.base ?? 0) : undefined;
    if (one === undefined) {
      unpriced.push({ name: row.name, why: "its price depends on figures we do not carry for a building" });
      continue;
    }
    add(row.name, one, money(one), found.cite);
  }
  if (turretTons(record, catalog) > 0) unpriced.push({ name: "the turret", why: "the page prints no price for a building's turret" });
  if (amplifierTons(record, catalog) > 0) unpriced.push({ name: "the power amplifiers", why: "the page prints no price for a building's power amplifiers" });
  const multiplier = 1 + (s?.cf ?? 0) / BUILDING_COST.cfDivisor;
  const subtotal = lines.reduce((sum, l) => sum + l.cost, 0);
  lines.push({ label: "Final cost multiplier", cost: 0, how: `1 + CF ${String(s?.cf ?? 0)} / ${String(BUILDING_COST.cfDivisor)}`, cite });
  return { total: roundUpCents(subtotal * multiplier), lines, multiplier, structureMultiplier: mods, unpriced, ourReading: true };
}
