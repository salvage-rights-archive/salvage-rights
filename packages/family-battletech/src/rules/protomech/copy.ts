// Copying a ProtoMech to another edition, built on the shared pieces as the vehicle's copy is (rules/vehicle/copy.ts): `copyTargets` says where a ProtoMech may go, `fitToEdition` leaves off the year, era and
// level the target has no use for, and nothing is taken out of the copy: what the target does not have stays and its rules check names it. `protoLacks` says all of it beforehand, from the same answers
// the ProtoMech checks use (the ruleset's lists and tech bases, `rowOffered`, `partListed`, the book's weights), so the dialog can tell the player what the check will say before the copy is made.
import { PROTO_JUMP_SYSTEMS, PROTO_COCKPITS, PROTO_ARMOR_TYPES, PROTO_CONFIGS, PROTO_WING } from "../../data/protomech";
import { DEFAULT_EDITION } from "../../data/editions";
import { asksLevels, lendsStarLeague, levelReread, onlyEditionsAllow, partListed, rowOffered, rulesetOf } from "../../data/rulesets";
import type { Catalog } from "../catalog";
import { copyName, datingLacks, fitToEdition, targetName, yearLack } from "../copy-edition";
import type { Lack } from "../copy-edition";
import { own } from "../walk";
import { protoLowestLevel } from "./checks";
import { protoBookOf, protoWeights } from "./edition";
import type { ProtoRecord } from "./record";

export interface ProtoCopy {
  record: ProtoRecord;
  lacks: Lack[];
}

/** The weights a ProtoMech may have under an edition: the book's 2 to 9 tons, or the current rules' 2 to 15. */
const weights = (editionId: string): { min: number; max: number } => protoWeights(editionId);

/** What the edition an imported ProtoMech lands in lacks of it, as a 'Mech import says it: the ProtoMech read as a current-rules design against that edition. */
export function protoImportLacks(record: ProtoRecord, catalog: Catalog): Lack[] {
  return record.editionId === DEFAULT_EDITION ? [] : protoLacks({ ...record, editionId: DEFAULT_EDITION }, record.editionId, catalog);
}

/** What `record` carries that `targetEditionId` does not have: its weight, chassis, tech base, year, era and level, its parts and its items. */
export function protoLacks(record: ProtoRecord, targetEditionId: string, catalog: Catalog): Lack[] {
  const target = rulesetOf(targetEditionId);
  const name = targetName(targetEditionId);
  const out: Lack[] = [];
  const add = (what: string, why?: string) => {
    if (!out.some((l) => l.what === what && l.why === why)) out.push(why === undefined ? { what } : { what, why });
  };
  // A Clan ProtoMech that took Inner Sphere Star League technology as its own loses it where the target's book keeps each base to its own.
  const lendingEnds = record.techBase === "clan" && lendsStarLeague(rulesetOf(record.editionId)) && !lendsStarLeague(target);

  // The weight: only one the source allows is listed (a weight neither allows is the source's own finding, not a difference between the books).
  const [from, to] = [weights(record.editionId), weights(targetEditionId)];
  const lightEnough = record.tons >= from.min && record.tons <= from.max && Number.isInteger(record.tons);
  const heavy = lightEnough && (record.tons < to.min || record.tons > to.max);
  if (heavy) add(`${String(record.tons)} tons`, `${name} builds ProtoMechs of ${String(to.min)} to ${String(to.max)} tons.`);
  // The chassis and the tech base.
  const config = record.configuration === undefined ? undefined : own(PROTO_CONFIGS, record.configuration);
  if (config !== undefined && record.configuration !== undefined && !partListed("protomech", record.configuration, target)) add(`${config.label} chassis`);
  if (!(target.techBases as readonly string[]).includes(record.techBase) || (record.techBase === "mixed" && protoBookOf(targetEditionId) !== undefined)) add("Mixed technology", `${name} builds Clan ProtoMechs only.`);
  // What the copy leaves off because the target has no use for it: the year and the era where it names none, and a level above Standard where it asks none.
  for (const lack of datingLacks(record, targetEditionId)) add(lack.what, lack.why);
  // The part options.
  if (record.booster && !partListed("protomech", "booster", target)) add("The Myomer Booster");
  if (record.partialWing === true && !partListed("protomech", "partial-wing", target)) add(PROTO_WING.label);
  if (record.jumpType !== undefined && record.jumpType !== "standard" && !partListed("protomech", record.jumpType, target)) add(own(PROTO_JUMP_SYSTEMS, record.jumpType)?.label ?? `Jump system "${record.jumpType}"`);
  if (record.cockpit !== undefined && record.cockpit !== "standard" && !partListed("protomech", record.cockpit, target)) add(own(PROTO_COCKPITS, record.cockpit)?.label ?? `Cockpit "${record.cockpit}"`);
  if (record.armorType !== undefined && record.armorType !== "standard" && !partListed("protomech", record.armorType, target)) add(own(PROTO_ARMOR_TYPES, record.armorType)?.label ?? `Armor "${record.armorType}"`);
  // The equipment: what the edition does not list, and what a Clan ProtoMech may no longer borrow.
  for (const mount of record.mounts) {
    if (mount.equipmentId === null) continue;
    const row = catalog.byId(mount.equipmentId);
    if (!row) continue;
    if (!rowOffered(row, targetEditionId)) add(row.name, row.onlyEditions !== undefined && !onlyEditionsAllow(row.onlyEditions, targetEditionId) ? `Only ${row.onlyEditions.map(targetName).join(" or ")} prints it.` : undefined);
    else if (lendingEnds && row.techBase === "inner-sphere") add(row.name, "No Inner Sphere equipment for a Clan ProtoMech.");
  }
  return out;
}

/** A copy of the ProtoMech under another edition, with a new id and "(copy)" after its model; no part or item is removed. `lacks` names everything the target does not have or the copy leaves off. */
export function copyProtoToEdition(record: ProtoRecord, targetEditionId: string, catalog: Catalog): ProtoCopy {
  const copy: ProtoRecord = { ...structuredClone(record), id: crypto.randomUUID(), editionId: targetEditionId, name: { ...record.name, model: copyName(record.name.model) } };
  delete copy.official; // the OFFICIAL mark is the player claim about that design and does not follow a copy (a ProtoMech has no import baseline to drop)
  fitToEdition(copy);
  // An edition that asks for levels gets the lowest that takes everything the copy carries (the source's own where the source asked for levels too).
  if (asksLevels(rulesetOf(targetEditionId)) && (levelReread(rulesetOf(record.editionId), rulesetOf(targetEditionId)) || copy.rulesLevel === undefined)) copy.rulesLevel = protoLowestLevel(copy, catalog);
  return { record: copy, lacks: [...protoLacks(record, targetEditionId, catalog), ...yearLack(copy, targetEditionId)] };
}
