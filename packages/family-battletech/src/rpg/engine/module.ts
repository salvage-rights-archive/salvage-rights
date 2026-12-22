// The contract an edition fills in: data rows with page cites, the procedure as a list of steps, and a handful of small rule functions.
// An edition touches no UI and no engine code. Section numbers in comments are those of the engine design.
import type { Cite, RpgEditionId } from "../types";
import type { RpgInput } from "../convert";
import type { Dice } from "./dice";
import type { Pick, StatKey } from "./character";
import type { Resolution } from "./resolution";
import type { SheetLayout } from "./sheet";
import type { Built, CostLine, Derived, RpgFinding } from "./build";

/** Which kinds of stat a step works on, as the key prefixes: ["attr:"], ["skill:"], ["trait:"]. */
export type StatFilter = string[];

export interface AttrDef { id: string; label: string; abbr: string; min: number; max: number; default: number; cite: Cite }
export interface SkillDef {
  /** "gunnery-mech"; a subskill is "parent/sub" and names its parent. */
  id: string;
  name: string;
  parent?: string;
  /** Attribute ids it rests on: MW1 averages them, MW2 reads the pair, MW3 and AToW use them for links. Read only by the edition's rules. */
  links: string[];
  difficult?: boolean;
  untrained?: boolean;
  tn?: number;
  book?: string;
  cite: Cite;
}
export interface TraitDef { id: string; name: string; points: number | [number, number]; sign: "positive" | "negative"; opposes?: string[]; creationOnly?: boolean; book?: string; cite: Cite; effect: string }
export interface SpaDef { id: string; name: string; cost: number; prereq?: string; class?: string; cite: Cite; coId?: string }

export interface Grant {
  stat: StatKey;
  amount: number;
  /** add: MW3 SP, AToW XP. floor: MW1 free levels (a level the character has at least). fix: MW1 package levels, which bar buying more. */
  mode?: "add" | "floor" | "fix";
  cite?: Cite;
}
/** A change to a stat's limits (MW1 class minimums, MW3 path thresholds). `delta` adds to the running limit instead of setting it. */
export interface LimitChange { stat: StatKey; min?: number; max?: number; threshold?: number; delta?: true }

export type Requirement = (
  | { stat: StatKey; atLeast?: number; atMost?: number }
  | { flag: string; not?: true }
  /** A roll the player makes at the table and enters as a `roll` pick under step id `roll`; it passes at `target` or more, adjusted
   *  by `perStat` (MW1 University: 11, less 1 for each attribute of 9 or more). */
  | { roll: string; target: number; dice?: Dice; perStat?: { prefix: string; atLeast: number; per: number } }
  /** A condition of the book's the record cannot test: shown as a note. */
  | { text: string }
  | { any: Requirement[] }
) & {
  /** "end" (default; AToW) or "entry" (MW3). */
  when?: "end" | "entry";
  /** Our words for the finding when it is not met; the engine writes a plain one otherwise. */
  message?: string;
  cite?: Cite;
};

export interface ChooseDef {
  id: string;
  label: string;
  options: string[];
  /** What each choice grants, by option; a choice with no entry grants nothing. */
  grants: Record<string, Grant[]>;
  /** Readable names for options that are not stats (a training list); a skill id reads as the skill's name. */
  names?: Record<string, string>;
  /** No default: the choice stays open (and is reported) until the player makes it. Without this the first option stands in. */
  optional?: true;
}

export interface OptionDef {
  id: string;
  name: string;
  group: string;
  cite: Cite;
  /** A supplement key; hidden unless that book is in use. */
  book?: string;
  cost?: { currency: string; amount: number }[];
  grants?: Grant[];
  limits?: LimitChange[];
  /** Flags the option sets: "class:tech". */
  sets?: string[];
  requires?: Requirement[];
  excludes?: string[];
  /** Archetypes: the picks it writes, which the player may then change. */
  template?: Pick[];
  choose?: ChooseDef[];
  /** What it does, in our words. */
  effect?: string;
  /** A misprint ruling on this row, made with `corrected` or `undetermined` (data/print-correction.ts). */
  slip?: string;
}
export interface StageDef { id: string; name: string; min: number; max: number; ages?: [number, number] }
export interface ModuleDef extends OptionDef {
  stage: string;
  time?: number;
  flexible?: { amount: number; to: StatFilter }[];
  fields?: { id: string; max: number };
  events?: string;
  repeat?: { allowed: boolean; penalty?: number; only?: "skills" };
}

export interface RollRow { from: number; to: number; result: string; data?: Record<string, number | string>; grants?: Grant[]; slip?: string }
/** A table rolled on at the table. A total off either end is read at that end and reported; `slip` is shown then. */
export interface RollTable { id: string; dice: Dice; rows: RollRow[]; cite: Cite; slip?: string }

export type GearCategory = "weapon" | "armor" | "gear";

/** Where an item is printed outside the edition's own book: a magazine issue and page, with the year the issue is dated (the canon test reads it). */
export interface ItemSource { book: string; issue?: string; page: string; year: number }

export interface ItemDef {
  id: string;
  name: string;
  list: string;
  cost?: number;
  currency?: string;
  mass?: number;
  rating?: string;
  /** The figures the source prints, keyed by our own short names ("range-m", "weight-kg"). */
  stats: Record<string, string | number>;
  cite: Cite;
  book?: string;
  slip?: string;
  /** Equipment catalog items (rpg/engine/catalog.ts) are sorted by this; connections and titles have none. */
  category?: GearCategory;
  /** Set on an item printed in a magazine or sourcebook, not in the edition's own book. Its year decides where it is canon (rpg/engine/canon.ts). */
  source?: ItemSource;
  /** Made by a player, not printed in any licensed book: Fan-made in every edition, and offered only where the player turns it on (rpg/engine/canon.ts). */
  fan?: true;
  /** What it does beyond its figures, in our words. */
  note?: string;
  /** Stats the item needs for play that the source does not print (no damage figure, say). They stay blank and are reported until the data slice completes them. */
  unprinted?: string[];
  /** Figures completed from the rules and outside references because the source does not print them. Any entry makes the item reconstructed: apocryphal in every edition, never OFFICIAL. */
  completed?: Record<string, string | number>;
  /** The few fields an edition changes (a conversion into its own scale), by edition id; nothing repeated from the base record. */
  edition?: Partial<Record<RpgEditionId, { cost?: number; mass?: number; rating?: string; stats?: Record<string, string | number> }>>;
}

/** An edition's own equipment, by kind. The shared magazine gear (rpg/gear) is added to every module by `catalogFor`. */
export interface EquipmentCatalog { weapons: ItemDef[]; armor: ItemDef[]; gear: ItemDef[] }

// ---- Steps -------------------------------------------------------------------------------------------------------------------------------

interface StepBase {
  id: string;
  title: string;
  cite?: Cite;
  /** The step applies only when these hold (all of them; use `{ any }` for either). A pick for a step that does not apply costs and grants nothing and is reported. */
  when?: Requirement[];
}
export type StepDef =
  | (StepBase & { kind: "option"; group: string; required?: boolean; /** The option taken when the player has not picked. */ default?: string })
  | (StepBase & { kind: "options"; group: string; min?: number; max?: number })
  | (StepBase & { kind: "priority"; table: string; flexiblePool?: number })
  | (StepBase & { kind: "point-buy"; stats: StatFilter; currency: string })
  | (StepBase & { kind: "modules"; stages: StageDef[] })
  | (StepBase & {
      kind: "roll";
      table: string;
      /** The stat a bought modifier is kept in, its allowed range, a modifier the table starts from (a backup 'Mech rolls at -6), and a misprint ruling on the step. */
      modifierStat?: StatKey;
      modifierRange?: { min: number; max: number };
      baseModifier?: number;
      slip?: string;
    })
  | (StepBase & { kind: "items"; list: string; currency: string })
  | (StepBase & { kind: "text"; fields: { id: string; label: string; many?: boolean }[] })
  | (StepBase & { kind: "review" });

export interface BudgetDef {
  currency: string;
  name: string;
  /** What a point is called in a message ("attribute points"); the currency id when left out. */
  unit?: string;
  /** fixed: `amount`, which a `set` pick on "budget:<currency>" may replace. option: the sum of grants to "budget:<currency>". pool: what the advancement pool of the same currency has taken in. */
  from: "fixed" | "priority" | "option" | "pool";
  amount?: number;
  mustSpendAll?: boolean;
  min?: number;
  max?: number;
  cite?: Cite;
}
export interface ProcedureDef { id: string; name: string; cite: Cite; steps: StepDef[]; budgets: BudgetDef[] }

/** A currency that rises and is spent after creation. `total` is a second pool every earning also adds to and spending never lowers
 *  (MW1 Total xp). `convertTo` says how it turns into another pool. `ledger` gives the pool a budget with a cost ledger. */
export interface PoolDef { currency: string; name: string; start?: number; total?: string; convertTo?: { currency: string; per: number }; ledger?: boolean; /** Shown on the advancement page with its own Earn box, though it has no total (MW2 Skill Points). */ earn?: true }

export interface BookDef { title: string; printing: string; errata?: string; core?: true }

export interface RpgRules {
  /** The number the sheet shows for a raw value (MW1 level as is; MW3 bonus from Skill Points). */
  rating(def: SkillDef | AttrDef, raw: number, b: Built): number;
  rawFor?(def: SkillDef | AttrDef, rating: number, b: Built): number;
  /** The cost lines a creation pick costs, beyond the prices written on option and item rows. */
  price(pick: Pick, b: Built): CostLine[];
  /** The cost lines of an advancement spend. `b` is the state before the spend. */
  advancePrice(pick: Pick, b: Built, marks?: Record<string, boolean | number>): CostLine[];
  skillLine(key: string, b: Built): { label: string; rating: string; resolution: Resolution; columns: Record<string, string>; working: string; cite?: Cite };
  derive(b: Built): Derived[];
  /** Only what the standard checks cannot say. */
  checks: { id: string; run(b: Built): RpgFinding[] }[];
  pilotInput(b: Built, unit?: string): RpgInput;
  encumbrance?(b: Built): Derived[];
  age?(b: Built, years: number): Grant[];
}

export interface RpgModule {
  id: RpgEditionId;
  base?: RpgEditionId;
  /** Bump, with a changelog line, whenever a table or ruling changes. */
  dataVersion: string;
  changelog: { version: string; text: string }[];
  books: Record<string, BookDef>;
  identity: { id: string; label: string }[];
  attributes: AttrDef[];
  scale: { skill: "level" | "points"; levels: { min: number; max: number } };
  skills: SkillDef[];
  traits: TraitDef[];
  spas?: SpaDef[];
  options: OptionDef[];
  modules?: ModuleDef[];
  tables: Record<string, RollTable>;
  items?: ItemDef[];
  /** The edition's own weapons, armor and gear; `catalogFor` adds the shared magazine gear. */
  catalog?: EquipmentCatalog;
  itemColumns?: string[];
  procedures: ProcedureDef[];
  pools: PoolDef[];
  /** Ways of buying an advance that change its price, as boxes to tick on the Spend form (MW2: without AP, without Skill Points). They reach `advancePrice` as `marks`. */
  advanceMarks?: { id: string; label: string }[];
  sheet: SheetLayout;
  /** The edition's misprint rulings, shown on its book page. */
  printNotes: { cite: Cite; text: string }[];
  rules: RpgRules;
}

/** A module with no data, for a character whose edition has no module yet: it builds, reports that, and loses nothing. */
export function emptyModule(id: RpgEditionId): RpgModule {
  const cite: Cite = { book: "", page: "" };
  return {
    id,
    dataVersion: "0",
    changelog: [],
    books: {},
    identity: [{ id: "name", label: "Name" }],
    attributes: [],
    scale: { skill: "level", levels: { min: 0, max: 0 } },
    skills: [],
    traits: [],
    options: [],
    tables: {},
    procedures: [{ id: "", name: "", cite, steps: [], budgets: [] }],
    pools: [],
    sheet: { title: "", pages: [], footer: "" },
    printNotes: [],
    rules: {
      rating: (_def, raw) => raw,
      price: () => [],
      advancePrice: () => [],
      skillLine: (key) => ({ label: key, rating: "", resolution: { kind: "target", dice: { count: 2, sides: 6 }, target: 0 }, columns: {}, working: "" }),
      derive: () => [],
      checks: [],
      pilotInput: () => ({ edition: id }) as unknown as RpgInput,
    },
  };
}
