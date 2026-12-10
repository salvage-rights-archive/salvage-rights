// The C-bill cost of a building or gun emplacement of any classification: Tactical Operations: Advanced Rules p. 208. Base Unit Cost = (structure + generator + armor + weapons and
// equipment) x (1 + CF / 100); a static building has no motive system cost, and a Castles Brian's capital CF is multiplied by ten first. The page names a "Structure Cost
// Multiplier" without defining it; by the owner's ruling (2026-12-09) it is read as the product of the structural options chosen (our reading, said on the line). The page prints
// no price for a turret, a pintle or power amplifiers of a building, so those are left out and listed in `unpriced`. Ammunition is bought to reload and is not in the unit cost (as
// for the vehicles). Rounded up to the cent.
import { AUTO_SEALED, BUILDING_COST, BUILDING_COST_B, powerGeneratorOf, structuralOptionOf } from "../../data/building";
import type { BuildingCite } from "../../data/building";
import { perTonCost, priceOf, roundUpCents } from "../cost";
import type { Catalog } from "../catalog";
import { tidy } from "../walk";
import type { BuildingRecord } from "./building";
import { mobileMotiveOf, mobilePowerOf } from "../../data/mobile-structure";
import { mobileSystems } from "./mobile";
import { allFacts, amplifierTons, armorTons, elevatorTons, pintleTons, standardCf, turretTons } from "./construct";
import { sameHex } from "./layout";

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
  const mobile = s?.mobile;
  // A mobile structure has none of the static building options; environmental sealing is the one structural modification it can have (TO:AUE p. 81). A submersible has it already, and
  // pays no multiplier for it: the page prints none for a structure that has it by its motive system (our reading).
  const ids = mobile === undefined ? [...(s?.options ?? [])] : mobile.sealed === true && mobile.motive !== "submersible" ? ["sealed"] : [];
  const classId = s?.classification ?? undefined;
  // Castles Brian are sealed automatically (p. 139), so they pay for it: our reading.
  if (classId !== undefined && classId !== null && AUTO_SEALED.includes(classId) && !ids.includes("sealed")) ids.push("sealed");
  const none = classId !== undefined && classId !== null && BUILDING_COST_B.noMultiplier.includes(classId);
  const mods = none ? 1 : ids.reduce((product, id) => product * (structuralOptionOf(id)?.costMultiplier ?? 1), 1);
  const cfStandard = standardCf(record);
  if (s) {
    const levelWord = `${String(s.levels)} level${s.levels === 1 ? "" : "s"}`;
    const unit = classId === "wall" || classId === "fence" ? "hexside" : "hex";
    const per = hexes > 1 ? ` x ${String(hexes)} ${unit === "hex" ? "hexes" : "hexsides"}` : unit === "hexside" ? " x 1 hexside" : "";
    if (classId === "fence") add("Structure", BUILDING_COST_B.fencePerLevel * cfStandard * s.levels * hexes, `${money(BUILDING_COST_B.fencePerLevel)} x CF ${String(cfStandard)} x ${levelWord}${per}`);
    else if (classId === "bridge") {
      add("Structure", BUILDING_COST_B.bridge * cfStandard * hexes, `${money(BUILDING_COST_B.bridge)} x CF ${String(cfStandard)} x 1 level${per}`);
      const surface = s.surface ?? (s.type === "rail" ? "rail" : "road");
      const each = BUILDING_COST_B.surface[surface];
      if (each === undefined) unpriced.push({ name: "the bridge surface", why: `the cost table has no row for "${surface}"` });
      else add(`Bridge surface (${surface})`, each * hexes, `${money(each)} x ${String(hexes)} hex${hexes === 1 ? "" : "es"}, level fixed at 1 (our reading: added to the bridge)`);
    } else {
      const perLevel = classId === undefined || classId === null ? undefined : BUILDING_COST.structurePerLevel[classId];
      if (perLevel === undefined) unpriced.push({ name: "the structure", why: "the cost table has no row for this classification" });
      else add("Structure", perLevel * mods * cfStandard * s.levels * hexes, `${money(perLevel)} x ${String(tidy(mods))} x CF ${String(cfStandard)} x ${levelWord}${per}`);
    }
  } else unpriced.push({ name: "the structure", why: "the record has none" });
  if (mobile !== undefined) {
    const sys = mobileSystems(record);
    const motive = mobileMotiveOf(mobile.motive);
    const power = mobilePowerOf(mobile.power);
    if (motive === undefined || sys === undefined || power === undefined) unpriced.push({ name: "the motive and power systems", why: "the record names a system the cost table does not know" });
    else {
      add("Motive system", motive.costPerCfMp * cfStandard * mobile.mp * hexes, `${money(motive.costPerCfMp)} x CF ${String(cfStandard)} x ${String(mobile.mp)} MP x ${String(hexes)} hexes`);
      add(`${power.label} power system`, power.costPerTon * sys.powerTons, `${money(power.costPerTon)} x ${String(sys.powerTons)} t, fuel not included`);
      if (sys.fuelTons > 0) add("Fuel", BUILDING_COST_B.fuelStoragePerTon * sys.fuelTons, `${money(BUILDING_COST_B.fuelStoragePerTon)} x ${String(sys.fuelTons)} t of fuel (our reading: the page's one fuel row, applied to the power system's fuel)`);
    }
    if (sys !== undefined && sys.linkageHexes.length > 0) unpriced.push({ name: "the modular structure linkage", why: "the page prints no price for it" });
  }
  const armor = armorTons(record) * hexes;
  if (armor > 0) {
    const per = BUILDING_COST.armorPerTon[record.techBase === "clan" ? "clan" : "inner-sphere"];
    add("Armor", per * armor, `${money(per)} x ${String(armor)} t`);
  }
  const facts = allFacts(record, catalog);
  for (const f of facts) {
    if (f.generator) {
      const g = powerGeneratorOf(f.mount.generator);
      if (g && f.tons !== null) add(`${g.label} generator`, g.costPerTon * f.tons, `${money(g.costPerTon)} x ${String(f.tons)} t`);
      else unpriced.push({ name: f.mount.name, why: "the generator has no weight" });
      continue;
    }
    // Unspecified equipment and liquid storage have their own rows below.
    if (f.ammo || f.special || f.liquid) continue;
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
  const holding = new Set(facts.filter((f) => f.special).map((f) => (s?.hexes ?? []).findIndex((h) => sameHex(h, f.mount.location))));
  if (holding.size > 0) add("Unspecified equipment", BUILDING_COST_B.unspecifiedPerCf * cfStandard * holding.size, `${money(BUILDING_COST_B.unspecifiedPerCf)} x CF ${String(cfStandard)} x ${String(holding.size)} hex${holding.size === 1 ? "" : "es"}`);
  const storage = facts.filter((f) => f.liquid).reduce((sum, f) => sum + (f.tons ?? 0), 0);
  if (storage > 0) add("Fuel storage", BUILDING_COST_B.fuelStoragePerTon * storage, `${money(BUILDING_COST_B.fuelStoragePerTon)} x ${String(tidy(storage))} t of storage bay (our reading of "total storage tonnage")`);
  for (const d of s?.doors ?? []) add("Large door", BUILDING_COST_B.largeDoorPerLevel * d.height, `${money(BUILDING_COST_B.largeDoorPerLevel)} x ${String(d.height)} level${d.height === 1 ? "" : "s"} high`);
  const lift = (s?.elevators ?? []).reduce((sum, e) => sum + elevatorTons(e), 0);
  if (lift > 0) add("Industrial elevators", BUILDING_COST_B.elevatorPerTon * lift, `${money(BUILDING_COST_B.elevatorPerTon)} x ${String(lift)} t of elevator`);
  const automated = facts.filter((f) => f.mount.automated === true && !f.ammo).reduce((sum, f) => sum + (f.tons ?? 0), 0);
  if (automated > 0) add("Weapon automation", BUILDING_COST_B.automationPerTon * automated, `${money(BUILDING_COST_B.automationPerTon)} x ${String(tidy(automated))} t of automated weapons`);
  if (turretTons(record, catalog) > 0) unpriced.push({ name: "the turret", why: "the page prints no price for a building's turret" });
  if (pintleTons(record, catalog) > 0) unpriced.push({ name: "the pintle mounts", why: "the page prints no price for a building's pintle mounts" });
  if (amplifierTons(record, catalog) > 0) unpriced.push({ name: "the power amplifiers", why: "the page prints no price for a building's power amplifiers" });
  const multiplier = 1 + cfStandard / BUILDING_COST.cfDivisor;
  const subtotal = lines.reduce((sum, l) => sum + l.cost, 0);
  lines.push({ label: "Final cost multiplier", cost: 0, how: `1 + CF ${String(cfStandard)}${cfStandard !== (s?.cf ?? 0) ? " (the capital CF times ten)" : ""} / ${String(BUILDING_COST.cfDivisor)}`, cite });
  return { total: roundUpCents(subtotal * multiplier), lines, multiplier, structureMultiplier: mods, unpriced, ourReading: true };
}
