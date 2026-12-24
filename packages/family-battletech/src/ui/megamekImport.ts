// A MegaMekLab .blk file picked on the Classic home, routed by its unit type: read, saved in its family's store (those editors open saved units only) and handed back as the
// editor to open with the import notes. Combat vehicles are not here: the home page reads them itself, and also gets every file this module does not take, so the reader there
// says what cannot be opened.
import { DEFAULT_AERO_EDITION, aeroEditionName } from "../data/aero";
import { DEFAULT_EDITION, editionName } from "../data/editions";
import { familyOffered, listedUnits, rulesetOf } from "../data/rulesets";
import { aeroOmniChassis, fromAeroBlk, isAeroBlk } from "../rules/aero-blk";
import type { AeroImport } from "../rules/aero-blk";
import { fighterAllowed } from "../rules/aero-omni";
import type { AeroRecord } from "../rules/aero";
import { fromAeroBuilderFile, fromBaBuilderFile, fromBuildingBuilderFile, fromProtoBuilderFile } from "../rules/builder-files";
import { fromBaBlk, isBaBlk } from "../rules/battlearmor/blk";
import { loadCatalog } from "../rules/catalog";
import type { Catalog } from "../rules/catalog";
import { fitToEdition } from "../rules/copy-edition";
import { fromInfantryBlk, isInfantryBlk } from "../rules/infantry/blk";
import { matchListedPlatoon, matchListedSuit } from "../rules/listed-match";
import type { ListedMatch } from "../rules/listed-match";
import { readBlocks } from "../rules/megamek/blocks";
import { fromBuildingBlk, isBuildingBlk } from "../rules/building/blk";
import { fromProtoBlk, isProtoBlk } from "../rules/protomech/blk";
import { fromSvBlk, isSvBlk } from "../rules/support-vehicle/blk";
import { editorHref as aeroEditorHref } from "./aero/routes";
import { buildingEditorHref } from "./building/routes";
import { openBuildingStorage } from "./building/storage";
import { openAeroStorage } from "./aero/storage";
import { editorHref as baEditorHref } from "./battlearmor/routes";
import { openBaStorage } from "./battlearmor/storage";
import { editorHref as infantryEditorHref } from "./infantry/routes";
import { openInfantryStorage } from "./infantry/storage";
import { editorHref as protoEditorHref } from "./protomech/routes";
import { openProtoStorage } from "./protomech/storage";
import { STORAGE_WRITE_FAILED } from "./storage";
import type { ClassicType } from "./classicTypes";
import { svEditorHref } from "./support-vehicle/routes";
import { openSvStorage } from "./support-vehicle/storage";

export type BlkOpened = { ok: true; href: string; notes: string[]; listedOffer?: ListedMatch<unknown> } | { ok: false; message: string };

type Read<R, D = string> = (data: D, catalog: Catalog, editionId: string, now: string, newId: () => string) => { ok: true; record: R; notes: string[]; others?: R[] } | { ok: false; message: string };
type Opener<D = string> = (data: D, edition: string) => Promise<BlkOpened>;

const newId = () => crypto.randomUUID();

/** Runs a save; a store that cannot be opened or written gives the app's own words for it. */
async function saved(write: () => Promise<void>, href: string, notes: string[]): Promise<BlkOpened> {
  try {
    await write();
  } catch {
    return { ok: false, message: STORAGE_WRITE_FAILED };
  }
  return { ok: true, href, notes };
}

/**
 * A family that saves one record at a time. The file lands in the chosen edition where that edition builds the family, else in the default one, and the note says so.
 * `listed`: an edition whose book lists fixed entries of the family holds no file's design either; where the design matches one of those entries, the entry is offered too.
 */
function plain<R extends { id: string; editionId: string; year?: number | null }, D = string>(family: { read: Read<R, D>; unitType: string; what: string; listed?: (record: R, editionId: string, catalog: Catalog) => ListedMatch<R> | undefined; open: () => Promise<{ save(record: R): Promise<void> }>; href: (id: string) => string }): Opener<D> {
  return async (data, edition) => {
    const offered = familyOffered(edition, family.unitType);
    const fixed = offered && family.listed !== undefined && listedUnits(rulesetOf(edition)) !== undefined;
    const editionId = offered && !fixed ? edition : DEFAULT_EDITION;
    const catalog = await loadCatalog();
    const result = family.read(data, catalog, editionId, new Date().toISOString(), newId);
    if (!result.ok) return result;
    const record = fitToEdition(result.record);
    const listedOffer = fixed ? family.listed?.(record, edition, catalog) : undefined;
    const placed = editionId === edition ? [] : [`${editionName(edition)} does not build ${family.what}${fixed ? " from a file" : ""}, so this one is imported under ${editionName(editionId)}.`];
    const others = (result.others ?? []).map((other) => fitToEdition(other));
    const save = async () => {
      const store = await family.open();
      for (const each of [record, ...others]) await store.save(each);
    };
    const opened = await saved(save, family.href(record.id), [...placed, ...result.notes]);
    return opened.ok && listedOffer ? { ...opened, listedOffer } : opened;
  };
}

const CHASSIS_NOTE = "An OmniFighter is saved as a chassis, which does not keep the file's design quirks and file-only details. Keep the file if you need them.";

/** Whether the record holds what a chassis has no place for: design quirks, or file-only details beyond the Omni mark and the pod heat sinks (which the chassis does hold). */
const losesOnChassis = (record: AeroRecord): boolean => (record.quirks?.length ?? 0) > 0 || Object.keys(record.megamek ?? {}).some((key) => key !== "omni" && key !== "podHeatSinks");

/** Aerospace is built under the AeroTech editions, so a file lands in the current rules there, as a new unit made on this page does. */
const aero: Opener = async (text, edition) => {
  const catalog = await loadCatalog();
  return keepAero(fromAeroBlk(text, catalog, DEFAULT_AERO_EDITION, new Date().toISOString(), newId), edition, catalog);
};

/** An old builder's file of an aerospace unit (.hma, or RemLab's .xml), which its reader puts under the rules that program built by. */
export async function openAeroBuilderFile(data: Uint8Array, edition: string): Promise<BlkOpened> {
  const catalog = await loadCatalog();
  return keepAero(fromAeroBuilderFile(data, catalog, new Date().toISOString(), newId), edition, catalog);
}

/** An old builder's file of a ProtoMech (.hml, or RemLab's .xml). */
export const openProtoBuilderFile = plain({ read: fromProtoBuilderFile, unitType: "protomech", what: "ProtoMechs", open: openProtoStorage, href: protoEditorHref });

/** An old builder's file of battle armor (.hmb). Every configuration it holds is saved as a suit; the first is opened. */
export const openBaBuilderFile = plain({ read: fromBaBuilderFile, unitType: "battlearmor", what: "battle armor", listed: matchListedSuit, open: openBaStorage, href: baEditorHref });

/** RemLab's file of a building (.xml). */
export const openBuildingBuilderFile = plain({ read: fromBuildingBuilderFile, unitType: "building", what: "gun emplacements", open: openBuildingStorage, href: buildingEditorHref });

/** Saves an aerospace unit read from a file; an OmniFighter's is saved as a chassis. */
async function keepAero(result: AeroImport, edition: string, catalog: Catalog): Promise<BlkOpened> {
  if (!result.ok) return result;
  const record = fitToEdition(result.record);
  const placed = familyOffered(edition, "aero") ? [] : [`${editionName(edition)} does not build aerospace units, so this one is imported under ${aeroEditionName(record.editionId)}.`];
  const notes = [...placed, ...result.notes];
  if (result.fixedIds !== undefined && fighterAllowed(record).ok) {
    const chassis = fitToEdition(aeroOmniChassis(record, result.fixedIds, catalog, newId));
    return saved(async () => (await openAeroStorage()).saveChassis(chassis), aeroEditorHref(chassis.id), losesOnChassis(record) ? [...notes, CHASSIS_NOTE] : notes);
  }
  return saved(async () => (await openAeroStorage()).save(record), aeroEditorHref(record.id), notes);
}

const ROUTES: [is: (text: string) => boolean, open: Opener][] = [
  [isSvBlk, plain({ read: fromSvBlk, unitType: "support-vehicle", what: "Support Vehicles", open: openSvStorage, href: svEditorHref })],
  [isAeroBlk, aero],
  [isProtoBlk, plain({ read: fromProtoBlk, unitType: "protomech", what: "ProtoMechs", open: openProtoStorage, href: protoEditorHref })],
  [isBaBlk, plain({ read: fromBaBlk, unitType: "battlearmor", what: "battle armor", listed: matchListedSuit, open: openBaStorage, href: baEditorHref })],
  [isInfantryBlk, plain({ read: fromInfantryBlk, unitType: "infantry", what: "conventional infantry", listed: matchListedPlatoon, open: openInfantryStorage, href: infantryEditorHref })],
  // Gun emplacements and buildings of both kinds; the editions that keep a list of the families they build do not list buildings, so a file lands in the default edition.
  [isBuildingBlk, plain({ read: fromBuildingBlk, unitType: "building", what: "gun emplacements", open: openBuildingStorage, href: buildingEditorHref })],
];

/** The unit types of MegaMek's files that the app does not build, with what to call them. */
const NOT_BUILT: Record<string, string> = { handheldweapon: "handheld weapons" };

/**
 * The Classic kind of unit a MegaMekLab file holds, read from its text before anything is saved: an .mtf is a 'Mech, a .blk is the family `isXBlk` says, and a .blk none of
 * those claim is a combat vehicle. A kind the app does not build (a handheld weapon) is undefined, so the reader's own message for it stands.
 */
export function fileUnitType(text: string, kind: "mtf" | "blk"): ClassicType | undefined {
  if (kind === "mtf") return "mech";
  const unitType = readBlocks(text).get("unittype")?.[0] ?? "";
  if (Object.hasOwn(NOT_BUILT, unitType.toLowerCase())) return undefined;
  if (isSvBlk(text)) return "support-vehicle";
  if (isAeroBlk(text)) return "aero";
  if (isProtoBlk(text)) return "protomech";
  if (isBaBlk(text)) return "battle-armor";
  if (isInfantryBlk(text)) return "infantry";
  if (isBuildingBlk(text)) return "building";
  return /^(tank|vtol)$/i.test(unitType) ? "vehicle" : undefined;
}

/** Opens a .blk file of any family but combat vehicles; undefined for a file this module does not take. */
export function openBlkFile(text: string, edition: string): Promise<BlkOpened> | undefined {
  const unitType = readBlocks(text).get("unittype")?.[0] ?? "";
  const notBuilt = Object.hasOwn(NOT_BUILT, unitType.toLowerCase()) ? NOT_BUILT[unitType.toLowerCase()] : undefined;
  if (notBuilt !== undefined) return Promise.resolve({ ok: false, message: `This file holds a ${unitType} unit. We do not build ${notBuilt}.` });
  return ROUTES.find(([is]) => is(text))?.[1](text, edition);
}
