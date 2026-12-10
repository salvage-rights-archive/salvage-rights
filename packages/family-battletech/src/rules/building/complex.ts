// Complexes: several buildings built as one project (Tactical Operations: Advanced Rules pp. 126-127, 131-133, 138-141). Each building is its own record; records that name the same
// complex share a technology base, may share a power generator (its weight and fuel are worked out over every building it feeds), and a surface building over a subsurface one is
// checked as the semi-subsurface rules ask (p. 138). The Castles Brian "complex" of pp. 139-141 prints no construction rule of its own beyond these: it is a complex of Castles Brian,
// fortress, hangar, standard and gun emplacement buildings, with tunnels, elevators, sealing and armor; the sample on pp. 140-141 is description, not procedure.
import { BUILDING_SUBSURFACE, powerGeneratorOf } from "../../data/building";
import type { BuildingTypeId } from "../../data/building";
import type { Catalog } from "../catalog";
import { tidy } from "../walk";
import type { BuildingRecord } from "./building";
import type { BuildingFinding } from "./checks";
import { allFacts, energyTons, generatorFuel, generatorOf, hexCount, hexLevels } from "./construct";
import type { GeneratorFuel } from "./construct";
import { sameHex } from "./layout";

const RANK: Record<BuildingTypeId, number> = { light: 1, medium: 2, heavy: 3, hardened: 4, rail: 5 };
const AR = (p: number): string => `Tactical Operations: Advanced Rules, p. ${String(p)}`;

/** The records of the same complex as `record`, not including it; none where the record names no complex. */
export const matesOf = (record: BuildingRecord, all: readonly BuildingRecord[]): BuildingRecord[] => {
  const name = (record.complex ?? "").trim().toLowerCase();
  return name === "" ? [] : all.filter((r) => r.id !== record.id && r.kind === "building" && (r.complex ?? "").trim().toLowerCase() === name);
};

/** What the other buildings of a complex add to a generator's sum: hexes times levels, and the Heavy energy weapons' tons (p. 132). */
export const feedOf = (mates: readonly BuildingRecord[], catalog: Catalog): { hexLevels: number; energyTons: number } => ({
  hexLevels: mates.reduce((sum, m) => sum + hexLevels(m), 0),
  energyTons: tidy(mates.reduce((sum, m) => sum + energyTons(m, catalog), 0)),
});

/** What a generator in `record` burns when it feeds the whole complex (p. 133). */
export function complexFuel(record: BuildingRecord, mates: readonly BuildingRecord[], catalog: Catalog): GeneratorFuel | undefined {
  const g = generatorOf(record);
  if (!g?.generator || powerGeneratorOf(g.generator)?.dailyFuel === undefined) return undefined;
  const everyone = [record, ...mates];
  const facts = everyone.flatMap((r) => allFacts(r, catalog));
  const hexes = everyone.reduce((sum, r) => sum + (hexLevels(r) === 0 ? 0 : hexCount(r)), 0);
  return generatorFuel(g.generator, { hexes, heavy: facts.filter((f) => f.heavy && !f.ammo).length, capital: facts.filter((f) => f.capital && !f.ammo).length }, record.structure?.fuelHours ?? 0);
}

/** Findings that need more than one building: one technology base for the complex (p. 127), and the semi-subsurface pairing (p. 138). */
export function complexFindings(record: BuildingRecord, mates: readonly BuildingRecord[]): BuildingFinding[] {
  const out: BuildingFinding[] = [];
  if (mates.length === 0) return out;
  const bases = new Set([record, ...mates].map((r) => r.techBase));
  if (bases.size > 1) out.push({ check: "complex", level: "error", message: `The buildings of the complex "${record.complex ?? ""}" have different technology bases; a complex may not vary by technology base.`, where: { field: "techBase" }, cite: AR(127) });
  const s = record.structure;
  if (!s) return out;
  for (const mate of mates) {
    const m = mate.structure;
    if (!m) continue;
    const shares = s.hexes.some((a) => m.hexes.some((b) => sameHex(a, b)));
    if (!shares) continue;
    const sub = s.subsurface !== undefined ? { under: record, over: mate } : m.subsurface !== undefined ? { under: mate, over: record } : undefined;
    if (!sub?.under.structure || !sub.over.structure || sub.under.structure.subsurface === undefined || sub.over.structure.subsurface !== undefined) continue;
    const under = sub.under.structure;
    const over = sub.over.structure;
    const name = `${sub.over.name.chassis} ${sub.over.name.model}`.trim() || "the surface building";
    if (!over.hexes.every((a) => under.hexes.some((b) => sameHex(a, b)))) out.push({ check: "complex", level: "error", message: `${name} stands on hexes the subsurface building below it does not cover; a surface building must be equal to or smaller than the subsurface one and in the same hexes.`, cite: AR(138) });
    const underType = under.type === null ? 0 : RANK[under.type];
    const overType = over.type === null ? 0 : RANK[over.type];
    if (under.subsurface?.environment === "underground") {
      if (underType <= overType && under.levels > Math.floor(over.levels * BUILDING_SUBSURFACE.basementShare)) out.push({ check: "complex", level: "error", message: `A basement of the same or a lighter type than the ${String(over.levels)}-level building over it is at most ${String(Math.floor(over.levels * BUILDING_SUBSURFACE.basementShare))} levels deep; this one is ${String(under.levels)}.`, cite: AR(138) });
    } else {
      if (underType < overType || under.cf <= over.cf) out.push({ check: "complex", level: "error", message: "An underwater building under a surface building must be of an equal or heavier type and a higher CF than the building above it.", cite: AR(138) });
      if (!(over.options ?? []).includes("sealed")) out.push({ check: "complex", level: "error", message: "The surface building over an underwater one must have environmental sealing.", cite: AR(138) });
      if (over.levels > Math.floor(under.levels * BUILDING_SUBSURFACE.aboveWaterShare)) out.push({ check: "complex", level: "error", message: `The surface building over an underwater one stands at most half the underwater building's depth, rounded down (${String(Math.floor(under.levels * BUILDING_SUBSURFACE.aboveWaterShare))} levels here, the depth read as the underwater building's levels: our reading); this one is ${String(over.levels)}.`, cite: AR(138) });
    }
  }
  return out;
}
