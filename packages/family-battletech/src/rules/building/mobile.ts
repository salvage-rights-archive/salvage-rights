// Mobile structures: the weights of their power, motive and fuel systems, sealing and linkage, and the speed factor of their Battle Value. Pure functions over a `BuildingRecord` whose
// structure has a `mobile` section; every figure is in data/mobile-structure.ts with its page (Tactical Operations: Advanced Units & Equipment pp. 75-86, 191). Nothing here throws.
import type { BuildingClassRules } from "../../data/building";
import { MOBILE_MOTIVES, MOBILE_RULES, mobileClassOf, mobileMotiveOf, mobilePowerOf } from "../../data/mobile-structure";
import type { MobileMotiveId, MobileSpec, MobileTech } from "../../data/mobile-structure";
import { speedFactor } from "../bv";
import { tidy } from "../walk";
import type { BuildingRecord } from "./building";
import { sameHex } from "./layout";

/** Whether the record is a mobile structure. */
export const isMobile = (record: Pick<BuildingRecord, "structure">): boolean => record.structure?.mobile !== undefined;
export const mobileOf = (record: Pick<BuildingRecord, "structure">): MobileSpec | undefined => record.structure?.mobile;

/** The tech base whose multiplier columns apply: a mixed structure is read at the Inner Sphere's (the books give no mixed rule; our reading, as for armor). */
export const mobileTech = (record: Pick<BuildingRecord, "techBase">): MobileTech => (record.techBase === "clan" ? "clan" : "inner-sphere");

const ceilTo = (x: number, step: number): number => Math.ceil(tidy(x / step)) * step;

/** What a class of mobile structure may carry (TO:AUE pp. 75-83): Hangars and Buildings take Medium and Small weapons but no Heavy ones, no armor; a Fortress takes Heavy and capital ones
 * and armor. We let a Fortress carry Medium and Small weapons too (p. 82 names only the lighter types as taking them and forbids a Fortress nothing; our reading). Large doors and
 * industrial elevators are building rules (TO:AR), not mobile structure ones, so they are not offered. */
export function mobileRules(classification: string | null | undefined): BuildingClassRules | undefined {
  const c = mobileClassOf(classification);
  if (!c) return undefined;
  const fortress = c.id === "fortress";
  return { capacity: c.id === "hangar" ? "hangar" : "cf", heavy: fortress, capital: fortress, lightMedium: true, doors: false, elevators: false, military: true, unit: "hex" };
}

/** Internal weight capacity of one hex (TO:AUE p. 77): CF times levels; a hangar triples that, up to 300 tons for every four levels or part of four. */
export function mobileCapacity(classification: string | null | undefined, cf: number, levels: number): number {
  const base = cf * levels;
  return classification === "hangar" ? Math.min(base * MOBILE_RULES.hangarFactor, MOBILE_RULES.hangarMaxPerFourLevels * Math.ceil(levels / 4)) : base;
}

/** The speed factor of a maximum MP (TO:AUE p. 191 sends to the TechManual p. 316 table, which lists whole MP). A quarter-point MP is not in the table: we use the formula the table is
 * built on, (1 + (MP - 5) / 10) to the power 1.2, rounded to hundredths (our reading). */
export function mobileSpeedFactor(mp: number): number {
  if (Number.isInteger(mp)) return speedFactor(mp);
  return Math.round(Math.max(0, 1 + (mp - 5) / 10) ** 1.2 * 100) / 100;
}

export interface MobileSystems {
  hexes: number;
  levels: number;
  /** Power System Weight Multiplier used. */
  powerMultiplier: number;
  /** Motive Type Multiplier and the Structure Type Multiplier used. */
  motiveMultiplier: number;
  structureMultiplier: number;
  /** Whole tons, rounded up (TO:AUE p. 78-79). */
  powerTons: number;
  motiveTons: number;
  /** Each hex's share, rounded up to the half ton (p. 79). */
  powerPerHex: number;
  motivePerHex: number;
  /** Fuel in tons, rounded up (p. 79); 0 for fission and fusion or when no range is set. */
  fuelTons: number;
  /** Fuel tons in each hex of the record, in hex order. */
  fuelByHex: number[];
  /** Environmental sealing tons a hex (p. 81); 0 where there is none (not sealed, or a submersible, which has it). */
  sealingPerHex: number;
  /** Modular Structure Linkage tons in a linkage hex (p. 81), and the hexes that hold one. */
  linkageTons: number;
  linkageHexes: string[];
}

/** The systems of a mobile structure, or undefined where the record is not one (or names a motive or power system we do not know). */
export function mobileSystems(record: BuildingRecord): MobileSystems | undefined {
  const s = record.structure;
  const m = s?.mobile;
  if (!s || !m) return undefined;
  const motive = mobileMotiveOf(m.motive);
  const power = mobilePowerOf(m.power);
  const cls = mobileClassOf(s.classification);
  if (!motive || !power || !cls) return undefined;
  const tech = mobileTech(record);
  const n = Math.max(1, s.hexes.length);
  const powerMultiplier = power.multiplier[tech][m.motive];
  const motiveMultiplier = motive.multiplier[tech];
  const powerTons = Math.ceil(tidy(n * s.levels * m.mp * powerMultiplier));
  const motiveTons = Math.ceil(tidy(n * s.levels * motiveMultiplier * cls.structureMultiplier));
  const fuelTons = power.fuelPer100Km === undefined || !(m.rangeKm !== undefined && m.rangeKm > 0) ? 0 : Math.ceil(tidy((m.rangeKm / 100) * power.fuelPer100Km * powerTons));
  // The fuel is kept in the hexes the designer names, or spread over all of them; in whole tons as evenly as possible, the first hexes taking the remainder (p. 80).
  const named = s.hexes.map((h) => m.fuelHexes?.some((f) => sameHex(f, h)) === true);
  const kept = named.some(Boolean) ? named : s.hexes.map(() => true);
  const holders = kept.filter(Boolean).length;
  const fuelByHex = s.hexes.map((_, i) => {
    if (fuelTons === 0 || kept[i] !== true) return 0;
    const slot = kept.slice(0, i).filter(Boolean).length;
    return Math.floor(fuelTons / holders) + (slot < fuelTons % holders ? 1 : 0);
  });
  const sealingPerHex = m.sealed === true && m.motive !== "submersible" ? Math.ceil(tidy(s.cf * MOBILE_RULES.sealingShare * s.levels)) : 0;
  const linkageHexes = (m.linkages ?? []).filter((h) => s.hexes.some((x) => sameHex(x, h)));
  return {
    hexes: n,
    levels: s.levels,
    powerMultiplier,
    motiveMultiplier,
    structureMultiplier: cls.structureMultiplier,
    powerTons,
    motiveTons,
    powerPerHex: ceilTo(powerTons / n, MOBILE_RULES.perHexStep),
    motivePerHex: ceilTo(motiveTons / n, MOBILE_RULES.perHexStep),
    fuelTons,
    fuelByHex,
    sealingPerHex,
    linkageTons: Math.ceil(tidy(s.cf * MOBILE_RULES.linkageShare)),
    linkageHexes,
  };
}

/** The most MP the motive system allows (p. 78), 0 for one we do not know. */
export const mobileMaxMp = (motive: MobileMotiveId): number => MOBILE_MOTIVES.find((x) => x.id === motive)?.maxMp ?? 0;
/** MP is bought in quarter points (p. 78). */
export const isQuarter = (mp: number): boolean => Number.isFinite(mp) && Math.abs(tidy(mp * 4) - Math.round(mp * 4)) < 1e-9;
