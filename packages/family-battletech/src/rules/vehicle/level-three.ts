// What Maximum Tech, Revised (FanPro 35013) asks of a vehicle at Level Three under Master Rules, Revised (plan 9, task 8): the turret options (pp. 65-66), VTOL rotors and boosters (pp. 66-67), the special additions
// and the one item each location may hold (pp. 67-71), the supercharger (p. 84), large engines (p. 58) and the armor of the Combined Armor Table (p. 75). Every figure is data on the edition's vehicle rules
// (`EditionVehicleLevelThree`, data/master-rules.ts); nothing here reads an edition id. Findings are advice, never refusals, and cite the book that prints the rule. Nothing quotes the book.
import { listedLevel, reachesListed, rulesetOf } from "../../data/rulesets";
import type { VehicleAddition } from "../../data/master-rules";
import type { Catalog } from "../catalog";
import type { Finding } from "../checks";
import { levelRow } from "../levels";
import { stemOf, tidy } from "../walk";
import { armorLocations, engineRating, heldIn, itemFacts, levelThreeOf, mountLocations, rowOf, turretOptions, vehicleLocationName } from "./vehicle";
import type { VehicleRecord } from "./vehicle";

const num = (x: number): string => String(tidy(x));

/** The addition rule a catalog row falls under: its id, without the tech base ending, is one of the rule's stems. */
const additionOf = (equipmentId: string | null, additions: readonly VehicleAddition[]): VehicleAddition | undefined => (equipmentId === null ? undefined : additions.find((a) => a.stems.includes(stemOf(equipmentId))));

/** The Initiative a vehicle's mobile HQ gives its side (p. 70): +1 for 3 to under 7 tons of communications gear, +2 for 7 or more, none for less. The gear is the tons chosen for the item; several count together as one package (our reading of p. 70). */
export function mobileHqBonus(record: VehicleRecord): number {
  const book = levelThreeOf(record)?.mobileHq;
  if (book === undefined) return 0;
  const tons = record.mounts.filter((m) => book.stems.includes(stemOf(m.equipmentId ?? ""))).reduce((sum, m) => sum + (m.amount ?? book.basicTons), 0);
  return tons >= book.advancedTons ? 2 : tons >= book.basicTons ? 1 : 0;
}

export function levelThreeFindings(record: VehicleRecord, catalog: Catalog): Finding[] {
  const book = levelThreeOf(record);
  if (book === undefined) return [];
  const out: Finding[] = [];
  const ruleset = rulesetOf(record.editionId);
  const say = (level: Finding["level"], message: string, page: number, where?: Finding["where"], check = "level-three") => out.push({ check, level, message, cite: { book: book.book, page }, ...(where === undefined ? {} : { where }) });
  const options = turretOptions(record);
  const vtol = record.motive === "vtol";
  const levelName = (level: Parameters<typeof levelRow>[0]) => levelRow(level, ruleset).label;

  // ---- What the record's level reaches ---------------------------------------------------------------------------------------------------
  const needs = (what: string, key: string, kind: "equipment" | "part", where?: Finding["where"]) => {
    const by = listedLevel(kind, key, ruleset);
    if (by !== undefined && !reachesListed(kind, key, ruleset, record.rulesLevel)) say("error", `${what} needs ${levelName(by.level)} rules.`, by.page, where);
  };
  for (const [flag, key, what] of [[options.second, "option:second-turret", "A second turret"], [options.sponsons, "option:sponsons", "Sponson turrets"], [options.chin, "option:chin-turret", "A chin turret"], [record.levelThree?.rotors, "option:rotors", "Dual and co-axial rotors"]] as const) {
    if (flag !== undefined) needs(what, key, "part", { field: "levelThree" });
  }
  for (const m of record.mounts) {
    const row = rowOf(m, record, catalog);
    if (row !== undefined) needs(m.name || row.name, row.id, "equipment", { mountId: m.id });
  }
  needs("This engine", `engine:${book.engines[record.engine.type]?.listedAs ?? record.engine.type}`, "part", { field: "engine" });
  needs("This armor", `armor:${record.armor.type}`, "part", { field: "armor.type" });
  // Reinforced structure (p. 62) and patchwork armor (p. 75): options of Level Three, the patchwork's armors of the Combined Armor Table (a vehicle has no hardened armor there).
  if (record.levelThree?.reinforced === true) needs("Reinforced structure", "structure:reinforced", "part", { field: "levelThree" });
  if (record.levelThree?.patchwork !== undefined) {
    needs("Patchwork armor", "option:patchwork", "part", { field: "levelThree" });
    const here = armorLocations(record);
    for (const [loc, type] of Object.entries(record.levelThree.patchwork)) {
      if (!here.includes(loc)) say("warning", `${vehicleLocationName(loc)} is given ${type} armor, but this vehicle has no such location.`, book.armorPage, { field: "levelThree" });
      if (!book.armor.includes(type)) say("error", `${type} armor is not one a vehicle may wear in a patchwork; the Combined Armor Table gives it no vehicle slots.`, book.armorPage, { field: "levelThree" });
      else needs(`${type} armor`, `armor:${type}`, "part", { field: "levelThree" });
    }
  }

  // ---- Large engines are rated above 400 (p. 58) -------------------------------------------------------------------------------------------
  const engine = book.engines[record.engine.type];
  const rating = engineRating(record);
  if (engine?.large === true && rating !== null && rating <= 400) say("error", `A large engine is rated above 400; this one is ${num(rating)}.`, book.enginePage, { field: "engine" }, "engine");

  // ---- Turrets (pp. 65-66) -------------------------------------------------------------------------------------------------------------------
  if (options.second === true) {
    if (vtol) say("error", "A VTOL has no first turret to add a second to; its single turret is the chin turret.", book.turrets.page, { field: "levelThree" });
    else if (!record.turret) say("error", "A second turret goes with a first: the vehicle has none.", book.turrets.page, { field: "levelThree" });
  }
  if (options.sponsons === true) {
    if (!book.turrets.sponsonMotives.includes(record.motive)) say("error", "Only tracked, wheeled and VTOL vehicles may have sponson turrets.", book.turrets.sponsonPage, { field: "levelThree" });
    const left = heldIn(record, catalog, ["sl"], true);
    const right = heldIn(record, catalog, ["sr"], true);
    if (tidy(left) !== tidy(right)) say("error", `The two sponsons must hold the same weight: the left holds ${num(left)} t and the right ${num(right)} t.`, book.turrets.sponsonPage, { field: "levelThree" });
  }
  if (options.chin === true && !book.turrets.chinMotives.includes(record.motive)) say("error", "Only a VTOL has a chin turret.", book.turrets.chinPage, { field: "levelThree" });
  if (record.levelThree?.rotors !== undefined && !book.rotors.motives.includes(record.motive)) say("error", "Dual and co-axial rotors are a VTOL's.", book.rotors.page, { field: "levelThree" });

  // ---- Items ----------------------------------------------------------------------------------------------------------------------------------
  const places = mountLocations(record);
  const occupants = new Map<string, Set<string>>();
  for (const m of record.mounts) {
    const row = rowOf(m, record, catalog);
    if (row === undefined) continue;
    const name = m.name || row.name;
    const at = { mountId: m.id };
    const stem = stemOf(row.id);
    if (book.booster.stems.includes(stem) && !book.booster.motives.includes(record.motive)) say("error", `${name} is for a VTOL only.`, book.booster.page, at);
    if (book.supercharger.stems.includes(stem) && book.supercharger.barredMotives.includes(record.motive)) say("error", "A supercharger is not for a VTOL or a naval vessel.", book.supercharger.page, at);
    const rule = additionOf(row.id, book.additions);
    if (rule === undefined) continue;
    if (rule.motives !== undefined && !rule.motives.includes(record.motive)) say("error", `${name} is not for a ${record.motive === "vtol" ? "VTOL" : record.motive} vehicle.`, rule.page, at);
    else if (vtol && (rule.top === true || rule.motiveSystem === true)) say("error", `A VTOL may not use top-mounted items or items that enhance the motive system: ${name}.`, rule.page, at);
    if (rule.places !== undefined) {
      if (!rule.places.includes(m.location) || !places.includes(m.location)) say("error", `${name} goes in the ${rule.places.map((p) => (p === "motive" ? "motive system" : p === "f" ? "front" : p === "b" ? "rear" : p === "l" ? "left side" : "right side")).join(", ")}, not ${m.location}.`, rule.page, at);
      // One such item to a location (p. 67); the several rows of one installation (a MASH unit and its theaters) are one item of the location.
      const held = occupants.get(m.location) ?? new Set<string>();
      held.add(rule.what);
      occupants.set(m.location, held);
    }
    if (rule.top === true && record.turret && !vtol) say("error", `${name} is top-mounted, as a turret is: a vehicle carrying a bridge has no standard turret (sponsons are allowed).`, rule.page, at);
    if (rule.notWith === "sponsons" && options.sponsons === true) say("error", `${name} may not be built with sponson turrets.`, rule.page, at);
  }
  for (const [place, held] of occupants) {
    if (held.size > 1) say("error", `A location holds one such item, and the ${place === "motive" ? "motive system" : place} holds ${[...held].join(" and ")}.`, book.occupancyPage, { field: "mounts" });
  }

  // ---- Communications and drones ------------------------------------------------------------------------------------------------------------
  const bonus = mobileHqBonus(record);
  if (bonus > 0) say("note", `The mobile HQ gives its side +${String(bonus)} Initiative; a side takes the benefit of one HQ (or command console) at a time.`, book.mobileHq.page, { field: "mounts" });
  const remote = record.mounts.filter((m) => book.drone.remote.includes(stemOf(m.equipmentId ?? "")));
  const sensors = record.mounts.filter((m) => book.drone.sensor.includes(stemOf(m.equipmentId ?? ""))).reduce((sum, m) => sum + itemTons(m, record, catalog), 0);
  if (remote.length > 0 && sensors < book.drone.sensorTons) say("error", `A drone's remote equipment needs at least ${num(book.drone.sensorTons)} t of sensor equipment; the vehicle has ${num(sensors)} t.`, book.drone.page, { mountId: remote[0]?.id });
  return out;
}

const itemTons = (m: VehicleRecord["mounts"][number], record: VehicleRecord, catalog: Catalog): number => itemFacts(m, record, catalog).tons ?? 0;
