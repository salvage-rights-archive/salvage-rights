// The rules check for Combat Vehicles: what is illegal or does not add up, each finding with the printed page it rests on. Findings are advice,
// never refusals: nothing is removed from a record and nothing throws on one this version does not understand. They share the 'Mech check's
// `Finding` shape, so the same panel shows them. Messages are our own words and state the numbers.
import { quirkFindings, vehicleQuirkSubject } from "../quirk-checks";
import { fittingProblems } from "../vehicle-fittings";
import { ARMOR, ENGINE_TYPES, MODULAR_ARMOR, VEHICULAR_STEALTH } from "../../data/chassis";
import { crowdedModular, hasStealthEcm, modularItems, modularPoints } from "../advanced-armor";
import { LARGE_VEHICLE_ENGINE, SUPER_HEAVY, VEHICLE_ARMOR, VEHICLE_CLASS_DATES, VEHICLE_ENGINES, VEHICLE_RULES, ENGINE_SLOTS_CITE, ARMOR_CITE, MOTIVE_CITE, SUSPENSION_CITE } from "../../data/vehicle";
import { rulesetOf, rowOffered } from "../../data/rulesets";
import type { EditionRules } from "../../data/master-rules";
import type { Catalog, EquipmentRow } from "../catalog";
import { mountableOn } from "../catalog";
import { asEquipment, chosenMunition, choicesFor } from "../munitions";
import { DEFAULT_LEVEL, equipmentLevel, levelAtLeast, levelIn, levelRow, prototypeNote, raiseForPrototypes } from "../levels";
import type { PartFacts, RulesLevel } from "../../data/chassis";
import { baseFits, equipmentPhase, eraNeedsPick, partPhase, vehiclePart } from "../availability";
import type { Finding } from "../checks";
import { ammoShortfalls, artemisByClass, citeToEdition } from "../checks";
import type { AmmoBin, AmmoWeapon } from "../checks";
import { omniLinkOf } from "../omni-core";
import { canon } from "../official";
import type { OfficialState } from "../official";
import { officialLabel } from "../official";
import { datesText, partPrototype, partSpans, phaseIn, windowOf } from "../time";
import { own, stemOf, tidy } from "../walk";
import { enginePossible, engineKnown, equipmentOffered, armorPossible, partInBook, subjectOf } from "./availability";
import { levelThreeFindings } from "./level-three";
import { omniFindings, omniWeights } from "./omni";
import {
  SMALL_BIN, ammoIdOf, amplifierTons, armorLimit, armorLocations, armorPointsFor, armorTypesWorn, assignedArmor, patchworkActive, baseRating, baseSlots, engineRating, engineSlots, engineWeight, energyHeat, flankMP, freeHeatSinks, hoverMinimum, isFractional, isFusion, itemFacts, motiveRowOf, topRating,
  levelThreeOf, mountLocations, rowOf, slotTally, suspensionFactor, vehicleLocationName, vehicleTally, isTrailer, unpowered, NO_ENGINE, TRAILER_CITE, FLATBED_CITE, flatbedSpareTons, isFlatbed,
} from "./vehicle";
import type { VehicleRecord } from "./vehicle";

const tm = (page: number) => ({ book: "TechManual", page });
const num = (x: number): string => (Number.isFinite(x) ? String(tidy(x)) : "(not a number)");
const tons = (x: number): string => `${num(x)} ${x === 1 ? "ton" : "tons"}`;
const plural = (n: number, word: string): string => `${num(n)} ${word}${n === 1 ? "" : "s"}`;
const finding = (check: string, level: Finding["level"], message: string, extra: Omit<Finding, "check" | "level" | "message"> = {}): Finding => ({ check, level, message, ...extra });
const quoted = (key: unknown): string => `"${String(key)}"`;

/** The record's edition where its book has vehicle rules of its own (Master Rules, Revised): the edition's rules and its vehicle part of them. Undefined for every other edition, whose checks are as they were. */
const bookOf = (record: Pick<VehicleRecord, "editionId">): { book: EditionRules; rules: NonNullable<EditionRules["vehicle"]> } | undefined => {
  const book = rulesetOf(record.editionId).rules;
  return book?.vehicle === undefined ? undefined : { book, rules: book.vehicle };
};
/** Where the edition's book says a unit is built from its own list, each base keeping to its own equipment (the page a "not in the book" finding cites). */
const constructionCite = (book: EditionRules): { book: string; page: number } => ({ book: vehicleBook(book), page: book.constructionPage });
/** The book a vehicle finding cites: the edition's second book where its vehicle pages are printed there (CityTech, the Second Edition's, 1986), else
 * the edition's own play book. */
const vehicleBook = (book: EditionRules): string => book.vehicle?.citeBook ?? book.book;
const sideName = (techBase: string): string => (techBase === "clan" ? "Clan" : "Inner Sphere");

export interface VehicleCheck {
  id: string;
  run(input: { record: VehicleRecord; catalog: Catalog }): Finding[];
}

/** The armor slots of the Combined Armor Table (Maximum Tech p. 75) where the vehicle wears one of its armors: the slot finding then names that book (review 9, T31). */
const threeArmor = (record: VehicleRecord): { book: string; page: number } | undefined => {
  const three = levelThreeOf(record);
  return three !== undefined && three.armor.includes(record.armor.type) ? { book: three.book, page: three.armorPage } : undefined;
};
const typeCheck: VehicleCheck = {
  id: "type",
  run({ record }) {
    const row = motiveRowOf(record);
    if (!row) return [finding("type", "warning", `We do not build a vehicle of the motive type ${quoted(record.motive)}, so none of its figures can be checked.`, { where: { field: "motive" } })];
    const out: Finding[] = [];
    const edition = bookOf(record);
    // A vehicle is Inner Sphere or Clan (p. 127); the book's construction rules mix neither base with the other (p. 115).
    if (edition && !rulesetOf(record.editionId).techBases.includes(record.techBase)) out.push(finding("type", "error", `${edition.book.name} has no rules for a ${record.techBase === "mixed" ? "mixed technology" : quoted(record.techBase)} vehicle; build it as Inner Sphere or Clan.`, { where: { field: "techBase" }, cite: constructionCite(edition.book) }));
    // The book's Vehicle Table has its own types and no WiGE (p. 127, and CityTech's three, p. 30): the finding names the types its table prints.
    if (edition && !edition.rules.motives.includes(row.id)) {
      const types = edition.rules.motives.map((id) => motiveRowOf({ motive: id })?.label ?? id);
      const list = types.length <= 1 ? (types[0] ?? "") : `${types.slice(0, -1).join(", ")} and ${types[types.length - 1] ?? ""}`;
      out.push(
        finding("type", "error", `${edition.book.name} builds no ${row.label} vehicle: its Vehicle Table has the ${list} ${types.length === 1 ? "type" : "types"}.`, {
          where: { field: "motive" },
          cite: { book: vehicleBook(edition.book), page: edition.rules.checkPages.type ?? edition.book.constructionPage },
        }),
      );
    }
    // Fractional accounting (Maximum Tech p. 57) keeps every fraction; that it lets the tonnage itself have one is our reading, for the players' designs built that way.
    if ((!Number.isInteger(record.tons) && !isFractional(record)) || record.tons < 1) out.push(finding("type", "error", `A vehicle weighs a whole number of tons from 1; this one is ${num(record.tons)}.`, { where: { field: "tons" }, cite: tm(98) }));
    else if (record.tons > row.maxTons) {
      // Heavier than the motive type's limit: a super-heavy vehicle, where the current rules allow one (TO:AUE p. 190, Advanced); else over the limit.
      const heavy = edition ? undefined : SUPER_HEAVY.motives[row.id];
      if (heavy === undefined || record.tons > heavy.maxTons) out.push(finding("type", "error", `A ${row.label} vehicle weighs at most ${tons(heavy?.maxTons ?? row.maxTons)}${heavy ? " as a super-heavy vehicle" : ""}; this one is ${tons(record.tons)}.`, { where: { field: "tons" }, cite: heavy ? SUPER_HEAVY.cite : MOTIVE_CITE }));
      else if (!levelAtLeast(record.rulesLevel ?? DEFAULT_LEVEL, SUPER_HEAVY.level)) out.push(finding("level", "warning", `A ${row.label} vehicle over ${tons(row.maxTons)} is super-heavy, which needs Advanced rules.`, { where: { field: "tons" }, cite: SUPER_HEAVY.cite }));
    }
    if (record.turret && record.motive === "vtol") out.push(finding("type", "error", "A VTOL may not carry a turret.", { where: { field: "turret" }, cite: tm(98), rule: "type-vtol-turret" }));
    // Armored motive systems are for tracked, wheeled, hover, hydrofoil, naval and WiGE vehicles only; of the types built here that leaves out the VTOL (TO:AUE p. 95).
    // The book has none of the three Tactical Operations rules that follow (nor the items): under it the equipment check says the item is not in the book, and that is all.
    if (!edition && record.motive === "vtol" && record.mounts.some((m) => (m.equipmentId ?? "").startsWith("armored-motive-system-"))) out.push(finding("type", "error", "A VTOL may not carry an armored motive system.", { where: { field: "mounts" }, cite: { book: "Tactical Operations: Advanced Units and Equipment", page: 95 } }));
    // A reusable drop chute: wheeled, tracked, hover or WiGE vehicles only, none over 100 tons (TO:AUE p. 160).
    if (!edition && record.mounts.some((m) => (m.equipmentId ?? "").startsWith("reusable-vdc-")) && (!["tracked", "wheeled", "hover", "wige"].includes(record.motive) || record.tons > 100)) out.push(finding("type", "error", "A drop chute is for wheeled, tracked, hover and WiGE vehicles of 100 tons or less.", { where: { field: "mounts" }, cite: { book: "Tactical Operations: Advanced Units and Equipment", page: 160 } }));
    // The VTOL jet booster is for VTOLs only (TO:AUE p. 162: it doubles a VTOL's cruising speed for flanking).
    if (!edition && record.motive !== "vtol" && record.mounts.some((m) => (m.equipmentId ?? "").startsWith("vtol-jet-booster-"))) out.push(finding("type", "error", "A VTOL jet booster is for VTOLs only.", { where: { field: "mounts" }, cite: { book: "Tactical Operations: Advanced Units and Equipment", page: 162 } }));
    // The fan-made tandem rotor (docs/house-rule-thin-atmosphere.md) is a VTOL rotor layout: a VTOL only.
    if (record.motive !== "vtol" && record.mounts.some((m) => m.equipmentId === "tandem-rotor-is")) out.push(finding("type", "error", "A tandem rotor is for VTOLs only.", { where: { field: "mounts" } }));
    // Chassis modifications (TO:AUE p. 114): the flotation hull for hover, WiGE and VTOL vehicles, the amphibious options for tracked and wheeled ones. A trailer
    // hitch is for a tracked or wheeled vehicle, in its front or rear (TechManual p. 98). The escape pod: at most one, in the rear (TO:AUE p. 120).
    const toa = (page: number) => ({ book: "Tactical Operations: Advanced Units and Equipment", page });
    const named = (stem: string) => record.mounts.filter((m) => (m.equipmentId ?? "").startsWith(`${stem}-`));
    if (!edition && named("flotation-hull").length > 0 && !["hover", "wige", "vtol"].includes(record.motive)) out.push(finding("type", "error", "A flotation hull is for hover, WiGE and VTOL vehicles.", { where: { field: "mounts" }, cite: toa(114) }));
    if (!edition && named("limited-amphibious").length + named("fully-amphibious").length > 0 && !["tracked", "wheeled"].includes(record.motive)) out.push(finding("type", "error", "The amphibious options are for tracked and wheeled vehicles.", { where: { field: "mounts" }, cite: toa(114) }));
    if (!edition && named("dune-buggy").length > 0 && record.motive !== "wheeled") out.push(finding("type", "error", "The dune buggy modification is for wheeled vehicles.", { where: { field: "mounts" }, cite: toa(114) }));
    const hitches = named("trailer-hitch");
    if (hitches.length > 0 && !["tracked", "wheeled"].includes(record.motive)) out.push(finding("type", "error", "A trailer hitch is for tracked and wheeled vehicles.", { where: { field: "mounts" }, cite: tm(98) }));
    if (hitches.some((m) => m.location !== "f" && m.location !== "b")) out.push(finding("equipment", "error", "A trailer hitch goes in the front or the rear.", { where: { field: "mounts" }, cite: tm(98) }));
    // A support vehicle's chassis modification or fire control on a combat vehicle (MegaMek's files carry some; TechManual pp. 122, 217).
    for (const stem of ["off-road-chassis", "armored-chassis", "advanced-fire-control"]) {
      const found = named(stem)[0];
      if (found) out.push(finding("equipment", "error", `${found.name || stem} belongs to a support vehicle; a combat vehicle has no rule for it.`, { where: { field: "mounts" }, cite: tm(stem === "advanced-fire-control" ? 217 : 122) }));
    }
    // The turret items (TO:AUE pp. 159-160): a dual turret is a second turret for a ground or naval vehicle that has a first; a chin turret is a VTOL's; sponsons
    // are for ground, naval, VTOL and WiGE vehicles, and not with vehicular jump jets (p. 161).
    if (!edition && named("dual-turret").length > 0) {
      if (record.motive === "vtol" || record.motive === "wige") out.push(finding("type", "error", "A dual turret is for ground and naval vehicles, not a VTOL or WiGE.", { where: { field: "mounts" }, cite: toa(159) }));
      else if (!record.turret) out.push(finding("type", "error", "A dual turret's second turret goes with a first: the vehicle has none.", { where: { field: "mounts" }, cite: toa(159) }));
    }
    if (!edition && named("vtol-chin-turret").length > 0 && record.motive !== "vtol") out.push(finding("type", "error", "A chin turret is a VTOL's.", { where: { field: "mounts" }, cite: toa(160) }));
    if (!edition && named("sponson-turret").length > 0 && named("vehicle-jump-jets").length > 0) out.push(finding("type", "error", "A vehicle with vehicular jump jets may not mount sponson turrets.", { where: { field: "mounts" }, cite: toa(161) }));
    for (const stem of ["dual-turret", "sponson-turret", "vtol-chin-turret"]) {
      if (!edition && named(stem).length > 1) out.push(finding("equipment", "error", `${named(stem)[0]?.name || stem} is mounted more than once; a vehicle has one.`, { where: { field: "mounts" }, cite: toa(stem === "dual-turret" ? 159 : 160) }));
    }
    // The small fittings (TechManual pp. 217, 245, 247), as for a Support Vehicle.
    if (!edition) for (const p of fittingProblems({ support: false, motive: record.motive, tons: record.tons, mounts: record.mounts })) out.push(finding("equipment", "error", p.message, { where: { field: "mounts" }, cite: p.cite }));
    // A unit mounts one Supercharger (TO:AUE errata v7.0, p. 156).
    if (!edition && named("supercharger").length > 1) out.push(finding("equipment", "error", "A vehicle may mount only one Supercharger.", { where: { field: "mounts" }, cite: toa(156) }));
    const pods = named("combat-vehicle-escape-pod");
    if (!edition && pods.length > 1) out.push(finding("equipment", "error", "A vehicle may carry one escape pod.", { where: { field: "mounts" }, cite: toa(120) }));
    if (!edition && pods.some((m) => m.location !== "b")) out.push(finding("equipment", "error", "The escape pod goes in the rear.", { where: { field: "mounts" }, cite: toa(120) }));
    return out;
  },
};

const weightCheck: VehicleCheck = {
  id: "weight",
  run({ record, catalog }) {
    if (record.modeSheetOf !== undefined) return [finding("weight", "note", `This is a mode sheet of the convertible built as ${record.modeSheetOf}: its weight is that build's (the conversion equipment carries what this mode adds), so it is not weighed on its own.`, { where: { field: "tons" } })];
    const tally = vehicleTally(record, catalog);
    const out: Finding[] = [];
    if (tally.unknown.length > 0) out.push(finding("weight", "warning", `We could not weigh ${tally.unknown.join(", ")}, so the total leaves them out.`, { where: { field: "mounts" } }));
    // A configuration of an OmniVehicle has the pod space its base leaves (TechManual p. 95): what is over is said in pod tons.
    // Master Rules, Revised p. 129 says the same for its OmniVehicles: the equipment in the pods may not exceed the tons the base leaves.
    const pods = omniWeights(record, catalog);
    if (tally.total > record.tons && pods !== undefined) out.push(finding("weight", "error", `The pods weigh ${tons(pods.podTons)}, which is ${tons(tally.total - record.tons)} over the pod space of ${tons(pods.space)}.`, { where: { field: "tons" }, cite: tm(95), rule: "omni-overweight" }));
    else if (tally.total > record.tons && tidy(tally.total - record.tons) <= (record.overTons ?? 0) && levelAtLeast(record.rulesLevel ?? DEFAULT_LEVEL, "fan-made")) out.push(finding("weight", "note", `The parts weigh ${tons(tally.total)}, ${tons(tally.total - record.tons)} over the vehicle's ${tons(record.tons)}. It is kept as its designer made it, under our "as designed" house rule: agree on it with your opponent.`, { where: { field: "tons" } }));
    else if (tally.total > record.tons) out.push(finding("weight", "error", `The parts weigh ${tons(tally.total)}, which is ${tons(tally.total - record.tons)} over the vehicle's ${tons(record.tons)}.`, { where: { field: "tons" }, cite: tm(97) }));
    // The base of an OmniVehicle is not a finished unit: what its fixed parts leave is pod space, which the Omni check says, not waste.
    else if (tally.total < record.tons && omniLinkOf(record.omni)?.isBase !== true && !isFlatbed(record)) {
      const edition = bookOf(record);
      const underweight: { level: string } | undefined = edition?.book.underweight;
      // The Manual of 1987 prints nothing on a total that falls short, so nothing is said, as for a 'Mech.
      if (edition !== undefined && underweight === undefined) return out;
      // Master Rules, Revised p. 127: "may not exceed or fall short" of the tonnage, as for a 'Mech; cargo space (p. 135) is how a vehicle puts tonnage to use.
      // A book that says only that the total may not exceed the tonnage (the Rules of Warfare, p. 107 step 2) leaves the shortfall a note, as for a 'Mech
      // (owner rulings 30 and 32): its own Condor adds to 49.7 tons.
      if (edition !== undefined && underweight?.level === "note") {
        out.push(finding("weight", "note", `${tons(record.tons - tally.total)} are not used: the book has the weights not exceed the vehicle's ${tons(record.tons)}, and prints no rule against falling short.`, { where: { field: "tons" }, cite: { book: vehicleBook(edition.book), page: edition.rules.checkPages.weight ?? 107 }, rule: "weight" }));
      } else if (edition !== undefined) out.push(finding("weight", "error", `${tons(record.tons - tally.total)} are not used: the book has the weights add up to the vehicle's ${tons(record.tons)}.`, { where: { field: "tons" }, cite: tm(107) }));
      else out.push(finding("weight", "note", `${tons(record.tons - tally.total)} are not used: they may be cargo space, or are wasted.`, { where: { field: "tons" }, cite: tm(107) }));
    }
    return out;
  },
};

// A flatbed (TO:AUE p. 63): no engine, no armor, no environmental sealing, its cargo carried outside, its unused weight off the load.
const flatbedCheck: VehicleCheck = {
  id: "flatbed",
  run({ record, catalog }) {
    if (record.flatbed !== true) return [];
    const at = { where: { field: "flatbed" }, cite: FLATBED_CITE };
    if (!isFlatbed(record)) return [finding("flatbed", "note", "Only a wheeled or tracked vehicle under the current rules is built as a flatbed, so the setting is kept but counts for nothing.", at)];
    const out: Finding[] = [];
    const error = (message: string) => out.push(finding("flatbed", "error", message, at));
    if (!unpowered(record)) error("A flatbed is a trailer with no engine.");
    if (record.armor.tons > 0 || assignedArmor(record) > 0) error("A flatbed may not be armored.");
    if (record.mounts.some((m) => /^(environmental|vacuum)-sealing/.test(m.equipmentId ?? ""))) error("A flatbed may not have environmental sealing.");
    if (!levelAtLeast(record.rulesLevel ?? DEFAULT_LEVEL, "advanced")) out.push(finding("flatbed", "warning", "A flatbed needs Advanced rules.", { ...at, where: { field: "rulesLevel" } }));
    const others = record.mounts.filter((m) => !/^(cargo-|trailer-hitch|environmental-sealing|vacuum-sealing)/.test(m.equipmentId ?? "")).map((m) => m.name || "an unnamed item");
    if (record.turret) others.push("a turret");
    if (others.length > 0) out.push(finding("flatbed", "warning", `A flatbed is a vehicle without engines or other components; besides cargo space and the hitch this one carries ${[...new Set(others)].join(", ")}.`, at));
    out.push(finding("flatbed", "note", `A flatbed carries its cargo outside, with no bay doors needed. Its ${num(flatbedSpareTons(record, catalog))} unused tons come off the weight of the cargo or units it carries, down to nothing.`, at));
    return out;
  },
};

const engineCheck: VehicleCheck = {
  id: "engine",
  run({ record }) {
    const out: Finding[] = [];
    const type = record.engine.type;
    const known = engineKnown(type, record);
    const edition = bookOf(record);
    const name = own(ENGINE_TYPES.types, type) ? ENGINE_TYPES.types[type]?.name : type;
    // A trailer with no Cruising MP needs no engine (TechManual p. 99).
    if (unpowered(record)) return [];
    if (type === NO_ENGINE) {
      out.push(finding("engine", "error", "Only a trailer has no engine: a tracked or wheeled vehicle with a trailer hitch and a Cruising MP of 0.", { where: { field: "engine" }, cite: TRAILER_CITE }));
      return out;
    }
    if (!known) {
      out.push(finding("engine", "error", `A vehicle uses an internal combustion or a fusion engine; ${quoted(type)} is neither.`, { where: { field: "engine" }, cite: tm(101) }));
    } else if (edition && !partInBook("engines", type, record)) {
      // Master Rules, Revised p. 128: internal combustion, or a fusion engine (standard, XL, Light); no compact engine.
      out.push(finding("engine", "error", `The ${name ?? type} engine is not in ${edition.book.name}, so a vehicle built under that book may not use it.`, { where: { field: "engine" }, cite: tm(101) }));
    } else if (!enginePossible(type, record)) {
      const side = VEHICLE_ENGINES.find((e) => e.id === type)?.techBase;
      if (edition && side !== undefined && side !== "both") out.push(finding("engine", "error", `The ${name ?? type} engine is ${sideName(side)} technology; this is ${record.techBase === "clan" ? "a" : "an"} ${sideName(record.techBase)} vehicle.`, { where: { field: "engine" }, cite: constructionCite(edition.book) }));
      else out.push(finding("engine", "warning", `The ${name ?? type} engine is not available to this unit's tech base, year or rules level.`, { where: { field: "engine" }, cite: tm(101) }));
    }
    // A trailer that lists an engine has it at the least rating: the speed checks do not apply (TechManual p. 99).
    if (isTrailer(record)) return out;
    if (!Number.isFinite(record.cruise) || record.cruise < 1 || !Number.isInteger(record.cruise)) {
      out.push(finding("engine", "error", "Cruising MP is a whole number of 1 or more.", { where: { field: "cruise" }, cite: tm(100) }));
      return out;
    }
    const row = motiveRowOf(record);
    if (!edition && row?.minCruise !== undefined && record.cruise < row.minCruise) out.push(finding("engine", "error", `A WiGE vehicle has at least ${row.minCruise} Cruising MP; this one has ${record.cruise}.`, { where: { field: "cruise" }, cite: tm(101) }));
    if (row && suspensionFactor(record) === null) {
      out.push(finding("engine", "warning", `The book prints no suspension factor for a ${row.label} vehicle of ${tons(record.tons)}, so the engine cannot be worked out.`, { where: { field: "engine" }, cite: SUSPENSION_CITE }));
      return out;
    }
    const base = baseRating(record);
    const rating = engineRating(record);
    if (base !== null && rating !== null) {
      if (base < VEHICLE_RULES.engine.min) out.push(finding("engine", "note", `The formula gives a rating of ${num(base)}; the least a vehicle may have is ${VEHICLE_RULES.engine.min}, so the engine is rated ${VEHICLE_RULES.engine.min}.`, { where: { field: "cruise" }, cite: tm(100), rule: "engine-table" }));
      const top = topRating(record);
      const twin = own(LARGE_VEHICLE_ENGINE.twins, type);
      const hint = top === VEHICLE_RULES.engine.max && twin !== undefined && !edition ? ` A large engine (${ENGINE_TYPES.types[twin]?.name ?? twin}, Experimental) is rated up to ${String(LARGE_VEHICLE_ENGINE.maxRating)}.` : "";
      if (base > top) out.push(finding("engine", "error", `The speed asked for needs an engine rated ${num(Math.ceil(base / 5) * 5)}; no ${top === VEHICLE_RULES.engine.max ? "vehicle" : "large"} engine is rated above ${top}.${hint}`, { where: { field: "cruise" }, cite: top === VEHICLE_RULES.engine.max ? tm(100) : LARGE_VEHICLE_ENGINE.cite, rule: "engine-table" }));
    }
    if (rating !== null && engineWeight(record) === null) out.push(finding("engine", "warning", `The Master Engine Table has no ${type} engine of rating ${rating}, so its weight is not known.`, { where: { field: "engine" }, cite: tm(101), rule: "engine-table" }));
    if (record.motive === "hover" && typeof record.engine.tons === "number") {
      const least = hoverMinimum(record);
      if (record.engine.tons < least) out.push(finding("engine", "warning", `The engine is carried at the ${num(record.engine.tons)} tons it was printed with; a hover vehicle's engine weighs at least ${num(least)} tons.`, { where: { field: "engine" }, cite: tm(101), rule: "engine-table" }));
    }
    const lost = engineSlots(record);
    if (lost !== 0) out.push(finding("engine", "note", lost > 0 ? `The ${type} engine takes ${plural(lost, "item slot")}.` : `The ${type} engine gives ${plural(-lost, "extra item slot")}.`, { where: { field: "engine" }, cite: ENGINE_SLOTS_CITE }));
    return out;
  },
};

const armorCheck: VehicleCheck = {
  id: "armor",
  run({ record }) {
    const out: Finding[] = [];
    const type = record.armor.type;
    const edition = bookOf(record);
    // Every armor type the vehicle wears is held to the book: its own, or with patchwork armor each location's (Maximum Tech p. 75).
    for (const worn of armorTypesWorn(record)) {
      const name = own(ARMOR.types, worn) ? ARMOR.types[worn]?.name : worn;
      if (edition && !partInBook("armor", worn, record)) {
        // Master Rules, Revised: standard and ferro-fibrous armor (p. 128); "Vehicles cannot mount stealth armor" (p. 147).
        if (worn === "stealth") out.push(finding("armor", "error", `Vehicles cannot wear stealth armor in ${edition.book.name}.`, { where: { field: "armor.type" }, cite: ARMOR_CITE, rule: "armor-stealth" }));
        else out.push(finding("armor", "error", `${name ?? quoted(worn)} armor is not in ${edition.book.name}, so a vehicle built under that book may not wear it.`, { where: { field: "armor.type" }, cite: ARMOR_CITE }));
      } else if (!VEHICLE_ARMOR.some((a) => a.id === worn)) {
        out.push(finding("armor", "error", `${quoted(worn)} is not armor a combat vehicle may wear.`, { where: { field: "armor.type" }, cite: ARMOR_CITE }));
      } else if (!armorPossible(worn, record)) {
        const side = own(ARMOR.types, worn) ? ARMOR.types[worn]?.techBase : undefined;
        if (edition && (side === "inner-sphere" || side === "clan")) out.push(finding("armor", "error", `${name ?? worn} armor is ${sideName(side)} technology; this is ${record.techBase === "clan" ? "a" : "an"} ${sideName(record.techBase)} vehicle.`, { where: { field: "armor.type" }, cite: constructionCite(edition.book) }));
        else out.push(finding("armor", "warning", `${name ?? worn} armor is not available to this unit's tech base, year or rules level.`, { where: { field: "armor.type" }, cite: ARMOR_CITE }));
      }
    }
    // Hardened armor may not be carried by VTOL, WiGE or hover vehicles (TO:AUE p. 92).
    // Hardened, vehicular stealth and modular armor are of later books: under the edition the armor type check above says the book lacks them, and the rules about them are not said.
    if (!edition && type === "hardened" && ["vtol", "wige", "hover"].includes(record.motive)) out.push(finding("armor", "error", "Hardened armor may not be carried by VTOL, WiGE or hover vehicles.", { where: { field: "armor.type" }, cite: { book: "Tactical Operations: Advanced Units and Equipment", page: 92 } }));
    // ... and only on standard units, never on an OmniVehicle (TO:AUE p. 92).
    if (!edition && type === "hardened" && record.omni !== undefined) out.push(finding("armor", "error", "Hardened armor is for standard units, not OmniVehicles.", { where: { field: "armor.type" }, cite: { book: "Tactical Operations: Advanced Units and Equipment", page: 92 } }));
    if (!edition && type === VEHICULAR_STEALTH.id && !hasStealthEcm(record.mounts)) out.push(finding("armor", "error", "Vehicular stealth armor needs a working ECM suite of any type; the vehicle carries none.", { where: { field: "armor.type" }, cite: VEHICULAR_STEALTH.cite }));
    const modular = edition ? [] : modularItems(record.mounts);
    if (modular.length > 0) {
      out.push(finding("armor", "note", `Modular armor adds ${plural(modularPoints(record.mounts), "armor point")}. While any of it stands the vehicle takes +1 on Driving rolls and has 1 less Cruise MP (flank follows), and stealth armor does not work; Battle Value counts the points and not the penalties.`, { where: { field: "armor.type" }, cite: MODULAR_ARMOR.cite }));
      for (const where of crowdedModular(record.mounts, (m) => m.location)) out.push(finding("armor", "error", `The ${vehicleLocationName(where)} holds more than one modular armor item; the book allows one to a location.`, { where: { field: "mounts" }, cite: MODULAR_ARMOR.armorCite }));
      if (modular.some((m) => m.location === "rot")) out.push(finding("armor", "error", "Modular armor may not be mounted on a rotor.", { where: { field: "mounts" }, cite: MODULAR_ARMOR.armorCite }));
      if (type === VEHICULAR_STEALTH.id) out.push(finding("armor", "note", "Modular armor stops stealth armor working.", { where: { field: "armor.type" }, cite: MODULAR_ARMOR.cite }));
    }
    const patchwork = patchworkActive(record);
    if (!patchwork && (record.armor.tons < 0 || (!Number.isInteger(tidy(record.armor.tons * 2)) && !isFractional(record)))) out.push(finding("armor", "error", "Armor comes in lots of a half ton or a whole ton.", { where: { field: "armor.tons" }, cite: ARMOR_CITE }));
    const available = patchwork ? null : armorPointsFor(type, record.armor.tons, record.editionId);
    const assigned = assignedArmor(record);
    // Master Rules, Revised p. 128 states no total cap: the sheet's boxes are no limit, and only a VTOL's rotor is held to 2 points (below).
    const max = armorLimit(record) ?? Infinity;
    if (available !== null && assigned > available) out.push(finding("armor", "error", `${plural(assigned, "armor point")} are assigned, but ${tons(record.armor.tons)} of ${type} armor gives ${available}.`, { where: { field: "armor.points" }, cite: ARMOR_CITE }));
    if (available !== null && available > max) out.push(finding("armor", "note", `${tons(record.armor.tons)} would give ${available} points, but a ${tons(record.tons)} vehicle takes at most ${max}: ${plural(available - max, "point")} could not be mounted.`, { where: { field: "armor.tons" }, cite: ARMOR_CITE }));
    if (assigned > max) out.push(finding("armor", "error", `${plural(assigned, "armor point")} are assigned; a ${tons(record.tons)} vehicle takes at most ${max}.`, { where: { field: "armor.points" }, cite: ARMOR_CITE }));
    if (available !== null && assigned < available && assigned <= max) out.push(finding("armor", "note", `${plural(available - assigned, "armor point")} are not assigned to a location.`, { where: { field: "armor.points" } }));
    const here = armorLocations(record);
    for (const [loc, points] of Object.entries(record.armor.points)) {
      if (points < 0 || !Number.isInteger(points)) out.push(finding("armor", "error", `${vehicleLocationName(loc)} armor is a whole number of points of 0 or more.`, { where: { field: `armor.points.${loc}` }, cite: ARMOR_CITE }));
      else if (!here.includes(loc) && points > 0) out.push(finding("armor", "warning", `${vehicleLocationName(loc)} has ${plural(points, "armor point")}, but this vehicle has no such location.`, { where: { field: `armor.points.${loc}` } }));
    }
    const rotor = record.armor.points["rot"] ?? 0;
    if (record.motive === "vtol" && rotor > VEHICLE_RULES.armor.rotorMax) out.push(finding("armor", "error", `A rotor holds at most ${plural(VEHICLE_RULES.armor.rotorMax, "armor point")}; this one has ${rotor}.`, { where: { field: "armor.points.rot" }, cite: ARMOR_CITE }));
    return out;
  },
};

const heatCheck: VehicleCheck = {
  id: "heat",
  run({ record, catalog }) {
    const out: Finding[] = [];
    const stealthHeat = record.armor.type === VEHICULAR_STEALTH.id ? VEHICULAR_STEALTH.heat : 0;
    const heat = energyHeat(record, catalog) + stealthHeat;
    const sinks = record.heatSinks.count;
    if (!Number.isInteger(sinks) || sinks < 0) out.push(finding("heat", "error", "The number of heat sinks is a whole number of 0 or more.", { where: { field: "heatSinks" }, cite: tm(104) }));
    else if (sinks < heat) out.push(finding("heat", "error", `Firing every energy weapon at once${stealthHeat > 0 ? " with the stealth armor running (10 heat)" : ""} makes ${plural(heat, "point")} of heat, and the unit has ${plural(sinks, "heat sink")}.`, { where: { field: "heatSinks" }, cite: tm(104) }));
    if (freeHeatSinks(record) > 0 && Number.isInteger(sinks) && sinks < freeHeatSinks(record)) out.push(finding("heat", "note", `${isFusion(record.engine.type) ? "A fusion engine" : "The engine"} gives ${freeHeatSinks(record)} heat sinks at no weight; the unit has only ${sinks}.`, { where: { field: "heatSinks" }, cite: tm(104) }));
    if (bookOf(record)) {
      // Master Rules, Revised p. 128: the number of heat sinks "must be equal to" the heat the energy weapons make in a turn, and a fusion engine's ten come with it. Fewer is the error above; more is wasted
      // weight, said as a note (our reading: the book states the number, not what to say of a surplus).
      const free = freeHeatSinks(record);
      if (Number.isInteger(sinks) && sinks > Math.max(heat, free)) {
        const message = free >= heat ? `A fusion engine's ${String(free)} free heat sinks already cover the ${plural(heat, "point")} of heat, and the unit has ${String(sinks - free)} more.` : `The book has as many heat sinks as the energy weapons make heat: ${String(heat)} here, and the unit has ${String(sinks - heat)} more.`;
        out.push(finding("heat", "note", message, { where: { field: "heatSinks" }, cite: tm(104) }));
      }
    } else if (heat === 0 && sinks > freeHeatSinks(record)) out.push(finding("heat", "note", "The unit carries no energy weapon, so it needs no heat sinks beyond the free ones.", { where: { field: "heatSinks" }, cite: tm(104) }));
    const amps = amplifierTons(record, catalog);
    if (amps > 0) out.push(finding("heat", "note", `The ${record.engine.type === "fuel-cell" ? "fuel cell" : "internal combustion"} engine needs power amplifiers for the energy weapons: ${tons(amps)}, in the weight and taking no slot.`, { where: { field: "engine" }, cite: tm(107) }));
    return out;
  },
};

const BAD_PLACE: Record<string, string> = { rot: "The rotor carries no equipment." };
/** Tactical Operations p. 222: a mast mount holds sensors and the like above a VTOL's rotor. No weapon goes there. */
const onMast = (record: VehicleRecord, m: VehicleRecord["mounts"][number], catalog: Catalog): boolean => {
  const kind = rowOf(m, record, catalog)?.kind;
  return m.location === "rot" && kind !== undefined && kind !== "weapon" && kind !== "ammunition" && record.mounts.some((other) => (other.equipmentId ?? "").startsWith("vtol-mast-mount-"));
};

/** Why a row the vehicle may not have is not offered: the rules level it needs, or its tech base, year or era. */
function unavailableReason(row: EquipmentRow, record: VehicleRecord, catalog: Catalog): string {
  const level = equipmentLevel(row);
  const phase = equipmentPhase(row, { ...record, unitType: "mech" }, catalog);
  const needs = levelIn(level, phase, row.prototypeLevel);
  return !levelAtLeast(record.rulesLevel ?? DEFAULT_LEVEL, needs) ? `needs ${levelRow(needs, rulesetOf(record.editionId)).label} rules` : "is not available to this unit's tech base, year or era";
}

/** The engine, armor and items the vehicle's time catches in their prototype years. */
const prototypeCheck: VehicleCheck = {
  id: "prototype",
  run({ record, catalog }) {
    const out: Finding[] = [];
    const subject = subjectOf(record);
    const say = (name: string, dates: string, prototypeLevel: RulesLevel | undefined, where: Finding["where"]) => {
      const said = prototypeNote(name, record, dates, prototypeLevel);
      out.push(finding("prototype", "note", said.message, { where, cite: said.cite, prototype: said.prototype }));
    };
    const part = (table: Record<string, PartFacts & { name: string }>, key: string, what: string, field: string) => {
      const row = own(table, key) ? table[key] : undefined;
      if (row === undefined) return;
      const read = vehiclePart(row);
      if (partPhase(read, subject) === "prototype") say(`${read.name} ${what}`, datesText(partPrototype(read, record.techBase), partSpans(read, record.techBase)?.[0]?.from), read.prototypeLevel, { field });
    };
    // An internal combustion engine has no dates (TechManual p. 101).
    if (!unpowered(record) && record.engine.type !== "ice") part(ENGINE_TYPES.types, record.engine.type, "engine", "engine");
    if (assignedArmor(record) > 0) for (const type of armorTypesWorn(record)) part(ARMOR.types, type, "armor", "armor.type");
    for (const m of record.mounts) {
      const row = rowOf(m, record, catalog);
      if (row && equipmentPhase(row, subject, catalog) === "prototype") say(row.name, datesText(row.prototypeYear, row.availability[0]?.from), row.prototypeLevel, { mountId: m.id });
    }
    return out;
  },
};

const equipmentCheck: VehicleCheck = {
  id: "equipment",
  run({ record, catalog }) {
    const out: Finding[] = [];
    const edition = bookOf(record);
    const places = mountLocations(record);
    const slots = slotTally(record, catalog);
    // The book may set no limit on the items a vehicle carries (The BattleTech Compendium, audit s. 4.2): the slot count is then our editor's alone.
    if (edition?.rules.itemLimit !== false && slots.used > slots.available) {
      const why = slots.lost.map((l) => `${plural(l.slots, "slot")} to the ${l.label}`).join(" and ");
      out.push(finding("equipment", "error", `The items use ${plural(slots.used, "slot")}, but the vehicle has ${slots.available} (${baseSlots(record)} for its weight${why === "" ? "" : `, less ${why}`}).`, { where: { field: "mounts" }, cite: threeArmor(record) ?? tm(98) }));
    }
    for (const m of record.mounts) {
      const row = rowOf(m, record, catalog);
      const name = m.name || "an unnamed item";
      const at = { mountId: m.id };
      if (m.equipmentId === null || row === undefined) {
        out.push(finding("equipment", "warning", `${name} is not in our equipment table, so its weight, slots and rules are not checked.`, { where: at }));
      } else {
        if (edition) {
          // An edition with a book of its own builds from that book's list alone, each base keeping to its own equipment; the book keeps some of its items from vehicles (p. 130 and the entries).
          if (!rowOffered(row, record.editionId, record.rulesLevel)) out.push(finding("equipment", "error", `${name} is not in ${edition.book.name}, so a vehicle built under that book may not use it.`, { where: at, cite: constructionCite(edition.book) }));
          else if (edition.rules.heatSinkField.stems.includes(stemOf(row.id))) out.push(finding("equipment", "error", `${row.name} is counted in the Heat sinks field, not mounted as an item.`, { where: at, cite: { book: vehicleBook(edition.book), page: edition.rules.heatSinkField.page } }));
          else if (!mountableOn(row, "vehicle")) {
            const barred = edition.rules.mechOnly.find((entry) => entry.stems.includes(stemOf(row.id)));
            out.push(finding("equipment", "error", `${row.name} is for BattleMechs only in ${edition.book.name}; a vehicle may not mount it.`, { where: at, ...(barred === undefined ? {} : { cite: { book: vehicleBook(edition.book), page: barred.page } }) }));
          } else if (!baseFits(row.techBase, record.techBase, row.availability, record.editionId)) {
            out.push(finding("equipment", "error", `${name} is ${sideName(row.techBase)} equipment, which ${record.techBase === "clan" ? "a" : "an"} ${sideName(record.techBase)} vehicle may not use.`, { where: at, cite: constructionCite(edition.book) }));
          }
          // The heavy Gauss rifle (p. 138): a conventional vehicle takes it in the front or the rear, and only a fusion engine powers it.
          const gauss = edition.rules.heavyGauss;
          if (gauss !== undefined && gauss.stems.includes(stemOf(row.id))) {
            if (m.location !== "body" && !gauss.places.includes(m.location)) out.push(finding("equipment", "error", "The heavy Gauss rifle goes in the front or the rear of a vehicle, not a side or the turret.", { where: at, cite: { book: vehicleBook(edition.book), page: gauss.page } }));
            if (!isFusion(record.engine.type)) out.push(finding("equipment", "error", "A heavy Gauss rifle needs a fusion engine; this vehicle's is not one.", { where: at, cite: { book: vehicleBook(edition.book), page: gauss.page } }));
          }
        } else if (!mountableOn(row, "vehicle")) out.push(finding("equipment", "error", `${row.name} is not printed for vehicles.`, { where: at, cite: row.cite }));
        else if (!equipmentOffered(row, record, catalog)) out.push(finding("equipment", "warning", `${row.name} ${unavailableReason(row, record, catalog)}.`, { where: at, cite: row.cite }));
        // The munition chosen for a mine dispenser or grenade launcher: one the item does not take reads as the default; one the unit may not have is advice, as any item is.
        const choices = edition ? [] : choicesFor(row, catalog, record.editionId); // the book has no mine dispenser or grenade launcher to choose a munition for
        if (choices.length > 0) {
          const chosen = chosenMunition(row, m.munition, catalog, record.editionId);
          if (m.munition !== undefined && !choices.some((c) => c.id === m.munition)) out.push(finding("equipment", "note", `${name} names the munition ${quoted(m.munition)}, which it does not take; it counts as ${chosen?.name ?? "the standard type"}.`, { where: at, cite: row.cite }));
          else if (chosen !== undefined && !equipmentOffered(asEquipment(chosen, "vehicle"), record, catalog)) out.push(finding("equipment", "warning", `${chosen.name} ${unavailableReason(chosen, record, catalog)}.`, { where: at, cite: chosen.cite }));
        }
        const facts = itemFacts(m, record, catalog);
        // A bin of at least a ton is TechManual's rule; the book asks a ton for each kind of weapon in all, which the minimum-ammunition check below says (p. 120).
        if (facts.ammo) {
          const small = SMALL_BIN.test(row.id.replace(/^ammo-/, ""));
          const least = small ? VEHICLE_RULES.ammo.smallMinTons : VEHICLE_RULES.ammo.minTons;
          const lot = edition === undefined ? undefined : small ? edition.rules.ammoLot.machineGunTons : edition.rules.ammoLot.tons;
          // The book sells ammunition by the ton, machine gun ammunition by the half ton (p. 120); the book's own minimum is the check below.
          // Fractional accounting has ammunition in any amount (Maximum Tech p. 57).
          if (isFractional(record)) {
            if ((facts.tons ?? 0) <= 0) out.push(finding("equipment", "error", `${name} is an empty bin.`, { where: at, cite: VEHICLE_RULES.ammo.cite, rule: "equipment-ammo" }));
          } else if (lot !== undefined) {
            if (!Number.isInteger(tidy((facts.tons ?? 0) / lot))) out.push(finding("equipment", "error", `${name} is a bin of ${tons(facts.tons ?? 0)}; the book sells ${small ? "machine gun ammunition by the half ton" : "this ammunition by the ton"}.`, { where: at, cite: VEHICLE_RULES.ammo.cite, rule: "equipment-ammo" }));
          } else if ((facts.tons ?? 0) < least) out.push(finding("equipment", "error", `${name} is a bin of ${tons(facts.tons ?? 0)}; a bin of this ammunition is at least ${tons(least)}.`, { where: at, cite: VEHICLE_RULES.ammo.cite, rule: "equipment-ammo" }));
        }
        // TechManual p. 242: ground and naval vehicles, not a VTOL, and one to a location.
        if (!edition && stemOf(row.id).startsWith("bridgelayer-")) {
          if (record.motive === "vtol") out.push(finding("equipment", "error", "A VTOL may not carry a bridgelayer.", { where: at, cite: { book: "TechManual", page: 242 } }));
          else if (record.mounts.some((other) => other.id !== m.id && other.location === m.location && (other.equipmentId ?? "").startsWith("bridgelayer-"))) out.push(finding("equipment", "error", `${name}: a location holds one bridgelayer.`, { where: at, cite: { book: "TechManual", page: 242 } }));
        }
        if (m.location === "body" && facts.weapon) out.push(finding("equipment", "error", `${name} is a weapon in the body, which has no firing arc; put it in a side, the rear, the front or the turret.`, { where: at, cite: tm(107), rule: "equipment-place" }));
      }
      if (own(BAD_PLACE, m.location) && !onMast(record, m, catalog)) out.push(finding("equipment", "error", `${name}: ${BAD_PLACE[m.location]}`, { where: at, cite: tm(107), rule: "equipment-place" }));
      else if (!places.includes(m.location) && !own(BAD_PLACE, m.location)) out.push(finding("equipment", "error", m.location === "t" ? `${name} is in the turret, and the vehicle has none.` : `${name} is in ${quoted(m.location)}, which this vehicle does not have.`, { where: at, cite: tm(107), rule: "equipment-place" }));
    }
    // Ammunition: each ammunition-fed weapon needs a bin of its ammunition, and a bin needs a weapon.
    const weapons = new Set<string>();
    const ammo = new Set<string>();
    for (const m of record.mounts) {
      const row = rowOf(m, record, catalog);
      if (!row) continue;
      if (row.kind === "weapon") weapons.add(row.id);
      if (row.kind === "ammunition") ammo.add(row.id);
    }
    const hasBin = (weaponId: string): boolean => {
      const base = ammoIdOf(weaponId);
      if (ammo.has(base)) return true;
      const half = base.replace(/-is$/, "-half-is").replace(/-clan$/, "-half-clan");
      return weaponId.includes("machine-gun") && ammo.has(half);
    };
    for (const id of weapons) {
      if (!edition && catalog.byId(ammoIdOf(id)) !== undefined && !hasBin(id)) out.push(finding("equipment", "warning", `${catalog.byId(id)?.name ?? id} has no ammunition on the unit.`, { where: { field: "mounts" }, cite: VEHICLE_RULES.ammo.cite, rule: "equipment-ammo" }));
    }
    for (const id of ammo) {
      // A half-ton bin (ammo-machine-gun-half-is) feeds the same weapon as the full ton.
      const weapon = id.replace(/^ammo-/, "").replace(/-half-(is|clan)$/, "-$1");
      const fits = [...weapons].some((w) => w === weapon || catalog.byId(id)?.feeds !== undefined);
      if (!fits) out.push(finding("equipment", "note", `${catalog.byId(id)?.name ?? id} has no weapon on the unit that fires it.`, { where: { field: "mounts" } }));
    }
    // One ECM suite, one TAG and one targeting computer a unit (Master Rules, Revised pp. 136, 147, 148): the same list the 'Mech check reads.
    const book = rulesetOf(record.editionId).rules;
    if (edition && book) {
      for (const limit of book.onePerUnit) {
        const found = record.mounts.filter((m) => limit.stems.includes(stemOf(m.equipmentId ?? "")));
        for (const extra of found.slice(1)) out.push(finding("equipment", "error", `${extra.name} is one ${limit.what} too many; ${book.name} allows one to a unit.`, { where: { mountId: extra.id }, cite: { book: vehicleBook(book), page: limit.page } }));
      }
    }
    return out;
  },
};

const turretCheck: VehicleCheck = {
  id: "turret",
  run({ record }) {
    if (!record.turret || record.motive === "vtol") return [];
    // An OmniVehicle turret has the weight its base set and may be empty in a configuration (TechManual p. 108); a fixed weight of nothing is the empty turret's note again.
    if (record.turretTons !== undefined && record.turretTons > 0) return [];
    const inside = record.mounts.some((m) => m.location === "t");
    return inside ? [] : [finding("turret", "note", "The turret holds nothing, so it weighs nothing; a vehicle may go without it.", { where: { field: "turret" }, cite: tm(107) })];
  },
};

const timeCheck: VehicleCheck = {
  id: "time",
  run({ record }) {
    const level = record.rulesLevel ?? DEFAULT_LEVEL;
    const out: Finding[] = [];
    if (level !== "introductory" && record.year === null) out.push(finding("time", "warning", `A year is needed at ${levelRow(level).label} rules: it decides which parts and equipment are available.`, { where: { field: "year" } }));
    else if (record.year !== null && eraNeedsPick(record)) out.push(finding("time", "note", `The year ${num(record.year)} falls in two eras; pick one, since it decides the tech base.`, { where: { field: "era" } }));
    const dates = VEHICLE_CLASS_DATES;
    const phase = phaseIn([{ from: dates.production }], dates.prototype, windowOf(record));
    if (phase === null) out.push(finding("time", "warning", `Combat vehicles are not built before ${String(dates.prototype)} (prototypes) and ${String(dates.production)} (production).`, { where: { field: "year" }, cite: dates.cite }));
    else if (phase === "prototype" && !levelAtLeast(level, "experimental")) out.push(finding("time", "warning", `Before ${String(dates.production)} a combat vehicle is a prototype, which needs Experimental rules.`, { where: { field: "year" }, cite: dates.cite }));
    const row = motiveRowOf(record);
    if (row && !levelAtLeast(level, row.level)) out.push(finding("level", "warning", `A ${row.label} vehicle needs ${levelRow(row.level).label} rules.`, { where: { field: "motive" }, cite: MOTIVE_CITE }));
    return out;
  },
};

const OFFICIAL_ID = "official";
/** The design as the OFFICIAL mark sees it: everything but the name, the notes, the picture, the mark, the rules level and the design quirks. */
export function vehicleDesignKey(record: VehicleRecord): string {
  const design: Record<string, unknown> = { ...record };
  for (const key of ["name", "notes", "picture", "official", "rulesLevel", "id", "quirks", "customQuirks"]) delete design[key];
  design.mounts = record.mounts.map((m) => canon({ ...m, id: undefined, quirks: undefined })).sort();
  return canon(design);
}
/** Marks a vehicle OFFICIAL in the named book, keeping the design as it is now. Does nothing without a book. */
export function markVehicleOfficial(draft: VehicleRecord, book: string, page?: number | null): void {
  const named = book.trim();
  if (!named) return;
  draft.official = { status: "official", book: named, design: vehicleDesignKey(draft), ...(page !== undefined && page !== null && Number.isInteger(page) && page > 0 ? { page } : {}) };
}
export function vehicleOfficialState(record: VehicleRecord): OfficialState {
  const mark = record.official;
  const book = mark?.book?.trim();
  if (mark?.status !== "official" || !book || mark.design === undefined) return { official: false };
  if (mark.design !== vehicleDesignKey(record)) return { official: false, changedFrom: book };
  return mark.page === undefined ? { official: true, book } : { official: true, book, page: mark.page };
}
const officialCheck: VehicleCheck = {
  id: OFFICIAL_ID,
  run({ record }) {
    const state = vehicleOfficialState(record);
    return !state.official && state.changedFrom !== undefined ? [finding(OFFICIAL_ID, "note", `Marked official, but ${officialLabel(state).detail}.`, { where: { field: "official" } })] : [];
  },
};

/** Flank MP, so the panel and the sheet say it from one place. */
export const speedText = (record: Pick<VehicleRecord, "cruise">): string => `${num(record.cruise)} cruising, ${num(flankMP(record))} flank`;

/** OmniVehicles: the base, the pods, the turret of a fixed weight and the heat sinks (rules/vehicle/omni.ts). Master Rules, Revised (p. 129) reads the same checks with its own page and turret figures. */
const omniCheck: VehicleCheck = {
  id: "omni",
  run({ record, catalog }) {
    return omniFindings(record, catalog);
  },
};

/** Artemis IV under the book (p. 131): every launcher of a class carries it or none does. A vehicle's mount has no link to its launcher, so each Artemis goes to the next launcher in its own location that has none yet
 * (our reading of p. 131: an Artemis sits with the launcher it serves, and in order where a location holds several). */
const artemisCheck: VehicleCheck = {
  id: "artemis",
  run({ record, catalog }) {
    const edition = bookOf(record);
    if (!edition) return [];
    const launchers = record.mounts.filter((m) => /^(lrm|srm|mml)-\d+-(is|clan)$/.test(m.equipmentId ?? ""));
    const armed = new Set<string>();
    for (const a of record.mounts) {
      if (!/^(prototype-)?artemis-iv-/.test(a.equipmentId ?? "") || rowOf(a, record, catalog)?.needs !== "launcher") continue;
      const host = launchers.find((l) => l.location === a.location && !armed.has(l.id));
      if (host) armed.add(host.id);
    }
    if (armed.size === 0) return [];
    const items = launchers.map((l) => ({ id: l.id, name: l.name || rowOf(l, record, catalog)?.name || "an unnamed launcher", equipmentId: l.equipmentId, place: ` in the ${vehicleLocationName(l.location)}` }));
    return artemisByClass(edition.book, items, armed).map(({ launcher, message }) => finding("artemis", "error", message, { where: { mountId: launcher.id }, cite: { book: vehicleBook(edition.book), page: edition.book.artemis.page } }));
  },
};

/** Minimum ammunition under the book: p. 128 sends a vehicle's builder to the BattleMech rule (p. 120), which the 'Mech check reads too. */
const minimumAmmoCheck: VehicleCheck = {
  id: "minimum-ammo",
  run({ record, catalog }) {
    const edition = bookOf(record);
    // An OmniVehicle's base is not a unit and its ammunition goes in pods (pp. 120, 129), as the 'Mech check reads it.
    if (!edition || omniLinkOf(record.omni)?.isBase === true) return [];
    const weapons: AmmoWeapon[] = [];
    const bins: AmmoBin[] = [];
    for (const m of record.mounts) {
      const facts = itemFacts(m, record, catalog);
      if (facts.row === undefined) continue;
      // With fractional accounting any amount will do (Maximum Tech p. 57), so a bin counts as the least the book asks.
      if (facts.ammo) bins.push({ row: facts.row, tons: isFractional(record) ? Math.max(VEHICLE_RULES.ammo.minTons, facts.tons ?? 0) : (facts.tons ?? VEHICLE_RULES.ammo.minTons) });
      else weapons.push({ mountId: m.id, row: facts.row, place: ` in the ${vehicleLocationName(m.location)}` });
    }
    return ammoShortfalls(edition.book, weapons, bins, catalog).map(({ mountId, message }) => finding("minimum-ammo", "error", message, { where: { mountId }, cite: { book: vehicleBook(edition.book), page: edition.book.minimumAmmo.page } }));
  },
};

/** The Vehicle Table's own line beside a type, where the edition prints one (The BattleTech Manual pp. 80-81): the ground the type may not
 * enter, as a note. An edition whose table prints no such line says nothing. */
const tableLimitsCheck: VehicleCheck = {
  id: "table-limits",
  run({ record }) {
    const edition = bookOf(record);
    const page = edition?.book.vehicle?.checkPages["table-limits"];
    const ground = edition?.book.vehicle?.terrain?.[record.motive];
    if (edition === undefined || page === undefined || ground === undefined) return [];
    const label = motiveRowOf(record)?.label ?? record.motive;
    return [finding("table-limits", "note", `${label} vehicles may not enter ${ground}.`, { where: { field: "motive" }, cite: { book: vehicleBook(edition.book), page } })];
  },
};

const quirkCheck: VehicleCheck = { id: "quirks", run: ({ record, catalog }) => quirkFindings(vehicleQuirkSubject(record, catalog)) };
export const VEHICLE_CHECKS: VehicleCheck[] = [typeCheck, flatbedCheck, weightCheck, engineCheck, armorCheck, heatCheck, equipmentCheck, turretCheck, timeCheck, prototypeCheck, officialCheck, quirkCheck, tableLimitsCheck];
/** The checks of an edition's own vehicle rules, run after the table above and each returning nothing where the edition has none. */
const levelThreeCheck: VehicleCheck = { id: "level-three", run: ({ record, catalog }) => levelThreeFindings(record, catalog) };
export const EDITION_VEHICLE_CHECKS: VehicleCheck[] = [omniCheck, artemisCheck, minimumAmmoCheck, levelThreeCheck];

/** Every finding for the unit. Never throws: a check that fails on a record it does not understand gives a note. Under an edition with its own book, the checks the book has no rules for are left out (it names no
 * year, era or rules level) and each finding is cited to the book's page for its rule. */
export function checkVehicle(record: VehicleRecord, catalog: Catalog): Finding[] {
  return raiseForPrototypes(record, record.rulesLevel ?? DEFAULT_LEVEL, (rated) => checksOf(rated, catalog));
}

function checksOf(record: VehicleRecord, catalog: Catalog): Finding[] {
  const edition = bookOf(record);
  const off = edition?.rules.checksOff ?? [];
  const found = [...VEHICLE_CHECKS, ...EDITION_VEHICLE_CHECKS]
    .filter((check) => !off.includes(check.id))
    .flatMap((check) => {
      try {
        return check.run({ record, catalog });
      } catch {
        return [finding(check.id, "note", `The ${check.id} check could not read this unit.`)];
      }
    });
  // A rule of a later book (Tactical Operations, Interstellar Operations) is not on any page of this one: its cite is left off rather than given a page it is not on.
  const marked = edition === undefined ? found : found.map((f) => (f.cite !== undefined && f.cite.book !== "TechManual" && f.cite.book !== vehicleBook(edition.book) ? { ...f, rule: "later-book" } : f));
  return citeToEdition(marked, record.editionId, "vehicle");
}
