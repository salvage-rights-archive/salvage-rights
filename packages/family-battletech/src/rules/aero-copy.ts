// "Copy to another edition" for an AeroTech unit, as the fighter editor offers it: the fighter is carried to the target edition's rules with its parts kept, and the copy says what
// the target does not have, so the rules check names it afterwards. Nothing is dropped silently: an engine, armor or heat sink type the target does not list stays on the copy (and its
// check says so); what cannot stay (the Omni structure, the year or level a book does not use) is said here. A copy is never a new design: the OFFICIAL mark does not follow it.
import { AERO_EDITIONS, CRAFT_BAYS, DEFAULT_AERO_EDITION, aeroTechBases, FIGHTER_FIGURES, SMALL_AEROSPACE_COCKPIT, aeroEditionName, aeroTypesFor, fighterArmorTypes, figureOf, kindFigureOf } from "../data/aero";
import { AERO_WEAPON_EDITIONS, aeroWeaponOffered } from "../data/aero-weapons";
import { aeroLocationName, capitalArmor, capitalKind, craftArmor, fighterArmor, fighterHeat, fighterKind, locationsOf } from "./aero";
import type { AeroMount, AeroRecord } from "./aero";
import { fighterAllowed } from "./aero-omni";
import { bsFromAero, bsLacksIn, bsLacksOut, bsOutOf } from "./battlespace-copy";
import { BATTLESPACE } from "./battlespace-section";
import type { Catalog } from "./catalog";
import type { Lack } from "./copy-edition";
import { copyName, unclaim } from "./edition-fit";

/** The editions an AeroTech unit may be copied to: every edition of the AeroTech home but its own that builds the unit's type. */
export const aeroCopyTargets = (editionId: string, unitType: string): { id: string; name: string }[] =>
  AERO_EDITIONS.filter((e) => e.id !== editionId && aeroTypesFor(e.id).some((t) => t.type === unitType)).map((e) => ({ id: e.id, name: e.name }));

export interface AeroCopy {
  record: AeroRecord;
  lacks: Lack[];
}

/** What the target edition does not have of a fighter or craft: its weapons, parts and unit-level choices. */
export function aeroLacks(record: AeroRecord, target: string, catalog: Catalog): Lack[] {
  const lacks: Lack[] = [];
  const name = aeroEditionName(target);
  if (!aeroTypesFor(target).some((t) => t.type === record.unitType)) lacks.push({ what: `A ${record.unitType.replace(/-/g, " ")}`, why: `${name} does not build this type of unit.` });
  const kind = fighterKind(record);
  if (kind !== undefined) {
    if (!kindFigureOf(FIGHTER_FIGURES.engineTypes, kind, target)?.includes(record.engine.type)) lacks.push({ what: `The ${record.engine.type} engine`, why: "the copy keeps it, and the rules check names it." });
    if (!fighterArmorTypes(target).some((t) => t.id === record.armor.type)) lacks.push({ what: `${record.armor.type} armor`, why: "the copy keeps it, and the rules check names it." });
    if (!kindFigureOf(FIGHTER_FIGURES.heatSinkTypes, kind, target)?.includes(record.heatSinks.type)) lacks.push({ what: `${record.heatSinks.type} heat sinks`, why: "the copy keeps them, and the rules check names them." });
    if (record.cockpit === SMALL_AEROSPACE_COCKPIT.id && !SMALL_AEROSPACE_COCKPIT.editions.includes(target)) lacks.push({ what: "The small cockpit" });
    if (record.vstol === true && figureOf(FIGHTER_FIGURES.vstol, target) === undefined) lacks.push({ what: "VSTOL equipment", why: "the copy leaves it off." });
  }
  if ((Object.values(AERO_WEAPON_EDITIONS) as string[]).includes(target)) {
    const names = new Set<string>();
    for (const mount of record.mounts) {
      const row = mount.equipmentId === null ? undefined : catalog.byId(mount.equipmentId);
      if (row?.kind === "weapon" && !aeroWeaponOffered(target, row.id, row)) names.add(row.name);
    }
    for (const weapon of names) lacks.push({ what: weapon, why: `${name} does not list it; the copy keeps it, and the rules check names it.` });
  }
  if (!aeroTechBases(target).includes(record.techBase)) {
    lacks.push({ what: `${record.techBase === "clan" ? "Clan" : record.techBase === "mixed" ? "Mixed" : "Inner Sphere"} technology`, why: `${name} does not build with it; the copy keeps it, and the rules check names it.` });
  }
  // BattleSpace holds weapon classes per arc, not single weapons: what a copy into or out of it leaves behind is named by its own rule (rules/battlespace-copy.ts).
  if (record.bs !== undefined && target !== BATTLESPACE)
    lacks.push(...bsLacksOut(record, target, catalog));
  if (record.bs === undefined && target === BATTLESPACE)
    lacks.push(...bsLacksIn(record, catalog));
  if (record.omni !== undefined)
    lacks.push({
      what: "The OmniFighter chassis",
      why: `the copy is an ordinary fighter with this configuration's parts${fighterAllowed({ unitType: record.unitType, editionId: target, techBase: record.techBase }).ok ? "; use Make Omni to build a chassis again" : ""}.`,
    });
  if (record.official !== undefined)
    lacks.push({
      what: "The OFFICIAL mark",
      why: "a copy is not the official design.",
    });
  return lacks;
}

/** A side's names, which differ between the editions' books: a craft's wings in one are its sides in another, and a wing's aft weapons its aft side's. */
const SIDES = [["LW", "LS", "FL", "AL"], ["RW", "RS", "FR", "AR"]] as const;

/** A craft's armor and weapons under the target edition's own names of its sides; what the target names the same stays, and so does what it has no name for. */
export function sidesUnder(record: AeroRecord, target: string): Pick<AeroRecord, "armor" | "mounts"> {
  const { armor, arcs } = locationsOf({ ...record, editionId: target });
  const armorPlace = (place: string): string => {
    const [wing, side] = SIDES.find((names) => names[0] === place || names[1] === place) ?? [];
    const other = place === wing ? side : wing;
    return !armor.includes(place) && other !== undefined && armor.includes(other) ? other : place;
  };
  const moved = (mount: AeroMount): AeroMount => {
    const names = SIDES.find((side) => (side as readonly string[]).includes(mount.arc));
    if (!names || arcs.includes(mount.arc)) return mount;
    const [wing, , fore, aft] = names;
    if (mount.arc === wing && arcs.includes(fore)) {
      const { aft: rear, ...rest } = mount;
      return { ...rest, arc: rear === true ? aft : fore };
    }
    if ((mount.arc === fore || mount.arc === aft) && arcs.includes(wing)) return { ...mount, arc: wing, ...(mount.arc === aft ? { aft: true as const } : {}) };
    return mount;
  };
  return { armor: { ...record.armor, points: Object.fromEntries(Object.entries(record.armor.points).map(([place, n]) => [armorPlace(place), n])) }, mounts: record.mounts.map(moved) };
}

/** The armor points set beyond what the unit's edition gives; null where the edition gives no figure. */
const armorOver = (record: AeroRecord): number | null =>
  (fighterKind(record) !== undefined ? fighterArmor(record) : capitalKind(record) !== undefined ? capitalArmor(record) : craftArmor(record))?.over ?? null;

/** The AeroTech 2 books round a weight of armor to the nearest point (Revised p. 63), the current rules down (TechManual p. 191, Strategic Operations: Advanced Aerospace Rules p. 140), so the same
 * tons can give a copy one point less. It comes off the nose or the aft, whichever has more (the aft if equal), so a pair of sides stays a pair. A unit that had too many points before is left as it is. */
function fitArmorRounding(record: AeroRecord, copy: AeroRecord): Lack | undefined {
  const before = armorOver(record);
  if (before === null || before > 0 || armorOver(copy) !== 1) return undefined;
  const points = copy.armor.points;
  const place = (points["NO"] ?? 0) > (points["AF"] ?? 0) ? "NO" : "AF";
  const held = points[place] ?? 0;
  if (held < 1) return undefined;
  points[place] = held - 1;
  return { what: "One armor point", why: `${aeroEditionName(copy.editionId)} rounds the points of ${String(copy.armor.tons)} tons of armor to one less; the copy has it off the ${aeroLocationName(place)}.` };
}

/** The AeroTech 2 books have one battle armor bay, for five troopers (Revised p. 65); TechManual p. 239 has one for a squad of four and one for a Clan Point of five. A copy takes the target's own
 * bay for the unit's people, as many as it had; the bay for six has no like in the older books and stays, for the rules check to name. */
function fitBattleArmorBays(copy: AeroRecord): Lack | undefined {
  const offered = (kind: string): boolean => figureOf(CRAFT_BAYS.find((row) => row.kind === kind)?.figures ?? [], copy.editionId) !== undefined;
  const kind = ["battle-armor", copy.techBase === "clan" ? "battle-armor-clan" : "battle-armor-is"].find(offered);
  const moved = (copy.bays ?? []).filter((bay) => ["battle-armor", "battle-armor-is", "battle-armor-clan"].includes(bay.kind) && !offered(bay.kind));
  if (kind === undefined || moved.length === 0) return undefined;
  for (const bay of moved) bay.kind = kind;
  return { what: "The battle armor bay as it was", why: `${aeroEditionName(copy.editionId)} has its own; the copy has as many of those.` };
}

/** The copy of a saved unit under another edition (the plain unit, or the configuration an editor shows): a new id and name, the OFFICIAL mark and the Omni link off, the rules level where the target has one. */
export function copyAeroToEdition(record: AeroRecord, target: string, catalog: Catalog): AeroCopy {
  const lacks = aeroLacks(record, target, catalog);
  const copy: AeroRecord = { ...structuredClone(record), id: crypto.randomUUID(), editionId: target, name: { ...record.name, model: copyName(record.name.model) } };
  delete copy.omni;
  // Into BattleSpace the unit gets its own section and bays worked out from the AeroTech weapons (Master Weapons Table) and, for a fighter, an armor value; out of it the section goes (the lacks name what it held).
  if (target === BATTLESPACE && record.bs === undefined) {
    copy.bs = bsFromAero(record, catalog);
    copy.mounts = [];
    copy.armor = { type: "standard", tons: 0, points: {} };
  } else if (target !== BATTLESPACE && record.bs !== undefined) {
    // The bays built from single weapons become those weapons again; a printed class line has no weapons to give (the lacks say so).
    copy.mounts = bsOutOf(record, target, catalog).mounts;
    // A fighter's heat sinks (a count, p. 79) become the sinks the target adds beyond those its engine gives free.
    if (record.bs.kind === "fighter" && record.bs.heatSinks !== undefined) copy.heatSinks = { type: "single", count: Math.max(0, record.bs.heatSinks - fighterHeat({ ...copy, heatSinks: { type: "single", count: 0 } }).free) };
    delete copy.bs;
    copy.armor = { type: "standard", tons: 0, points: {} };
  } else if (record.bs === undefined) Object.assign(copy, sidesUnder(copy, target));
  const rounded = copy.bs === undefined && record.bs === undefined ? fitArmorRounding(record, copy) : undefined;
  if (rounded !== undefined) lacks.push(rounded);
  const bays = copy.bs === undefined ? fitBattleArmorBays(copy) : undefined;
  if (bays !== undefined) lacks.push(bays);
  unclaim(copy);
  // Rules levels belong to the current edition only (AeroRecord.rulesLevel): the other editions have none.
  if (target === DEFAULT_AERO_EDITION) copy.rulesLevel = copy.rulesLevel ?? aeroTypesFor(target).find((row) => row.type === copy.unitType)?.level ?? "standard";
  else delete copy.rulesLevel;
  return { record: copy, lacks };
}
