// The C-bill cost of a Combat Vehicle: TechManual's Combat Vehicle Costs table (printed p. 279) for the structure, engine, heat sinks, armor, turret
// and power amplifiers, the equipment prices the 'Mech cost uses (data/cost.ts), and the Final Unit Cost Formulas Table (p. 285) for the tonnage
// multiplier. An item with no printed price is left out and listed in `unpriced`. Rounded up to a hundredth of a C-bill, as errata v8.0 says of p. 274.
// Under an edition with a book of its own (Master Rules, Revised) the book's Vehicle Costs Table and Cost Multipliers (printed p. 150) and price list (p. 151) are cited instead; every formula is
// equal to TechManual's, so the figures are the same. What changes is what is priced: a part or item the book does not list is unpriced and never taken at a TechManual figure, the ammunition carried is
// bought at the price list's price a ton (the list's weapon prices are "unloaded", and Maximum Tech, Revised prints costs that include the rounds), and there is no OmniVehicle factor, which p. 150
// does not print.
import { quirksOffered, reputationFactor } from "../quirks";
import { CONVERSION_GEAR_COST } from "../../data/transformable-gear";
import { conversionGearCost, conversionGearShareOf, isConversionGear } from "../conversion-gear";
import { ARMOR_COST, ENGINE_COST, NON_FUSION_ENGINES } from "../../data/cost";
import { rowOffered, rulesetOf } from "../../data/rulesets";
import { COST_FORMULA_CITE, VEHICLE_CHASSIS_COST, VEHICLE_COST } from "../../data/vehicle";
import type { BookPage } from "../../data/vehicle";
import { ammoBinPrice, costRulesOf, perTonCost, priceOf, roundUpCents } from "../cost";
import type { Catalog } from "../catalog";
import { partInBook } from "./availability";
import { amplifierTons, armorTonsByType, extraTurretTons, patchworkActive, sponsonTons, engineRating, freeHeatSinks, itemFacts, vehicleEngineOf, liftTons, motiveRowOf, rowOf, structureTons, controlTons, turretTons } from "./vehicle";
import type { VehicleRecord } from "./vehicle";
import { own, stemOf } from "../walk";

export interface VehicleCostLine {
  label: string;
  cost: number;
  how: string;
  cite: BookPage;
}
export interface VehicleCost {
  total: number;
  lines: VehicleCostLine[];
  /** The Omni factor (1.25 or 1) times (1 + tons / the motive type's divisor). */
  multiplier: number;
  unpriced: { name: string; why: string }[];
  /** true: the edition's books print no price at all and borrow none (BattleTech, Second Edition), so nothing is worked out and no later\n   * book's table stands in. Every other field is then empty. */
  none?: true;
}

const money = (x: number): string => String(Math.round(x * 1000) / 1000).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

export function vehicleCost(record: VehicleRecord, catalog: Catalog, options: { omni?: boolean } = {}): VehicleCost {
  const lines: VehicleCostLine[] = [];
  const unpriced: VehicleCost["unpriced"] = [];
  // Under an edition with its own cost tables the book's page is the cite, and the book's lists decide what is priced (all of it from p. 150, the equipment from p. 151).
  const book = rulesetOf(record.editionId).rules;
  const edition = book?.vehicle === undefined ? undefined : { book, rules: book.vehicle };
  // What prices the lines: the edition's own cost tables, or those of the book it borrows them from (the Third Edition's are the 1998 Master Rules'):
  // every figure and cite is that book's, as the 'Mech cost reads its borrowed tables.
  const pricing = edition === undefined ? undefined : costRulesOf(record.editionId);
  // A book that prints no price and borrows none (CityTech's edition) prices nothing: no line is taken from a later book's cost table.
  if (edition !== undefined && pricing === undefined) return { total: 0, lines: [], multiplier: 1, unpriced: [], none: true };
  const cite: BookPage = pricing === undefined ? VEHICLE_COST.cite : { book: pricing.book, page: pricing.cost.tables.vehicle };
  const add = (label: string, cost: number, how: string, at: BookPage = cite) => lines.push({ label, cost, how, cite: at });
  const motive = motiveRowOf(record);
  const structure = structureTons(record);
  add("Internal structure", VEHICLE_COST.structurePerTon * structure, `${money(VEHICLE_COST.structurePerTon)} x ${String(structure)} t`);
  add("Control systems", VEHICLE_COST.controlsPerTon * controlTons(record), `${money(VEHICLE_COST.controlsPerTon)} x ${String(controlTons(record))} t`);
  const lift = liftTons(record);
  if (lift > 0) {
    const rotor = motive?.lift === "rotor";
    const each = rotor ? VEHICLE_COST.rotorPerTon : VEHICLE_COST.liftPerTon;
    add(rotor ? "Rotors" : motive?.lift === "dive" ? "Dive equipment" : "Lift equipment", each * lift, `${money(each)} x ${String(lift)} t`);
  }
  const rating = engineRating(record);
  // The engines of Maximum Tech, Revised's Combined Engines Table (p. 58) are priced from the one engine cost table.
  const level3 = edition?.rules.levelThree;
  const level3Engine = level3 !== undefined && own(level3.engines, record.engine.type) !== undefined && partInBook("engines", record.engine.type, record);
  // The advanced engines of TO:AUE (pp. 119-120) are priced from the one engine cost table too (p. 219).
  const advanced = vehicleEngineOf(record.engine.type)?.cite !== undefined;
  const perRating = own(VEHICLE_COST.engine, record.engine.type) ? VEHICLE_COST.engine[record.engine.type] : level3Engine || advanced ? own(ENGINE_COST.rows, record.engine.type)?.perRating : undefined;
  if (edition && !edition.rules.engines.includes(record.engine.type) && !level3Engine) unpriced.push({ name: "the engine", why: `${edition.book.book} does not list it` });
  else if (rating === null || perRating === undefined) unpriced.push({ name: "the engine", why: perRating === undefined ? "the cost table has no such engine" : "its rating is not known" });
  else add("Engine", (perRating * rating * record.tons) / VEHICLE_COST.engineDivisor, `${money(perRating)} x ${String(rating)} x ${String(record.tons)} / ${String(VEHICLE_COST.engineDivisor)}`);
  // Heat sinks: the cost table frees a fusion engine's first ten (TechManual p. 279: "with fusion engine ... over 10"); with any other engine, the fission and fuel cell engines that give sinks no weight included, every sink is paid for.
  const paid = Math.max(0, record.heatSinks.count - (NON_FUSION_ENGINES.includes(record.engine.type) ? 0 : freeHeatSinks(record)));
  if (paid > 0) add("Heat sinks", VEHICLE_COST.heatSinkEach * paid, `${money(VEHICLE_COST.heatSinkEach)} x ${String(paid)}`);
  // The advanced armor types are priced per ton as the 'Mech table prices them (TO:AUE p. 217, IO:AE p. 215).
  // Patchwork armor is priced by location: each type's tons at that type's price (Maximum Tech p. 75; the weight is worked per location, `armorTonsByType`).
  const patchy = patchworkActive(record);
  for (const [type, typeTons] of Object.entries(armorTonsByType(record))) {
    const armorEach = own(VEHICLE_COST.armorPerTon, type) ? VEHICLE_COST.armorPerTon[type] : own(ARMOR_COST.rows, type)?.perTon;
    if (typeTons === null) unpriced.push({ name: `${type} armor`, why: "its weight is not known" });
    else if (typeTons > 0) {
      if (edition && !partInBook("armor", type, record)) unpriced.push({ name: `${type} armor`, why: `${edition.book.book} does not list it` });
      else if (armorEach === undefined) unpriced.push({ name: `${type} armor`, why: "the cost table has no such armor" });
      else add(patchy ? `Armor (${type})` : "Armor", armorEach * typeTons, `${money(armorEach)} x ${String(typeTons)} t`);
    }
  }
  const turret = turretTons(record, catalog);
  if (turret > 0) add("Turret", VEHICLE_COST.turretPerTon * turret, `${money(VEHICLE_COST.turretPerTon)} x ${String(turret)} t`);
  // A second turret and a chin turret cost as the first, 5,000 a ton of the turret; a pair of sponsons 4,000 a ton of the pair (Maximum Tech, Revised p. 88).
  if (level3 !== undefined) {
    const at: BookPage = { book: level3.book, page: level3.turrets.costPage };
    for (const [label, tons, each] of [["Second turret", extraTurretTons(record, catalog, "t2"), VEHICLE_COST.turretPerTon], ["Chin turret", extraTurretTons(record, catalog, "ch"), VEHICLE_COST.turretPerTon], ["Sponson turrets", sponsonTons(record, catalog), level3.turrets.sponsonPerTon]] as const) {
      if (tons > 0) add(label, each * tons, `${money(each)} x ${String(tons)} t`, at);
    }
  }
  const amps = amplifierTons(record, catalog);
  if (amps > 0) add("Power amplifiers", VEHICLE_COST.amplifierPerTon * amps, `${money(VEHICLE_COST.amplifierPerTon)} x ${String(amps)} t`);
  // Equipment, one mount at a time, at the prices the 'Mech cost uses.
  for (const m of record.mounts) {
    const row = rowOf(m, record, catalog);
    if (row === undefined) {
      unpriced.push({ name: m.name || "an unnamed item", why: "not in our equipment table" });
      continue;
    }
    // Fan-made conversion gear is priced below, as a share of the base cost, in every edition with cost tables.
    if (isConversionGear(row)) continue;
    if (edition && row.kind === "ammunition") {
      // The price a ton, or "N x normal" (p. 151): the one shared function the 'Mech cost reads too.
      const items = record.mounts.flatMap((w) => {
        const weapon = rowOf(w, record, catalog);
        return weapon === undefined ? [] : [{ row: weapon }];
      });
      const bin = ammoBinPrice(row, itemFacts(m, record, catalog).tons ?? 0, record.editionId, items, catalog, { unit: "vehicle", book: edition.book.book });
      if (typeof bin === "string") unpriced.push({ name: row.name, why: bin });
      else add(row.name, bin.cost, bin.how, bin.cite);
      continue;
    }
    const found = priceOf(row, record.editionId);
    const facts = itemFacts(m, record, catalog);
    if (!found) {
      // Under the edition: the book lists the row and prints no price (cargo space), or does not list it at all.
      unpriced.push({ name: row.name, why: edition ? (rowOffered(row, record.editionId) ? `${edition.book.book} prints no price for it` : `${edition.book.book} does not list it`) : "the cost tables print no price for it" });
      continue;
    }
    const at = found.cite;
    if (typeof found.price === "number") add(row.name, found.price, money(found.price), at);
    else if ("perTon" in found.price) add(row.name, perTonCost(found.price.perTon, facts.tons ?? 0), `${money(found.price.perTon)} x ${String(Math.ceil(facts.tons ?? 0))} t`, at);
    else if ("perWeight" in found.price) add(row.name, found.price.perWeight * (facts.tons ?? 0) + (found.price.base ?? 0), `${money(found.price.perWeight)} x ${String(facts.tons ?? 0)} t`, at);
    else if ("perUnitTon" in found.price) add(row.name, found.price.perUnitTon * record.tons, `${money(found.price.perUnitTon)} x ${String(record.tons)}`, at);
    else if ("perUnitTonAmountSquared" in found.price) {
      const n = m.amount ?? row.amount?.min ?? 0;
      add(row.name, found.price.perUnitTonAmountSquared * record.tons * n * n, `${money(found.price.perUnitTonAmountSquared)} x ${String(record.tons)} x ${String(n)} x ${String(n)}`, at);
    } else if ("perUnitTonSquared" in found.price) add(row.name, found.price.perUnitTonSquared * record.tons * record.tons, `${money(found.price.perUnitTonSquared)} x ${String(record.tons)} x ${String(record.tons)}`, at);
    else if ("perRating" in found.price) add(row.name, found.price.perRating * (engineRating(record) ?? 0), `${money(found.price.perRating)} x ${String(engineRating(record) ?? 0)}`, at);
    else if ("perAmount" in found.price) add(row.name, found.price.perAmount * (m.amount ?? row.amount?.min ?? 0), `${money(found.price.perAmount)} x ${String(m.amount ?? row.amount?.min ?? 0)}`, at);
    else unpriced.push({ name: row.name, why: "its price depends on the 'Mech's engine" });
  }
  const gearShare = conversionGearShareOf(record.mounts, catalog);
  if (gearShare > 0) {
    const base = lines.reduce((sum, line) => sum + line.cost, 0);
    add("Conversion gear", conversionGearCost(gearShare, base), `${String(CONVERSION_GEAR_COST.costFactorPerShare)} x ${String(Math.round(gearShare * 100))}% x ${money(base)}`, CONVERSION_GEAR_COST.cite);
  }
  // p. 150 prints no OmniVehicle factor, so under the book a vehicle marked Omni costs as any other (the edition's `omni.costFactor`).
  // A book with no OmniVehicle rules (the Rules of Warfare) has no Omni factor.
  const omni = edition ? edition.rules.omni?.costFactor === true && (options.omni ?? record.omni !== undefined) : (options.omni ?? record.omni !== undefined);
  // A chassis modification that multiplies the final cost (the flotation hull, TO:AUE p. 219), once however many mounts name it.
  const chassisStems = new Set(record.mounts.map((m) => stemOf(m.equipmentId ?? "")).filter((s) => own(VEHICLE_CHASSIS_COST.factor, s)));
  const chassis = [...chassisStems].reduce((f, s) => f * (VEHICLE_CHASSIS_COST.factor[s] ?? 1), 1);
  const multiplier = (omni ? VEHICLE_COST.omniFactor : 1) * (1 + record.tons / (motive?.costDivisor ?? 100)) * chassis;
  // Good Reputation: 10% more C-bills a level, not on Clan machines (BattleMech Manual p. 84; Campaign Operations p. 226). Known
  // differences from MegaMek, kept: it charges 25% at level 2 where the book gives 20%, and it prices the quirk on 'Mechs only.
  const reputation = quirksOffered(record.editionId) ? reputationFactor(record.quirks, record.techBase === "clan") : 1;
  const total = roundUpCents(lines.reduce((sum, l) => sum + l.cost, 0) * multiplier * reputation);
  lines.push({ label: "Final cost multiplier", cost: 0, how: `${omni ? "1.25 x " : ""}(1 + ${String(record.tons)} / ${String(motive?.costDivisor ?? 100)})${chassis === 1 ? "" : ` x ${String(chassis)} (${[...chassisStems].join(", ")})`}`, cite: edition ? cite : COST_FORMULA_CITE });
  if (reputation !== 1) add("Good Reputation", 0, `x ${String(reputation)}`, { book: "Campaign Operations", page: 226 });
  return { total, lines, multiplier, unpriced };
}
