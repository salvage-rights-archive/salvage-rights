// The reverse OmniMech (docs/house-rule-reverse-omnimech.md): a BattleMech whose weapons are fixed and whose engine swaps.
// The idea is Pleiades Mechworks', from their Sparrow post. The Salvage Rights Archive Team only put it into rules so that others can use it. Fan-made, never OFFICIAL.
//
// The record always holds the installed pack in its usual places (engine, heat sinks, mounts), so the sheet, the Battle Value,
// the cost and the Alpha Strike conversion read it as any other 'Mech. The packs on the shelf keep their own parts in
// `record.powerPacks`, and `installPack` trades one set for the other.
import { CURRENT_EDITIONS } from "../data/editions";
import type { Catalog } from "./catalog";
import type { Finding } from "./checks";
import { unitCost } from "./cost";
import { LOCATION_NAMES, mechTypeOf, structurePoints } from "./mech";
import type { LocationCode, MechRecord, Mount, PowerPack, PowerPackParts } from "./mech";

export const POWER_PACK_RULE = "Reverse OmniMech";
export const POWER_PACK_BOOK = "Reverse OmniMech, an idea by Pleiades Mechworks; house rule written by the Salvage Rights Archive Team";
export const POWER_PACK_CITE = { book: POWER_PACK_BOOK, page: 1 } as const;
/** The rear armor of each torso may not pass its internal structure divided by this, rounded down: the hatch the pack comes out of. */
export const REAR_HATCH_DIVISOR = 3;

const TORSOS = ["CT", "LT", "RT"] as const;
const isTorso = (location: LocationCode | null): boolean => location === null || (TORSOS as readonly string[]).includes(location);

const JETS = /(^|-)jump-jet-(is|clan)$|^umu-(is|clan)$|^supercharger-(is|clan)$/;
const SINKS = /^((double|compact|laser)-)?heat-sink-((prototype|recovered)-)?(is|clan)$/;
/** A heat sink the chassis counts, by its catalog id. Other cooling gear (a Radical Heat Sink System, an SR-1) is equipment and stays with the frame. */
export const isSinkId = (equipmentId: string | null): boolean => equipmentId !== null && SINKS.test(equipmentId);
/** What drives the 'Mech with the engine: jump jets of any kind, UMUs and a supercharger, by catalog id. */
export const isDriveId = (equipmentId: string | null): boolean => equipmentId !== null && JETS.test(equipmentId);

/** Whether a mount goes with the pack: the jets, UMUs and supercharger, and the heat sinks in the torsos. A heat sink in an arm, a leg or the head stays with the frame. */
export const isPackMount = (mount: Mount): boolean =>
  mount.part === undefined && mount.heldIn === undefined && (isDriveId(mount.equipmentId) || (isSinkId(mount.equipmentId) && isTorso(mount.location)));

export const hasPowerPacks = (record: Pick<MechRecord, "powerPacks">): boolean => (record.powerPacks?.length ?? 0) > 0;
export const installedPack = (record: Pick<MechRecord, "powerPacks">): PowerPack | undefined => record.powerPacks?.find((pack) => pack.stored === undefined);

/** Whether an edition may use the rule: the current editions, which the team's own content is built for. */
export const powerPacksInEdition = (editionId: string): boolean => CURRENT_EDITIONS.includes(editionId);

/** Why this 'Mech may not be a reverse OmniMech, or null when it may. */
export function powerPackBar(record: MechRecord): string | null {
  if (!powerPacksInEdition(record.editionId)) return "Only the current editions offer it.";
  const type = mechTypeOf(record);
  if (record.omni !== undefined || type.id === "omnimech") return "An OmniMech already swaps its pods, so its engine is fixed.";
  if (type.id !== "mech") return `Only a BattleMech may have one, not ${/^[AEIOU]/.test(type.label) ? "an" : "a"} ${type.label}.`;
  if (record.frankenmech !== undefined) return "A FrankenMech may not have one.";
  if (!["biped", "quad", "tripod", "narrow-hull", "extreme-narrow-hull"].includes(record.configuration)) return "A 'Mech that changes shape may not have one.";
  if (record.tons > 100) return "A superheavy 'Mech may not have one.";
  return null;
}

/** The rear armor each torso may carry behind a pack's hatch. */
export function rearHatchLimits(record: MechRecord): { location: LocationCode; limit: number }[] {
  const structure = structurePoints(record);
  return TORSOS.map((location) => ({ location, limit: Math.floor((structure[location] ?? 0) / REAR_HATCH_DIVISOR) }));
}

const partsOf = (record: MechRecord): PowerPackParts => ({
  model: record.name.model,
  engine: structuredClone(record.chassis.engine),
  heatSinks: structuredClone(record.chassis.heatSinks),
  mounts: structuredClone(record.mounts.filter(isPackMount)),
  ...(record.source === undefined ? {} : { printed: structuredClone(record.source.values) }),
});

/** A copy of the list of packs with a new one at its end, on the shelf, made from the parts of `from` (the record itself when absent). */
export function withSparePack(record: MechRecord, name: string, from: MechRecord = record, id?: string): MechRecord {
  const copy = structuredClone(record);
  const packs = copy.powerPacks ?? [];
  let n = packs.length + 1;
  while (packs.some((pack) => pack.id === `pack-${String(n)}`)) n += 1;
  copy.powerPacks = [...packs, { id: id ?? `pack-${String(n)}`, name, stored: partsOf(from) }];
  return copy;
}

/** The 'Mech as a reverse OmniMech, its present engine, jets and torso heat sinks the one pack, installed. */
export function startPowerPacks(record: MechRecord, name = "Pack 1", id = "pack-1"): MechRecord {
  return { ...structuredClone(record), powerPacks: [{ id, name }] };
}

/** The 'Mech with another of its packs installed and the present one on the shelf; the same record when the pack is the installed one or not its own. */
export function installPack(record: MechRecord, packId: string): MechRecord {
  const next = record.powerPacks?.find((pack) => pack.id === packId);
  if (next?.stored === undefined) return record;
  const copy = structuredClone(record);
  const out = partsOf(copy);
  const { model, engine, heatSinks, mounts, printed } = structuredClone(next.stored);
  copy.powerPacks = (copy.powerPacks ?? []).map(({ id, name, stored }) => (id === packId ? { id, name } : { id, name, stored: stored ?? out }));
  copy.name.model = model;
  copy.chassis.engine = engine;
  copy.chassis.heatSinks = heatSinks;
  const fixed = copy.mounts.filter((mount) => !isPackMount(mount));
  // An item added to the frame since the pack was shelved may have taken a number the pack uses.
  const used = new Set(fixed.map((mount) => mount.id));
  for (const mount of mounts) {
    const id = mount.id;
    for (let n = 2; used.has(mount.id); n += 1) mount.id = `${id}-p${String(n)}`;
    used.add(mount.id);
  }
  copy.mounts = [...fixed, ...mounts];
  // The figures a sheet prints are for one pack: they go and come back with it.
  if (copy.source !== undefined) copy.source.values = printed ?? {};
  return copy;
}

/** The 'Mech once for each pack, that pack installed, in the order of the list; the record alone when it has no packs. */
export const packRecords = (record: MechRecord): { pack: PowerPack | undefined; record: MechRecord }[] =>
  hasPowerPacks(record) ? (record.powerPacks ?? []).map((pack) => ({ pack, record: installPack(record, pack.id) })) : [{ pack: undefined, record }];

/** The 'Mech with a pack taken off the list. The installed one cannot be. */
export function removePack(record: MechRecord, packId: string): MechRecord {
  return { ...structuredClone(record), powerPacks: structuredClone((record.powerPacks ?? []).filter((pack) => pack.id !== packId || pack.stored === undefined)) };
}

/** The plain 'Mech: the installed pack built in, and the others gone. */
export function withoutPowerPacks(record: MechRecord): MechRecord {
  const copy = structuredClone(record);
  delete copy.powerPacks;
  return copy;
}

/**
 * The price of a pack bought on its own: its engine, its jets and the heat sinks it brings, times the same (1 + tons / 100) the whole 'Mech is. The
 * Sparrow's post prices its two packs so: 546,000 for the 210, and about 750,000 for the 180 with six jets.
 */
export function packCost(record: MechRecord, packId: string, catalog: Catalog): number {
  const whole = withoutPowerPacks(installPack(record, packId));
  const fixedSinks = whole.mounts.filter((mount) => mount.heldIn === undefined && isSinkId(mount.equipmentId) && !isPackMount(mount)).length;
  // The frame with the pack's parts and the frame with the engine alone: what is between them is the jets and the sinks.
  const full = structuredClone(whole);
  full.chassis.heatSinks.count = Math.max(0, full.chassis.heatSinks.count - fixedSinks);
  const bare = structuredClone(whole);
  bare.mounts = bare.mounts.filter((mount) => !isPackMount(mount));
  bare.chassis.heatSinks = { type: bare.chassis.heatSinks.type, count: 0 };
  const with_ = unitCost(full, catalog);
  const engine = with_.lines.find((line) => line.label.startsWith("Engine ("))?.cost ?? 0;
  return Math.round(with_.total - unitCost(bare, catalog).total + engine * with_.multiplier);
}

const error = (message: string, where?: Finding["where"]): Finding => ({ check: "power-pack", level: "error", message, cite: POWER_PACK_CITE, ...(where === undefined ? {} : { where }) });

/** What the rule itself asks of the 'Mech and of its packs. Whether each pack leaves a legal 'Mech is for the checks' runner, which builds every one. */
export function powerPackFindings(record: MechRecord): Finding[] {
  if (!hasPowerPacks(record)) return [];
  const out: Finding[] = [];
  const bar = powerPackBar(record);
  if (bar !== null) out.push(error(`${POWER_PACK_RULE}: ${bar}`, { field: "powerPacks" }));
  for (const { location, limit } of rearHatchLimits(record)) {
    const rear = record.armor[location]?.rear ?? 0;
    if (rear > limit) {
      out.push(error(`The ${LOCATION_NAMES[location]} has ${String(rear)} points of rear armor; behind a power pack's hatch it may have ${String(limit)} (a third of its internal structure).`, { location }));
    }
  }
  const { engine, heatSinks } = record.chassis;
  for (const { name, stored } of record.powerPacks ?? []) {
    if (stored === undefined) continue;
    if (stored.engine.type !== engine.type) out.push(error(`Power pack "${name}" has another type of engine than the one installed; every pack of a 'Mech has the same type.`, { field: "powerPacks" }));
    if (stored.heatSinks.type !== heatSinks.type) out.push(error(`Power pack "${name}" has another type of heat sink than the one installed; every pack of a 'Mech has the same type.`, { field: "powerPacks" }));
  }
  for (const mount of record.mounts) {
    if (isPackMount(mount) && !isTorso(mount.location)) out.push(error(`${mount.name} is part of the power pack, so it must sit in a torso.`, { mountId: mount.id }));
  }
  return out;
}
