// BattleTech Compendium: The Rules of Warfare (FASA 1691, third printing September 1995): the simplified fighter system of pp. 70-75
// (plan rules-of-warfare, task 9). The book builds a fighter from a weight class and a list of its own weapons and equipment (p. 70): Light,
// Medium and Heavy carry 25, 50 and 75 points of fuselage armor, up to 10, 20 and 30 tons of items, and 5, 10 and 15 bombs; every weapon fires
// forward and takes no location; a ton of ammunition goes with every weapon that uses any; and the system asks for no heat sinks, control
// components or other such items. It prints no engine, thrust, structure or movement figure, so none is kept. The figures are recorded in
// `rules-of-warfare-audit-A.md` s.9, read on the page images.
import type { RulesLevel } from "../data/chassis";
import { buildsUnitType, rowOffered, rulesetOf } from "../data/rulesets";
import { mountableOn } from "./catalog";
import type { Catalog, EquipmentRow } from "./catalog";
import type { Finding } from "./checks";

/** The three weight classes the book prints, as its own words: it names no other. */
export type FighterClassId = "light" | "medium" | "heavy";

/** The book's figures for one class (p. 70): the fuselage's armor points, the tons of weapons and equipment it may mount, and its bombs. */
export interface FighterClass {
  id: FighterClassId;
  name: string;
  armor: number;
  tons: number;
  bombs: number;
}

/** One weapon or piece of equipment the fighter carries. It takes no location and no arc: every weapon the system mounts fires forward (p. 70). */
export interface FighterMount {
  id: string;
  equipmentId: string;
  name: string;
  techBase: "inner-sphere" | "clan";
}

export interface SimplifiedFighterRecord {
  id: string;
  unitType: "fighter";
  /** As every other unit is named, so the shared store and file (ui/unitStorage.ts) take a fighter as they take the rest. */
  name: { chassis: string; model: string };
  classId: FighterClassId;
  editionId?: string;
  rulesLevel?: RulesLevel;
  mounts: FighterMount[];
  /** The bombs carried, each a unit of the class's allowance (p. 70); of what kind is the scenario's business (p. 73). */
  bombs: number;
}

/** A finding of the system's check, in the shape every rules check reports (rules/checks.ts): it names a mount where it has one, never a location. */
export type SimplifiedFighterFinding = Omit<Finding, "where" | "rule"> & { where?: { mountId?: string } };

/** What the edition's book says of the system, or nothing where it has none (data/master-rules.ts `EditionRules.fighter`). */
const fighterRules = (editionId: string | undefined) => rulesetOf(editionId).rules?.fighter;

/** The class a fighter is built in, with the book's figures for it. */
export function fighterClassOf(record: SimplifiedFighterRecord): FighterClass | undefined {
  return fighterRules(record.editionId)?.classes.find((row) => row.id === record.classId);
}

/** A new fighter of the edition, its items unnamed until the catalog names them. */
export function newSimplifiedFighter(
  fields: {
    id: string;
    chassis: string;
    model?: string;
    classId: FighterClassId;
    bombs?: number;
    mounts?: readonly { equipmentId: string; name?: string; techBase?: "inner-sphere" | "clan" }[];
  },
  editionId?: string,
): SimplifiedFighterRecord {
  return {
    id: fields.id,
    unitType: "fighter",
    name: { chassis: fields.chassis, model: fields.model ?? "" },
    classId: fields.classId,
    editionId,
    mounts: (fields.mounts ?? []).map((mount, index) => ({
      id: `${fields.id}-${String(index + 1)}`,
      equipmentId: mount.equipmentId,
      name: mount.name ?? mount.equipmentId,
      techBase: mount.techBase ?? "inner-sphere",
    })),
    bombs: fields.bombs ?? 0,
  };
}

/** The catalog row an item's id names: the edition's own row first, then the catalog's (an item the edition does not price or weigh keeps the base's). */
export const catalogRow = (catalog: Catalog, editionId: string | undefined, equipmentId: string): EquipmentRow | undefined =>
  (editionId === undefined ? undefined : catalog.rowFor(equipmentId, editionId)) ?? catalog.byId(equipmentId);

/** A mount's own weight, where the book prints it as a figure; a formula (a hand-held weapon, say) is not one the system may weigh, so `undefined`. */
function mountTons(mount: FighterMount, record: SimplifiedFighterRecord, catalog: Catalog): number | undefined {
  const row = catalogRow(catalog, record.editionId, mount.equipmentId);
  return typeof row?.tons === "number" ? row.tons : undefined;
}

/** The tons of weapons and equipment the fighter carries, to the half ton: null where one mount has no printed weight. */
export function fighterTons(record: SimplifiedFighterRecord, catalog: Catalog): number | null {
  let total = 0;
  for (const mount of record.mounts) {
    const tons = mountTons(mount, record, catalog);
    if (tons === undefined) return null;
    total += tons;
  }
  return Math.round(total * 2) / 2;
}

/**
 * The ton of ammunition a weapon brings with it, by the catalog's row of it (p. 70: a ton for every weapon that uses any), or undefined for one
 * that uses none: the catalog keeps its bins as `ammo-` and the weapon's id. The builder adds it with the weapon, so a fighter is never saved
 * without it.
 */
export function fighterAmmoTon(equipmentId: string, catalog: Catalog): string | undefined {
  const id = `ammo-${equipmentId}`;
  return catalog.byId(id) === undefined ? undefined : id;
}

/**
 * The rows a fighter's builder offers (p. 70: "any row of the pp. 104-106 tables"): the weapons and equipment the book's tables print, weighed,
 * and none of the parts the system does not assign (its heat sinks, control components and other such items). Ammunition is not one of them: a ton
 * of it comes with each weapon that uses any. An edition with no fighter system offers nothing.
 */
export function fighterItemsOffered(catalog: Catalog, editionId: string | undefined): EquipmentRow[] {
  const rules = rulesetOf(editionId).rules?.fighter;
  if (rules === undefined) return [];
  const unassigned = (id: string) => rules.noParts.some((part) => part.stems.some((stem) => id.includes(stem)));
  return catalog
    .all()
    .filter((row) => (row.kind === "weapon" || row.kind === "other") && mountableOn(row, "mech") && !unassigned(row.id) && rowOffered(row, editionId))
    .map((row) => (editionId === undefined ? row : catalog.rowFor(row.id, editionId)) ?? row)
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
}

/** The three classes the book prints, as ids, for reading a saved fighter back. */
const CLASS_IDS: readonly FighterClassId[] = ["light", "medium", "heavy"];

const isMount = (value: unknown): value is FighterMount => {
  if (typeof value !== "object" || value === null) return false;
  const mount = value as Record<string, unknown>;
  return typeof mount.id === "string" && typeof mount.equipmentId === "string";
};

/**
 * A saved fighter read back leniently, as the other unit types are: one from another version keeps the keys this one does not know, a record
 * without an id takes the key's, and anything that is not a fighter (another unit type, or a class the book does not print) is reported as none.
 * What the book makes of the list is the rules check's business, not this reader's.
 */
export function fighterWithDefaults(value: unknown, fallbackId: string): SimplifiedFighterRecord | undefined {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return undefined;
  const row = value as Record<string, unknown>;
  const classId = CLASS_IDS.find((id) => id === row.classId);
  if (row.unitType !== "fighter" || classId === undefined) return undefined;
  const record = { ...row } as unknown as SimplifiedFighterRecord;
  record.id = typeof row.id === "string" && row.id !== "" ? row.id : fallbackId;
  record.unitType = "fighter";
  const name = typeof row.name === "object" && row.name !== null ? (row.name as Record<string, unknown>) : {};
  record.name = { chassis: typeof name.chassis === "string" ? name.chassis : "", model: typeof name.model === "string" ? name.model : "" };
  record.classId = classId;
  record.mounts = (Array.isArray(row.mounts) ? row.mounts : []).filter(isMount).map((mount) => ({
    ...mount,
    name: typeof mount.name === "string" ? mount.name : mount.equipmentId,
    techBase: mount.techBase === "clan" ? "clan" : "inner-sphere",
  }));
  record.bombs = typeof row.bombs === "number" && Number.isFinite(row.bombs) && row.bombs >= 0 ? row.bombs : 0;
  if (typeof row.editionId !== "string") delete record.editionId;
  if (typeof row.rulesLevel !== "string") delete record.rulesLevel;
  return record;
}

/**
 * What the system asks of a fighter (p. 70): that it weigh no more than its class allows, carry no more than the class's bombs, mount only
 * rows the book prints, keep a ton of ammunition with each weapon that uses any, and carry no heat sinks or control components. Nothing is
 * said of a fighter light of its class: the book sets no least weight for the parts.
 */
export function checkSimplifiedFighter(record: SimplifiedFighterRecord, catalog: Catalog): SimplifiedFighterFinding[] {
  const rules = fighterRules(record.editionId);
  const row = fighterClassOf(record);
  if (rules === undefined || row === undefined) return [];
  const book = rulesetOf(record.editionId).rules?.book ?? "";
  const page = rules.page;
  const out: SimplifiedFighterFinding[] = [];

  const tons = fighterTons(record, catalog);
  if (tons !== null && tons > row.tons) {
    out.push({
      check: "simplified-fighter-weight",
      level: "error",
      message: `A ${row.name} fighter may mount ${String(row.tons)} tons of weapons and equipment, and these add to ${String(tons)}.`,
      cite: { book, page },
    });
  }

  if (record.bombs > row.bombs) {
    out.push({
      check: "simplified-fighter-bombs",
      level: "error",
      message: `A ${row.name} fighter may carry ${String(row.bombs)} bombs, and this one carries ${String(record.bombs)}.`,
      cite: { book, page },
    });
  }

  // The tons of each kind of ammunition aboard, handed out a weapon at a time in list order: `rules.ammoTons` to each weapon that uses some.
  const ammoLeft = new Map<string, number>();
  for (const mount of record.mounts) {
    const row = catalogRow(catalog, record.editionId, mount.equipmentId);
    if (row?.kind === "ammunition") ammoLeft.set(row.id, (ammoLeft.get(row.id) ?? 0) + (typeof row.tons === "number" ? row.tons : 1));
  }

  for (const mount of record.mounts) {
    const item = catalogRow(catalog, record.editionId, mount.equipmentId);
    if (item === undefined || !rowOffered(item, record.editionId, record.rulesLevel)) {
      out.push({
        check: "simplified-fighter-unlisted",
        level: "error",
        message: `The book's tables do not list ${mount.name}, so a fighter of this book does not mount it.`,
        where: { mountId: mount.id },
        cite: { book, page },
      });
      continue;
    }
    const part = rules.noParts.find((entry) => entry.stems.some((stem) => item.id.includes(stem)));
    if (part !== undefined) {
      out.push({
        check: "simplified-fighter-part",
        level: "error",
        message: `The system assigns no ${part.what}: every fighter may fire all its weapons each attack without them. ${mount.name} comes off.`,
        where: { mountId: mount.id },
        cite: { book, page },
      });
      continue;
    }
    const ammo = fighterAmmoTon(mount.equipmentId, catalog);
    const left = ammo === undefined ? 0 : (ammoLeft.get(ammo) ?? 0);
    if (ammo !== undefined && left >= rules.ammoTons) ammoLeft.set(ammo, left - rules.ammoTons);
    else if (ammo !== undefined) {
      out.push({
        check: "simplified-fighter-ammo",
        level: "error",
        message: `${mount.name} uses ammunition, and a fighter must carry a ton of it for each such weapon.`,
        where: { mountId: mount.id },
        cite: { book, page },
      });
    }
  }

  return out;
}

/**
 * Where the system is offered: under the edition whose book prints it, at its own page; under a later book, at Licensed non-canon with this
 * book's page (owner ruling 12: what an older book lists and a newer one drops stays offered at that level). Nothing: the edition has neither.
 */
export function fighterOffered(editionId: string | undefined): { level: RulesLevel; book: string; page: number } | undefined {
  const ruleset = rulesetOf(editionId);
  const own = ruleset.rules?.fighter;
  if (own !== undefined && buildsUnitType(editionId, "fighter")) {
    return { level: ruleset.levels[0] ?? "standard", book: ruleset.rules?.book ?? "", page: own.page };
  }
  return ruleset.apocrypha?.get("unitType:fighter")?.listed;
}
