// The NPC record: a character as a book prints it, a stat block with its figures given outright (no choices to fold), in the scheme of one
// edition's module: its attributes and skill ids, and gear from the module's catalog or written as a line. NPCs are added by the player in the
// builder, or from a data file of blocks (`NpcBlockFile`), and saved like characters. Reading is lenient: junk is mended, keys this version does
// not know are kept, and nothing throws. Findings are advice, never refusals.
import { FASA_LICENCE_ENDED } from "../../data/battletechnology-books";
import { itemStanding, LICENSED_NON_CANON } from "../engine/canon";
import type { Standing } from "../engine/canon";
import { catalogFor, findItem } from "../engine/catalog";
import type { ItemSource, RpgModule } from "../engine/module";
import type { Cite, RpgEditionId } from "../types";
import { RPG_EDITIONS } from "../convert";

/** A skill at a level. `or` is the other skill of an "either" line (a Horst guard has Swimming 1 or Acrobatics 1). */
export interface NpcSkill { skill: string; level: number; or?: string }
/** One line of gear: an item of the module's catalog (`item`), or a line as the block prints it. */
export interface NpcGear { name: string; count: number; item?: string }

export interface Npc {
  schema: 1;
  kind: "rpg-npc";
  id: string;
  /** The edition whose scheme the attributes and skills are in. */
  edition: RpgEditionId;
  name: string;
  /** What the block calls it ("Nekekami Warrior"). */
  role: string;
  /** Age, rank, affiliation, home: whatever the block gives, keyed by the module's identity ids. */
  identity: Record<string, string>;
  /** Scores by the module's attribute ids. A block that gives a recipe instead leaves them out and says so in `attributeNote`. */
  attributes: Record<string, number>;
  attributeNote: string;
  skills: NpcSkill[];
  /** Figures a block prints that the scheme derives (PIB, HTK), as printed. */
  figures: Record<string, string | number>;
  gear: NpcGear[];
  notes: string;
  /** Where a block from a book or magazine is printed. A block made by the player has none. */
  source?: ItemSource & { cite?: Cite };
  /** Figures completed from the rules and outside references: apocryphal in every edition, never OFFICIAL. */
  reconstructed?: true;
  [unknownKey: string]: unknown;
}

/** A data file of blocks: how a data slice ships NPCs, and how the player adds them. */
export interface NpcBlockFile { app: "salvage-rights"; kind: "rpg-npc-blocks"; version: 1; blocks: unknown[] }
export interface NpcFile { app: "salvage-rights"; kind: "rpg-npc"; version: 1; record: Npc }

export const MAX_NPC_FILE_BYTES = 1024 * 1024;

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown): string => (typeof v === "string" ? v : "");
const num = (v: unknown): number | undefined => (typeof v === "number" && Number.isFinite(v) ? v : undefined);

export function newNpc(edition: RpgEditionId, id: string = crypto.randomUUID()): Npc {
  return { schema: 1, kind: "rpg-npc", id, edition, name: "", role: "", identity: {}, attributes: {}, attributeNote: "", skills: [], figures: {}, gear: [], notes: "" };
}

const editionIds = new Set<string>(RPG_EDITIONS.map((e) => e.id));

/** Reads an NPC leniently; undefined for what is not one (not an object, or no known edition). */
export function readNpc(value: unknown, fallbackId: string): Npc | undefined {
  if (!isObject(value) || !editionIds.has(str(value.edition))) return undefined;
  const attributes: Record<string, number> = {};
  if (isObject(value.attributes)) for (const [k, v] of Object.entries(value.attributes)) if (num(v) !== undefined) attributes[k] = num(v) as number;
  const identity: Record<string, string> = {};
  if (isObject(value.identity)) for (const [k, v] of Object.entries(value.identity)) if (typeof v === "string") identity[k] = v;
  const figures: Record<string, string | number> = {};
  if (isObject(value.figures)) for (const [k, v] of Object.entries(value.figures)) if (typeof v === "string" || num(v) !== undefined) figures[k] = v as string | number;
  const skills = Array.isArray(value.skills)
    ? value.skills.flatMap((s): NpcSkill[] => (isObject(s) && typeof s.skill === "string" && num(s.level) !== undefined ? [{ skill: s.skill, level: num(s.level) as number, ...(typeof s.or === "string" ? { or: s.or } : {}) }] : []))
    : [];
  const gear = Array.isArray(value.gear)
    ? value.gear.flatMap((g): NpcGear[] => (isObject(g) && typeof g.name === "string" ? [{ name: g.name, count: Math.max(1, Math.trunc(num(g.count) ?? 1)), ...(typeof g.item === "string" ? { item: g.item } : {}) }] : []))
    : [];
  const source = isObject(value.source) && typeof value.source.book === "string" && typeof value.source.page === "string" && num(value.source.year) !== undefined ? (value.source as unknown as Npc["source"]) : undefined;
  return {
    ...value,
    schema: 1,
    kind: "rpg-npc",
    id: typeof value.id === "string" && value.id !== "" ? value.id : fallbackId,
    edition: str(value.edition) as RpgEditionId,
    name: str(value.name),
    role: str(value.role),
    identity,
    attributes,
    attributeNote: str(value.attributeNote),
    skills,
    figures,
    gear,
    notes: str(value.notes),
    ...(source ? { source } : {}),
    ...(value.reconstructed === true ? { reconstructed: true as const } : {}),
  };
}

export const npcFile = (npc: Npc): NpcFile => ({ app: "salvage-rights", kind: "rpg-npc", version: 1, record: npc });

/** Reads the blocks of a data file (kind "rpg-npc-blocks"), or a single saved NPC file. Blocks that are not NPCs are left out and counted. Undefined for any other text. */
export function readNpcBlocks(text: string): { npcs: Npc[]; skipped: number } | undefined {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return undefined;
  }
  if (!isObject(parsed) || parsed.app !== "salvage-rights") return undefined;
  const list = parsed.kind === "rpg-npc-blocks" && Array.isArray(parsed.blocks) ? parsed.blocks : parsed.kind === "rpg-npc" ? [parsed.record] : undefined;
  if (list === undefined) return undefined;
  const npcs = list.flatMap((b, i) => {
    const npc = readNpc(b, `block-${String(i)}`);
    return npc ? [npc] : [];
  });
  return { npcs, skipped: list.length - npcs.length };
}

/** An NPC's standing in its own scheme's book: canon where its source is FASA-era, Licensed non-canon where it is not or the figures were completed from outside. A block the player made has none. */
export function npcStanding(npc: Npc): Standing | undefined {
  if (npc.reconstructed === true) return "apocryphal";
  if (npc.source === undefined) return undefined;
  return npc.source.year <= FASA_LICENCE_ENDED ? "canon" : "apocryphal";
}

export interface NpcFinding { level: "warning" | "note"; message: string }

/** The block read against its module: advice on ids the module does not know, levels off its scale, gear not in its catalog, and Licensed non-canon. */
export function npcFindings(npc: Npc, module: RpgModule): NpcFinding[] {
  const out: NpcFinding[] = [];
  if (npc.edition !== module.id) out.push({ level: "warning", message: `This NPC is written for ${RPG_EDITIONS.find((e) => e.id === npc.edition)?.title ?? npc.edition}, not this book.` });
  for (const id of Object.keys(npc.attributes)) {
    const def = module.attributes.find((a) => a.id === id);
    if (!def) out.push({ level: "warning", message: `"${id}" is not an attribute of this book; it is kept as written.` });
    else if (npc.attributes[id] !== undefined && (npc.attributes[id] < def.min || npc.attributes[id] > def.max)) out.push({ level: "warning", message: `${def.abbr} is ${String(npc.attributes[id])}; the book's scale runs ${String(def.min)} to ${String(def.max)}.` });
  }
  const top = module.scale.levels.max;
  for (const s of npc.skills) {
    for (const id of [s.skill, ...(s.or === undefined ? [] : [s.or])]) {
      if (!module.skills.some((d) => d.id === id)) out.push({ level: "warning", message: `"${id}" is not a skill of this book; it is kept as written.` });
    }
    if (s.level < 0 || s.level > top) out.push({ level: "warning", message: `${skillName(module, s.skill)} is level ${String(s.level)}; the scale runs 0 to ${String(top)}.` });
  }
  for (const g of npc.gear) {
    if (g.item === undefined) continue;
    const def = findItem(module, g.item);
    if (!def) out.push({ level: "warning", message: `"${g.item}" is not in this book's equipment; the line is kept as written.` });
    else if (itemStanding(def, module.id) === undefined) out.push({ level: "warning", message: `${def.name} was printed after this book, so this book does not carry it.` });
  }
  if (npcStanding(npc) === "apocryphal") out.push({ level: "note", message: `${LICENSED_NON_CANON}.${npc.reconstructed === true ? " Some figures were completed from the rules and outside references and are not printed in the source." : ""}` });
  return out;
}

export const skillName = (module: RpgModule, id: string): string => module.skills.find((s) => s.id === id)?.name ?? id;

/** The NPC as rows for a card or a printout: identity, attributes, skills (in the module's own names), gear. */
export function npcBlock(npc: Npc, module: RpgModule): { title: string; identity: string[][]; attributes: string[][]; skills: string[]; gear: string[] } {
  return {
    title: npc.role === "" ? npc.name : `${npc.name}, ${npc.role}`,
    identity: module.identity.filter((f) => f.id !== "name" && npc.identity[f.id] !== undefined && npc.identity[f.id] !== "").map((f) => [f.label, npc.identity[f.id] ?? ""]),
    attributes: [
      ...module.attributes.filter((a) => npc.attributes[a.id] !== undefined).map((a) => [a.abbr, String(npc.attributes[a.id])]),
      ...Object.entries(npc.figures).map(([k, v]) => [k.toUpperCase(), String(v)]),
    ],
    skills: npc.skills.map((s) => `${skillName(module, s.skill)}${s.or === undefined ? "" : ` or ${skillName(module, s.or)}`} ${String(s.level)}`),
    gear: npc.gear.map((g) => `${g.count > 1 ? `${String(g.count)} x ` : ""}${g.item === undefined ? g.name : (findItem(module, g.item)?.name ?? g.name)}`),
  };
}

/** The gear a player may add to an NPC of this module: every catalog item the book carries. */
export const gearChoices = (module: RpgModule, fan = false) => catalogFor(module, "equipment", undefined, fan);
