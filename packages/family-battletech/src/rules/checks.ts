// The rules checks the editor's panel shows beside a 'Mech. The editor lets the player change anything; each check here
// says what is illegal or does not add up, with the printed TechManual page the rule rests on. One table of checks and
// one runner. A check reads `layout`, `weights` and the tables and never recomputes what they already give. Messages are
// our own words and state the numbers. `where.field` uses the record's own paths: tons, year, techBase, configuration,
// chassis.engine, chassis.gyro, chassis.cockpit, chassis.structure, chassis.armorType, chassis.myomer,
// chassis.heatSinks and armor.<location code>.
import { BLOWOUT_MAGAZINE, blowoutBins } from "../data/blowout-magazine";
import { COOLANT_PACK, COOLANT_PACK_RULES } from "../data/coolant-pack";
import { mechQuirkSubject, quirkFindings } from "./quirk-checks";
import {
  ARMOR,
  COCKPITS,
  ENGINE_TYPES,
  ENGINE_WEIGHTS,
  FRANKENMECH,
  GYROS,
  HEAD_MAX_ARMOR,
  HEAT_SINK_RULES,
  HEAT_SINKS,
  INTERNAL_STRUCTURE,
  isStarLeagueTech,
  LAM,
  CLAN_TECHNOLOGY,
  MIXED_TECHNOLOGY,
  MYOMER,
  PATCHWORK_ARMOR,
  partIn,
  SHEET,
  SHIELDS,
  STRUCTURE_TYPES,
  SUPERHEAVY,
} from "../data/chassis";
import type { Cite, PartFacts, RulesLevel, Span } from "../data/chassis";
import { configurationInTime, equipmentPhase, eraOfRecord, erasOfYear, pastEraCap, partPhase, partSpans, typeInTime, windowOf } from "./availability";
import { HEAVIER_STRUCTURE, HEAVIER_STRUCTURE_CITE, heavierStructureOf } from "../data/heavier-structure";
import { apocryphalAt, buildsUnitType, customLends, fanMadeOpen, lendsStarLeague, levelThreeFor, levelThreeRules, listed, listedBooks, listedPage, listsOpen, onlyEditionsAllow, partListed, readLevel, rowListed, rowOffered, RULESETS, rulesetOf, techBaseOffered } from "../data/rulesets";
import type { EditionRules } from "../data/master-rules";
import { REAR_ARMOR_OWN_MAXIMUM, alternativeRule, alternativeRulesUsed, ruleCite } from "../data/alternative-rules";
import { ALL_EDITIONS, ARTEMIS_ON_ELRM, editionName, RETIRED_ERA_IDS } from "../data/editions";
import { CLAN_CASE_IDS, clanCaseAllowed } from "./case";
import { ammoFamily, heatSinkTypeOf, launcherFamily, locationsFor, mountableOn, mountsRequired, podMountable } from "./catalog";
import { DEFAULT_LEVEL, heatSinkMixAllowed, levelAtLeast, levelItems, levelOfRecord, levelRow, levelWords, mixedPhase, prototypeNote, raiseForPrototypes } from "./levels";
import type { PrototypeMark } from "./levels";
import { clanInTime, datesText, partIsPrototypeOnly, partPrototype, superheavyDates, superheavyPhase } from "./time";
import type { Catalog, EquipmentRow } from "./catalog";
import { ARM_FULL, armorSpread, armorTypeAt, armorTypesUsed, armsOf, canSplitBetween, configurationOf, customCombustion, donorTons, engineRatingOf, engineTons, freeHeatSinks, industrialRulesOf, layout as buildLayout, maxArmor, maySplitRow, rearArmorOwnMaximum, sinksEngineHolds, mechTypeOf, mountCanFireRear, patchworkActive, patchworkSlotsFor, clanTooAdvanced, isRetroTech, primitiveBaseAllowed, primitiveRulesOf, requiredCockpit, slotsFor, slotsTaken, splitOf, spreadOf, structurePoints, superheavyOf, walkMP, weights } from "./mech";
import { locationName, type Layout, type LocationCode, type MechRecord, type Mount } from "./mech";
import { mechOmni } from "./omni";
import { EXTENDABLE_TURRET_CITE, EXTENDABLE_TURRET_IDS } from "../data/extendable-turret";
import { QUAD_LAM, QUAD_LAM_CITE, QUAD_LAM_MIN_JETS, QUAD_LAM_NAME } from "../data/quad-lam";
import { SPACE_LAM, SPACE_LAM_CITE, SPACE_LAM_FUEL, SPACE_LAM_NAME, SPACE_LAM_SAFE_TONS, SPACE_LAM_TARGETING } from "../data/space-lam";
import { hasPowerPacks, installPack, powerPackFindings, withoutPowerPacks } from "./power-packs";
import { mountedShields, missingActuators, shieldStats } from "./shields";
import { equipmentItems, mascOf, movementPenalty, rowOf, stemOf, TSM_ROWS, tsmOf } from "./walk";

export interface Finding {
  check: string;
  level: "error" | "warning" | "note";
  message: string;
  where?: { location?: LocationCode; mountId?: string; field?: string };
  cite?: { book: string; page: number };
  /** Set on a note about an item in its prototype years, and the level the design was raised to for it (`raiseForPrototypes`). */
  prototype?: PrototypeMark;
  raisedTo?: RulesLevel;
  /** Which rule of its check the finding rests on, where an edition's book has the rules on different pages (`EditionRules.checkPages`). Read by `runChecks` and not passed on. */
  rule?: string;
}
export interface CheckInput {
  record: MechRecord;
  layout: Layout;
  catalog: Catalog;
}
export interface Check {
  id: string;
  editions: string[] | "all";
  run(input: CheckInput): Finding[];
}

// ---------------------------------------------------------------------------------------------------------------
// Helpers, written once
// ---------------------------------------------------------------------------------------------------------------
const tm = (page: number) => ({ book: "TechManual", page });
// Printed pages of rules that no chassis table already cites: tonnage limits and the weight limit (p.46), engine rating
// from walking speed (p.48), jump jets (p.51), armor weight (p.55), tech base of equipment (p.57), Artemis IV (p.207),
// machine gun arrays (p.228), the first page of the cost and availability tables (p.290; they run to p.293).
const PAGE = { weight: 46, engineRating: 48, jump: 51, armorTons: 55, techBase: 57, artemis: 207, machineGunArray: 228, availability: 290 };

// The rule for the Universal Technology Advancement Table's two dates: a prototype, or an item fielded between its prototype and production years, is Experimental level.
const IO_UTA = { book: "Interstellar Operations: Alternate Eras", page: 27 };

const TECH_BASE_NAMES: Record<string, string> = { "inner-sphere": "Inner Sphere", clan: "Clan", mixed: "Mixed" };

const own = (table: object, key: string | number) => Object.hasOwn(table, key);
/** The name with its article: A BattleMech, An OmniMech. */
const aOrAn = (name: string): string => `${/^[AEIOU]/i.test(name) ? "An" : "A"} ${name}`;
const quoted = (key: unknown) => `"${String(key)}"`;
const techBaseName = (key: string) => (own(TECH_BASE_NAMES, key) ? (TECH_BASE_NAMES[key] ?? quoted(key)) : quoted(key));
/** A chassis part's display name from its table; an unknown key prints as itself in quotes. */
const partName = (table: { types: Record<string, { name: string }> }, key: string) => (own(table.types, key) ? (table.types[key]?.name ?? quoted(key)) : quoted(key));
/** The one place a number goes into a message: a number that is not a finite number never prints as NaN or Infinity. */
const num = (x: number) => (Number.isFinite(x) ? String(x) : "(not a number)");
const tons = (x: number) => `${num(x)} ${x === 1 ? "ton" : "tons"}`;
/** Slot numbers in the record are zero-based; the player sees them from 1. */
const slotLabel = (slot: number) => num(slot + 1);
const tidy = (x: number) => Math.round(x * 1000) / 1000;
const isCount = (x: number) => Number.isInteger(x) && x >= 0;
const isPositive = (x: number) => Number.isFinite(x) && x > 0;
const mountName = (record: MechRecord, id: string) => record.mounts.find((m) => m.id === id)?.name ?? "an unnamed mount";
const finding = (check: string, level: Finding["level"], message: string, extra: Omit<Finding, "check" | "level" | "message"> = {}): Finding => ({
  check,
  level,
  message,
  ...extra,
});


// What an item that `needs` something must be paired with, the book's page for it, and the size class a pairing is made
// within. A `needs` with no entry here (liquid cargo space) has nothing in the record to check against and is left alone.
const HOSTS: Record<string, { host: RegExp; what: string; page: number; book?: string }> = {
  launcher: { host: /^((compact-)?lrm|srm|mml)-\d+-(is|clan)$/, what: "standard LRM, SRM or MML launcher", page: PAGE.artemis },
  "machine-gun": { host: /^(?:(light|heavy)-)?machine-gun-(is|clan)$/, what: "machine gun", page: PAGE.machineGunArray },
  // A PPC Capacitor is restricted to its PPC's location (TO:AUE printed pp.126 and 149; the BV addendum, p.194, lists the five PPCs it pairs with).
  ppc: { host: /^(heavy-|light-|snub-nose-|er-)?ppc-is$/, what: "PPC", page: 149, book: "Tactical Operations: Advanced Units and Equipment" },
};
const hostCite = (rule: { page: number; book?: string }) => (rule.book === undefined ? tm(rule.page) : { book: rule.book, page: rule.page });
/** The Core Rulebook lets an Extended LRM carry Artemis IV (printed pp. 186 and 197), so under it the launcher an Artemis pairs with takes the Extended LRM too. */
const ELRM_ARTEMIS_HOST = { host: /^(((compact-)?lrm|srm|mml)|extended-lrm)-\d+-(is|clan)$/, what: "LRM, SRM, MML or Extended LRM launcher", page: 197, book: "BattleTech Core Rulebook" };
export const hostRule = (row: EquipmentRow | undefined, editionId?: string) => {
  if (row?.needs === undefined || !own(HOSTS, row.needs)) return undefined;
  return row.needs === "launcher" && editionId !== undefined && ARTEMIS_ON_ELRM.includes(editionId) ? ELRM_ARTEMIS_HOST : HOSTS[row.needs];
};
const gunSize = (id: string | null) => /^(light|heavy)-/.exec(id ?? "")?.[1] ?? "standard";

// ---------------------------------------------------------------------------------------------------------------
// The checks
// ---------------------------------------------------------------------------------------------------------------
/** What the pods of a configuration weigh and what the base leaves for them: the record's weight less the base alone (the fixed mounts, the base's own heat sinks). */
function podTons(record: MechRecord, catalog: Catalog): { pods: number; space: number } | undefined {
  if (!record.omni) return undefined;
  const fixed = new Set(record.omni.baseMountIds);
  const base: MechRecord = { ...record, mounts: record.mounts.filter((m) => fixed.has(m.id)), chassis: { ...record.chassis, heatSinks: { ...record.chassis.heatSinks, count: record.omni.baseHeatSinks, ...(record.chassis.heatSinks.extra ? { extra: record.chassis.heatSinks.extra.map((g, i) => ({ ...g, count: record.omni?.baseExtraHeatSinks?.[i] ?? 0 })) } : {}) } } };
  const all = weights(record, catalog.factsOf).total;
  const own = weights(base, catalog.factsOf).total;
  return all === null || own === null ? undefined : { pods: tidy(all - own), space: tidy(record.tons - own) };
}

const AS_DESIGNED = " It is kept as its designer made it, under our \"as designed\" house rule: agree on it with your opponent.";
/** What the "as designed" house rule keeps of this design (docs/house-rule-solaris7-mechs.md); it is Fan-made, so nothing below that level. */
const designedOf = (record: MechRecord) => (levelAtLeast(record.rulesLevel ?? DEFAULT_LEVEL, "fan-made") ? record.asDesigned : undefined);
const KEPT_CHECKS: readonly string[] = ["slots", "placement", "split", "configuration", "availability", "heat-sinks", "parts", "omni-pod-forbidden"];
/** The errors of place, slots, body, parts and availability that the rule keeps, as notes: those whose message starts with one of the kept names. */
function keepDesigned(record: MechRecord, findings: Finding[]): Finding[] {
  const kept = designedOf(record)?.kept ?? [];
  if (kept.length === 0) return findings;
  // Each slot that structure or armor lacks is a finding of its own with the same words: as a note, once is enough.
  const said = new Set<string>();
  return findings.map((f) => (f.level === "error" && KEPT_CHECKS.includes(f.check) && kept.some((name) => f.message.startsWith(name)) ? { ...f, level: "note" as const, message: `${f.message}${AS_DESIGNED}` } : f)).filter((f) => {
    if (!f.message.endsWith(AS_DESIGNED)) return true;
    const again = said.has(f.message);
    said.add(f.message);
    return !again;
  });
}

function weightCheck({ record, layout, catalog }: CheckInput): Finding[] {
  const out: Finding[] = [];
  const where = { field: "tons" };
  const type = mechTypeOf(record);
  const rules = rulesetOf(record.editionId).rules;
  // The edition's book may print a range of its own (the Fourth Edition's 10 to 100 tons, p. 40); otherwise the 'Mech type's range holds.
  const limits = rules?.tonnage ?? type.tonnage;
  // Maximum Tech's very light 'Mechs (p. 64): 10 and 15 tons, a Level Three option of a BattleMech.
  // The level check says a very light 'Mech needs Level Three (one finding, not two), so the weight check accepts the tonnage at any level.
  const veryLight = type.id === "mech" && levelThreeRules(rulesetOf(record.editionId))?.options.veryLight.tons.includes(record.tons) === true;
  // A weight an older book allowed (Maximum Tech p. 64, plan 1998 task 6) is taken at the level the walk offers it at, Licensed non-canon and above.
  const apoWeight = type.id === "mech" && apocryphalAt(`weight:${String(record.tons)}`, record.editionId, record.rulesLevel) !== undefined;
  const standard = (record.tons >= limits.min && record.tons <= limits.max && record.tons % limits.step === 0) || veryLight || apoWeight;
  // The edition's book has no superheavy band: its 'Mechs weigh 20 to 100 tons (pp. 115-116).
  const superheavy = type.superheavy === true && rules === undefined;
  const heavy = superheavy && record.tons >= SUPERHEAVY.minTons && record.tons <= SUPERHEAVY.maxTons && record.tons % SUPERHEAVY.step === 0;
  if (isPositive(record.tons) && !(standard || heavy)) {
    const more = superheavy ? `, or ${SUPERHEAVY.minTons} to ${SUPERHEAVY.maxTons} tons as a superheavy 'Mech` : "";
    out.push(
      finding("weight", "error", `${/^[AEIOU]/i.test(type.label) ? "An" : "A"} ${type.label} weighs ${limits.min} to ${limits.max} tons in steps of ${limits.step}${more}; ${num(record.tons)} is not allowed.`, {
        where,
        cite: rules ? { book: rules.book, page: rules.checkPages?.["weight"] ?? rules.constructionPage } : record.tons > limits.max && type.superheavy === true ? SUPERHEAVY.cite : type.tonnage.cite,
      }),
    );
  }
  const { lines, total } = weights(record, catalog.factsOf);
  if (!layout.supported) {
    // The weights are worked out for every body with a layout (biped, quad, tripod, the fan-made hexapod); any other has parts this tool does not know, so no over or under figure.
    const known = total !== null && Number.isFinite(total) ? ` The parts it knows add up to ${tons(total)}, for information only.` : "";
    out.push(finding("weight", "note", `The weight is not checked for the ${record.configuration} configuration.${known}`, { where }));
    return out;
  }
  if (total === null || !Number.isFinite(total)) {
    const unknown = lines.filter((l) => l.tons === null || !Number.isFinite(l.tons)).map((l) => l.label);
    out.push(finding("weight", "note", `The total weight could not be worked out; not known: ${unknown.join(", ")}.`, { where }));
  } else if (total > record.tons) {
    const pods = record.omni && !record.omni.isBase ? podTons(record, catalog) : undefined;
    const podNote = pods === undefined ? "" : ` (the pods weigh ${tons(pods.pods)}; this chassis has ${tons(pods.space)} of pod space)`;
    if (pods === undefined && tidy(total - record.tons) <= (designedOf(record)?.overTons ?? 0)) {
      out.push(finding("weight", "note", `The parts weigh ${tons(tidy(total))}, ${tons(tidy(total - record.tons))} over this 'Mech's ${tons(record.tons)}.${AS_DESIGNED}`, { where }));
      return out;
    }
    out.push(finding(pods === undefined ? "weight" : "omni-overweight", "error", `The parts weigh ${tons(total)}, over the ${tons(record.tons)} this 'Mech may weigh${podNote}.`, { where, cite: tm(PAGE.weight) }));
  } else if (record.omni?.isBase) {
    // The unloaded base is not a legal unit: what it leaves is the pod space (TechManual pp.20, 58), not waste.
    const open = layout.locations.flatMap((loc) => {
      const n = (layout.slots[loc] ?? []).filter((c) => c.kind === "empty").length;
      return n > 0 ? [`${locationName(loc)} ${n}`] : [];
    });
    out.push(finding("omni-pod-space", "note", `Pod space: ${tons(tidy(record.tons - total))}; open slots: ${open.length > 0 ? open.join(", ") : "none"}.`, { where, cite: tm(20) }));
  } else if (total < record.tons) {
    const unused = tons(tidy(record.tons - total));
    // The book says a 'Mech's weight may not fall short of its tonnage, so the unused tons are an error there, a warning elsewhere. A book that
    // sets no least weight for the parts (the Fourth Edition, p. 40) makes it a note and claims no rule; a book that prints no under-weight rule
    // at all (The BattleTech Manual p. 78) has nothing to say about the unused tons.
    const underweight = rules?.underweight;
    if (rules !== undefined && underweight === undefined) return out;
    const base = `The parts weigh ${tons(total)} of ${tons(record.tons)}; ${unused} is unused`;
    if (tidy(record.tons - total) <= (designedOf(record)?.unusedTons ?? 0)) {
      out.push(finding("weight", "note", `${base}.${AS_DESIGNED}`, { where }));
      return out;
    }
    if (underweight === undefined || rules === undefined) {
      out.push(finding("weight", "warning", `${base}.`, { where, cite: tm(PAGE.weight) }));
    } else {
      const message = underweight.level === "note" ? `${base}.` : `${base}, and ${rules.name} does not let a 'Mech weigh less than its tonnage.`;
      out.push(finding("weight", underweight.level, message, { where, cite: { book: rules.book, page: underweight.page } }));
    }
  }
  return out;
}

function slotsCheck({ record, layout }: CheckInput): Finding[] {
  if (!layout.supported) return [];
  const out: Finding[] = [];
  const cite = SHEET.cites.counts;
  for (const c of layout.conflicts) {
    const cell = layout.slots[c.location]?.[c.slot];
    const ids = [...new Set(c.mountIds)];
    for (const id of ids) {
      const others = ids.filter((o) => o !== id).map((o) => mountName(record, o));
      if (cell?.kind === "fixed") others.push(cell.label);
      out.push(
        finding("slots", "error", `${mountName(record, id)} shares slot ${slotLabel(c.slot)} of the ${locationName(c.location)} with ${others.join(" and ")}.`, {
          where: { location: c.location, mountId: id },
          cite,
        }),
      );
    }
  }
  for (const o of layout.overflow) {
    const mount = record.mounts.find((m) => m.id === o.mountId);
    const start = mount?.slot == null ? "" : ` from slot ${slotLabel(mount.slot)}`;
    out.push(
      finding("slots", "error", `${mountName(record, o.mountId)} runs past the end of the ${locationName(o.location)}${start}.`, {
        where: { location: o.location, mountId: o.mountId },
        cite,
      }),
    );
  }
  for (const m of layout.unplaced) {
    out.push(finding("slots", "error", `${m.name} has no location and slot yet.`, { where: { mountId: m.id }, cite }));
  }
  for (const p of layout.partSlots) {
    if (p.needed === p.present) continue;
    const structure = p.part === "structure";
    const type = structure ? `${partName(STRUCTURE_TYPES, record.chassis.structure)} structure` : patchworkActive(record) ? "Patchwork armor" : `${partName(ARMOR, record.chassis.armorType)} armor`;
    out.push(
      finding("slots", "error", `${type} takes ${p.needed} critical slots; the record places ${p.present}.`, {
        where: { field: structure ? "chassis.structure" : "chassis.armorType" },
        cite: structure ? STRUCTURE_TYPES.cite : ARMOR.cite,
        rule: structure ? "slots-structure" : "slots-armor",
      }),
    );
  }
  // An armor type with a place for each of its slots (stealth): the count in every location must match. A location short of
  // slots is not reported while some armor slot is still unplaced, since that one is already an error above.
  const patchwork = patchworkActive(record);
  // Patchwork armor: each location's own type takes its own slots in that location (the Patchwork Armor Table, TO:AUE p.189).
  if (patchwork) {
    const armorMounts = record.mounts.filter((m) => m.part === "armor");
    const anyUnplaced = armorMounts.some((m) => !m.location);
    for (const loc of layout.locations) {
      const type = armorTypeAt(record, loc);
      const wanted = slotsFor(record, patchworkSlotsFor(type, record.editionId) ?? 0);
      const found = armorMounts.filter((m) => m.location === loc).length;
      if (found === wanted || (found < wanted && anyUnplaced)) continue;
      out.push(
        finding("slots", "error", `${partName(ARMOR, type)} patchwork armor takes ${wanted} slot${wanted === 1 ? "" : "s"} in the ${locationName(loc)}; the record places ${found}.`, {
          where: { location: loc, field: "patchwork" },
          cite: PATCHWORK_ARMOR.cite,
        }),
      );
    }
  }
  const spread = patchwork ? undefined : armorSpread(own(ARMOR.types, record.chassis.armorType) ? ARMOR.types[record.chassis.armorType] : undefined, record.configuration);
  if (spread) {
    const armorMounts = record.mounts.filter((m) => m.part === "armor");
    const anyUnplaced = armorMounts.some((m) => !m.location);
    const type = partName(ARMOR, record.chassis.armorType);
    for (const loc of layout.locations) {
      const wanted = slotsFor(record, spread[loc] ?? 0);
      const found = armorMounts.filter((m) => m.location === loc).length;
      if (found === wanted || (found < wanted && anyUnplaced)) continue;
      out.push(
        finding("slots", "error", `${type} armor takes ${wanted} slot${wanted === 1 ? "" : "s"} in the ${locationName(loc)}; the record places ${found}.`, {
          where: { location: loc, field: "chassis.armorType" },
          cite: ARMOR.cite,
          rule: "slots-stealth",
        }),
      );
    }
  }
  return out;
}

function armorCheck({ record, layout, catalog }: CheckInput): Finding[] {
  const out: Finding[] = [];
  if (record.heavierStructure !== undefined) {
    const at = { where: { field: "heavierStructure" }, cite: HEAVIER_STRUCTURE_CITE };
    if (heavierStructureOf(record) === 0) out.push(finding("armor", "error", `A Heavier Internal Structure takes 1 to ${String(HEAVIER_STRUCTURE.most)}% more of the tonnage, in whole percents; this 'Mech has ${num(record.heavierStructure)}.`, at));
    else if (record.frankenmech !== undefined || superheavyOf(record) !== undefined) out.push(finding("armor", "error", "A Heavier Internal Structure is for a 'Mech of 100 tons or less that is not a FrankenMech.", at));
    else out.push(finding("armor", "note", `Heavier Internal Structure, ${num(record.heavierStructure)}% of the tonnage: add 1 to every Piloting Skill Roll.`, at));
  }
  const max = maxArmor(record);
  const ruleset = rulesetOf(record.editionId);
  const ownRear = rearArmorOwnMaximum(record);
  const ownRule = alternativeRule(REAR_ARMOR_OWN_MAXIMUM);
  const known = Object.keys(max).length > 0;
  if (!known) {
    out.push(
      finding("armor", "note", `Armor limits are unknown: ${num(record.tons)} tons is not a tonnage the structure table has.`, {
        where: { field: "tons" },
        cite: INTERNAL_STRUCTURE.cite,
      }),
    );
  }
  for (const [loc, a] of Object.entries(record.armor) as [LocationCode, { front: number; rear?: number } | undefined][]) {
    if (!a) continue;
    const where = { location: loc, field: `armor.${loc}` };
    const sides: [string, number][] = [["front", a.front]];
    if (a.rear !== undefined) sides.push(["rear", a.rear]);
    const bad = sides.filter(([, v]) => !isCount(v));
    for (const [side, v] of bad) {
      out.push(finding("armor", "error", `${locationName(loc)} ${side} armor is ${num(v)}; armor points are whole numbers, zero or more.`, { where, cite: tm(54) }));
    }
    if (bad.length > 0 || !known) continue;
    const limit = max[loc];
    if (limit === undefined) {
      // A configuration with no fixed layout is reported by the unsupported check; only the locations we know are checked. A plate with
      // no points is no armor, and an armless 'Mech keeps none (Maximum Tech p. 62): only a location holding some points is reported.
      if (layout.supported && a.front + (a.rear ?? 0) > 0) {
        out.push(finding("armor", "error", `This ${record.configuration} has no ${locationName(loc)}, but armor is set there.`, { where, cite: tm(54) }));
      }
      continue;
    }
    if (ownRear && a.rear !== undefined) {
      // The rear has a maximum of its own (the edition's book, or the alternative rule): each face is held to the location's figure, and the two are not added.
      const source = ownRule !== undefined && ruleset.rules?.rearArmorOwnMaximum === undefined ? ` (alternative rule, ${ownRule.book}, p. ${String(ownRule.page)})` : "";
      for (const [side, v] of sides) {
        if (v > limit) out.push(finding("armor", "error", `${locationName(loc)} ${side} armor is ${v}; the most the ${side} can carry is ${limit}${source}.`, { where, cite: ruleCite(REAR_ARMOR_OWN_MAXIMUM, ruleset), rule: "armor-rear" }));
      }
      continue;
    }
    const total = a.front + (a.rear ?? 0);
    if (total > limit) {
      // The record switched the alternative rule on below the level that reaches it: the shared maximum holds, and the finding says what the rule needs.
      const waiting = a.rear !== undefined && ownRule !== undefined && alternativeRulesUsed(ruleset, record).includes(ownRule) ? ` The alternative rule that gives the rear its own maximum needs ${levelWords(levelRow(ownRule.level, ruleset).label)} or higher.` : "";
      const split = a.rear === undefined ? "" : ` (${a.front} front, ${a.rear} rear)`;
      out.push(
        finding("armor", "error", `${locationName(loc)} armor is ${total}${split}; the most it can carry is ${limit}.${waiting}`, {
          where,
          cite: loc === "HD" ? HEAD_MAX_ARMOR.cite : tm(54),
        }),
      );
    }
  }
  const line = weights(record, catalog.factsOf).lines.find((l) => l.label === "Armor");
  if (line && line.tons !== null && Number.isFinite(line.tons)) {
    out.push(
      finding("armor", "note", `The armor points carried need ${tons(line.tons)} of ${patchworkActive(record) ? "patchwork" : partName(ARMOR, record.chassis.armorType)} armor.`, {
        where: { field: "chassis.armorType" },
        cite: tm(PAGE.armorTons),
      }),
    );
  }
  return out;
}

function engineCheck({ record }: CheckInput): Finding[] {
  const out: Finding[] = [];
  const { type, rating } = record.chassis.engine;
  const where = { field: "chassis.engine" };
  if (!isPositive(record.tons)) {
    out.push(finding("engine", "error", `The tonnage is ${num(record.tons)}; it must be a positive number.`, { where: { field: "tons" }, cite: tm(PAGE.engineRating) }));
  }
  if (!isPositive(rating)) {
    out.push(finding("engine", "error", `The engine rating is ${num(rating)}; it must be a positive number.`, { where, cite: tm(PAGE.engineRating) }));
  } else if (!own(ENGINE_WEIGHTS.rows, engineRatingOf(record)) && own(ENGINE_TYPES.types, type) && !own(ENGINE_TYPES.types[type]?.weightTable ?? {}, engineRatingOf(record))) {
    const built = engineRatingOf(record);
    out.push(finding("engine", "error", built === rating ? `An engine rated ${rating} is not in the engine table.` : `A Primitive 'Mech's engine rated ${rating} is built as a ${built}, which is not in the engine table.`, { where, cite: ENGINE_WEIGHTS.cite }));
  }
  if (primitiveRulesOf(record) && isPositive(rating) && engineRatingOf(record) !== rating) {
    out.push(finding("engine", "note", `A Primitive 'Mech's engine rating is multiplied by 1.2 and rounded up to the engine table: the engine is built as a ${engineRatingOf(record)}, and it and the gyro are weighed at that rating.`, { where, cite: primitiveRulesOf(record)?.cite }));
  }
  if (!own(ENGINE_TYPES.types, type)) {
    out.push(finding("engine", "error", `Engine type ${quoted(type)} is not one we know.`, { where, cite: ENGINE_TYPES.cite }));
  }
  if (engineTons(type, rating) === null) out.push(finding("engine", "note", "The engine weight could not be checked.", { where }));
  if (isPositive(record.tons) && isPositive(rating) && walkMP(record) === null && record.frankenmech) {
    out.push(finding("engine", "error", `Engine rating ${rating} over ${record.tons} tons gives under 1 walking MP; a FrankenMech's engine must give at least 1.`, { where, cite: FRANKENMECH.cite }));
  } else if (isPositive(record.tons) && isPositive(rating) && walkMP(record) === null) {
    out.push(
      finding("engine", "error", `Engine rating ${rating} over ${record.tons} tons gives a walking speed of ${tidy(rating / record.tons)}; it must be a whole number.`, {
        where,
        cite: tm(PAGE.engineRating),
      }),
    );
  }
  return out;
}

function heatSinkCheck({ record, catalog }: CheckInput): Finding[] {
  const out: Finding[] = [];
  const { type, count, extra } = record.chassis.heatSinks;
  const where = { field: "chassis.heatSinks" };
  const cite = HEAT_SINK_RULES.cite;
  if (!isCount(count)) {
    return [finding("heat-sinks", "error", `The heat sink count is ${num(count)}; it must be a whole number, zero or more.`, { where, cite })];
  }
  // The standard rule is one heat sink type per 'Mech (TechManual p.53). The owner ruled (2026-11-25) that an Inner Sphere and a Clan double may
  // share a mixed technology 'Mech (TO:AUE p.189 leaves the mix to the players' judgment; mixed technology is itself Advanced, so the level
  // check asks for that), and that any other mix needs a FrankenMech or Fan-made rules or higher. heatSinkMixAllowed answers for every pair.
  const groups = [{ type, count }, ...(extra ?? [])];
  for (const [index, group] of (extra ?? []).entries()) {
    if (!isCount(group.count)) {
      out.push(finding("heat-sinks", "error", `The extra heat sink group ${index + 1} has ${num(group.count)} sinks; it must be a whole number, zero or more.`, { where, cite }));
    }
  }
  groups.forEach((a, i) => {
    groups.slice(i + 1).forEach((b) => {
      if (heatSinkMixAllowed(record, a.type, b.type)) return;
      // Compact and laser sinks (the rows with a page of their own) keep their own rule against mixing; the rest fall to the one-type rule.
      const barred = [a.type, b.type].map((t) => (own(HEAT_SINKS.types, t) ? HEAT_SINKS.types[t] : undefined)).find((t) => t?.cite !== undefined);
      const doubles = [a.type, b.type].every((t) => HEAT_SINK_RULES.mixable.includes(t)) && a.type !== b.type;
      const why = a.type === b.type ? "are listed twice; give the sinks of one type a single count" : doubles ? "may be mixed only on a mixed technology 'Mech" : "may be mixed only on a FrankenMech or at Fan-made rules or higher";
      out.push(finding("heat-sinks", "error", `${partName(HEAT_SINKS, a.type)} and ${partName(HEAT_SINKS, b.type)} heat sinks ${why}; the standard rules allow one type.`, { where, cite: barred?.rulesCite ?? barred?.cite ?? cite }));
    });
  });
  const allowed = groups.map((g) => g.type);
  const extraCount = (extra ?? []).reduce((n, g) => n + (isCount(g.count) ? g.count : 0), 0);
  const sinksOf = (m: Mount): number => {
    const row = rowOf(catalog, record, m);
    return row ? (HEAT_SINKS.types[heatSinkTypeOf(row)]?.perMount ?? 1) : 1;
  };
  const free = freeHeatSinks(record);
  if (count < free) {
    out.push(finding("heat-sinks", "error", `The chassis has ${count} heat sinks; a 'Mech has at least the ${free} heat sinks its engine provides.`, { where, cite: industrialRulesOf(record)?.cites.heatSinks ?? cite }));
  }
  const sinks = record.mounts.filter((m) => m.heldIn === undefined && rowOf(catalog, record, m)?.kind === "heat-sink");
  const rating = engineRatingOf(record);
  if (isPositive(rating)) {
    // An OmniMech's engine holds only the base's sinks critical-free: every sink a configuration adds takes slots (TechManual p.54). A book that
    // prints a count in place of the rating / 25 rule holds that many of them (the Second Edition's engine holds all ten, p. 39).
    const engineHolds = rulesetOf(record.editionId).rules?.sinksInEngine;
    const held =
      (own(HEAT_SINKS.types, type) ? HEAT_SINKS.types[type]?.notInEngine : undefined) === true
        ? 0
        : engineHolds === undefined
          ? Math.min(record.omni ? record.omni.baseHeatSinks : count, count, sinksEngineHolds(rating, type))
          : Math.min(record.omni ? record.omni.baseHeatSinks : count, count, engineHolds);
    const placed = sinks.reduce((n, m) => n + sinksOf(m), 0);
    if (placed + held !== count + extraCount) {
      const podSinks = record.omni ? sinks.filter((m) => m.pod).length : 0;
      const omni = podSinks > 0 ? ` The base's sinks are the only ones the engine holds; the ${podSinks} pod heat ${podSinks === 1 ? "sink" : "sinks"} all take slots.` : "";
      out.push(
        finding(omni ? "omni-heat-sink-slots" : "heat-sinks", "error", `${placed} heat sinks are placed and the engine can hold ${held}, which makes ${placed + held}; the chassis lists ${count + extraCount}.${omni}`, { where, cite }),
      );
    } else {
      // The totals agree; each further kind must still be the sinks placed of its own type, since none of them come with the engine.
      for (const group of extra ?? []) {
        if (!isCount(group.count)) continue;
        const ofKind = sinks.reduce((n, m) => {
          const row = rowOf(catalog, record, m);
          return row !== undefined && heatSinkTypeOf(row) === group.type ? n + sinksOf(m) : n;
        }, 0);
        if (ofKind !== group.count) {
          out.push(finding("heat-sinks", "error", `The chassis lists ${group.count} ${partName(HEAT_SINKS, group.type)} heat sinks, none held by the engine, but ${ofKind} are placed.`, { where, cite }));
        }
      }
    }
  }
  if (own(HEAT_SINKS.types, type)) {
    // The standard rule is one heat sink type per 'Mech, free engine sinks included, so a mismatch is an error; a mixed record's second group is the other kind.
    const names = allowed.map((t) => partName(HEAT_SINKS, t)).join(" and ");
    for (const m of sinks) {
      const row = rowOf(catalog, record, m);
      const kind = row ? heatSinkTypeOf(row) : type;
      if (allowed.includes(kind)) continue;
      if (m.pod) {
        out.push(finding("omni-heat-sink-type", "error", `Pod heat sink ${m.name} is a ${partName(HEAT_SINKS, kind)} sink; this OmniMech's sinks are ${names}, and a 'Mech carries one type.`, { where: { mountId: m.id }, cite }));
      } else {
        out.push(finding("heat-sinks", "error", `${m.name} is a ${partName(HEAT_SINKS, kind)} heat sink, but the chassis uses ${names}; a 'Mech carries one heat sink type only.`, { where: { mountId: m.id }, cite }));
      }
    }
  }
  return out;
}

function jumpCheck({ record, catalog }: CheckInput): Finding[] {
  const jets = record.mounts.filter((m) => rowOf(catalog, record, m)?.kind === "jump-jet");
  const first = jets[0];
  if (!first) return [];
  const out: Finding[] = [];
  // The prototype improved jump jet jumps as far as the improved one does (IO:AE printed p.97), so the limit below reads it as one.
  const isImproved = (m: Mount) => /^(prototype-)?improved-/.test(rowOf(catalog, record, m)?.id ?? "");
  const improved = jets.filter(isImproved);
  const standard = jets.filter((m) => !isImproved(m));
  const cite = tm(PAGE.jump);
  const kindOf = (m: Mount) => (isImproved(m) ? "an improved" : "a standard");
  for (const m of jets.filter((j) => isImproved(j) !== isImproved(first))) {
    out.push(
      finding("jump", "error", `${m.name} is ${kindOf(m)} jump jet but ${first.name} is ${kindOf(first)} one; a 'Mech may mount one jump jet type only.`, { where: { mountId: m.id }, cite }),
    );
  }
  const walk = walkMP(record);
  // The book may print no cap on the jets at all (Battledroids p. 24: the Griffin walks 5 and jumps 6).
  const capped = rulesetOf(record.editionId).rules?.jumpJet?.cap !== "none";
  if (walk !== null && capped) {
    const run = Math.ceil(walk * 1.5);
    const over = standard[walk];
    if (over) out.push(finding("jump", "error", `${standard.length} standard jump jets are mounted; walking speed ${walk} allows at most ${walk}.`, { where: { mountId: over.id }, cite }));
    const overImproved = improved[run];
    if (overImproved) {
      out.push(finding("jump", "error", `${improved.length} improved jump jets are mounted; running speed ${run} allows at most ${run}.`, { where: { mountId: overImproved.id }, cite }));
    }
  }
  return out;
}

/** Which rule of the placement check an item's place rests on, for an edition whose book has that rule on a page of its own (`EditionRules.checkPages`): the jump jets (an OmniMech's
 * have the page of its own rules) and CASE. Another item has no key, so an edition's book that does not say where it goes cites nothing. */
function placementRule(row: EquipmentRow, record: MechRecord): string | undefined {
  if (row.kind === "jump-jet") return record.omni === undefined ? "placement-jump" : "placement-jump-omni";
  if (/^(?:prototype-)?case-(?:is|clan)$/.test(row.id)) return "placement-case";
  return undefined;
}

function placementCheck({ record, layout, catalog }: CheckInput): Finding[] {
  if (!layout.supported) return [];
  const out: Finding[] = [];
  const edition = rulesetOf(record.editionId).rules;
  // Whether a non-splittable item's slots are contiguous is not checked: a mount is one first slot and a count, so its
  // slots are always contiguous in this record model and the check could never fire.
  for (const mount of record.mounts) {
    const row = rowOf(catalog, record, mount);
    const rule = hostRule(row, record.editionId);
    const where = { location: mount.location ?? undefined, mountId: mount.id };
    if (mount.rear && !mountCanFireRear(mount, edition)) {
      out.push(finding("placement", "error", `${mount.name} is set to fire to the rear, but an arm weapon takes the firing arc of its arm; only torso, leg and head mounts may fire rearward.`, { where, cite: tm(57), rule: "placement-rear" }));
    }
    if (mount.linkedTo !== undefined) {
      const host = record.mounts.find((m) => m.id === mount.linkedTo);
      if (mount.linkedTo === mount.id) {
        out.push(finding("placement", "error", `${mount.name} is linked to itself.`, { where, cite: rule ? tm(rule.page) : row?.cite }));
      } else if (!host) {
        out.push(finding("placement", "error", `${mount.name} is linked to a mount that is not on this 'Mech.`, { where, cite: rule ? tm(rule.page) : row?.cite }));
      } else if (rule && !rule.host.test(host.equipmentId ?? "")) {
        out.push(finding("placement", "error", `${mount.name} attaches to a ${rule.what}; ${host.name} is not one.`, { where, cite: hostCite(rule) }));
      } else if (rule && mount.location && host.location && mount.location !== host.location && !(edition?.artemis.headServesCenterTorso && row?.needs === "launcher" && mount.location === "HD" && host.location === "CT")) {
        out.push(
          finding("placement", "error", `${mount.name} is in the ${locationName(mount.location)} but ${host.name} is in the ${locationName(host.location)}; they must share a location.`, {
            where,
            cite: hostCite(rule),
          }),
        );
      }
    }
    if (rule && row?.needs === "machine-gun" && mount.location) {
      // A machine gun array links two to four machine guns of one size, all in its own location (p.228).
      const guns = record.mounts.filter((m) => m.id !== mount.id && m.location === mount.location && rule.host.test(m.equipmentId ?? ""));
      const sizes = new Set(guns.map((g) => gunSize(g.equipmentId)));
      if (guns.length < 2 || guns.length > 4 || sizes.size > 1) {
        out.push(
          finding("placement", "error", `${mount.name} links two to four machine guns of one size in its own location; the ${locationName(mount.location)} has ${guns.length}${sizes.size > 1 ? " of mixed sizes" : ""}.`, {
            where,
            cite: hostCite(rule),
          }),
        );
      }
    } else if (rule && mount.linkedTo === undefined && mount.location) {
      const found = record.mounts.some((m) => m.id !== mount.id && m.location === mount.location && rule.host.test(m.equipmentId ?? ""));
      if (!found) {
        out.push(finding("placement", "error", `${mount.name} needs a ${rule.what} in the same location, and the ${locationName(mount.location)} has none.`, { where, cite: hostCite(rule) }));
      }
    }
    if (!row || !mount.location) continue;
    // An item that must face the rear on some bodies (a chain drape on a four-legged 'Mech or with a torso-mounted cockpit is a cape).
    const rearOnly = row.rearOnlyOn;
    if (rearOnly && !mount.rear) {
      const four = rearOnly.quad === true && (configurationOf(record.configuration)?.name === "Quad" || record.configuration === "quad" || record.configuration === "hexapod");
      const cockpit = rearOnly.cockpits?.includes(record.chassis.cockpit) === true;
      if (four || cockpit) out.push(finding("placement", "error", `${mount.name} must face the rear on ${four ? "a four-legged 'Mech" : `a 'Mech with the ${partName(COCKPITS, record.chassis.cockpit)} cockpit`}.`, { where, cite: row.cite }));
    }
    // A superheavy 'Mech may mount the Heavy Gauss rifle in an arm (IO:AE printed p.157).
    const allowed = superheavyOf(record) && /^heavy-gauss-rifle-/.test(row.id) ? undefined : locationsFor(row, record.configuration);
    // Both parts of a split weapon must be in places the item may go (the heavy Gauss rifle's torsos, p.219).
    const second = splitOf(mount)?.location;
    const places = second === undefined ? [mount.location] : [mount.location, second];
    const outside = allowed && places.find((place) => !allowed.includes(place));
    if (allowed && outside) {
      const message =
        allowed.length === 0
          ? `${mount.name} cannot be mounted on a ${record.configuration}.`
          : `${mount.name} cannot go in the ${locationName(outside)}; it may go in ${allowed.map(locationName).join(", ")}.`;
      const ruleKey = placementRule(row, record);
      out.push(finding("placement", "error", message, { where, cite: row.cite, ...(ruleKey ? { rule: ruleKey } : {}) }));
    }
  }
  // Items the 'Mech carries a fixed number of (Triple-Strength Myomer): the count is checked both ways against the record.
  const named = own(MYOMER.types, record.chassis.myomer) ? MYOMER.types[record.chassis.myomer]?.catalogId : undefined;
  const ids = new Set<string>(named ? [named] : []);
  for (const m of record.mounts) if (rowOf(catalog, record, m)?.perMech !== undefined && m.equipmentId) ids.add(m.equipmentId);
  for (const id of ids) {
    const row = catalog.rowFor(id, record.editionId);
    const required = row ? mountsRequired(row, record.configuration) : undefined;
    if (row === undefined || required === undefined) continue;
    const found = record.mounts.filter((m) => m.equipmentId === id);
    const part = partName(MYOMER, record.chassis.myomer);
    const isMyomer = TSM_ROWS.includes(id) || Object.values(MYOMER.types).some((t) => t.catalogId === id);
    // The book's page for triple-strength myomer (the edition's `placement-tsm`); another item's count has none.
    const tsmKey = TSM_ROWS.includes(id) ? { rule: "placement-tsm" } : {};
    const spread = locationsFor(row, record.configuration);
    if (spread && spread.length === required && found.length === required && found.every((m) => m.location !== null) && !spread.every((place) => found.some((m) => m.location === place))) {
      out.push(finding("placement", "error", `${row.name} must be mounted once in each of ${spread.map(locationName).join(", ")}.`, { where: { mountId: found[0]?.id }, cite: row.cite, ...tsmKey }));
    }
    if (found.length !== required) {
      out.push(
        finding("placement", "error", `${row.name} must be mounted ${required === 1 ? "once" : `${num(required)} times`}; this 'Mech has ${found.length}.`, {
          where: found[0] ? { mountId: found[0].id } : { field: "chassis.myomer" },
          cite: isMyomer ? MYOMER.cite : row.cite,
          ...tsmKey,
        }),
      );
    }
    // A MASC mount stands on its own (a record may name MASC in the chassis, mount it, or both); only the fixed-count myomers need the chassis to name them.
    if (isMyomer && found.length > 0 && named !== id && !MASC_IDS.includes(id)) {
      out.push(finding("placement", "error", `${row.name} is mounted, but the chassis myomer is ${part}.`, { where: { mountId: found[0]?.id, field: "chassis.myomer" }, cite: MYOMER.cite, ...tsmKey }));
    }
  }
  return out;
}

/** Why an item is not available in a year: not yet introduced, extinct, or extinct and not yet reintroduced. */
function unavailableBecause(row: EquipmentRow, name: string, year: number): string {
  const spans = [...row.availability].sort((a, b) => a.from - b.from);
  const first = spans[0];
  if (first && year < first.from) return `${name} is not yet introduced in ${year}; ${row.prototypeYear !== undefined ? `${datesText(row.prototypeYear, first.from).toLowerCase()}` : `it first appears in ${first.from}`}.`;
  const last = [...spans].reverse().find((s) => s.from <= year);
  const next = spans.find((s) => s.from > year);
  if (next && last?.to !== undefined) return `${name} is extinct in ${year}: gone after ${last.to}, and not reintroduced until ${next.from}.`;
  return `${name} is extinct in ${year}${last?.to === undefined ? "" : `; it was last available in ${last.to}`}.`;
}

/** The finding for something an edition's book does not list: plain words, the book named. */
const notListed = (what: string, edition: EditionRules): string => `${what} is not in ${edition.name}, so a 'Mech built under that book may not use it.`;
/** Where the edition's book says a 'Mech is built from its own list, each base keeping to its own equipment. */
const constructionCite = (edition: EditionRules): { book: string; page: number } => ({ book: edition.book, page: edition.constructionPage });

function availabilityCheck({ record, catalog }: CheckInput): Finding[] {
  const out: Finding[] = [];
  const ruleset = rulesetOf(record.editionId);
  const edition = ruleset.rules;
  for (const mount of record.mounts) {
    const row = rowOf(catalog, record, mount);
    if (!row) continue;
    const where = { mountId: mount.id };
    // Another game's item, in a game that never lifts its list (Classic): no level allows it. Where the game lifts its list, the level check reports it.
    const otherGame = !listed(row.games, ruleset) && ruleset.openAt === undefined && !fanMadeOpen(row.rulesLevel, ruleset, record.rulesLevel);
    if (otherGame) {
      const owners = (row.games ?? []).map((game) => RULESETS[game].name).join(" or ");
      out.push(finding("availability", "error", `${mount.name} is ${owners} equipment, which a ${ruleset.name} 'Mech may not use.`, { where, cite: row.cite }));
    }
    // An edition with its own book builds from that book's list alone, and the book keeps each base to its own equipment. An item of another game is already refused above.
    // What an older book lists and this one does not is offered at Licensed non-canon (data/apocryphal.ts), so a unit at that level may carry it.
    if (edition && !otherGame && !rowListed(row.id, ruleset) && !customLends(row.id, ruleset, record.rulesLevel) && !listsOpen(ruleset, record.rulesLevel) && !fanMadeOpen(row.rulesLevel, ruleset, record.rulesLevel) && apocryphalAt(row.id, record.editionId, record.rulesLevel) === undefined) {
      // A row the book deliberately does not list for this base names its reason (the 1998 Inner Sphere targeting computer is Clan only).
      const why = edition.unlistedWhy?.[stemOf(row.id)];
      out.push(
        finding("availability", "error", why === undefined ? notListed(mount.name, edition) : `${mount.name} is ${why.why}; a 'Mech built under ${edition.name} may not use it.`, {
          where,
          cite: why === undefined ? constructionCite(edition) : { book: edition.book, page: why.page },
        }),
      );
    }
    // An item only an older edition's book prints: a record of any other edition, current or Gothic, may not carry it.
    if (row.onlyEditions && !rowOffered(row, record.editionId, record.rulesLevel)) {
      const books = row.onlyEditions.map((id) => rulesetOf(id).rules?.name ?? id).join(" or ");
      out.push(finding("availability", "error", `${mount.name} is printed only in ${books}; a 'Mech under ${editionName(record.editionId)} may not carry it.`, { where, cite: row.cite }));
    }
    if (record.techBase !== "mixed" && row.techBase !== record.techBase && !(record.techBase === "clan" && lendsStarLeague(ruleset) && isStarLeagueTech(row.techBase, row.availability))) {
      out.push(
        finding("availability", "error", `${mount.name} is ${techBaseName(row.techBase)} equipment, which ${record.techBase === "clan" ? "a" : "an"} ${techBaseName(record.techBase)} 'Mech may not use.`, {
          where,
          cite: edition ? constructionCite(edition) : tm(PAGE.techBase),
        }),
      );
    }
    const window = windowOf(record);
    // The catalog says whether the item is in production; only when it is not do its prototype years matter.
    const inProduction = record.year !== null ? catalog.available(row, record.editionId, record.year) : window === null || catalog.availableBetween(row, record.editionId, window.from, window.to);
    const phase = inProduction ? "production" : equipmentPhase(row, record, catalog);
    if (phase === "prototype") {
      // A prototype is Experimental-level equipment until its production year (IO:AE printed p.27); the level check reports a unit built lower.
      const said = prototypeNote(mount.name, record, datesText(row.prototypeYear, row.availability[0]?.from), row.prototypeLevel);
      out.push(finding("availability", "note", said.message, { where, cite: said.cite, prototype: said.prototype }));
    }
    if (record.year === null && window !== null && phase === null) {
      const era = eraOfRecord(record);
      const reason = `${mount.name} is not available in the ${era?.name ?? "chosen"} era (${window.from} to ${Number.isFinite(window.to) ? window.to : "on"}).`;
      out.push(finding("availability", row.yearsInferred ? "note" : "error", `${reason} Set a year to check it against one.`, { where, cite: tm(PAGE.availability) }));
    }
    if (record.year !== null && phase === null) {
      // The dates come from the cost and availability tables, pp.290-293; a row that cites a page there keeps its page.
      const fromRow = row.cite.page >= PAGE.availability && row.cite.page <= PAGE.availability + 3;
      const reason = unavailableBecause(row, mount.name, record.year);
      const where2 = fromRow ? "" : ` The dates are in the availability tables that start on p.${PAGE.availability}.`;
      if (row.yearsInferred) {
        out.push(finding("availability", "note", `${reason} The book does not print the year for this tech base, so this is a guess.${where2}`, { where, cite: fromRow ? row.cite : tm(PAGE.availability) }));
      } else {
        out.push(finding("availability", "error", `${reason}${where2}`, { where, cite: fromRow ? row.cite : tm(PAGE.availability) }));
      }
    }
  }
  return out;
}

/** The year, era and tech base of a unit of any kind against one another and the game's era table: the year is needed above Introductory (`level`; none
 * means the unit's edition has no levels and asks for none), the era must hold the year and suit the tech base, Mixed has no place in the Succession Wars,
 * and Clan technology starts with the Clan sub-eras. The 'Mech check and the AeroTech check share it; `unit` is the word the message uses. */
export function yearEraFindings(record: Pick<MechRecord, "year" | "era" | "techBase" | "editionId">, level: RulesLevel | undefined, unit = "'Mech"): Finding[] {
  const out: Finding[] = [];
  const ruleset = rulesetOf(record.editionId);
  const holding = erasOfYear(record.year, ruleset);
  // Above Introductory a year is needed: it sets the era and the dates the books give each item (IO:AE p.27). Introductory is 3025 technology
  // (Total Warfare p.275), so it may go without one. A record with none still loads; this is its error.
  if (ruleset.dated && record.year === null && level !== undefined && level !== "introductory") {
    out.push(finding("availability", "error", `This ${unit} needs a year at ${levelRow(level, ruleset).label} rules: the year sets the era, and the era and year decide the technology offered.`, { where: { field: "year" }, cite: IO_UTA }));
  }
  if (record.era !== undefined && record.year !== null && !RETIRED_ERA_IDS.includes(record.era) && !holding.some((era) => era.id === record.era)) {
    out.push(finding("availability", "warning", `The era is ${record.era}, but the year ${record.year} is ${holding[0] ? `in the ${holding[0].name} era` : "in no era we list"}. Choose the era again or change the year.`, { where: { field: "era" } }));
  }
  // Only an era the record actually names is held against its tech base: a record with none (an old save, a Mordel import, a year moved out of
  // a picked sub-era) is in the era its tech base and year make it, a Clan unit in a Clan sub-era (IO:AE p.9).
  const named = record.era === undefined ? undefined : [...ruleset.eras, ...(ruleset.subEras ?? [])].find((era) => era.id === record.era);
  if (record.era !== undefined && named === undefined && !RETIRED_ERA_IDS.includes(record.era)) {
    out.push(finding("availability", "error", `The era "${record.era}" is not one we list; choose an era again.`, { where: { field: "era" } }));
  }
  if (named?.techBases && record.techBase !== "mixed" && !named.techBases.some((base) => base === record.techBase) && (record.year === null || holding.some((era) => era.id === named.id))) {
    out.push(finding("availability", "error", `The era is ${named.name}, which uses ${named.techBases.map((base) => techBaseName(base)).join(" or ")} technology, but the tech base is ${techBaseName(record.techBase)}.`, { where: { field: "techBase" }, cite: named.cite }));
  }
  // In the Succession Wars the Clan and Inner Sphere technology bases do not cross, so Mixed technology has no place there (IO:AE p.9).
  if (record.techBase === "mixed" && holding.length > 0 && holding.every((era) => era.noMixed === true)) {
    out.push(finding("availability", "error", `Mixed technology is not used in ${record.year ?? "this era"}: in the Succession Wars the Clan and Inner Sphere technology bases do not cross.`, { where: { field: "techBase" }, cite: { book: "Interstellar Operations: Alternate Eras", page: 9 } }));
  }
  if (record.techBase === "clan" && !clanInTime(record)) {
    const when = record.year !== null ? String(record.year) : `the ${eraOfRecord(record)?.name ?? "chosen"} era`;
    out.push(finding("availability", "error", `Clan technology is not available in ${when}; the Clan Sub-Eras begin in ${CLAN_TECHNOLOGY.firstYear}.`, { where: { field: "techBase" }, cite: CLAN_TECHNOLOGY.cite }));
  }
  if (record.techBase === "mixed" && mixedPhase(record) === null) {
    const when = record.year !== null ? String(record.year) : `the ${eraOfRecord(record)?.name ?? "chosen"} era`;
    out.push(finding("availability", "error", `Mixed technology is not available in ${when}; the book dates its first prototypes to about ${MIXED_TECHNOLOGY.clanPrototypeYear}.`, { where: { field: "techBase" }, cite: MIXED_TECHNOLOGY.availabilityCite }));
  }
  return out;
}

/** The era and the year disagree, or the body type is not one this tech base and time had. */
function eraCheck({ record, catalog }: CheckInput): Finding[] {
  const out = yearEraFindings(record, levelOfRecord(record, catalog));
  const ruleset = rulesetOf(record.editionId);
  const holding = erasOfYear(record.year, ruleset);
  const named = record.era === undefined ? undefined : [...ruleset.eras, ...(ruleset.subEras ?? [])].find((era) => era.id === record.era);
  // An era with its own date limit (Clan Post-Reaving) leaves out what was introduced after it.
  if (named && holding.some((era) => era.id === named.id)) {
    const cap = named.introCaps?.[record.techBase];
    for (const mount of record.mounts) {
      const row = mount.part || mount.equipmentId === null ? undefined : catalog.rowFor(mount.equipmentId, record.editionId);
      if (cap !== undefined && row && pastEraCap(record, row.availability)) {
        out.push(finding("availability", "error", `${mount.name} was introduced after ${cap}, the latest date ${named.name} allows ${techBaseName(record.techBase)} technology.`, { where: { mountId: mount.id }, cite: named.cite }));
      }
    }
  }
  const type = mechTypeOf(record);
  const row = configurationOf(record.configuration);
  const bodyInTime = !row || configurationInTime(record.configuration, record);
  if (bodyInTime && !typeInTime(type, record)) {
    const when = record.year !== null ? String(record.year) : `the ${eraOfRecord(record)?.name ?? "chosen"} era`;
    out.push(finding("availability", "error", `${aOrAn(type.label)} is not available to ${record.techBase === "clan" ? "a Clan" : record.techBase === "mixed" ? "a mixed technology" : "an Inner Sphere"} 'Mech in ${when}; ${spansText(record.techBase === "clan" ? (type.clanAvailability ?? type.availability) : type.availability, prototypeOf(record.techBase === "clan" ? (type.clanPrototypeYear ?? type.prototypeYear) : type.prototypeYear))}.`, { where: { field: "unitType" }, cite: type.availabilityCite }));
  }
  if (row && !bodyInTime) {
    const when = record.year !== null ? String(record.year) : `the ${eraOfRecord(record)?.name ?? "chosen"} era`;
    out.push(finding("availability", "error", `${aOrAn(row.name)} is not available to ${record.techBase === "clan" ? "a Clan" : record.techBase === "mixed" ? "a mixed technology" : "an Inner Sphere"} 'Mech in ${when}; ${spansText(record.techBase === "clan" ? (row.clanAvailability ?? row.availability) : row.availability, prototypeOf(record.techBase === "clan" ? (row.clanPrototypeYear ?? row.prototypeYear) : row.prototypeYear))}.`, { where: { field: "configuration" }, cite: { book: "Interstellar Operations: Alternate Eras", page: 44 } }));
  }
  return out;
}

function unmatchedCheck({ record, catalog }: CheckInput): Finding[] {
  const out: Finding[] = [];
  for (const mount of record.mounts) {
    if (!mount.part && !rowOf(catalog, record, mount)) {
      out.push(finding("unmatched", "note", `${mount.name} is not in our equipment table, so its weight, size and rules are not checked.`, { where: { mountId: mount.id } }));
    }
  }
  const { chassis } = record;
  const parts: [string, string, object, string][] = [
    ["engine type", chassis.engine.type, ENGINE_TYPES.types, "chassis.engine"],
    ["gyro", chassis.gyro, GYROS.types, "chassis.gyro"],
    ["cockpit", chassis.cockpit, COCKPITS.types, "chassis.cockpit"],
    ["structure", chassis.structure, STRUCTURE_TYPES.types, "chassis.structure"],
    ["armor type", chassis.armorType, ARMOR.types, "chassis.armorType"],
    ["myomer", chassis.myomer, MYOMER.types, "chassis.myomer"],
    ["heat sink type", chassis.heatSinks.type, HEAT_SINKS.types, "chassis.heatSinks"],
  ];
  for (const group of chassis.heatSinks.extra ?? []) parts.push(["extra heat sink type", group.type, HEAT_SINKS.types, "chassis.heatSinks"]);
  for (const type of armorTypesUsed(record).slice(1)) parts.push(["patchwork armor type", type, ARMOR.types, "patchwork"]);
  for (const [label, key, table, field] of parts) {
    if (!own(table, key)) {
      out.push(finding("unmatched", "note", `The ${label} ${quoted(key)} is not in our tables, so what depends on it is not checked.`, { where: { field } }));
    }
  }
  return out;
}

/** One finding for each thing the record uses that belongs to a higher rules level than the record's own: its name, its level,
 * the page that gives it and the level it needs. A record with no level reads as the lowest that fits, so nothing is reported. */
function levelCheck({ record, catalog }: CheckInput): Finding[] {
  if (record.rulesLevel === undefined) return [];
  const ruleset = rulesetOf(record.editionId);
  const level = readLevel(record.rulesLevel, ruleset); // a record below its edition ladder (saved before it gave levels) is read at the ladder first level // the game's own level names (Gothic: "Unofficial")
  return levelItems(record, catalog)
    .filter((item) => item.unlisted !== true && !levelAtLeast(level, item.level))
    .map((item) => {
      const needs = levelRow(item.level, ruleset).label;
      const why = item.prototype === undefined ? `is ${levelWords(needs)}` : `is a prototype in this unit's time (${item.prototype.toLowerCase()}), and prototypes are ${levelWords(needs)}`;
      return finding("level", "error", `${item.name} (${item.what}) ${why}; this unit is built at ${levelWords(levelRow(level, ruleset).label)}. It needs ${needs} or higher.`, {
        where: item.where,
        cite: item.cite ?? tm(PAGE.techBase),
      });
    });
}

/** A tripod also needs its own cockpit and no other body may use it. */
function configurationCheck({ record }: CheckInput): Finding[] {
  const row = configurationOf(record.configuration);
  if (!row) return [];
  const out: Finding[] = [];
  const ruleset = rulesetOf(record.editionId);
  // An older book's body is offered at Licensed non-canon (`partOffered`), so a unit at that level may have it.
  if (ruleset.rules && !partListed("configuration", record.configuration, ruleset) && !listsOpen(ruleset, record.rulesLevel) && !fanMadeOpen(row.rulesLevel, ruleset, record.rulesLevel) && apocryphalAt(`configuration:${record.configuration}`, record.editionId, record.rulesLevel) === undefined) {
    out.push(finding("configuration", "error", notListed(`The ${row.name} body`, ruleset.rules), { where: { field: "configuration" }, cite: constructionCite(ruleset.rules) }));
  }
  if (record.configuration === "tripod" && record.techBase === "clan" && !(lendsStarLeague(ruleset) && isStarLeagueTech(row.techBase, row.availability))) {
    out.push(
      finding("configuration", "note", "The book gives the tripod's technology as Inner Sphere, and this record is Clan.", { where: { field: "configuration" }, cite: row.levelCite }),
    );
  }
  const cockpit = own(COCKPITS.types, record.chassis.cockpit) ? COCKPITS.types[record.chassis.cockpit] : undefined;
  const required = requiredCockpit(record);
  const gyro = own(GYROS.types, record.chassis.gyro) ? GYROS.types[record.chassis.gyro] : undefined;
  if (!superheavyOf(record) && gyro?.tonnage && gyro.tonnage.min > SUPERHEAVY.standardMaxTons) {
    out.push(finding("configuration", "error", `The ${gyro.name} gyro is for a superheavy 'Mech of ${gyro.tonnage.min} tons or more; this one weighs ${num(record.tons)}.`, { where: { field: "chassis.gyro" }, cite: gyro.cite ?? GYROS.cite }));
  }
  if (required && record.chassis.cockpit !== required) {
    const needed = partName(COCKPITS, required);
    const body = superheavyOf(record) ? `superheavy ${record.configuration}` : record.configuration;
    out.push(
      finding("configuration", "error", `A ${body} must mount the ${needed} cockpit; ${partName(COCKPITS, record.chassis.cockpit)} is not allowed.`, {
        where: { field: "chassis.cockpit" },
        cite: COCKPITS.types[required]?.cite ?? COCKPITS.cite,
      }),
    );
  } else if (!superheavyOf(record) && cockpit?.tonnage && cockpit.tonnage.min > SUPERHEAVY.standardMaxTons) {
    out.push(
      finding("configuration", "error", `The ${cockpit.name} cockpit is for a superheavy 'Mech of ${cockpit.tonnage.min} tons or more; this one weighs ${num(record.tons)}.`, {
        where: { field: "chassis.cockpit" },
        cite: cockpit.cite ?? COCKPITS.cite,
      }),
    );
  } else if (cockpit?.only && cockpit.only !== record.configuration) {
    out.push(
      finding("configuration", "error", `The ${cockpit.name} cockpit is for a ${cockpit.only} only; this is a ${record.configuration}.`, {
        where: { field: "chassis.cockpit" },
        cite: cockpit.cite ?? COCKPITS.cite,
      }),
    );
  }
  return out;
}

/** The fan-made Space Land-Air 'Mech (data/space-lam.ts): any engine, structure and armor, but a targeting system; and what its weight does to it in the air. */
function spaceLamCheck(record: MechRecord, catalog: Catalog): Finding[] {
  const out: Finding[] = [];
  const cite = SPACE_LAM_CITE;
  const stems = record.mounts.map((m) => stemOf(rowOf(catalog, record, m)?.id ?? ""));
  if (!SPACE_LAM_TARGETING.some((stem) => stems.includes(stem))) out.push(finding("lam", "error", `A ${SPACE_LAM_NAME} needs a long-range or anti-aircraft targeting system, or a targeting computer.`, { cite }));
  for (const m of record.mounts.filter((one) => LAM.bombBays.ids.includes(one.equipmentId ?? ""))) out.push(finding("lam", "error", `A ${SPACE_LAM_NAME} has no bomb bays.`, { where: { mountId: m.id, location: m.location ?? undefined }, cite }));
  if (!record.mounts.some((m) => m.equipmentId === SPACE_LAM_FUEL)) out.push(finding("lam", "warning", "It has no fuel, so it cannot move in space. Add SLAM Fuel Cells: 1 ton and 1 slot each.", { cite }));
  if (isPositive(record.tons) && record.tons > SPACE_LAM_SAFE_TONS) {
    const thrust = (walkMP(record) ?? 0) + 1;
    out.push(
      thrust < record.tons / 10
        ? finding("lam", "warning", `At ${tons(record.tons)} it needs a Safe Thrust of ${num(record.tons / 10)} to stay up, and has ${num(thrust)}: it cannot fly in an atmosphere.`, { cite })
        : finding("lam", "note", `Over ${tons(SPACE_LAM_SAFE_TONS)}: each turn it flies in an atmosphere costs 2 thrust and 1 point of structure in each arm, leg and side torso.`, { cite }),
    );
  }
  return out;
}

/** The Land-Air 'Mech construction changes (Interstellar Operations: Alternate Eras, p.108), or the book's own where it prints them (The BattleTech
 * Compendium, p.105). Conversion equipment weight and the landing gear and avionics slots are in weights() and layout(), so a clash on those cells
 * is a slots finding. */
function lamCheck({ record, catalog }: CheckInput): Finding[] {
  const lamIds = [...LAM.bombBays.ids, ...LAM.fuelTank.ids, SPACE_LAM_FUEL];
  if (record.configuration === SPACE_LAM) return spaceLamCheck(record, catalog);
  const four = record.configuration === QUAD_LAM;
  if (!own(LAM.conversionPercent, record.configuration) && !four) {
    // Bomb bays and extra fuel tanks are Land-Air 'Mech equipment alone (IO:AE p.108 and the Land-Air BattleMech Components table).
    return record.mounts
      .filter((m) => lamIds.includes(m.equipmentId ?? ""))
      .map((m) => finding("lam", "error", `${rowOf(catalog, record, m)?.name ?? m.name} is Land-Air 'Mech equipment; a ${mechTypeOf(record).label} cannot mount it.`, { where: { mountId: m.id, location: m.location ?? undefined }, cite: LAM.cite }));
  }
  const out: Finding[] = [];
  const rules = rulesetOf(record.editionId).rules;
  const lam = rules?.lam;
  const cite = lam === undefined ? LAM.cite : { book: lam.borrowedFrom ?? rules?.book ?? LAM.cite.book, page: lam.page };
  const add = (message: string, where?: Finding["where"]) => out.push(finding("lam", "error", message, { where, cite }));
  // The fan-made four-legged one needs fewer jets than the current book asks, and needs them in every edition (data/quad-lam.ts).
  const jets = record.mounts.filter((m) => rowOf(catalog, record, m)?.kind === "jump-jet").length;
  if (four && jets < QUAD_LAM_MIN_JETS) out.push(finding("lam", "error", `A ${QUAD_LAM_NAME} needs at least ${String(QUAD_LAM_MIN_JETS)} jump jets; this one has ${String(jets)}.`, { cite: QUAD_LAM_CITE }));
  // A book whose LAM adds only its own lines to the BattleMech construction rules: the weight cap, and none of IO:AE's restrictions.
  if (lam?.plain === true) {
    if (lam.maxTons !== undefined && isPositive(record.tons) && record.tons > lam.maxTons) add(`A Land-Air 'Mech weighs at most ${tons(lam.maxTons)}; this one is ${tons(record.tons)}.`, { field: "tons" });
    return out;
  }
  if (record.techBase !== "inner-sphere" && !(record.techBase === "clan" && isStarLeagueTech("inner-sphere", configurationOf(record.configuration)?.availability))) add(`A Land-Air 'Mech uses Inner Sphere technology only; this one is ${techBaseName(record.techBase)}.`, { field: "techBase" });
  if (isPositive(record.tons) && record.tons > LAM.maxTons) add(`A Land-Air 'Mech weighs at most ${tons(LAM.maxTons)}; this one is ${tons(record.tons)}.`, { field: "tons" });
  const { engine, gyro, structure, armorType } = record.chassis;
  if (own(ENGINE_TYPES.types, engine.type) && !LAM.engines.includes(engine.type)) {
    add(`A Land-Air 'Mech has a standard or compact fusion engine; ${partName(ENGINE_TYPES, engine.type)} is not allowed.`, { field: "chassis.engine" });
  }
  if (own(GYROS.types, gyro) && !LAM.gyros.includes(gyro)) {
    add(`A Land-Air 'Mech has a standard, compact or heavy-duty gyro; ${partName(GYROS, gyro)} is not allowed.`, { field: "chassis.gyro" });
  }
  if ((STRUCTURE_TYPES.types[structure]?.slots ?? 0) > 0 && own(STRUCTURE_TYPES.types, structure)) {
    add(`${partName(STRUCTURE_TYPES, structure)} structure takes critical slots, which a Land-Air 'Mech may not use.`, { field: "chassis.structure" });
  }
  for (const type of armorTypesUsed(record)) {
    const slots = type === armorType && !patchworkActive(record) ? ARMOR.types[type]?.slots : patchworkSlotsFor(type, record.editionId);
    if ((slots ?? 0) > 0 && own(ARMOR.types, type)) {
      add(`${partName(ARMOR, type)} armor takes critical slots, which a Land-Air 'Mech may not use.`, { field: type === armorType ? "chassis.armorType" : "patchwork" });
    }
  }
  for (const arm of ["LA", "RA"] as const) {
    if (armsOf(record)?.[arm]?.lowerArm === false) add(`A Land-Air 'Mech must have both lower arm actuators; the ${locationName(arm)} has none.`, { location: arm });
  }
  if (!four && jets < LAM.minJumpMP) add(`A Land-Air 'Mech needs at least ${LAM.minJumpMP} jump jets; this one has ${jets}.`);
  // Bomb bays: at most 20, each in a left or right torso (p.108).
  const bayMounts = record.mounts.filter((m) => LAM.bombBays.ids.includes(m.equipmentId ?? ""));
  if (bayMounts.length > LAM.bombBays.max) add(`A Land-Air 'Mech has at most ${String(LAM.bombBays.max)} bomb bays; this one has ${String(bayMounts.length)}.`);
  for (const m of bayMounts) {
    if (m.location !== null && !LAM.bombBays.locations.includes(m.location)) add(`A bomb bay goes in a left or right torso; this one is in the ${locationName(m.location)}.`, { mountId: m.id, location: m.location });
  }
  const split = new Map<string, Set<string | null>>();
  for (const m of record.mounts) {
    const bar = LAM.barred.find((b) => b.ids.includes(m.equipmentId ?? ""));
    if (bar) add(`${m.name} cannot be mounted on a Land-Air 'Mech: ${bar.why}.`, { mountId: m.id, location: m.location ?? undefined });
    const row = rowOf(catalog, record, m);
    if (row?.perMech !== undefined) split.set(row.name, (split.get(row.name) ?? new Set()).add(m.location));
  }
  for (const [name, places] of split) {
    if (places.size > 1) add(`${name} may not be split between locations on a Land-Air 'Mech; all of it goes in one location.`);
  }
  return out;
}

/** The dates of a body or 'Mech type row as the part-like facts `spansText` reads. */
const prototypeOf = (year: number | undefined): PartFacts => (year === undefined ? {} : { prototypeYear: year });

/** What a part's dates say, in words: "it appears in 2579" or "it is available 2487 to 2850 and from 3035". */
function spansText(spans: Span[], part: PartFacts, techBase: MechRecord["techBase"] = "inner-sphere"): string {
  const [only] = spans;
  const prototype = partPrototype(part, techBase);
  const early = prototype === undefined ? "" : `its prototype appears in ${prototype} and `;
  if (spans.length === 1 && only !== undefined && only.to === undefined) {
    return partIsPrototypeOnly(part, techBase) ? `prototypes appear in ${only.from}` : prototype === undefined ? `it appears in ${only.from}` : `${early}production begins in ${only.from}`;
  }
  return `${early}it is available ${spans.map((s) => (s.to === undefined ? `from ${s.from}` : `${s.from} to ${s.to}`)).join(" and ")}`;
}

/**
 * The newer structure, armor, engine and cockpit types (rows that carry PartFacts in data/chassis.ts): whose technology each is,
 * when it first appears, a warning for a part printed for IndustrialMechs or Primitive 'Mechs, and what it does in play as a note.
 * Play effects are shown, never simulated.
 */
function partsCheck({ record, catalog }: CheckInput): Finding[] {
  const out: Finding[] = [];
  const { chassis } = record;
  // The last is the part's name in PARTS_IN_EDITION, which the label (`heat sink`) is not.
  const parts: [string, { cite: Cite; types: Record<string, PartFacts & { name: string }> }, string, string, string][] = [
    ["structure", STRUCTURE_TYPES, chassis.structure, "chassis.structure", "structure"],
    ["armor", ARMOR, chassis.armorType, "chassis.armorType", "armor"],
    ["engine", ENGINE_TYPES, chassis.engine.type, "chassis.engine", "engine"],
    ["cockpit", COCKPITS, chassis.cockpit, "chassis.cockpit", "cockpit"],
    ["gyro", GYROS, chassis.gyro, "chassis.gyro", "gyro"],
    ["heat sink", HEAT_SINKS, chassis.heatSinks.type, "chassis.heatSinks", "heatSink"],
    ["myomer", MYOMER, chassis.myomer, "chassis.myomer", "myomer"],
  ];
  for (const group of chassis.heatSinks.extra ?? []) parts.push(["heat sink", HEAT_SINKS, group.type, "chassis.heatSinks", "heatSink"]);
  for (const type of armorTypesUsed(record).slice(1)) parts.push(["armor", ARMOR, type, "patchwork", "armor"]);
  const ruleset = rulesetOf(record.editionId);
  const edition = ruleset.rules;
  if (edition) {
    // The options the book has no rules for: a record that carries one anyway (imported or edited by hand) is told.
    const options: [boolean, string, string, string][] = [
      [patchworkActive(record), "patchwork", "Patchwork armor", "patchwork"],
      [record.frankenmech !== undefined, "frankenmech", "The FrankenMech option", "frankenmech"],
    ];
    for (const [used, key, name, field] of options) {
      if (used && !partListed("option", key, ruleset) && !listsOpen(ruleset, record.rulesLevel) && apocryphalAt(`option:${key}`, record.editionId, record.rulesLevel) === undefined) out.push(finding("parts", "error", notListed(name, edition), { where: { field }, cite: constructionCite(edition) }));
    }
  }
  for (const [what, table, key, field, kind] of parts) {
    const base = own(table.types, key) ? table.types[key] : undefined;
    if (!base) continue;
    const part = partIn(base, record.editionId); // the record's edition may print a part's tech base differently (Maximum Tech's gyros)
    const where = { field };
    const cite = part.cite ?? table.cite;
    // A part only some editions print (Maximum Tech's large engines): a record of any other edition may not carry it.
    if (part.onlyEditions !== undefined && !onlyEditionsAllow(part.onlyEditions, record.editionId)) {
      const books = part.onlyEditions.map((id) => rulesetOf(id).rules?.name ?? id).join(" or ");
      out.push(finding("parts", "error", `${part.name} ${what} is printed only in ${books}; a 'Mech under ${editionName(record.editionId)} may not carry it.`, { where, cite }));
    }
    // An older book's part is offered at Licensed non-canon (`partOffered`), so a unit at that level may carry it.
    if (edition && !partListed(kind, key, ruleset) && !listsOpen(ruleset, record.rulesLevel) && apocryphalAt(`${kind}:${key}`, record.editionId, record.rulesLevel) === undefined) {
      out.push(finding("parts", "error", notListed(`${part.name} ${what}`, edition), { where, cite: constructionCite(edition) }));
    }
    const clanOnly = part.techBase === "clan" && record.techBase === "inner-sphere";
    const isOnly = part.techBase === "inner-sphere" && record.techBase === "clan" && !(lendsStarLeague(ruleset) && isStarLeagueTech(part.techBase, partSpans(part, "inner-sphere")));
    if (clanOnly || isOnly) {
      out.push(finding("parts", "error", `${part.name} ${what} is ${clanOnly ? "Clan" : "Inner Sphere"} technology; this is ${record.techBase === "clan" ? "a Clan" : "an Inner Sphere"} 'Mech.`, { where, cite: edition ? constructionCite(edition) : cite }));
    }
    const spans = partSpans(part, record.techBase);
    const phase = partPhase(part, record);
    const when = record.year !== null ? String(record.year) : `the ${eraOfRecord(record)?.name ?? "chosen"} era`;
    if (spans !== undefined && phase === null) {
      out.push(finding("parts", "error", `${part.name} ${what} is not available in ${when}; ${spansText(spans, part, record.techBase)}.`, { where, cite: part.availabilityCite ?? cite }));
    } else if (phase === "prototype") {
      const said = prototypeNote(`${part.name} ${what}`, record, datesText(partPrototype(part, record.techBase), spans?.[0]?.from), part.prototypeLevel);
      out.push(finding("parts", "note", said.message, { where, cite: said.cite, prototype: said.prototype }));
    }
    if (part.industrial && !(kind === "engine" && customCombustion(record)) && industrialRulesOf(record) === undefined && primitiveRulesOf(record) === undefined) {
      out.push(finding("parts", "error", `${part.name} ${what} is printed for IndustrialMechs; a ${mechTypeOf(record).label} may not use it.`, { where, cite }));
    }
    if (part.units !== undefined && !part.units.includes("mech")) {
      out.push(finding("parts", "error", `${part.name} ${what} is printed for combat vehicles and fighters; a BattleMech may not use it.`, { where, cite: part.rulesCite ?? cite }));
    }
    if (part.primitive && primitiveRulesOf(record) === undefined) {
      out.push(finding("parts", "error", `${part.name} ${what} is printed for Primitive 'Mechs; ${aOrAn(mechTypeOf(record).label).toLowerCase()} may not use it.`, { where, cite }));
    }
    if (part.rules) out.push(finding("parts", "note", `${part.name} ${what}${part.rulesLevel && part.rulesLevel !== "standard" ? ` (${part.rulesLevel} rules)` : ""}: ${part.rules}`, { where, cite: part.rulesCite ?? cite }));
  }
  const slow = movementPenalty(record, catalog);
  const packs = record.mounts.filter((mount) => mount.equipmentId === COOLANT_PACK.id);
  if (slow.because.length > 0) {
    const armor = own(ARMOR.types, chassis.armorType) ? ARMOR.types[chassis.armorType] : undefined;
    out.push(finding("parts", "note", `Movement: ${slow.because.join("; ")}. The record sheet and the Battle Value count it.`, { cite: armor?.movement ? (armor.rulesCite ?? ARMOR.cite) : packs.length > 0 && mountedShields(record, catalog).length === 0 ? COOLANT_PACK.cite : SHIELDS.cite }));
  }
  const kits = blowoutBins(record.mounts, (mount) => mount.equipmentId !== null && catalog.rowFor(mount.equipmentId, record.editionId)?.kind === "ammunition" && !/gauss/.test(mount.equipmentId));
  for (const kit of record.mounts.filter((mount) => mount.equipmentId === BLOWOUT_MAGAZINE.id)) {
    if (kits.spare.some((one) => one.id === kit.id)) out.push(finding("parts", "warning", `${kit.name} serves no ammunition: it needs a ton of ammunition of its own in the same location.`, { where: { mountId: kit.id, location: kit.location ?? undefined }, cite: BLOWOUT_MAGAZINE.cite }));
  }
  for (const [i, pack] of packs.entries()) {
    const where = { mountId: pack.id, location: pack.location ?? undefined };
    if (i > 0) out.push(finding("parts", "error", `${pack.name} is one too many; a 'Mech has one back to carry it on.`, { where, cite: COOLANT_PACK.cite }));
    if (record.tons <= COOLANT_PACK.overTons) out.push(finding("parts", "error", `${pack.name} needs a 'Mech of more than ${num(COOLANT_PACK.overTons)} tons; this one is ${num(record.tons)} tons.`, { where, cite: COOLANT_PACK.cite }));
    if (record.configuration !== "biped") out.push(finding("parts", "error", `${pack.name} fits only a 'Mech of human or near-human form; a ${record.configuration} cannot carry it.`, { where, cite: COOLANT_PACK.cite }));
    if (i === 0) out.push(finding("parts", "note", `${pack.name}: ${COOLANT_PACK_RULES}`, { where, cite: COOLANT_PACK.cite }));
  }
  return out;
}

/** Shields (TO:AUE printed pp.100 and 103): only in an arm, one to an arm, none on a body without arms; what each gives its arm and what a large one costs. */
function shieldCheck({ record, catalog }: CheckInput): Finding[] {
  const shields = mountedShields(record, catalog);
  if (shields.length === 0) return [];
  const out: Finding[] = [];
  const size = configurationOf(record.configuration)?.size as Partial<Record<LocationCode, number>> | undefined;
  const armless = size !== undefined && size.LA === undefined && size.RA === undefined;
  const cite = SHIELDS.rulesCite;
  for (const shield of shields) {
    const where = { mountId: shield.mount.id, location: shield.mount.location ?? undefined };
    if (armless) {
      out.push(finding("shields", "error", `A ${record.configuration} has no arms, so it cannot mount ${shield.mount.name}; a shield goes in an arm.`, { where, cite }));
      continue;
    }
    if (shield.arm === null) {
      if (shield.mount.location !== null) {
        out.push(finding("shields", "error", `${shield.mount.name} is in the ${locationName(shield.mount.location)}; a shield may only be mounted in an arm.`, { where, cite }));
      }
      continue;
    }
    const { da, dc } = shieldStats(record, shield);
    const lost = missingActuators(record, shield.arm);
    const reduced = lost > 0 ? ` (less ${lost} each for ${lost === 1 ? "its" : "the"} missing arm or hand actuator${lost === 1 ? "" : "s"})` : "";
    out.push(finding("shields", "note", `${shield.mount.name} in the ${locationName(shield.arm)}: Damage Absorption ${da}, Damage Capacity ${dc}${reduced}. A Shield Bash takes ${shield.row.bash} to hit.`, { where, cite: SHIELDS.cite }));
  }
  for (const arm of ["LA", "RA"] as const) {
    const here = shields.filter((s) => s.arm === arm);
    if (here.length > SHIELDS.perArm) {
      out.push(finding("shields", "error", `The ${locationName(arm)} mounts ${here.length} shields; only ${SHIELDS.perArm} may be mounted per arm.`, { where: { location: arm }, cite }));
    }
  }
  const jets = record.mounts.filter((m) => rowOf(catalog, record, m)?.kind === "jump-jet").length;
  if (jets > 0 && shields.some((s) => s.row.noJump)) {
    out.push(finding("shields", "note", "A 'Mech carrying a large shield may not jump; its jump jets are for the Battle Value only.", { cite: SHIELDS.cite }));
  }
  return out;
}

function unsupportedCheck({ record, layout }: CheckInput): Finding[] {
  if (layout.supported) return [];
  return [
    finding(
      "unsupported",
      "note",
      `The ${record.configuration} configuration has no fixed slot layout here, so the weight, slots and placement checks are skipped and armor is checked on the head and torsos only.`,
      { where: { field: "configuration" } },
    ),
  ];
}

/**
 * The rules of the record's 'Mech type. Equipment printed for another kind of unit is refused for any type. An OmniMech's rules are
 * not built, so it is checked as a BattleMech and says so. An IndustrialMech (TechManual, IndustrialMech Construction, printed
 * pp.64-75) has its own: Inner Sphere or Clan, a biped or a quad, only industrial structure, the engines, cockpits, gyro, heat
 * sinks, myomer and armor its tables name, jump jets only with a fusion or fission engine and only standard ones, and no Artemis IV,
 * Beagle Active Probe, C3 or targeting computer without Advanced Fire Control. One finding for each rule it breaks (one for each item
 * where the rule is about an item); the tonnage limit is in the weight check.
 */
function unitTypeCheck({ record, catalog }: CheckInput): Finding[] {
  const type = mechTypeOf(record);
  const out: Finding[] = [];
  const add = (message: string, cite: { book: string; page: number }, where?: Finding["where"]) => out.push(finding("unit-type", "error", message, { where, cite }));
  const ruleset = rulesetOf(record.editionId);
  // An edition no type of which is ready yet is not offered (the 1998 book in Task 9): its derived rules are checked without the
  // "no rules yet" finding, which would otherwise keep every other check from being read.
  const offered = ALL_EDITIONS.find((edition) => edition.id === record.editionId)?.unitTypes.some((unit) => unit.ready) ?? false;
  if (ruleset.rules && offered && !buildsUnitType(record.editionId, type.id)) {
    add(`${ruleset.rules.name} has no ${type.label} rules; build this unit under a current edition.`, constructionCite(ruleset.rules), { field: "unitType" });
  }
  if (ruleset.rules && !techBaseOffered(ruleset, record.techBase)) {
    add(`${ruleset.rules.name} has no rules for a ${techBaseName(record.techBase).toLowerCase()} technology 'Mech; build it as Inner Sphere or Clan.`, constructionCite(ruleset.rules), { field: "techBase" });
  }
  if (!type.ready && !record.omni) {
    out.push(finding("unit-type", "note", `${type.label} rules are not built yet, so this is checked as a BattleMech.`, { where: { field: "unitType" }, cite: type.cite }));
  }
  for (const mount of record.mounts) {
    const row = rowOf(catalog, record, mount);
    if (row && !mountableOn(row, type.unit)) {
      // Under an edition with a list of its own the page that offers the row names it (the row's own cite is a current book's, which the runner would drop from a record of this edition).
      const listed = listedPage(row.id, ruleset);
      add(`${mount.name} is not equipment a ${type.label} may mount.`, ruleset.rules !== undefined && listed !== undefined ? { book: ruleset.rules.book, page: listed } : row.cite, { mountId: mount.id, location: mount.location ?? undefined });
    }
  }
  const rules = type.industrial;
  if (!rules) return out;
  const { chassis } = record;
  const names = (table: { types: Record<string, { name: string }> }, keys: string[], renamed: Record<string, string> = {}) =>
    keys.map((key) => (own(renamed, key) ? (renamed[key] ?? key) : partName(table, key))).join(", ");
  const unit = type.label;
  if (primitiveRulesOf(record) === undefined && !rules.techBases.some((base) => base === record.techBase)) {
    add(`A ${unit} is Inner Sphere or Clan; a ${techBaseName(record.techBase).toLowerCase()} technology 'Mech is not allowed.`, rules.cites.techBase, { field: "techBase" });
  }
  if (!rules.configurations.includes(record.configuration)) {
    add(`A ${unit} is a ${rules.configurations.join(" or a ")}; the ${record.configuration} configuration is not allowed.`, rules.cites.configuration, { field: "configuration" });
  }
  const parts: [string, { types: Record<string, { name: string }> }, string, string[], string, Cite, Record<string, string>?][] = [
    ["structure", STRUCTURE_TYPES, chassis.structure, rules.parts.structure, "chassis.structure", rules.cites.structure],
    ["engine", ENGINE_TYPES, chassis.engine.type, rules.parts.engine, "chassis.engine", rules.cites.engine],
    ["cockpit", COCKPITS, chassis.cockpit, rules.parts.cockpit, "chassis.cockpit", rules.cites.cockpit],
    ["gyro", GYROS, chassis.gyro, rules.parts.gyro, "chassis.gyro", rules.cites.gyro],
    ["heat sink", HEAT_SINKS, chassis.heatSinks.type, rules.parts.heatSink, "chassis.heatSinks", rules.cites.heatSinks],
    ["myomer", MYOMER, chassis.myomer, rules.parts.myomer, "chassis.myomer", rules.cites.myomer],
    ["armor", ARMOR, chassis.armorType, rules.parts.armor, "chassis.armorType", rules.cites.armor, rules.armorNames],
  ];
  for (const group of chassis.heatSinks.extra ?? []) parts.push(["heat sink", HEAT_SINKS, group.type, rules.parts.heatSink, "chassis.heatSinks", rules.cites.heatSinks]);
  const heavy = superheavyOf(record) !== undefined;
  for (const [what, table, key, allowed, field, cite, renamed] of parts) {
    // A superheavy IndustrialMech's gyro and cockpit are its own (the superheavy and configuration checks name them).
    if (heavy && (what === "gyro" || what === "cockpit")) continue;
    if (own(table.types, key) && !allowed.includes(key)) {
      const name = renamed !== undefined && own(renamed, key) ? (renamed[key] ?? key) : partName(table, key);
      add(`${name} ${what} is not allowed on an ${unit}; it has ${names(table, allowed, renamed)}.`, cite, { field });
    }
  }
  const jets = record.mounts.filter((m) => rowOf(catalog, record, m)?.kind === "jump-jet");
  if (jets.length > 0 && own(ENGINE_TYPES.types, chassis.engine.type) && !rules.jumpEngines.includes(chassis.engine.type)) {
    add(`An ${unit} may mount jump jets only with a fusion or fission engine; this one has ${partName(ENGINE_TYPES, chassis.engine.type)} and ${jets.length} jump ${jets.length === 1 ? "jet" : "jets"}.`, rules.cites.jump, { field: "chassis.engine" });
  }
  for (const m of jets) {
    const row = rowOf(catalog, record, m);
    if (row && stemOf(row.id) !== "jump-jet") add(`${m.name} is not a standard jump jet; an ${unit} may use only standard jump jets.`, rules.cites.jump, { mountId: m.id });
  }
  if (chassis.cockpit !== "industrial-afc" && chassis.fireControl !== true) {
    for (const m of record.mounts) {
      if (m.equipmentId !== null && rules.needsFireControl.includes(m.equipmentId)) {
        add(`${m.name} needs Advanced Fire Control; this ${unit}'s ${own(COCKPITS.types, chassis.cockpit) ? `${partName(COCKPITS, chassis.cockpit)} cockpit has` : "cockpit has"} none.`, rules.cites.fireControl, { mountId: m.id, location: m.location ?? undefined });
      }
    }
  }
  const amplifiers = weights(record, catalog.factsOf).lines.find((l) => l.label === "Power amplifiers");
  if (amplifiers?.tons) {
    out.push(finding("unit-type", "note", `The ${partName(ENGINE_TYPES, chassis.engine.type)} engine needs power amplifiers for the energy weapons: ${tons(amplifiers.tons)}, in the weight and taking no slots.`, { where: { field: "chassis.engine" }, cite: rules.cites.powerAmplifier }));
  }
  return out;
}

const LAUNCHER = /^(?:compact-)?(lrm|srm|mml)-\d+-(is|clan)$/; // the Compact LRM is fan-made (data/froggie-gear.ts)
const LAUNCHER_WITH_ELRM = /^((?:compact-)?(lrm|srm|mml)|extended-lrm)-\d+-(is|clan)$/;
const MASC_IDS = ["masc-is", "masc-clan"];
const ARTEMIS_IV = /^(prototype-)?artemis-iv-/;
const GUARDIAN = /guardian-ecm|angel-ecm|watchdog-cews|black-knight-ews/; // the Angel ECM (TO:AUE p.91) and the Watchdog CEWS (p.90) work in a stealth armor unit's Guardian's place
const STEALTH_ECM_PAGE = 213;
// A Gauss rifle, autocannon (any kind) or PPC: the weapons that keep the lower arm and hand off the arm they sit in on an OmniMech (TechManual p.57).
export const ARM_HEAVY = /(^|-)(gauss|ppc)(-|$)|(^|-)ac-\d|-x-ac-/;

/**
 * The rules only an OmniMech's configuration has (TechManual pp.19-20, 44-58): a body an Omni may have, no pod item the books bar from pods
 * (the catalog's `pod: false`), and the lower arm and hand off any arm that carries a Gauss rifle, autocannon or PPC. Its Artemis IV state is
 * read by `artemisCheck`, which every unit goes through.
 */
function omniCheck({ record, catalog }: CheckInput): Finding[] {
  if (!record.omni) return [];
  const out: Finding[] = [];
  // A body this tool does not know is left to the other checks; a known one the books bar is refused by the predicate the form and Make Omni read too.
  const allowed = configurationOf(record.configuration) && mechTypeOf(record).omni ? mechOmni.allowed(record) : { ok: true as const };
  if (!allowed.ok) out.push(finding("omni-unit-type", "error", `${allowed.why}.`, { where: { field: "configuration" }, cite: allowed.cite }));
  for (const m of record.mounts) {
    const row = rowOf(catalog, record, m);
    if (!row) continue;
    if (m.pod && !podMountable(row)) {
      out.push(finding("omni-pod-forbidden", "error", `${m.name} cannot be pod-mounted; an OmniMech can only carry it as fixed equipment in the base.`, { where: { mountId: m.id }, cite: row.podCite ?? row.cite }));
    }
    if ((m.location === "LA" || m.location === "RA") && ARM_HEAVY.test(row.id) && !/^(?:protomech|ammo-)/.test(row.id)) {
      const has = { ...ARM_FULL, ...armsOf(record)?.[m.location] };
      if (has.lowerArm || has.hand) {
        out.push(finding("omni-arm-actuators", "error", `The ${locationName(m.location)} carries ${m.name}; on an OmniMech the lower arm and hand actuators must be removed from that arm first.`, { where: { mountId: m.id, location: m.location }, cite: tm(PAGE.techBase) }));
      }
    }
  }
  return out;
}

/** A standard LRM, SRM or MML launcher as the all-or-none Artemis rule reads it, whatever unit it is on; `place` is how a message says where it sits (" in the Front", or nothing). */
export interface LauncherItem {
  id: string;
  name: string;
  equipmentId: string | null;
  place: string;
}
/** Master Rules, Revised p. 131: every launcher of a class (the LRMs, the SRMs, the MMLs) carries Artemis IV or none does. `armed` holds the ids of the launchers that have it; returns each launcher without
 * it whose class has another that does, with the message. The 'Mech check and the vehicle check both read it, so the rule is kept in one place. */
export function artemisByClass(rules: EditionRules, launchers: LauncherItem[], armed: ReadonlySet<string>): { launcher: LauncherItem; message: string }[] {
  const classOf = (m: LauncherItem) => LAUNCHER.exec(m.equipmentId ?? "")?.[1] ?? "";
  return launchers
    .filter((x) => !armed.has(x.id) && launchers.some((y) => classOf(y) === classOf(x) && armed.has(y.id)))
    .map((launcher) => ({ launcher, message: `${launcher.name}${launcher.place} has no Artemis IV, but the other ${classOf(launcher).toUpperCase()} launchers do; ${rules.name} has every launcher of a class carry it or none.` }));
}

/**
 * Artemis IV (TechManual p.207, p.231; errata v8.0), for every unit: if one standard LRM, SRM or MML launcher has it, every one does. Which launcher an
 * Artemis belongs to is its link, else the first launcher in its location. An OmniMech with a fixed launcher takes its state from the base: none where the
 * base lacks it, all where it has it, and none added to a fixed launcher from a pod; an Omni with no fixed launcher follows the same all-or-none rule.
 */
function artemisCheck({ record, catalog }: CheckInput): Finding[] {
  const out: Finding[] = [];
  const rules = rulesetOf(record.editionId).rules;
  const cite = rules ? { book: rules.book, page: rules.artemis.page } : tm(PAGE.artemis);
  const elrm = ARTEMIS_ON_ELRM.includes(record.editionId);
  const launchers = record.mounts.filter((m) => (elrm ? LAUNCHER_WITH_ELRM : LAUNCHER).test(m.equipmentId ?? ""));
  const artemis = record.mounts.filter((m) => rowOf(catalog, record, m)?.needs === "launcher");
  // Each system is one launcher's: the one it is linked to, or the first in its location that no other system has.
  const hosts = new Map<string, Mount>();
  for (const a of artemis) {
    const host = launchers.find((l) => l.id === a.linkedTo);
    if (host) hosts.set(a.id, host);
  }
  for (const a of artemis.filter((x) => x.linkedTo === undefined)) {
    const near = launchers.filter((l) => l.location === a.location);
    const host = near.find((l) => ![...hosts.values()].includes(l)) ?? near[0];
    if (host) hosts.set(a.id, host);
  }
  const hostOf = (a: Mount) => hosts.get(a.id);
  const isFixed = (m: Mount) => !m.pod;
  // TechManual's fixed-or-pod rule for an OmniMech is not in the edition's book, whose p. 131 lets each class of launcher decide for itself.
  if (record.omni && !rules && launchers.some(isFixed)) {
    const baseHas = artemis.some((a) => isFixed(a));
    for (const a of artemis.filter((x) => x.pod)) {
      const host = hostOf(a);
      if (host && isFixed(host)) {
        out.push(finding("omni-artemis", "error", `${a.name} is linked to the fixed launcher ${host.name}; Artemis on a fixed launcher is part of the base.`, { where: { mountId: a.id }, cite }));
      } else if (!baseHas) {
        out.push(finding("omni-artemis", "error", `The base launchers lack Artemis, so every launcher here must lack it; ${a.name} is mounted.`, { where: { mountId: a.id }, cite }));
      }
    }
    if (baseHas) {
      for (const l of launchers.filter((x) => x.pod && !artemis.some((a) => hostOf(a)?.id === x.id))) {
        out.push(finding("omni-artemis", "error", `The base launchers have Artemis, so every launcher here must have it; ${l.name} does not.`, { where: { mountId: l.id }, cite }));
      }
    }
    return out;
  }
  if (!artemis.some((a) => ARTEMIS_IV.test(a.equipmentId ?? ""))) return out;
  if (rules) {
    // The book's all-or-none rule is for each class of launcher: the LRMs together, the SRMs together (p. 131).
    const armed = new Set(launchers.filter((l) => artemis.some((a) => ARTEMIS_IV.test(a.equipmentId ?? "") && hostOf(a)?.id === l.id)).map((l) => l.id));
    const items = launchers.map((l) => ({ id: l.id, name: l.name, equipmentId: l.equipmentId, place: l.location ? ` in the ${locationName(l.location)}` : "" }));
    for (const { launcher, message } of artemisByClass(rules, items, armed)) {
      out.push(finding("artemis", "error", message, { where: { mountId: launcher.id, location: launchers.find((x) => x.id === launcher.id)?.location ?? undefined }, cite }));
    }
    return out;
  }
  for (const l of launchers.filter((x) => !artemis.some((a) => hostOf(a)?.id === x.id))) {
    out.push(finding("artemis", "error", `${l.name}${l.location ? ` in the ${locationName(l.location)}` : ""} has no Artemis IV, but this 'Mech uses it; every standard LRM, SRM and MML ${elrm ? "(and Extended LRM) " : ""}launcher must have it.`, { where: { mountId: l.id, location: l.location ?? undefined }, cite }));
  }
  return out;
}

/** The key a bin of ammunition goes under: its row's ammunition family (munitions of one weapon share it), a half-ton bin with its ton. */
const ammoKey = (id: string): string => ammoFamily(id).replace(/-half(?=-(is|clan)$|$)/, "");

/** The ammunition family of a weapon, or undefined when its table row prints no Ammo Per Ton: no ammunition row, or one with no shots a ton
 * (an energy weapon, a rocket launcher, a one-shot launcher). The ammunition row of a weapon is `ammo-` and its id, less the "-ac" an LB-X name carries. */
function ammoOfWeapon(catalog: Catalog, weaponId: string): string | undefined {
  const ammo = catalog.byId(`ammo-${weaponId.replace(/-ac(?=-(is|clan)$)/, "")}`);
  return ammo?.kind === "ammunition" && (ammo.shotsPerTon !== undefined || ammo.shots !== undefined) ? ammoKey(ammo.id) : undefined;
}

/** A weapon of a unit as the minimum-ammunition rule reads it; `place` is how a message says where it sits (" in the Front", or nothing). */
export interface AmmoWeapon {
  mountId: string;
  row: EquipmentRow;
  place: string;
}
/** A bin of ammunition of a unit, with the tons it holds. */
export interface AmmoBin {
  row: EquipmentRow;
  tons: number;
}

/**
 * Master Rules, Revised p.120 (p.128 sends a vehicle's builder there too): every kind of weapon that uses ammunition carries at least a ton of it, half a ton for a machine gun, however many
 * of the weapon there are. A kind is one ammunition family, as the superheavy cell rule groups them, and its own bins (special munitions of the
 * same weapon among them) are counted first. A special munition that fits several kinds (a missile round names the launcher families it feeds with
 * `feeds`; the edition's `munitionFills` names the weapons of the rest) is then shared out, a bin to one kind at most, so that as many kinds as
 * possible are covered; the kinds left short are reported, each with the first mount of its kind. A one-shot launcher prints no shots a ton and is never asked. The 'Mech check and the vehicle check both read this.
 */
export function ammoShortfalls(rules: EditionRules, weapons: AmmoWeapon[], bins: AmmoBin[], catalog: Catalog): { mountId: string; message: string }[] {
  type Kind = { first: AmmoWeapon; name: string; weapon: string; machineGun: boolean; missiles: string | undefined; carried: number; count: number };
  const kinds = new Map<string, Kind>();
  for (const w of weapons) {
    const key = w.row.kind !== "ammunition" ? ammoOfWeapon(catalog, w.row.id) : undefined;
    if (key !== undefined && !kinds.has(key)) {
      kinds.set(key, { first: w, name: w.row.name, weapon: stemOf(w.row.id), machineGun: /machine-gun$/.test(stemOf(w.row.id)), missiles: /^(lrm|srm|mml|atm)-/.exec(w.row.id)?.[1] ?? (["atm", "mg"].find((feed) => launcherFamily(w.row.id)?.feed === feed)), carried: 0, count: 1 });
    }
  }
  // How many weapons of each kind the unit mounts, for a book that asks the least of each weapon.
  const countOf = new Map<string, number>();
  for (const w of weapons) {
    const key = w.row.kind !== "ammunition" ? ammoOfWeapon(catalog, w.row.id) : undefined;
    if (key !== undefined) countOf.set(key, (countOf.get(key) ?? 0) + 1);
  }
  for (const [key, kind] of kinds) kind.count = countOf.get(key) ?? 1;
  // Each bin goes to the kind whose own ammunition it is; any other special munition waits to be shared out.
  const spare: AmmoBin[] = [];
  for (const bin of bins) {
    const own = kinds.get(ammoKey(bin.row.id));
    if (own) own.carried += bin.tons;
    else spare.push(bin);
  }
  // A book that asks the least of each weapon needs it as many times as it mounts the weapon (the Second Edition, p. 39); the later books ask it of
  // each kind of weapon, so two launchers of a class need one ton between them.
  const least = (kind: Kind) => (kind.machineGun ? rules.minimumAmmo.machineGunTons : rules.minimumAmmo.tons) * (rules.minimumAmmo.perWeapon === true ? kind.count : 1);
  const fits = (bin: EquipmentRow, kind: Kind) =>
    (kind.missiles !== undefined && (bin.feeds as readonly string[] | undefined)?.includes(kind.missiles) === true) ||
    (rules.munitionFills ?? []).some((fill) => fill.ammo.includes(stemOf(bin.id)) && fill.fills.includes(kind.weapon));
  const short = [...kinds.values()].filter((kind) => kind.carried < least(kind));
  // The most kinds that the spare bins can bring up to the least, the earlier kinds first where several choices cover as many.
  const used = spare.map(() => false);
  let best: Kind[] = [];
  const cover = (i: number, covered: Kind[]): void => {
    const kind = short[i];
    if (kind === undefined) {
      if (covered.length > best.length) best = covered;
      return;
    }
    const take = (from: number, got: number): void => {
      if (got >= least(kind) - 1e-9) return cover(i + 1, [...covered, kind]);
      for (let b = from; b < spare.length; b++) {
        const bin = spare[b];
        if (used[b] || bin === undefined || !fits(bin.row, kind)) continue;
        used[b] = true;
        take(b + 1, got + bin.tons);
        used[b] = false;
      }
    };
    take(0, kind.carried);
    cover(i + 1, covered);
  };
  cover(0, []);
  return short
    .filter((k) => !best.includes(k))
    .map((kind) => ({
      mountId: kind.first.mountId,
      message: `${kind.name}${kind.first.place} has ${kind.carried === 0 ? "no ammunition" : `only ${tons(kind.carried)} of ammunition`}; ${rules.name} asks at least ${tons(least(kind))} for each kind of weapon that uses it.`,
    }));
}

/** Master Rules, Revised p.120: the least ammunition for each kind of weapon (`ammoShortfalls`). An OmniMech base carries none yet, so it is not asked. */
function minimumAmmoCheck({ record, catalog }: CheckInput): Finding[] {
  const rules = rulesetOf(record.editionId).rules;
  if (!rules || record.omni?.isBase) return [];
  const weapons: AmmoWeapon[] = [];
  const bins: AmmoBin[] = [];
  for (const mount of record.mounts) {
    const row = rowOf(catalog, record, mount);
    if (row) weapons.push({ mountId: mount.id, row, place: mount.location ? ` in the ${locationName(mount.location)}` : "" });
    const bin = mount.equipmentId === null ? undefined : catalog.byId(mount.equipmentId);
    if (bin?.kind === "ammunition") bins.push({ row: bin, tons: typeof bin.tons === "number" ? bin.tons : 1 });
  }
  return ammoShortfalls(rules, weapons, bins, catalog).map(({ mountId, message }) => finding("minimum-ammo", "error", message, { where: { mountId }, cite: { book: rules.book, page: rules.minimumAmmo.page } }));
}

/** Master Rules, Revised pp.136, 147, 148: a unit carries at most one ECM suite, one TAG and one targeting computer. */
function onePerUnitCheck({ record }: CheckInput): Finding[] {
  const rules = rulesetOf(record.editionId).rules;
  if (!rules) return [];
  const out: Finding[] = [];
  for (const limit of rules.onePerUnit) {
    const found = record.mounts.filter((m) => limit.stems.includes(stemOf(m.equipmentId ?? "")));
    for (const extra of found.slice(1)) {
      out.push(finding("one-per-unit", "error", `${extra.name} is one ${limit.what} too many; ${rules.name} allows one to a unit.`, { where: { mountId: extra.id }, cite: { book: rules.book, page: limit.page } }));
    }
  }
  return out;
}

/**
 * A unit mounts one Supercharger (Tactical Operations: Advanced Units and Equipment, errata v7.0, p. 156, Construction Rules). The older books name no such
 * limit, so an edition with rules of its own (`Ruleset.rules`) keeps its own reading and only the current editions are held to it.
 */
function superchargerCheck({ record }: CheckInput): Finding[] {
  if (rulesetOf(record.editionId).rules) return [];
  const found = record.mounts.filter((m) => stemOf(m.equipmentId ?? "") === "supercharger");
  return found.slice(1).map((extra) => finding("supercharger", "error", `${extra.name} is one Supercharger too many; a unit may mount only one.`, { where: { mountId: extra.id }, cite: { book: "Tactical Operations: Advanced Units and Equipment", page: 156 } }));
}

/** MASC and Triple-Strength Myomer may not share a BattleMech (TechManual p.52, p.232). Either may be named by the chassis or mounted. */
function myomerCheck({ record, catalog }: CheckInput): Finding[] {
  const items = equipmentItems(record, catalog).items;
  const masc = mascOf(record, items);
  if (!(masc.named || masc.mounts.length > 0) || !tsmOf(record, items)) return [];
  return [finding("myomer", "error", "MASC and Triple-Strength Myomer cannot be on the same 'Mech; remove one of them.", { where: { mountId: masc.mounts[0]?.mount.id, field: "chassis.myomer" }, cite: MYOMER.cite })];
}

/**
 * Patchwork armor (TO:AUE p.189): only the types on the Patchwork Armor Table (and the IO:AE addendum) may be mixed, only in locations the
 * body has, and not on an OmniMech (whose armor is fixed with the base chassis, a rule this tool does not model). A note says what stealth
 * armor gives in a patchwork. The weight, slots, Battle Value and level are in the checks and sums for each.
 */
function patchworkCheck({ record, layout }: CheckInput): Finding[] {
  if (!patchworkActive(record)) return [];
  const out: Finding[] = [];
  const cite = PATCHWORK_ARMOR.cite;
  for (const [loc, type] of Object.entries(record.patchwork ?? {}) as [LocationCode, string | undefined][]) {
    if (type === undefined || type === record.chassis.armorType) continue;
    const where = { location: loc, field: "patchwork" };
    if (own(ARMOR.types, type) && patchworkSlotsFor(type, record.editionId) === undefined) {
      out.push(finding("patchwork", "error", `${partName(ARMOR, type)} armor is not on the Patchwork Armor Table, so it may not be mounted in the ${locationName(loc)}.`, { where, cite }));
    }
    if (layout.supported && !layout.locations.includes(loc)) {
      out.push(finding("patchwork", "error", `This ${record.configuration} has no ${locationName(loc)}, but a patchwork armor type is set there.`, { where, cite }));
    }
  }
  if (record.omni !== undefined) {
    out.push(finding("patchwork", "warning", "Armor is fixed with an OmniMech's base chassis; this tool does not check patchwork armor on one.", { where: { field: "patchwork" }, cite }));
  }
  if (armorTypesUsed(record).includes("stealth")) {
    out.push(finding("patchwork", "note", "Stealth armor installed as patchwork gives no stealth modifiers, and needs no Guardian ECM Suite.", { where: { field: "patchwork" }, cite }));
  }
  return out;
}

/** UMUs are mounted as jump jets are, and a unit with UMUs may mount no jump jets of any kind, though Mechanical Jump Boosters are allowed (TO:AUE printed p.104). */
function umuCheck({ record, catalog }: CheckInput): Finding[] {
  const items = equipmentItems(record, catalog).items;
  const umus = items.filter((i) => stemOf(i.row.id) === "umu");
  const jets = items.filter((i) => i.row.kind === "jump-jet" && stemOf(i.row.id) !== "umu");
  if (umus.length === 0 || jets.length === 0) return [];
  return [finding("umu", "error", `A 'Mech with UMUs may not mount jump jets of any kind; this one has ${jets.length} alongside ${umus.length} UMU${umus.length === 1 ? "" : "s"}. Mechanical Jump Boosters are allowed.`, { where: { mountId: jets[0]?.mount.id }, cite: { book: "Tactical Operations: Advanced Units and Equipment", page: 104 } })];
}

/**
 * The Actuator Enhancement System (TO:AUE printed p.90, construction rules): one to a limb, the leg kind on every leg or none, no leg kind on a
 * heavy or assault 'Mech (so no four-legged heavy or assault 'Mech has one at all), and none beside MASC, Triple-Strength Myomer or a Targeting Computer.
 */
function aesCheck({ record, catalog }: CheckInput): Finding[] {
  const aes = record.mounts.flatMap((m) => {
    const id = rowOf(catalog, record, m)?.id ?? "";
    return id.startsWith("aes-arm") || id.startsWith("aes-leg") ? [{ mount: m, leg: id.startsWith("aes-leg") }] : [];
  });
  if (aes.length === 0) return [];
  const out: Finding[] = [];
  const cite = { book: "Tactical Operations: Advanced Units and Equipment", page: 90 };
  const places = new Set<string>();
  for (const { mount } of aes) {
    if (mount.location === null) continue;
    if (places.has(mount.location)) out.push(finding("aes", "error", `The ${locationName(mount.location)} has more than one AES; the book allows one to a limb.`, { where: { mountId: mount.id, location: mount.location }, cite }));
    places.add(mount.location);
  }
  const legs = (Object.keys(configurationOf(record.configuration)?.size ?? {}) as LocationCode[]).filter((loc) => ["LL", "RL", "CL", "FLL", "FRL", "MLL", "MRL", "RLL", "RRL"].includes(loc));
  const legAes = aes.filter((a) => a.leg);
  if (legAes.length > 0) {
    const bare = legs.filter((loc) => !legAes.some((a) => a.mount.location === loc));
    if (bare.length > 0) out.push(finding("aes", "error", `A leg AES must be on every leg; the ${bare.map(locationName).join(", ")} ${bare.length === 1 ? "has" : "have"} none.`, { where: { location: bare[0] }, cite }));
    if (record.tons >= 60) out.push(finding("aes", "error", `A heavy or assault 'Mech (60 tons and up) cannot mount a leg AES; this one is ${tons(record.tons)}.`, { where: { mountId: legAes[0]?.mount.id }, cite }));
  }
  const items = equipmentItems(record, catalog).items;
  const clash = [mascOf(record, items).mounts.length > 0 ? "MASC" : "", tsmOf(record, items) !== undefined ? "Triple-Strength Myomer" : "", items.some((i) => stemOf(i.row.id) === "targeting-computer") ? "a Targeting Computer" : "", items.some((i) => stemOf(i.row.id) === "industrial-tsm") ? "Industrial Triple-Strength Myomer" : ""].filter(Boolean);
  if (clash.length > 0) out.push(finding("aes", "error", `AES is incompatible with ${clash.join(" and ")}, which this 'Mech also has.`, { where: { mountId: aes[0]?.mount.id }, cite }));
  return out;
}

/** Stealth armor needs a Guardian ECM Suite on the same 'Mech (TechManual p.56 table note, p.213). A prototype Guardian counts. */
function stealthCheck({ record }: CheckInput): Finding[] {
  // Stealth armor installed as patchwork gives no stealth modifiers (TO:AUE p.189), so it asks for no ECM Suite either.
  if (record.chassis.armorType !== "stealth" || patchworkActive(record) || record.mounts.some((m) => GUARDIAN.test(m.equipmentId ?? ""))) return [];
  return [finding("stealth", "error", "Stealth armor needs a Guardian ECM Suite (or an Angel ECM Suite or Watchdog CEWS, which work in its place) on the same 'Mech, and none is mounted.", { where: { field: "chassis.armorType" }, cite: tm(STEALTH_ECM_PAGE) })];
}

/** Clan CASE belongs to a Clan internal structure, where it is automatic (TechManual p.210), or to a FrankenMech on Clan parts. An explicit Clan CASE
 * on an Inner Sphere structure is reported; the picker hides it, but a record that already has one keeps it. A Clan engine alone grants nothing. */
function clanCaseCheck({ record }: CheckInput): Finding[] {
  if (clanCaseAllowed(record)) return [];
  return record.mounts
    .filter((m) => CLAN_CASE_IDS.includes(m.equipmentId ?? ""))
    .map((m) => finding("clan-case", "error", "Clan CASE belongs only to a Clan internal structure, where it is automatic; this 'Mech's structure is not Clan, so the mount is not allowed.", { where: { mountId: m.id, ...(m.location ? { location: m.location } : {}) }, cite: tm(210) }));
}

/** The FrankenMech option (Campaign Operations p.213): what the page asks of a 'Mech built from donor parts, beyond the construction checks
 * every 'Mech gets. The engine, gyro, cockpit and armor limits are the ordinary checks reading the FrankenMech's own figures (walkMP, structurePoints,
 * weights). Where the page asks for one heat sink type, the owner ruled otherwise (2026-11-25): the kinds may mix, so the heat sink check says yes. */
function frankenCheck({ record, catalog }: CheckInput): Finding[] {
  const franken = record.frankenmech;
  if (!franken) return [];
  const cite = FRANKENMECH.cite;
  const out: Finding[] = [];
  const say = (level: Finding["level"], message: string, where: Finding["where"] = { field: "frankenmech" }) => out.push(finding("frankenmech", level, message, { where, cite }));
  if (record.omni || record.unitType === "omnimech") say("error", "An OmniMech cannot be a FrankenMech: its Omni parts lose their benefits and cannot be reconfigured. Build it as a BattleMech or IndustrialMech instead.", { field: "unitType" });
  const points = structurePoints(record);
  const locations = Object.keys(points) as LocationCode[];
  if (isPositive(record.tons) && locations.length !== FRANKENMECH.locationCount) {
    say("error", `The FrankenMech rules are written for ${FRANKENMECH.locationCount} body locations; a ${record.configuration} has ${locations.length || "none we know"}.`, { field: "configuration" });
  }
  for (const [loc, donor] of Object.entries(franken.donors ?? {}) as [LocationCode, number][]) {
    if (loc !== "CT" && !Object.hasOwn(INTERNAL_STRUCTURE.rows, donor)) say("error", `The ${locationName(loc)} donor weighs ${num(donor)} tons, which is not a 'Mech tonnage in the structure table.`, { location: loc, field: "frankenmech" });
  }
  // Legs come from a 'Mech of the same tonnage or heavier; mismatched legs cost piloting (a lower arm or foreleg is not a leg, so only LL, RL and the rest of the leg locations count).
  const legs = locations.filter((loc) => !["HD", "CT", "LT", "RT", "LA", "RA"].includes(loc));
  for (const loc of legs) {
    const donor = donorTons(record, loc);
    if (donor < record.tons) say("error", `The ${locationName(loc)} comes from a ${donor}-ton donor; a FrankenMech of ${record.tons} tons needs legs from a 'Mech of ${record.tons} tons or more.`, { location: loc, field: "frankenmech" });
  }
  if (legs.length > 0) {
    const mixedTons = new Set(legs.map((loc) => donorTons(record, loc))).size > 1;
    const { notOneMech, differentTonnage } = FRANKENMECH.legPiloting;
    say("note", mixedTons ? `The legs come from different tonnages: +${differentTonnage} on Piloting Skill Rolls.` : `Legs not all from one 'Mech: +${notOneMech} on Piloting Skill Rolls; legs of different tonnages: +${differentTonnage}.`);
  }
  // Myomers cannot be mixed, and a MASC means standard myomer.
  if (mascOf(record, equipmentItems(record, catalog).items).mounts.length > 0 && record.chassis.myomer !== "standard") {
    say("error", "A FrankenMech with MASC installed may use only standard myomer.", { field: "chassis.myomer" });
  }
  return out;
}

// Arm checks (hatchet, sword and the industrial tools): the printed page for each item's construction rules (TechManual).
const BLADE_PAGES: Record<string, number> = { hatchet: 220, sword: 237 };
const RETRACTABLE_BLADE = "retractable-blade";
const TOOL_PAGES: Record<string, number> = {
  backhoe: 241,
  chainsaw: 242,
  combine: 243,
  "dual-saw": 243,
  "heavy-duty-pile-driver": 244,
  "mining-drill": 246,
  "rock-cutter": 247,
  "salvage-arm": 248,
  "spot-welder": 248,
  "wrecking-ball": 249,
};
// The tools one location may hold only one kind of (the spot welder is the one tool the pages leave out of that list).
const isExclusiveTool = (row: EquipmentRow) => row.armRemoves !== undefined && stemOf(row.id) !== "spot-welder";

/**
 * Hatchets, swords and the industrial tools in a location (TechManual pp.220, 237, 241-248): a blade only in an arm with the lower arm and
 * hand actuators in place, one of each kind per arm; a tool that replaces the hand (the pile driver, the lower arm too) only once those
 * actuators are removed, one of each kind per location, and no two different tools in one location (the salvage arm excludes all of them).
 */
function armCheck({ record, catalog }: CheckInput): Finding[] {
  const out: Finding[] = [];
  const rules = rulesetOf(record.editionId).rules;
  const byPlace = new Map<LocationCode, { mount: Mount; row: EquipmentRow; stem: string }[]>();
  for (const mount of record.mounts) {
    const row = rowOf(catalog, record, mount);
    if (!row || !mount.location) continue;
    const stem = stemOf(row.id);
    if (!own(BLADE_PAGES, stem) && row.armRemoves === undefined && stem !== RETRACTABLE_BLADE) continue;
    byPlace.set(mount.location, [...(byPlace.get(mount.location) ?? []), { mount, row, stem }]);
  }
  for (const [location, items] of byPlace) {
    const arm = location === "LA" || location === "RA";
    const has = { ...ARM_FULL, ...(arm ? armsOf(record)?.[location] : undefined) };
    const place = locationName(location);
    const seen = new Map<string, number>();
    // A superheavy 'Mech may mount up to two items of industrial equipment per location (IO:AE printed p.157).
    const most = superheavyOf(record) ? 2 : 1;
    for (const { mount, row, stem } of items) {
      const where = { location, mountId: mount.id };
      // Retractable Blade (TechManual errata v8.0, p. 237, the Construction Rules paragraph added there): arms only, and the arm needs its shoulder, upper arm and lower arm actuators; the hand is
      // not asked for. The app keeps the lower arm and the hand only, so the lower arm is what it can warn about. The older books print no such paragraph: only the current editions are held to it.
      if (stem === RETRACTABLE_BLADE) {
        if (rules) continue;
        if (!arm) out.push(finding("arms", "error", `${mount.name} may only be mounted in a 'Mech's arms.`, { where, cite: tm(237) }));
        else if (!has.lowerArm) out.push(finding("arms", "warning", `${mount.name} in the ${place} needs the arm's shoulder, upper arm and lower arm actuators; the lower arm actuator is removed.`, { where, cite: tm(237) }));
        continue;
      }
      const blade = own(BLADE_PAGES, stem);
      // Master Rules, Revised names the hand actuator alone for a hatchet or a sword (pp. 138, 147); a hand cannot stay without the lower arm.
      const bladePage = rules && own(rules.bladePages, stem) ? rules.bladePages[stem] : undefined;
      const cite = rules && bladePage !== undefined ? { book: rules.book, page: bladePage } : tm((blade ? BLADE_PAGES[stem] : TOOL_PAGES[stem]) ?? PAGE.techBase);
      if (blade && arm && rules && bladePage !== undefined) {
        if (!has.hand) out.push(finding("arms", "error", `${mount.name} in the ${place} needs the hand actuator in place; ${rules.name} asks that of a ${row.name.toLowerCase()}.`, { where, cite }));
      } else if (blade && arm && !(has.lowerArm && has.hand)) {
        out.push(finding("arms", "error", `${mount.name} in the ${place} needs the full set of arm actuators, with the lower arm and the hand in place.`, { where, cite }));
      }
      if (row.armRemoves !== undefined && arm) {
        if (row.armRemoves === "lower-arm" && (has.lowerArm || has.hand)) {
          out.push(finding("arms", "error", `${mount.name} in the ${place} replaces the lower arm and the hand; remove both actuators from that arm first.`, { where, cite }));
        } else if (row.armRemoves === "hand" && has.hand) {
          out.push(finding("arms", "error", `${mount.name} in the ${place} replaces the hand; remove the hand actuator from that arm first.`, { where, cite }));
        }
      }
      if ((seen.get(stem) ?? 0) >= most) {
        out.push(finding("arms", "error", `The ${place} holds more than ${most === 1 ? "one" : "two"} ${row.name}; the book allows ${most === 1 ? "one" : "two"} of each kind per ${arm ? "arm" : "location"}${most === 1 ? "" : " on a superheavy 'Mech"}.`, { where, cite }));
      }
      seen.set(stem, (seen.get(stem) ?? 0) + 1);
    }
    const kinds = [...new Set(items.filter((i) => isExclusiveTool(i.row)).map((i) => i.stem))];
    if (kinds.length > 1) {
      const names = items.filter((i) => isExclusiveTool(i.row)).map((i) => i.row.name);
      const second = items.find((i) => isExclusiveTool(i.row) && i.stem !== kinds[0]);
      out.push(
        finding("arms", "error", `The ${place} holds ${[...new Set(names)].join(" and ")}; one location may hold only one kind of industrial tool, and the salvage arm excludes all the others.`, {
          where: { location, mountId: second?.mount.id },
          cite: tm(TOOL_PAGES[kinds[1] ?? ""] ?? PAGE.techBase),
        }),
      );
    }
  }
  return out;
}

// Pairing and count limits that no single mount shows: C3 with C3i (p.209), the lift hoist's two (p.245), the extended fuel tank's engine
// (p.244) and the heavy Gauss rifle's engine (p.219).
const C3_STANDARD = /^c3-computer-(master|slave)-/;
const HEAVY_GAUSS = /^heavy-gauss-rifle-/;
const FUEL_BURNING = ["ice", "fuel-cell"];
const MAX_LIFT_HOISTS = 2;

function pairingCheck({ record, catalog }: CheckInput): Finding[] {
  const out: Finding[] = [];
  const rows = record.mounts.map((mount) => ({ mount, row: rowOf(catalog, record, mount) }));
  const standard = rows.find((r) => C3_STANDARD.test(r.mount.equipmentId ?? ""));
  const improved = rows.find((r) => stemOf(r.mount.equipmentId ?? "") === "improved-c3-computer");
  if (standard && improved) {
    out.push(finding("pairing", "error", `${standard.mount.name} and ${improved.mount.name} cannot share a unit; C3 and C3i are incompatible networks.`, { where: { mountId: improved.mount.id }, cite: tm(209) }));
  }
  const hoists = rows.filter((r) => stemOf(r.mount.equipmentId ?? "") === "lift-hoist");
  if (hoists.length > MAX_LIFT_HOISTS) {
    out.push(finding("pairing", "error", `${hoists.length} lift hoists are mounted; a 'Mech may carry at most ${MAX_LIFT_HOISTS}.`, { where: { mountId: hoists[MAX_LIFT_HOISTS]?.mount.id }, cite: tm(245) }));
  }
  const engine = record.chassis.engine.type;
  const gauss = rows.find((r) => HEAVY_GAUSS.test(r.mount.equipmentId ?? ""));
  if (gauss && FUEL_BURNING.includes(engine)) {
    out.push(finding("pairing", "error", `${gauss.mount.name} needs a fusion or fission engine; the ${partName(ENGINE_TYPES, engine)} engine does not qualify.`, { where: { mountId: gauss.mount.id }, cite: tm(219) }));
  }
  const tank = rows.find((r) => stemOf(r.mount.equipmentId ?? "") === "extended-fuel-tank");
  if (tank && !FUEL_BURNING.includes(engine)) {
    out.push(finding("pairing", "error", `${tank.mount.name} is for an internal combustion or fuel cell engine; the ${partName(ENGINE_TYPES, engine)} engine does not use one.`, { where: { mountId: tank.mount.id }, cite: tm(244) }));
  }
  return out;
}

// Split weapons (TechManual p.57, with errata v8.0 restating it): a ranged weapon of 8 or more slots may lie over two adjacent locations,
// never a leg. Which items may split at all is each row's `splittable`, from its own entry: among autocannons only the AC/20, LB 20-X AC
// and Ultra AC/20 (p.208); the heavy Gauss rifle only between a side torso and the center torso, which its torso-only `locations` and the
// adjacency below give together (p.219). Adjacent here means an arm and its side torso, or a side torso and the center torso; the head is
// not counted, as no rule names it. An IndustrialMech's own Step 5 (p.74), which the errata leave as printed, names only the AC/20, Ultra
// AC/20, LB 20-X AC and heavy Gauss rifle (conflict 59).
const SPLIT_MIN_SLOTS = 8;
const AUTOCANNON = /(^|-)ac-/;
const INDUSTRIAL_SPLITS = ["ac-20", "ultra-ac-20", "lb-20-x-ac", "heavy-gauss-rifle"];

function splitCheck({ record, catalog }: CheckInput): Finding[] {
  const out: Finding[] = [];
  for (const mount of record.mounts) {
    if (mount.split === undefined) continue;
    // Conversion gear on a tripod vehicle is one item in one slot of each of the three legs (our fan-made class rule).
    if (mount.equipmentId === "conversion-gear-is" && record.configuration === "tripod") continue;
    const split = splitOf(mount);
    const where = { location: mount.location ?? undefined, mountId: mount.id };
    const taken = slotsTaken(mount, record, catalog.factsOf);
    if (!split || split.slots >= taken) {
      out.push(finding("split", "error", `${mount.name} is recorded as split, but the part named for a second location is not a usable place and count of slots for an item of ${num(taken)} slots; it is laid out as unsplit.`, { where, cite: tm(57) }));
      continue;
    }
    const row = rowOf(catalog, record, mount);
    const maySplit = row !== undefined && maySplitRow(row, rulesetOf(record.editionId).rules);
    if (taken < SPLIT_MIN_SLOTS) {
      out.push(finding("split", "error", `${mount.name} takes ${num(taken)} slots; only a ranged weapon of ${SPLIT_MIN_SLOTS} or more slots may be split between two locations.`, { where, cite: tm(57) }));
    } else if (row && !maySplit) {
      const autocannon = AUTOCANNON.test(row.id);
      out.push(
        finding("split", "error", `${mount.name} may not be split between locations${autocannon ? "; among autocannons only the AC/20, LB 20-X AC and Ultra AC/20 may" : ""}.`, {
          where,
          cite: autocannon ? tm(208) : tm(57),
        }),
      );
    } else if (row && industrialRulesOf(record) && !INDUSTRIAL_SPLITS.includes(stemOf(row.id))) {
      out.push(finding("split", "error", `${mount.name} may not be split on an IndustrialMech; only the AC/20, Ultra AC/20, LB 20-X AC and heavy Gauss rifle may.`, { where, cite: tm(74) }));
    }
    const isLeg = (loc: LocationCode | null) => loc !== null && !["HD", "CT", "LT", "RT", "LA", "RA"].includes(loc);
    const more = spreadOf(mount);
    const leg = [mount.location, split.location, ...more.map((p) => p.location)].find(isLeg);
    if (more.length > 0) {
      const places = [mount.location, split.location, ...more.map((p) => p.location)].flatMap((loc) => (loc ? [locationName(loc)] : []));
      out.push(finding("split", "error", `${mount.name} is laid over ${num(places.length)} locations (${places.join(", ")}); a split weapon lies in two adjacent locations.`, { where, cite: tm(57) }));
    } else if (leg) {
      out.push(finding("split", "error", `${mount.name} is split into the ${locationName(leg)}; a split weapon may not go in a leg.`, { where, cite: tm(57) }));
    } else if (!canSplitBetween(mount.location, split.location)) {
      const first = mount.location ? `the ${locationName(mount.location)}` : "no location";
      out.push(
        finding("split", "error", `${mount.name} is split between ${first} and the ${locationName(split.location)}, which are not adjacent; a split weapon lies in an arm and its side torso, or a side torso and the center torso.`, {
          where,
          cite: tm(57),
        }),
      );
    }
  }
  return out;
}

/** The superheavy 'Mech construction changes (Interstellar Operations: Alternate Eras, printed pp.153-157): Inner Sphere, the three body types, no
 * jump equipment or speed and strength enhancements, the parts its rules name, and its own years. The weight limits are in the weight check, the
 * cockpit in the configuration check, the half-size slots and the structure table in mech.ts. */
function superheavyCheck({ record, catalog }: CheckInput): Finding[] {
  if (!superheavyOf(record)) return [];
  const out: Finding[] = [];
  const type = mechTypeOf(record);
  const industrial = type.industrial !== undefined;
  const add = (level: Finding["level"], message: string, where?: Finding["where"], cite: Cite = SUPERHEAVY.cite) => out.push(finding("superheavy", level, message, { where, cite }));
  if (type.superheavy !== true) add("error", `${aOrAn(type.label)} cannot be a superheavy 'Mech; this one weighs ${num(record.tons)} tons.`, { field: "tons" }, SUPERHEAVY.levelCite);
  if (record.techBase !== "inner-sphere") add("error", "Superheavy 'Mechs use Inner Sphere technology only; the Clans do not build them.", { field: "techBase" }, SUPERHEAVY.cite);
  if (record.configuration !== "biped" && record.configuration !== "quad" && record.configuration !== "tripod") {
    add("error", `A superheavy 'Mech is a biped, a quad or a tripod; the ${record.configuration} configuration is not allowed.`, { field: "configuration" }, SUPERHEAVY.cite);
  }
  if (industrial && (record.omni || record.unitType === "omnimech")) add("error", "A superheavy IndustrialMech may not be an OmniMech.", { field: "unitType" }, SUPERHEAVY.cite);
  const allowed = SUPERHEAVY.parts[industrial ? "industrialmech" : "mech"];
  const parts: [string, { types: Record<string, { name: string }> }, string, string[] | undefined, string][] = [
    ["structure", STRUCTURE_TYPES, record.chassis.structure, allowed.structure, "chassis.structure"],
    ["engine", ENGINE_TYPES, record.chassis.engine.type, allowed.engine, "chassis.engine"],
    ["gyro", GYROS, record.chassis.gyro, allowed.gyro, "chassis.gyro"],
    ["myomer", MYOMER, record.chassis.myomer, allowed.myomer, "chassis.myomer"],
  ];
  const kind = industrial ? "IndustrialMech" : "BattleMech";
  for (const [what, table, key, keys, field] of parts) {
    if (!keys || !own(table.types, key) || keys.includes(key)) continue;
    const reason: Record<string, string> = {
      structure: "its structure is a superheavy kind",
      engine: "only fusion engines have the power to move one",
      gyro: "every superheavy 'Mech needs the superheavy gyro",
      myomer: "a machine this big cannot use MASC, Triple-Strength Myomer or any other speed or strength booster",
    };
    add("error", `${partName(table, key)} ${what} is not allowed on a superheavy ${kind}; ${reason[what]}. It may use ${keys.map((k) => partName(table, k)).join(", ")}.`, { field });
  }
  for (const mount of record.mounts) {
    const row = rowOf(catalog, record, mount);
    if (!row) continue;
    const stem = stemOf(row.id);
    const where = { mountId: mount.id, location: mount.location ?? undefined };
    const bar = SUPERHEAVY.barred.find((b) => b.stems.includes(stem));
    if (bar) add("error", `${mount.name} cannot be mounted on a superheavy 'Mech: ${bar.why}.`, where);
    else if (SUPERHEAVY.noEffect.stems.includes(stem)) add("warning", `${mount.name} has no effect on a superheavy 'Mech: ${SUPERHEAVY.noEffect.why}.`, where);
    else if (stem === "cockpit-command-console" && (record.configuration === "tripod" || industrial)) {
      add("error", `${mount.name} cannot be mounted on a superheavy ${record.configuration === "tripod" ? "tripod" : "IndustrialMech"}; ${record.configuration === "tripod" ? "its cockpit already does the console's work" : "only a superheavy BattleMech may"}.`, where);
    }
  }
  const phase = superheavyPhase(record);
  if (phase === null) {
    const when = record.year !== null ? String(record.year) : `the ${eraOfRecord(record)?.name ?? "chosen"} era`;
    const dates = superheavyDates(record);
    add("error", `A superheavy ${kind} is not available in ${when}; ${datesText(dates.prototypeYear, dates.availability[0]?.from).toLowerCase()}.`, { field: "tons" }, SUPERHEAVY.datesCite);
  }
  return out;
}

/**
 * The Primitive 'Mech construction changes (Interstellar Operations: Alternate Eras, printed pp.115-118): Inner Sphere, a biped or quad, the parts the type's rules
 * list, jump jets only from their prototype year and only on a fusion or fission engine, no improved jets, boosters or speed and strength enhancements, and equipment
 * introduced by 2500, the last two not for RetroTech (one built after 2520). The engine rating's rise is in `engineRatingOf`; the armor, cockpit and structure weights and prices are the standard ones.
 */
function primitiveCheck({ record, catalog }: CheckInput): Finding[] {
  const rules = primitiveRulesOf(record);
  if (!rules) return [];
  const out: Finding[] = [];
  const type = mechTypeOf(record);
  const add = (level: Finding["level"], message: string, where?: Finding["where"], cite: Cite = rules.cite) => out.push(finding("primitive", level, message, { where, cite }));
  if (!primitiveBaseAllowed(record)) add("error", `A ${type.label} is Inner Sphere; a ${techBaseName(record.techBase).toLowerCase()} technology 'Mech is not allowed${record.techBase === "mixed" ? `, but for RetroTech built after ${rules.clanWeapons.after} to carry Clan weapons` : ""}.`, { field: "techBase" });
  if (!rules.configurations.includes(record.configuration)) add("error", `A ${type.label} is a biped or a quad; the ${record.configuration} configuration is not allowed.`, { field: "configuration" });
  if (record.omni || record.unitType === "omnimech") add("error", `A ${type.label} cannot be an OmniMech.`, { field: "unitType" });
  const { chassis } = record;
  const parts: [string, { types: Record<string, { name: string }> }, string, string[], string][] = [
    ["structure", STRUCTURE_TYPES, chassis.structure, rules.parts.structure, "chassis.structure"],
    ["engine", ENGINE_TYPES, chassis.engine.type, rules.parts.engine, "chassis.engine"],
    ["gyro", GYROS, chassis.gyro, rules.parts.gyro, "chassis.gyro"],
    ["cockpit", COCKPITS, chassis.cockpit, rules.parts.cockpit, "chassis.cockpit"],
    ["heat sink", HEAT_SINKS, chassis.heatSinks.type, rules.parts.heatSink, "chassis.heatSinks"],
    ["myomer", MYOMER, chassis.myomer, rules.parts.myomer, "chassis.myomer"],
    ["armor", ARMOR, chassis.armorType, rules.parts.armor, "chassis.armorType"],
  ];
  for (const group of chassis.heatSinks.extra ?? []) parts.push(["heat sink", HEAT_SINKS, group.type, rules.parts.heatSink, "chassis.heatSinks"]);
  for (const [what, table, key, allowed, field] of parts) {
    if (own(table.types, key) && !allowed.includes(key)) {
      add("error", `${partName(table, key)} ${what} is not allowed on a ${type.label}; it may use ${allowed.map((k) => partName(table, k)).join(", ")}.`, { field }, rules.restrictedCite);
    }
  }
  const jets = record.mounts.filter((m) => rowOf(catalog, record, m)?.kind === "jump-jet");
  // The prototype jump jet is introduced in 2464 and the standard one produced from 2471 (IO:AE printed p.114), so a Primitive 'Mech may jump from 2464, on the staged
  // dates the jump jet row carries. The Mackie example (p.117) says jump jets do not appear "even in prototype form" until 2471; the rule text and p.114 stand (conflict 122).
  if (jets.length > 0 && record.year !== null && record.year < rules.jumpFrom) {
    add("error", `A Primitive 'Mech cannot jump before ${rules.jumpFrom}, when the prototype jump jet appears; this one is dated ${record.year}.`, { field: "year" }, IO_PRIMITIVE_JUMP);
  }
  if (jets.length > 0 && own(ENGINE_TYPES.types, chassis.engine.type) && !rules.jumpEngines.includes(chassis.engine.type)) {
    add("error", `A Primitive 'Mech may mount jump jets only with a fusion or fission engine; this one has ${partName(ENGINE_TYPES, chassis.engine.type)}.`, { field: "chassis.engine" });
  }
  // RetroTech takes weapons, equipment and jump jets of any era, of Clan make the weapons and their accessories alone (IO:AE p.116).
  if (isRetroTech(record)) {
    for (const mount of record.mounts) {
      const row = rowOf(catalog, record, mount);
      if (row && clanTooAdvanced(record, row)) add("error", `${mount.name} is too advanced for a RetroTech 'Mech, which takes no Clan equipment other than weapons, their ammunition, Artemis and targeting computers.`, { mountId: mount.id, location: mount.location ?? undefined }, rules.restrictedCite);
    }
    return out;
  }
  for (const mount of record.mounts) {
    const row = rowOf(catalog, record, mount);
    if (!row) continue;
    const where = { mountId: mount.id, location: mount.location ?? undefined };
    if (rules.barredStems.includes(stemOf(row.id))) {
      add("error", `${mount.name} cannot be mounted on a Primitive 'Mech; improved jump jets, jump boosters and speed or strength enhancements do not work with primitive technology.`, where, rules.restrictedCite);
      continue;
    }
    const first = row.availability.length === 0 ? undefined : Math.min(...row.availability.map((s) => s.from));
    if (first !== undefined && first > rules.equipmentUntil) {
      add("error", `${mount.name} was introduced in ${first}; a Primitive 'Mech may mount only equipment introduced by ${rules.equipmentUntil}.`, where, rules.equipmentCite);
    }
  }
  return out;
}
const IO_PRIMITIVE_JUMP: Cite = { book: "Interstellar Operations: Alternate Eras", page: 114 };

/**
 * The QuadVee construction rules (Interstellar Operations: Alternate Eras, printed p.128): Clan technology only, and tracks or wheels (one kind) in each of
 * the four legs, the unit's way of moving in vehicle mode. The conversion equipment's weight and slots are in weights() and the configuration's fixed
 * layout; the 4-ton cockpit is the configuration check's. Wheels are for a QuadVee alone.
 */
function quadveeCheck({ record, catalog }: CheckInput): Finding[] {
  const out: Finding[] = [];
  const cite = { book: "Interstellar Operations: Alternate Eras", page: 128 };
  const add = (message: string, where?: Finding["where"]) => out.push(finding("quadvee", "error", message, { where, cite }));
  const movers = record.mounts.flatMap((m) => {
    const stem = stemOf(rowOf(catalog, record, m)?.id ?? "");
    return stem === "tracks" || stem === "wheels" ? [{ mount: m, stem }] : [];
  });
  if (record.configuration !== "quadvee") {
    for (const { mount, stem } of movers) if (stem === "wheels") add(`${mount.name} are for a QuadVee; this is not one.`, { mountId: mount.id });
    return out;
  }
  if (record.techBase !== "clan") add("A QuadVee uses Clan technology only.", { field: "techBase" });
  const kinds = new Set(movers.map((m) => m.stem));
  if (kinds.size > 1) add("A QuadVee has tracks or wheels, not both.", { field: "configuration" });
  const legs: LocationCode[] = ["FLL", "FRL", "RLL", "RRL"];
  const missing = legs.filter((leg) => !movers.some((m) => m.mount.location === leg));
  if (movers.length !== 4 || missing.length > 0) {
    const placed = movers.length > 0 && movers.every((m) => m.mount.location !== null);
    if (movers.length === 0 || placed || movers.length < 4) add(`A QuadVee needs tracks or wheels in each of its four legs; this one has ${movers.length}${placed && missing.length > 0 ? `, and none in the ${missing.map((l) => locationName(l)).join(", ")}` : ""}.`, { field: "configuration" });
  }
  return out;
}

/**
 * The special rules printed for four-legged walkers where a book prints them (Battledroids: the Crabgunner kit box back, `EditionRules.quad`): such a walker
 * may do no jumping, so it may mount no jump jet. The rest of the rules (arm hits count as leg hits, no punching, the Falling and Standing bonus) are play
 * rules the sheet prints and no construction check reads. Nothing else is checked: the back prints no construction rule for the body.
 */
function quadRulesCheck({ record, catalog }: CheckInput): Finding[] {
  const quad = rulesetOf(record.editionId).rules?.quad;
  if (quad === undefined || record.configuration !== "quad") return [];
  const cite = quad.cite;
  return record.mounts
    .filter((m) => rowOf(catalog, record, m)?.kind === "jump-jet")
    .map((m) => finding("quad-rules", "error", `${m.name}: a four-legged walker may do no jumping, so it may mount no jump jet.`, { where: { mountId: m.id }, cite }));
}

export const CHECKS: Check[] = [
  { id: "weight", editions: "all", run: weightCheck },
  { id: "slots", editions: "all", run: slotsCheck },
  { id: "armor", editions: "all", run: armorCheck },
  { id: "engine", editions: "all", run: engineCheck },
  { id: "heat-sinks", editions: "all", run: heatSinkCheck },
  { id: "jump", editions: "all", run: jumpCheck },
  { id: "placement", editions: "all", run: placementCheck },
  { id: "availability", editions: "all", run: availabilityCheck },
  { id: "level", editions: "all", run: levelCheck },
  { id: "configuration", editions: "all", run: configurationCheck },
  { id: "unit-type", editions: "all", run: unitTypeCheck },
  { id: "unmatched", editions: "all", run: unmatchedCheck },
  { id: "parts", editions: "all", run: partsCheck },
  { id: "era", editions: "all", run: eraCheck },
  { id: "shields", editions: "all", run: shieldCheck },
  { id: "lam", editions: "all", run: lamCheck },
  { id: "superheavy", editions: "all", run: superheavyCheck },
  { id: "primitive", editions: "all", run: primitiveCheck },
  { id: "quadvee", editions: "all", run: quadveeCheck },
  { id: "quad-rules", editions: "all", run: quadRulesCheck },
  { id: "unsupported", editions: "all", run: unsupportedCheck },
  { id: "omni", editions: "all", run: omniCheck },
  { id: "power-pack", editions: "all", run: ({ record }) => powerPackFindings(record) },
  { id: "frankenmech", editions: "all", run: frankenCheck },
  { id: "arms", editions: "all", run: armCheck },
  { id: "pairing", editions: "all", run: pairingCheck },
  { id: "artemis", editions: "all", run: artemisCheck },
  { id: "myomer", editions: "all", run: myomerCheck },
  { id: "supercharger", editions: "all", run: superchargerCheck },
  { id: "stealth", editions: "all", run: stealthCheck },
  { id: "patchwork", editions: "all", run: patchworkCheck },
  { id: "aes", editions: "all", run: aesCheck },
  { id: "umu", editions: "all", run: umuCheck },
  { id: "clan-case", editions: "all", run: clanCaseCheck },
  { id: "split", editions: "all", run: splitCheck },
  { id: "quirks", editions: "all", run: ({ record, catalog }) => quirkFindings(mechQuirkSubject(record, catalog)) },
];

/** The Level Three construction options of a 'Mech (Maximum Tech pp. 62-65): the low-tech internal combustion engine, the utility 'Mech's cargo and critical hit table, the armless 'Mech, the critical space limits, the turrets and armored components. */
function optionFindings(record: MechRecord, layout: Layout, catalog: Catalog, rules: NonNullable<EditionRules["levelThree"]>): Finding[] {
  const out: Finding[] = [];
  const book = rules.book;
  const o = rules.options;
  const at = (page: number) => ({ book, page });
  const stemsOf = (m: Mount) => stemOf(m.equipmentId ?? "");
  const rowOfMount = (m: Mount) => (m.equipmentId === null ? undefined : catalog.rowFor(m.equipmentId, record.editionId));
  // The low-tech internal combustion 'Mech (p. 64): not a Clan 'Mech, no jump jets (the mechanical booster is allowed), no cargo bay.
  const iceEngine = own(ENGINE_TYPES.types, record.chassis.engine.type) && ENGINE_TYPES.types[record.chassis.engine.type]?.iceMech === true;
  if (iceEngine) {
    if (record.techBase !== "inner-sphere") out.push(finding("level-three", "error", "Clan technology does not put an internal combustion engine in a BattleMech.", { where: { field: "chassis.engine" }, cite: at(o.ice.page) }));
    const jets = record.mounts.find((m) => o.ice.barred.includes(stemsOf(m)));
    if (jets) out.push(finding("level-three", "error", "A BattleMech with an internal combustion engine may not use jump jets; a mechanical jump booster is allowed.", { where: { mountId: jets.id }, cite: at(o.ice.page) }));
  }
  // The utility 'Mech (pp. 64-65): cargo bays are its alone, and the critical hit table is read with 2 added.
  const utility = record.levelThree?.utility === true;
  for (const m of record.mounts) {
    if (!o.utility.cargoStems.includes(stemsOf(m))) continue;
    if (!utility) out.push(finding("level-three", "error", `${m.name} is for a utility 'Mech; this 'Mech is not one.`, { where: { mountId: m.id }, cite: at(o.utility.page) }));
    else if (iceEngine) out.push(finding("level-three", "error", `${m.name} is not for a BattleMech with an internal combustion engine.`, { where: { mountId: m.id }, cite: at(o.utility.page) }));
  }
  if (utility) out.push(finding("level-three", "note", `Utility 'Mech: the critical hit table is read with ${String(o.utility.criticalTableAdds)} added, a result of 13 counting as 12; on a 14 the head or a limb is blown off, and 4 critical hit locations are rolled.`, { cite: at(o.utility.page) }));
  // A hand-held weapon is carried by the rules for BattleMech lifting capabilities (p. 79; Master Rules p. 77): it may weigh up to a tenth of the 'Mech's tonnage.
  for (const m of record.mounts) {
    if (m.equipmentId === null || stemOf(m.equipmentId) !== o.handHeld.stem) continue;
    const weighs = catalog.factsOf(m, record)?.tons;
    const most = record.tons * o.handHeld.liftShare;
    const ownBook = rulesetOf(record.editionId).rules?.book;
    if (weighs !== undefined && ownBook !== undefined && weighs > most) out.push(finding("level-three", "error", `A 'Mech lifts at most ${num(most)} t (a tenth of its tonnage); the hand-held weapon weighs ${num(weighs)} t.`, { where: { mountId: m.id }, cite: { book: ownBook, page: o.handHeld.liftPage } }));
  }
  // The armless 'Mech (p. 62): no arm armor or equipment.
  if (record.levelThree?.armless === true) {
    for (const arm of ["LA", "RA"] as const) {
      const armor = record.armor[arm];
      if (armor && armor.front + (armor.rear ?? 0) > 0) out.push(finding("level-three", "error", `An armless 'Mech has no ${locationName(arm).toLowerCase()} armor.`, { where: { location: arm }, cite: at(o.armless.page) }));
    }
    const held = record.mounts.find((m) => m.location === "LA" || m.location === "RA");
    if (held) out.push(finding("level-three", "error", `An armless 'Mech has no arm to carry ${held.name}.`, { where: { mountId: held.id }, cite: at(o.armless.page) }));
  }
  // The Critical Space Limits Table (p. 63): the slots marked off at the bottom of a location.
  if (record.levelThree?.limits === true && layout.supported) {
    const row = o.limits.rows.find((r) => record.tons <= r.maxTons);
    for (const m of record.mounts) {
      const marked = m.location === null || m.slot === null ? 0 : (row?.slots[m.location] ?? 0);
      const size = m.location === null ? 0 : (layout.slots[m.location]?.length ?? 0);
      if (marked > 0 && m.slot !== null && m.slot + slotsTaken(m, record, catalog.factsOf) > size - marked) out.push(finding("level-three", "error", `${m.name} sits in the ${String(marked)} slot${marked === 1 ? "" : "s"} marked off at the bottom of the ${locationName(m.location ?? "CT")}.`, { where: { mountId: m.id }, cite: at(o.limits.page) }));
    }
  }
  // The BattleMech turrets (p. 63): a head turret needs the torso-mounted cockpit, a quad turret a four-legged body, a shoulder turret a two-legged one; no split weapons in a turret.
  const turrets = o.turrets;
  const quad = configurationOf(record.configuration)?.name === "Quad" || record.configuration === "quad";
  const count = (stem: string) => record.mounts.filter((m) => stemsOf(m) === stem);
  for (const [kind, stem, most] of [["shoulder", turrets.shoulder.stem, turrets.shoulder.most], ["head", turrets.head.stem, turrets.head.most], ["quad", turrets.quad.stem, turrets.quad.most]] as const) {
    const mine = count(stem);
    for (const m of mine.slice(most)) out.push(finding("level-three", "error", `A 'Mech has at most ${String(most)} ${kind} turret${most === 1 ? "" : "s"}; ${m.name} is one too many.`, { where: { mountId: m.id }, cite: at(turrets.page) }));
    for (const m of mine) {
      if (kind === "head" && record.chassis.cockpit !== turrets.head.cockpit) out.push(finding("level-three", "error", "A head turret needs the torso-mounted cockpit.", { where: { mountId: m.id }, cite: at(turrets.page) }));
      if (kind === "quad" && !quad) out.push(finding("level-three", "error", "A quad turret is for a four-legged 'Mech.", { where: { mountId: m.id }, cite: at(turrets.page) }));
      if (kind === "shoulder" && quad) out.push(finding("level-three", "error", "A shoulder turret is for a two-legged 'Mech.", { where: { mountId: m.id }, cite: at(turrets.page) }));
    }
  }
  for (const m of record.mounts) {
    const turret = record.mounts.find((t) => t.id === m.linkedTo && [turrets.shoulder.stem, turrets.head.stem, turrets.quad.stem].includes(stemsOf(t)));
    if (turret && splitOf(m)) out.push(finding("level-three", "error", `${m.name} is split between locations, and a turret holds no split weapon.`, { where: { mountId: m.id }, cite: at(turrets.page) }));
  }
  // Hand-held weapons (pp. 79-80): one to a 'Mech, carried in a hand, holding weapons, ammunition, single heat sinks, Artemis and TAG alone, in the front arc, with no targeting computer link.
  const hand = o.handHeld;
  const hosts = record.mounts.filter((m) => stemsOf(m) === hand.stem);
  for (const extra of hosts.slice(hand.most)) out.push(finding("level-three", "error", `A 'Mech carries ${String(hand.most)} hand-held weapon; ${extra.name} is one too many.`, { where: { mountId: extra.id }, cite: at(hand.page) }));
  for (const host of hosts) {
    const arm = host.location === "LA" || host.location === "RA" ? host.location : undefined;
    if (arm !== undefined && record.arms?.[arm]?.hand === false) out.push(finding("level-three", "error", `A hand-held weapon needs a hand, and the ${locationName(arm).toLowerCase()} has none.`, { where: { mountId: host.id }, cite: at(hand.page) }));
    for (const held of record.mounts.filter((m) => m.heldIn === host.id)) {
      const row = rowOfMount(held);
      const allowed = row !== undefined && (row.kind === "weapon" || row.kind === "ammunition" || hand.carries.includes(stemsOf(held)));
      if (!allowed) out.push(finding("level-three", "error", `${held.name} may not be carried in a hand-held weapon; it holds weapons, ammunition, single heat sinks, Artemis and TAG.`, { where: { mountId: held.id }, cite: at(hand.page) }));
      else if (held.rear === true) out.push(finding("level-three", "error", `${held.name} fires to the front only; a hand-held weapon has no rear arc.`, { where: { mountId: held.id }, cite: at(hand.page) }));
    }
    for (const linked of record.mounts.filter((m) => m.linkedTo === host.id && hand.barredLinks.includes(stemsOf(m)))) out.push(finding("level-three", "error", `A hand-held weapon is not linked to ${linked.name}.`, { where: { mountId: linked.id }, cite: at(hand.page) }));
  }
  // Armored components (p. 62): not ammunition (that is CASE's), and a Gauss rifle so armored is not also under CASE.
  const armored = o.armored;
  for (const m of record.mounts) {
    if (stemsOf(m) !== armored.stem) continue;
    const target = record.mounts.find((t) => t.id === m.linkedTo);
    if (target === undefined) continue;
    if (rowOfMount(target)?.kind === "ammunition") out.push(finding("level-three", "error", `${target.name} is ammunition, which armored components do not protect; CASE does.`, { where: { mountId: m.id }, cite: at(armored.page) }));
    if (armored.gaussStems.includes(stemsOf(target)) && record.mounts.some((c) => armored.caseStems.includes(stemsOf(c)) && c.location === target.location)) out.push(finding("level-three", "error", `${target.name} is armored and under CASE; a Gauss rifle takes one or the other.`, { where: { mountId: m.id }, cite: at(armored.page) }));
  }
  return out;
}

/** What Maximum Tech, Revised keeps from OmniMechs (p. 75): hardened and reactive armor. An OmniMech is the unit type `omnimech` or a record with the Omni mark; the armor types are the chassis' and every patchwork one. */
function levelThreeCheck({ record, layout, catalog }: CheckInput): Finding[] {
  const rules = levelThreeFor(rulesetOf(record.editionId), record.rulesLevel);
  if (rules === undefined) return [];
  const out: Finding[] = [];
  const book = rules.book;
  const large = rules.largeEngines;
  if (large.types.includes(record.chassis.engine.type) && record.chassis.engine.rating < large.minRating) {
    out.push(finding("level-three", "error", `A large engine is rated above 400; this one is rated ${num(record.chassis.engine.rating)}.`, { where: { field: "chassis.engine" }, cite: { book, page: large.page } }));
  }
  const systems = record.mounts.filter((m) => rules.targeting.systems.includes(stemOf(m.equipmentId ?? "")));
  const counted = record.mounts.filter((m) => rules.targeting.counts.includes(stemOf(m.equipmentId ?? "")));
  if (systems.length > 0) {
    for (const extra of [...systems, ...counted].slice(1)) out.push(finding("one-per-unit", "error", `${extra.name} is one ${rules.targeting.what} too many; a 'Mech has one (a targeting computer or a C3 computer counts as one).`, { where: { mountId: extra.id }, cite: { book, page: rules.targeting.page } }));
  }
  for (const m of record.mounts) {
    if (rules.commandConsole.stems.includes(stemOf(m.equipmentId ?? "")) && record.tons < rules.commandConsole.minTons) {
      out.push(finding("level-three", "error", `A command console is for a heavy or assault 'Mech, ${rules.commandConsole.minTons} tons or more; this one is ${num(record.tons)} tons.`, { where: { mountId: m.id }, cite: { book, page: rules.commandConsole.page } }));
    }
  }
  out.push(...optionFindings(record, layout, catalog, rules));
  if (record.unitType === "omnimech" || record.omni !== undefined) {
    for (const type of armorTypesUsed(record)) {
      if (rules.omniBarredArmor.types.includes(type)) out.push(finding("omni-armor", "error", `${partName(ARMOR, type)} armor may not be mounted on an OmniMech.`, { where: { field: type === record.chassis.armorType ? "chassis.armorType" : "patchwork" }, cite: { book: rules.book, page: rules.omniBarredArmor.page } }));
    }
  }
  return out;
}

/** The checks of an edition's own rules (`Ruleset.rules`), run after the table above and each returning nothing where the ruleset has none.
 * They are kept apart so that the shared table, and the rules-check version worked out from it (rules/official.ts), stay as the current editions have them. */
export const EDITION_CHECKS: Check[] = [
  { id: "minimum-ammo", editions: "all", run: minimumAmmoCheck },
  { id: "one-per-unit", editions: "all", run: onePerUnitCheck },
  { id: "level-three", editions: "all", run: levelThreeCheck },
  { id: "extendable-turret", editions: "all", run: extendableTurretCheck },
];

/** The extendable turret (data/extendable-turret.ts rule B): one to a location, weapons only, each in the turret's location and none split. */
function extendableTurretCheck({ record, catalog }: CheckInput): Finding[] {
  const ids: readonly string[] = EXTENDABLE_TURRET_IDS;
  const turrets = record.mounts.filter((m) => ids.includes(m.equipmentId ?? ""));
  const out: Finding[] = [];
  const cite = EXTENDABLE_TURRET_CITE;
  const seen = new Set<string>();
  for (const turret of turrets) {
    if (turret.location !== null) {
      if (seen.has(turret.location)) out.push(finding("extendable-turret", "error", `A location holds one extendable turret; ${turret.name} is a second in the ${locationName(turret.location)}.`, { where: { mountId: turret.id }, cite }));
      seen.add(turret.location);
    }
    const held = record.mounts.filter((m) => m.linkedTo === turret.id && m.id !== turret.id);
    if (held.length === 0) out.push(finding("extendable-turret", "warning", `${turret.name} holds no weapon: link the weapons it lifts to it, under each weapon's Actions.`, { where: { mountId: turret.id }, cite }));
    for (const m of held) {
      const row = m.equipmentId === null ? undefined : catalog.byId(m.equipmentId);
      if (row?.kind !== "weapon") out.push(finding("extendable-turret", "error", `${m.name} is not a weapon, and an extendable turret holds weapons only.`, { where: { mountId: m.id }, cite }));
      else if (splitOf(m)) out.push(finding("extendable-turret", "error", `${m.name} is split between locations, and an extendable turret holds no split weapon.`, { where: { mountId: m.id }, cite }));
      else if (m.location !== turret.location) out.push(finding("extendable-turret", "error", `${m.name} is linked to ${turret.name} but is not in its location; put it in the ${turret.location === null ? "turret's location" : locationName(turret.location)}.`, { where: { mountId: m.id }, cite }));
    }
  }
  return out;
}

const NO_LAYOUT: Layout = { supported: false, locations: [], slots: {}, unplaced: [], conflicts: [], overflow: [], partSlots: [] };

/** Every check that applies to the record's edition, in table order. A check that throws becomes a note under its own id
 * with a fixed message, so one bad check cannot blank the panel. The layout is computed once; if it cannot be, the
 * layout-reading checks see an unsupported layout and the failure is reported under `unsupported`. */
export function runChecks(record: MechRecord, catalog: Catalog): Finding[] {
  return raiseForPrototypes(record, record.rulesLevel, (rated) => checksOf(rated, catalog));
}

function checksOf(record: MechRecord, catalog: Catalog): Finding[] {
  let layout = NO_LAYOUT;
  let layoutFailed = false;
  try {
    layout = buildLayout(record, catalog.factsOf);
  } catch {
    layoutFailed = true;
  }
  const out: Finding[] = [];
  const checksOff = rulesetOf(record.editionId).rules?.checksOff ?? [];
  for (const check of [...CHECKS, ...EDITION_CHECKS]) {
    if (check.editions !== "all" && !check.editions.includes(record.editionId)) continue;
    if (checksOff.includes(check.id)) continue; // what the edition's book has no rules for
    if (layoutFailed && check.id === "unsupported") {
      out.push(finding("unsupported", "note", "The slot layout could not be worked out, so the slots and placement checks were skipped."));
      continue;
    }
    try {
      out.push(...check.run({ record, layout, catalog }));
    } catch {
      out.push(finding(check.id, "note", `The ${check.id} check could not be completed for this record.`));
    }
  }
  // A reverse OmniMech must be legal with each of its packs: what another pack breaks is reported under that pack's name, and what every pack breaks only once.
  if (hasPowerPacks(record)) {
    const said = new Set(out.map((f) => f.message));
    for (const { id, name, stored } of record.powerPacks ?? []) {
      if (stored === undefined) continue;
      for (const f of checksOf(withoutPowerPacks(installPack(record, id)), catalog)) {
        if (f.level !== "note" && !said.has(f.message)) out.push({ ...f, message: `With power pack "${name}": ${f.message}`, where: { field: "powerPacks" } });
      }
    }
  }
  const cited = citeToEdition(keepDesigned(record, out), record.editionId);
  // Unlimited: the check still says everything, but nothing it finds blocks the sheet.
  if (record.rulesLevel === "unlimited") return cited.map((f) => (f.level === "error" ? { ...f, level: "warning" as const } : f));
  return cited;
}

/** Findings as `runChecks` hands them on: without their `rule` key and, under an edition with a book of its own, cited to that book (`bookCite`).
 * Whatever shows findings made outside `runChecks` (the OmniMech chassis findings) goes through this too. */
export const citeToEdition = (findings: Finding[], editionId: string, family = "mech"): Finding[] => {
  const edition = rulesetOf(editionId).rules;
  const pages = checkPagesOf(edition, family);
  const books = listedBooks(rulesetOf(editionId));
  return findings.map((f) => bookCite(f, edition, pages, books));
};

/** The page map of one unit family in an edition's rules: the 'Mech's is the edition's own `checkPages`; any other family's is `checkPages` in that family's part of the rules (`vehicle`, and
 * what a later family adds under its own name). A family the edition has no part for has no pages, and its findings keep no cite. */
function checkPagesOf(edition: EditionRules | undefined, family: string): Record<string, number> | undefined {
  if (family === "mech") return edition?.checkPages;
  const part: unknown = edition !== undefined && Object.hasOwn(edition, family) ? (edition as unknown as Record<string, unknown>)[family] : undefined;
  const pages = typeof part === "object" && part !== null && "checkPages" in part ? part.checkPages : undefined;
  return typeof pages === "object" && pages !== null ? (pages as Record<string, number>) : {};
}

/** A finding as `runChecks` hands it on: without its `rule` key, and, under an edition with a book of its own, cited to that book. A cite that names another book is replaced
 * by the book's page for the rule where `pages` (the edition's `checkPages`, or a family's own) has one, and left off where it has none (the book has the rule on no page: no cite beats a wrong one). A cite that
 * already names the book, or a book the edition lists items from, stays. */
function bookCite(finding: Finding, edition: EditionRules | undefined, pages: Record<string, number> | undefined = edition?.checkPages, books: ReadonlySet<string> = new Set()): Finding {
  const { rule, cite, ...bare } = finding;
  if (cite === undefined) return bare;
  if (!edition || cite.book === edition.book || books.has(cite.book)) return { ...bare, cite }; // a book the edition lists from (Maximum Tech, Revised) is one it builds from too
  const key = rule ?? finding.check;
  const page = pages !== undefined && Object.hasOwn(pages, key) ? pages[key] : undefined;
  return page === undefined ? bare : { ...bare, cite: { book: edition.book, page } };
}
