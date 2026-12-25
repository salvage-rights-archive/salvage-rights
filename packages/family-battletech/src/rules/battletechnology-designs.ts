// BattleTechnology's designs as units of an edition (data/battletechnology-designs.ts): an ordinary standard biped whose slots are the app's own
// (`placedMounts`), or a combat vehicle laid out as its stat block prints it, in the edition the player asks for. In a FASA-era book the unit is OFFICIAL as
// printed, naming the issue and its page (owner ruling 2026-12-11: the licensed magazine is canon there); in a later book it is a Licensed non-canon design
// with no OFFICIAL mark. The magazine prints no price, and a year of manufacture for the Wolfman alone, so a unit has no price and, in an undated book, no year unless the text prints one.
import type { Catalog } from "./catalog";
import { layout } from "./mech";
import type { MechRecord, Mount } from "./mech";
import { setPartType } from "./part-mounts";
import { markOfficial, unmarkOfficial } from "./official";
import { mountIds, placedMounts, readyMadeMech } from "./ready-made-mech";
import { markVehicleOfficial } from "./vehicle/checks";
import { newVehicleRecord } from "./vehicle/vehicle";
import type { VehicleRecord } from "./vehicle/vehicle";
import { mechWeights, rulesetOf } from "../data/rulesets";
import { hasFractional, ALL_MAGAZINE_DESIGNS, issueInUniverseYear, magazineDesignId, magazineOffer } from "../data/battletechnology-designs";
import type { MagazineMechSpec, MagazineSpec, MagazineVehicleSpec } from "../data/battletechnology-designs";
import { battletechnologyBook } from "../data/battletechnology-books";
import { REAR_ARMOR_OWN_MAXIMUM } from "../data/alternative-rules";

/** Apocryphal where the edition's book was printed after FASA's licence ended: Licensed non-canon, never OFFICIAL. */
const apocryphalLevel = (spec: MagazineSpec, editionId: string): "licensed-noncanon" | "unlimited" | undefined => {
  const offer = magazineOffer(spec, editionId);
  return offer === "canon" ? undefined : (offer ?? "licensed-noncanon");
};

const mechRecord = (spec: MagazineMechSpec, editionId: string, catalog: Catalog): MechRecord => {
  const book = battletechnologyBook(spec.issue);
  const clan = spec.clan === true;
  const sinks = spec.heatSinkType === "double-clan" ? "double-heat-sink-clan" : spec.heatSinkType === "double" ? "double-heat-sink-is" : clan ? "heat-sink-clan" : "heat-sink-is";
  const arms = spec.arms === undefined ? {} : { arms: structuredClone(spec.arms) as NonNullable<MechRecord["arms"]> };
  const record = readyMadeMech({
    id: magazineDesignId(spec),
    editionId,
    chassis: spec.chassis,
    model: spec.model,
    techBase: clan ? "clan" : "inner-sphere",
    ...(spec.configuration === undefined ? {} : { configuration: spec.configuration }),
    tons: spec.tons,
    engine: { type: spec.engineType ?? "standard", rating: spec.engine },
    heatSinks: { type: spec.heatSinkType ?? "single", count: spec.heatSinks },
    ...(spec.structure === undefined ? {} : { structure: spec.structure }),
    ...(spec.armorType === undefined ? {} : { armorType: spec.armorType }),
    ...arms,
    armor: spec.armor,
    mounts: placedMounts({ ...(spec.configuration === "armless-tripod" ? { center: 18 } : {}), model: spec.model, editionId, catalog, items: spec.mounts, jump: 0, heatSinks: spec.heatSinks - (spec.sinksUnplaced ?? 0), engine: spec.engine, sinkId: sinks, sideEngine: spec.engineType === "xl" ? 3 : spec.engineType === "xl-clan" ? 2 : 0, ...arms }),
    cite: { book, page: spec.page },
    official: { book, page: spec.page },
  });
  if (spec.myomer !== undefined) record.chassis.myomer = spec.myomer;
  if (spec.overview !== undefined) record.notes = { ...record.notes, overview: spec.overview };
  if (spec.rearArmorOwnMaximum === true) record.alternativeRules = [REAR_ARMOR_OWN_MAXIMUM];
  const nameOf = (id: string): string => catalog.rowFor(id, editionId)?.name ?? catalog.byId(id)?.name ?? id;
  const splitId = mountIds();
  for (const [equipmentId, location, slot, other, otherSlot, otherSlots, spread] of spec.split ?? []) {
    record.mounts.push({
      id: `${splitId(equipmentId)}-split`,
      equipmentId,
      name: nameOf(equipmentId),
      techBase: "inner-sphere",
      location: location as Mount["location"],
      slot,
      split: { location: other as NonNullable<Mount["location"]>, slot: otherSlot, slots: otherSlots },
      ...(spread === undefined ? {} : { spread: spread.map((part) => ({ location: part.location as NonNullable<Mount["location"]>, slot: part.slot, slots: part.slots })) }),
    });
  }
  for (let i = 0; i < (spec.sinksUnplaced ?? 0); i++) {
    record.mounts.push({ id: `${sinks}-unplaced-${String(i + 1)}`, equipmentId: sinks, name: nameOf(sinks), techBase: "inner-sphere", location: null, slot: null });
  }
  // What the sheet lists but gives no slot for stays on the record as a mount with no slot (the checks and the sheet show it as unplaced).
  const unplacedId = mountIds();
  for (const [equipmentId, location, count = 1, rear] of spec.unplaced ?? []) {
    for (let i = 0; i < count; i++) {
      record.mounts.push({
        id: `${unplacedId(equipmentId)}-unplaced`,
        equipmentId,
        name: catalog.rowFor(equipmentId, editionId)?.name ?? catalog.byId(equipmentId)?.name ?? equipmentId,
        techBase: "inner-sphere",
        location: location as MechRecord["mounts"][number]["location"],
        slot: null,
        ...(rear === true ? { rear: true as const } : {}),
      });
    }
  }
  if (clan) for (const mount of record.mounts) mount.techBase = "clan";
  // The structure's and the armor's slots go into what the sheet's items leave free (the sheet places none); what finds no slot stays unplaced.
  for (const [part, type] of [["structure", spec.structure], ["armor", spec.armorType]] as const) {
    if (type === undefined) continue;
    setPartType(record, part, type);
    for (const mount of record.mounts.filter((one) => one.part === part)) {
      const { slots } = layout(record, catalog.factsOf);
      for (const [location, cells] of Object.entries(slots) as [NonNullable<Mount["location"]>, { kind: string }[]][]) {
        const free = cells.findIndex((cell) => cell.kind === "empty");
        if (free < 0) continue;
        mount.location = location;
        mount.slot = free;
        break;
      }
    }
  }
  // The mark names the design as it now stands, every mount added above included.
  if (spec.printedYear !== undefined) record.year = spec.printedYear;
  // A weight the edition lists only in its second book (Maximum Tech's 10 and 15 tons) takes that book's level.
  const weightLevel = mechWeights(rulesetOf(editionId)).get(`weight:${String(spec.tons)}`)?.level;
  if (weightLevel === "experimental") record.rulesLevel = weightLevel;
  markOfficial(record, book, spec.page);
  const level = apocryphalLevel(spec, editionId);
  if (level !== undefined) {
    record.rulesLevel = level;
    unmarkOfficial(record);
    // A dated edition (the current books) asks a Licensed non-canon unit for a year: the masthead's, the date its stats are given as of.
    if (rulesetOf(editionId).dated && spec.printedYear === undefined) record.year = issueInUniverseYear(spec.issue);
  }
  return record;
};

/** A combat vehicle as the stat block prints it: the motive type, tonnage and cruising speed, the engine type, the armor of each facing and the items at their facings. The engine rating,
 * its weight, the controls, lift and structure are the rules' own, worked out from those (the sheet prints them too, and where they differ the design's slips say so). */
const vehicleRecord = (spec: MagazineVehicleSpec, editionId: string, catalog: Catalog): VehicleRecord => {
  const book = battletechnologyBook(spec.issue);
  const record = newVehicleRecord({
    id: magazineDesignId(spec),
    editionId,
    chassis: spec.chassis,
    model: spec.model,
    motive: spec.motive,
    techBase: "inner-sphere",
    tons: spec.tons,
    cruise: spec.cruise,
    rulesLevel: "standard",
  });
  record.engine = { type: spec.engine, ...(spec.engineTons === undefined ? {} : { tons: spec.engineTons }) };
  record.turret = spec.turret;
  record.armor = { type: spec.armorType ?? "standard", tons: spec.armorTons, points: { ...spec.armor } };
  record.heatSinks = { count: spec.heatSinks };
  const idOf = mountIds();
  record.mounts = spec.mounts.map(([equipmentId, location, tons]) => ({
    id: idOf(equipmentId),
    equipmentId,
    name: catalog.rowFor(equipmentId, editionId)?.name ?? catalog.byId(equipmentId)?.name ?? equipmentId,
    location,
    ...(tons === undefined ? {} : { amount: tons }),
  }));
  if (spec.fractional === true && hasFractional(editionId)) {
    // Fractional accounting is Maximum Tech's, so the design takes that book's level.
    record.levelThree = { fractional: true };
    record.rulesLevel = "experimental";
  }
  const level = apocryphalLevel(spec, editionId);
  if (level !== undefined) {
    record.rulesLevel = level;
    if (rulesetOf(editionId).dated) record.year = issueInUniverseYear(spec.issue);
  } else markVehicleOfficial(record, book, spec.page);
  return record;
};

/** One of the magazine's designs, as a unit of `editionId`, found by the id the list offers. */
export function magazineDesignOf(designId: string, editionId: string, catalog: Catalog): MechRecord | VehicleRecord {
  const spec = ALL_MAGAZINE_DESIGNS.find((one) => magazineDesignId(one) === designId);
  if (spec === undefined) throw new Error(`${designId}: not one of the magazine's designs`);
  return spec.family === "vehicle" ? vehicleRecord(spec, editionId, catalog) : mechRecord(spec, editionId, catalog);
}
