// A saved RPG character is what the player chose, never what it adds up to: the edition, identity text, a list of picks and a log of advances.
// `build` (build.ts) folds those through the edition's module, so a corrected table reaches every saved character the next time it is opened.
// Reading is lenient: junk fields are mended, keys this version does not know are kept, and a value that is not a character gives undefined.
import type { RpgEditionId } from "../types";

export const RPG_EDITION_IDS: readonly RpgEditionId[] = ["mw1", "mw2", "mw3", "classic-rpg", "atow", "destiny"];

/** A stat a pick or grant points at, as one string so JSON stays flat: "attr:dex", "skill:gunnery-mech", "skill:athletics/climbing",
 *  "trait:toughness", "spa:marksman", "pool:edge", "mod:mech-roll" (a creation modifier), "budget:cp" (the points to spend), "money". */
export type StatKey = string;

/** One choice the player made while building. `step` is the StepDef id it answers; the engine never stores a total. */
export type Pick =
  | { kind: "option"; step: string; option: string; choose?: Record<string, string> }
  | { kind: "options"; step: string; options: string[]; choose?: Record<string, string> }
  | { kind: "priority"; step: string; column: string; priority: number }
  | { kind: "set"; step: string; stat: StatKey; value: number }
  | { kind: "module"; step: string; module: string; order: number; flex?: Record<StatKey, number>; choose?: Record<string, string>; event?: number }
  | { kind: "item"; step: string; item: string; count: number; name?: string }
  | { kind: "roll"; step: string; table: string; dice: number[] }
  | { kind: "text"; step: string; field: string; text: string };

/** One line of the advancement log, applied in order after creation. A `spend` pick carries what is bought: a `set` pick is a change
 *  (+n) to the stat, not a new total. */
export type Advance =
  | { kind: "earn"; id: string; date?: string; currency: string; amount: number; why: string }
  | { kind: "spend"; id: string; date?: string; pick: Pick; free?: true; marks?: Record<string, boolean | number> }
  | { kind: "convert"; id: string; date?: string; from: string; to: string; amount: number }
  | { kind: "age"; id: string; date?: string; years: number }
  | { kind: "adjust"; id: string; date?: string; stat: StatKey; amount: number; why: string };

export interface VehicleLink {
  id: string;
  name: string;
  unit?: { game: "classic" | "alpha-strike"; key: string };
  weightClass?: string;
  tons?: number;
  hardware?: { catalog?: string; stats: Record<string, number | string> };
  owned?: boolean;
}

export interface Character {
  schema: 1;
  kind: "rpg-character";
  id: string;
  edition: RpgEditionId;
  /** The module's `dataVersion` the character was last opened under; a newer one shows a note listing what changed. */
  dataVersion: string;
  /** Which creation procedure of the edition built it. */
  procedure: string;
  /** Books in use beyond the core. Options from a book not in use are reported. */
  books: string[];
  identity: { name: string } & Record<string, string>;
  build: Pick[];
  advances: Advance[];
  spas: { id: string; points?: number; choice?: string; via?: "edition" | "campaign-operations" }[];
  vehicles: VehicleLink[];
  /** Free text for the sheet's boxes, keyed by the layout's box ids ("equipment", "contacts", "notes"). */
  boxes: Record<string, string>;
  /** Kept as read: any key this version does not know. */
  [unknownKey: string]: unknown;
}

export function newCharacter(edition: RpgEditionId, procedure: string, id: string = crypto.randomUUID()): Character {
  return { schema: 1, kind: "rpg-character", id, edition, dataVersion: "", procedure, books: [], identity: { name: "" }, build: [], advances: [], spas: [], vehicles: [], boxes: {} };
}

// ---- Reading -------------------------------------------------------------------------------------------------------------------------------

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown, fallback = ""): string => (typeof v === "string" ? v : fallback);
const num = (v: unknown, fallback = 0): number => (typeof v === "number" && Number.isFinite(v) ? v : fallback);
const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((s): s is string => typeof s === "string") : []);
const stringMap = (v: unknown): Record<string, string> | undefined => {
  if (!isObject(v)) return undefined;
  const out: Record<string, string> = {};
  for (const [k, s] of Object.entries(v)) if (typeof s === "string") out[k] = s;
  return out;
};
const numberMap = (v: unknown): Record<string, number> | undefined => {
  if (!isObject(v)) return undefined;
  const out: Record<string, number> = {};
  for (const [k, n] of Object.entries(v)) if (typeof n === "number" && Number.isFinite(n)) out[k] = n;
  return out;
};

/** Mends one pick. Anything with a string `kind` and `step` is kept (an unknown kind passes through for the engine to report); the rest is dropped. */
export function readPick(v: unknown): Pick | undefined {
  if (!isObject(v) || typeof v.kind !== "string" || typeof v.step !== "string") return undefined;
  const step = v.step;
  const choose = stringMap(v.choose);
  switch (v.kind) {
    case "option":
      return { ...v, kind: "option", step, option: str(v.option), ...(choose ? { choose } : {}) } as Pick;
    case "options":
      return { ...v, kind: "options", step, options: strings(v.options), ...(choose ? { choose } : {}) } as Pick;
    case "priority":
      return { ...v, kind: "priority", step, column: str(v.column), priority: num(v.priority) } as Pick;
    case "set":
      return { ...v, kind: "set", step, stat: str(v.stat), value: num(v.value) } as Pick;
    case "module": {
      const flex = numberMap(v.flex);
      return { ...v, kind: "module", step, module: str(v.module), order: num(v.order), ...(flex ? { flex } : {}), ...(choose ? { choose } : {}) } as Pick;
    }
    case "item":
      return { ...v, kind: "item", step, item: str(v.item), count: Math.max(0, Math.trunc(num(v.count, 1))) } as Pick;
    case "roll":
      return { ...v, kind: "roll", step, table: str(v.table), dice: Array.isArray(v.dice) ? v.dice.filter((n): n is number => typeof n === "number" && Number.isFinite(n)) : [] } as Pick;
    case "text":
      return { ...v, kind: "text", step, field: str(v.field), text: str(v.text) } as Pick;
    default:
      return v as unknown as Pick;
  }
}

function readAdvance(v: unknown): Advance | undefined {
  if (!isObject(v) || typeof v.kind !== "string") return undefined;
  const id = str(v.id);
  switch (v.kind) {
    case "earn":
      return { ...v, kind: "earn", id, currency: str(v.currency), amount: num(v.amount), why: str(v.why) } as Advance;
    case "spend": {
      const pick = readPick(v.pick);
      return pick ? ({ ...v, kind: "spend", id, pick } as Advance) : undefined;
    }
    case "convert":
      return { ...v, kind: "convert", id, from: str(v.from), to: str(v.to), amount: num(v.amount) } as Advance;
    case "age":
      return { ...v, kind: "age", id, years: num(v.years) } as Advance;
    case "adjust":
      return { ...v, kind: "adjust", id, stat: str(v.stat), amount: num(v.amount), why: str(v.why) } as Advance;
    default:
      return undefined;
  }
}

/** Reads a character leniently. A record without an id takes `fallbackId`. */
export function readCharacter(value: unknown, fallbackId: string): Character | undefined {
  if (!isObject(value) || value.kind !== "rpg-character") return undefined;
  const edition = RPG_EDITION_IDS.find((e) => e === value.edition);
  if (edition === undefined) return undefined;
  const identity = stringMap(value.identity) ?? {};
  const boxes = stringMap(value.boxes) ?? {};
  const spas = Array.isArray(value.spas)
    ? value.spas.filter(isObject).map((s) => ({ ...s, id: str(s.id), ...(typeof s.points === "number" ? { points: s.points } : {}), ...(typeof s.choice === "string" ? { choice: s.choice } : {}) }))
    : [];
  const vehicles = Array.isArray(value.vehicles) ? value.vehicles.filter(isObject).map((x) => ({ ...x, id: str(x.id), name: str(x.name) })) : [];
  return {
    ...value,
    schema: 1,
    kind: "rpg-character",
    id: typeof value.id === "string" && value.id !== "" ? value.id : fallbackId,
    edition,
    dataVersion: str(value.dataVersion),
    procedure: str(value.procedure),
    books: strings(value.books),
    identity: { ...identity, name: identity.name ?? "" },
    build: Array.isArray(value.build) ? value.build.map(readPick).filter((p): p is Pick => p !== undefined) : [],
    advances: Array.isArray(value.advances) ? value.advances.map(readAdvance).filter((a): a is Advance => a !== undefined) : [],
    spas: spas as Character["spas"],
    vehicles: vehicles as VehicleLink[],
    boxes,
  };
}

/** The file a character is saved to and opened from. */
export interface CharacterFile {
  app: "salvage-rights";
  kind: "rpg-character";
  version: 1;
  character: Character;
}

export const characterFile = (character: Character): CharacterFile => ({ app: "salvage-rights", kind: "rpg-character", version: 1, character });

/** Reads a character file's text. The size cap is the caller's (it knows the limit it wants); this refuses what is not a character file. */
export function readCharacterFile(text: string, fallbackId: string): Character | undefined {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return undefined;
  }
  if (!isObject(parsed) || parsed.app !== "salvage-rights" || parsed.kind !== "rpg-character") return undefined;
  return readCharacter(parsed.character, fallbackId);
}

// ---- Small constructors for picks (used by the builder UI and by tests) ------------------------------------------------------------------------

export const pickOption = (step: string, option: string, choose?: Record<string, string>): Pick => ({ kind: "option", step, option, ...(choose ? { choose } : {}) });
export const pickSet = (step: string, stat: StatKey, value: number): Pick => ({ kind: "set", step, stat, value });
export const pickItem = (step: string, item: string, count = 1): Pick => ({ kind: "item", step, item, count });
export const pickRoll = (step: string, table: string, dice: number[]): Pick => ({ kind: "roll", step, table, dice });
