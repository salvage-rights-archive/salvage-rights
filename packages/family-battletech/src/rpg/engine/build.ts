// build(character) folds a character's choices through its edition's module into everything the screens show: attributes, skills, budgets with a
// cost ledger, derived figures, skill lines and findings. Nothing here is stored. The fold, in order (design 2.9):
//   1. read the character, the procedure and the books in use; find the flags the options set (until they settle, since a step may apply only
//      when a flag is set);
//   2. option, options, module and priority picks: flags, grants, limit changes, prices written on rows, chosen sub-options, event rows;
//      a priority pick reads the row of the step's table for its level: a number in the pick's column becomes the budget of that name,
//      a name is an option of the group of that name (MW2 race and vehicle);
//   3. set picks and grants into each stat's raw value ("add" adds, "floor" raises to, "fix" sets and bars buying more);
//   4. ratings through the edition's `rating`;
//   5. opposed traits cancel;
//   6. prices (rows, then the edition's `price`) into the budgets' ledgers;
//   7. the advancement log (advance.ts);
//   8. derived figures, skill lines, items, money;
//   9. the standard checks, then the edition's own (checks.ts).
// Nothing throws on a record it does not understand: an id the module lacks is kept and reported.
import type { Cite } from "../types";
import type { RpgInput } from "../convert";
import type { Character, Pick, StatKey } from "./character";
import { applyAdvances } from "./advance";
import { findItem } from "./catalog";
import { runChecks } from "./checks";
import { emptyModule } from "./module";
import type { Grant, ItemDef, LimitChange, ModuleDef, OptionDef, ProcedureDef, RollRow, RollTable, RpgModule, SkillDef, StepDef } from "./module";
import { moduleOf } from "./registry";
import type { Resolution } from "./resolution";
import { moduleDefOf, optionOf, splitStat, stepApplies } from "./state";
import { totalOf } from "./dice";

export interface RpgFinding {
  check: string;
  level: "error" | "warning" | "note";
  message: string;
  /** Field ids the builder gives its controls: "attr-dex", "skill-gunnery-mech", "step-package", "budget-cp". */
  where?: { field: string };
  cite?: Cite;
}

export interface Source { from: string; label: string; amount: number; cite?: Cite; mode?: "add" | "floor" | "fix" }
export interface AttrState { id: string; score: number; raw: number; created: number; min: number; max: number; threshold?: number; link?: number; minFrom?: string; sources: Source[] }
export interface SkillState { key: string; raw: number; created: number; rating: number; sources: Source[]; barred?: Source; specialty?: string }
export interface TraitState { id: string; points: number; active: boolean; sources: Source[]; cancelledBy?: string }
export interface SpaState { id: string; points?: number; choice?: string; via?: "edition" | "campaign-operations"; known: boolean }
export interface CostLine { currency: string; amount: number; label: string; working: string; cite?: Cite; pickIndex?: number; advance?: string }
export interface Budget { currency: string; name: string; available: number; spent: number; left: number; lines: CostLine[]; mustSpendAll?: boolean }
export interface Derived { id: string; label: string; value: number | string; working: string; cite?: Cite }
export interface SkillLine { key: string; label: string; rating: string; resolution: Resolution; columns: Record<string, string>; working: string; cite?: Cite }
export interface ItemState { item: string; name: string; count: number; def?: ItemDef }
/** A roll step's result: the dice the player entered, the modifier, and the table row it landed on. */
export interface RollResult { step: string; table: string; dice: number[]; modifier: number; total: number; row?: RollRow; clamped?: "low" | "high"; tableDef?: RollTable }
/** One pick of the character, with what the engine made of it. `index` is -1 for the default option of a step the player has not picked. */
export interface AppliedPick { index: number; pick: Pick; step?: StepDef; applicable: boolean; known: boolean; options: OptionDef[] }

export interface Built {
  character: Character;
  module: RpgModule;
  procedure: ProcedureDef;
  flags: ReadonlySet<string>;
  attributes: Record<string, AttrState>;
  skills: Record<string, SkillState>;
  traits: Record<string, TraitState>;
  spas: SpaState[];
  /** Ratings spent in play (Edge, Plot Points) and the advancement currencies (xp, Total xp, cp from xp). */
  pools: Record<string, number>;
  /** Values set on stats that are not attributes, skills or traits: "mod:mech-roll", "budget:cp". */
  values: Record<string, number>;
  /** What the player chose inside an option, by "<option id>.<choice id>". */
  chosen: Record<string, string>;
  /** The option ids taken in each step, defaults included. A priority pick that lands on a name puts it under its column ("race"). */
  picked: Record<string, string[]>;
  /** The level given to each column of a priority step ("race": 2). */
  priorities: Record<string, number>;
  texts: Record<string, string>;
  budgets: Budget[];
  derived: Derived[];
  lines: SkillLine[];
  items: ItemState[];
  money: { amount: number; lines: CostLine[] };
  rolls: RollResult[];
  applied: AppliedPick[];
  findings: RpgFinding[];
  pilot(unit?: string): RpgInput;
}

const flagsEqual = (a: ReadonlySet<string>, b: ReadonlySet<string>): boolean => a.size === b.size && [...a].every((x) => b.has(x));

interface PickEntry { index: number; pick: Pick }

/** The picks to fold: the character's, plus the default option of each option step the player has not picked. */
function withDefaults(character: Character, procedure: ProcedureDef): PickEntry[] {
  const entries = character.build.map((pick, index) => ({ index, pick }));
  for (const step of procedure.steps) {
    if (step.kind === "option" && step.default !== undefined && !entries.some((e) => e.pick.step === step.id && e.pick.kind === "option")) {
      entries.push({ index: -1, pick: { kind: "option", step: step.id, option: step.default } });
    }
  }
  return entries;
}

/** What a priority pick lands on: the row of the step's table for its level, and the cell of its column. */
export function priorityCell(module: RpgModule, step: StepDef | undefined, pick: Pick): { row?: RollRow; value?: number | string } {
  if (pick.kind !== "priority" || step?.kind !== "priority") return {};
  const row = module.tables[step.table]?.rows.find((r) => r.from === pick.priority);
  const value = row?.data?.[pick.column];
  return { ...(row ? { row } : {}), ...(value !== undefined ? { value } : {}) };
}

function optionsOf(module: RpgModule, step: StepDef | undefined, pick: Pick): OptionDef[] {
  if (pick.kind === "priority") {
    const { value } = priorityCell(module, step, pick);
    return typeof value === "string" ? [optionOf(module, pick.column, value)].filter((o): o is OptionDef => o !== undefined) : [];
  }
  const group = step && "group" in step ? step.group : undefined;
  const found = (id: string): OptionDef | undefined => optionOf(module, group, id);
  if (pick.kind === "option") return [found(pick.option)].filter((o): o is OptionDef => o !== undefined);
  if (pick.kind === "options") return pick.options.map(found).filter((o): o is OptionDef => o !== undefined);
  if (pick.kind === "module") return [moduleDefOf(module, pick.module)].filter((o): o is ModuleDef => o !== undefined);
  return [];
}

const idsOf = (pick: Pick): string[] => (pick.kind === "option" ? [pick.option] : pick.kind === "options" ? pick.options : pick.kind === "module" ? [pick.module] : []);

/** Every roll id some requirement of the module asks for, so a roll pick under it is a known step. */
function requirementRollIds(module: RpgModule): Set<string> {
  const out = new Set<string>();
  const walk = (reqs: OptionDef["requires"]): void => {
    for (const r of reqs ?? []) {
      if ("roll" in r) out.add(r.roll);
      if ("any" in r) walk(r.any);
    }
  };
  for (const o of module.options) walk(o.requires);
  for (const m of module.modules ?? []) walk(m.requires);
  return out;
}

interface GrantEntry { grant: Grant; from: string; label: string; cite?: Cite }

export function build(character: Character, moduleArg?: RpgModule): Built {
  const module = moduleArg ?? moduleOf(character.edition) ?? emptyModule(character.edition);
  const procedure = module.procedures.find((p) => p.id === character.procedure) ?? module.procedures[0] ?? emptyModule(character.edition).procedures[0];
  if (!procedure) throw new Error("emptyModule always has a procedure");
  const findings: RpgFinding[] = [];
  const add = (level: RpgFinding["level"], check: string, message: string, cite?: Cite, field?: string): void => {
    findings.push({ check, level, message, ...(cite ? { cite } : {}), ...(field ? { where: { field } } : {}) });
  };
  if (character.procedure !== "" && procedure.id !== character.procedure) add("warning", "unknown-procedure", `This edition has no procedure "${character.procedure}"; "${procedure.name}" is used.`);
  if (character.dataVersion !== "" && character.dataVersion < module.dataVersion) {
    const since = module.changelog.filter((c) => c.version > character.dataVersion).map((c) => c.text);
    add("note", "data-changed", `Built under ${character.dataVersion}; the book data has changed since${since.length ? `: ${since.join(" ")}` : "."}`);
  }

  const stepById = new Map(procedure.steps.map((s) => [s.id, s] as const));
  const rollIds = requirementRollIds(module);
  const entries = withDefaults(character, procedure);

  // 1. Flags, until they settle.
  let flags: ReadonlySet<string> = new Set();
  for (let pass = 0; pass < 6; pass++) {
    // A book in use is a flag too ("book:companion"), so a step can apply only when it is.
    const next = new Set<string>(character.books.map((id) => `book:${id}`));
    for (const e of entries) {
      const step = stepById.get(e.pick.step);
      if (!stepApplies(step, flags)) continue;
      for (const o of optionsOf(module, step, e.pick)) for (const f of o.sets ?? []) next.add(f);
    }
    if (flagsEqual(next, flags)) break;
    flags = next;
  }

  const b: Built = {
    character,
    module,
    procedure,
    flags,
    attributes: {},
    skills: {},
    traits: {},
    spas: [],
    pools: {},
    values: {},
    chosen: {},
    picked: {},
    priorities: {},
    texts: {},
    budgets: [],
    derived: [],
    lines: [],
    items: [],
    money: { amount: 0, lines: [] },
    rolls: [],
    applied: [],
    findings,
    pilot: (unit) => module.rules.pilotInput(b, unit),
  };

  // 2. Options and modules, in pick order (modules in their own `order`).
  const grants: GrantEntry[] = [];
  const limits: { change: LimitChange; label: string }[] = [];
  const sets = new Map<StatKey, number>();
  const optionLines: CostLine[] = [];
  const itemMap = new Map<string, ItemState>();
  const modulePicks = entries.filter((e) => e.pick.kind === "module").sort((x, y) => (x.pick.kind === "module" && y.pick.kind === "module" ? x.pick.order - y.pick.order : 0));
  const ordered = [...entries.filter((e) => e.pick.kind !== "module"), ...modulePicks];

  const applyChoose = (def: OptionDef, choose: Record<string, string> | undefined): void => {
    for (const cd of def.choose ?? []) {
      const given = choose?.[cd.id];
      const selected = given !== undefined && cd.options.includes(given) ? given : cd.optional ? undefined : cd.options[0];
      if (selected === undefined) continue;
      b.chosen[`${def.id}.${cd.id}`] = selected;
      for (const g of cd.grants[selected] ?? []) grants.push({ grant: g, from: def.id, label: `${def.name}: ${cd.label} ${selected}`, cite: g.cite ?? def.cite });
    }
  };
  const applyOption = (def: OptionDef, index: number, pick: Pick): void => {
    for (const g of def.grants ?? []) grants.push({ grant: g, from: def.id, label: def.name, cite: g.cite ?? def.cite });
    for (const l of def.limits ?? []) limits.push({ change: l, label: def.name });
    for (const c of (def.cost ?? []).filter((x) => x.amount !== 0)) optionLines.push({ currency: c.currency, amount: c.amount, label: def.name, working: `${def.name}: ${String(c.amount)} ${c.currency}`, cite: def.cite, ...(index >= 0 ? { pickIndex: index } : {}) });
    applyChoose(def, pick.kind === "option" || pick.kind === "options" || pick.kind === "module" ? pick.choose : undefined);
  };

  for (const e of ordered) {
    const { pick, index } = e;
    const step = stepById.get(pick.step);
    const applicable = stepApplies(step, flags);
    const options = optionsOf(module, step, pick);
    const cell = priorityCell(module, step, pick);
    const known = pick.kind === "priority" ? cell.value !== undefined : pick.kind === "item" ? findItem(module, pick.item) !== undefined : pick.kind === "option" || pick.kind === "options" || pick.kind === "module" ? options.length === idsOf(pick).length : true;
    b.applied.push({ index, pick, ...(step ? { step } : {}), applicable, known, options });
    if (!applicable) continue;
    if (pick.kind === "option" || pick.kind === "options") {
      b.picked[pick.step] = [...(b.picked[pick.step] ?? []), ...idsOf(pick)];
      for (const o of options) applyOption(o, index, pick);
    } else if (pick.kind === "priority") {
      b.priorities[pick.column] = pick.priority;
      if (typeof cell.value === "number") b.values[`budget:${pick.column}`] = cell.value;
      else if (typeof cell.value === "string") {
        b.picked[pick.column] = [cell.value];
        for (const o of options) applyOption(o, index, pick);
      }
    } else if (pick.kind === "module") {
      const def = options[0];
      if (def) {
        applyOption(def, index, pick);
        const m = def as ModuleDef;
        for (const [stat, amount] of Object.entries(pick.flex ?? {})) grants.push({ grant: { stat, amount }, from: def.id, label: `${def.name}: flexible`, cite: def.cite });
        if (m.time !== undefined) b.pools.years = (b.pools.years ?? 0) + m.time;
        const row = pick.event !== undefined && m.events !== undefined ? rowFor(module.tables[m.events], pick.event).row : undefined;
        for (const g of row?.grants ?? []) grants.push({ grant: g, from: def.id, label: `${def.name}: event ${String(pick.event)}`, cite: g.cite ?? def.cite });
      }
    } else if (pick.kind === "set") {
      sets.set(pick.stat, pick.value);
    } else if (pick.kind === "item") {
      const def = findItem(module, pick.item);
      const have = itemMap.get(pick.item);
      if (have) have.count += pick.count;
      else itemMap.set(pick.item, { item: pick.item, name: pick.name ?? def?.name ?? pick.item, count: pick.count, ...(def ? { def } : {}) });
      if (def?.cost !== undefined) {
        const currency = def.currency ?? (step?.kind === "items" ? step.currency : "money");
        const amount = def.cost * pick.count;
        optionLines.push({ currency, amount, label: def.name, working: `${def.name}: ${String(pick.count)} x ${String(def.cost)} = ${String(amount)} ${currency}`, cite: def.cite, ...(index >= 0 ? { pickIndex: index } : {}) });
      }
    } else if (pick.kind === "text") {
      b.texts[`${pick.step}.${pick.field}`] = pick.text;
    }
  }
  b.items = [...itemMap.values()];

  // 3 and 4. Stats: set picks and grants into raw values, then ratings.
  const grantsFor = (stat: StatKey): GrantEntry[] => grants.filter((g) => g.grant.stat === stat);
  const resolve = (stat: StatKey, base: number): { raw: number; sources: Source[]; barred?: Source } => {
    const own = sets.get(stat);
    const sources: Source[] = own === undefined ? [] : [{ from: "pick", label: "Chosen", amount: own }];
    let raw = own ?? base;
    const mine = grantsFor(stat);
    for (const g of mine.filter((x) => (x.grant.mode ?? "add") === "add")) {
      raw += g.grant.amount;
      sources.push({ from: g.from, label: g.label, amount: g.grant.amount, mode: "add", ...(g.cite ? { cite: g.cite } : {}) });
    }
    for (const g of mine.filter((x) => x.grant.mode === "floor")) {
      raw = Math.max(raw, g.grant.amount);
      sources.push({ from: g.from, label: g.label, amount: g.grant.amount, mode: "floor", ...(g.cite ? { cite: g.cite } : {}) });
    }
    let barred: Source | undefined;
    for (const g of mine.filter((x) => x.grant.mode === "fix")) {
      const src: Source = { from: g.from, label: g.label, amount: g.grant.amount, mode: "fix", ...(g.cite ? { cite: g.cite } : {}) };
      sources.push(src);
      if (barred === undefined || g.grant.amount > barred.amount) barred = src;
    }
    if (barred) raw = Math.max(barred.amount, ...mine.filter((x) => x.grant.mode === "floor").map((x) => x.grant.amount));
    return { raw, sources, ...(barred ? { barred } : {}) };
  };

  for (const def of module.attributes) {
    const key = `attr:${def.id}`;
    const r = resolve(key, def.default);
    let min = def.min;
    let max = def.max;
    let thr: number | undefined;
    let minFrom: string | undefined;
    for (const l of limits.filter((x) => x.change.stat === key)) {
      if (l.change.min !== undefined) {
        const next = l.change.delta ? min + l.change.min : Math.max(min, l.change.min);
        if (next > min) minFrom = l.label;
        min = next;
      }
      if (l.change.max !== undefined) max = l.change.delta ? max + l.change.max : Math.min(max, l.change.max);
      if (l.change.threshold !== undefined) thr = l.change.delta ? (thr ?? 0) + l.change.threshold : l.change.threshold;
    }
    b.attributes[def.id] = { id: def.id, raw: r.raw, score: r.raw, created: r.raw, min, max, ...(thr !== undefined ? { threshold: thr } : {}), ...(minFrom ? { minFrom } : {}), sources: r.sources };
  }
  for (const def of module.skills) {
    const r = resolve(`skill:${def.id}`, 0);
    b.skills[def.id] = { key: def.id, raw: r.raw, created: r.raw, rating: r.raw, sources: r.sources, ...(r.barred ? { barred: r.barred } : {}) };
  }
  for (const def of module.traits) {
    const r = resolve(`trait:${def.id}`, 0);
    if (r.raw !== 0 || r.sources.length > 0) b.traits[def.id] = { id: def.id, points: r.raw, active: r.raw !== 0, sources: r.sources };
  }
  b.spas = character.spas.map((s) => ({ id: s.id, ...(s.points !== undefined ? { points: s.points } : {}), ...(s.choice !== undefined ? { choice: s.choice } : {}), ...(s.via !== undefined ? { via: s.via } : {}), known: (module.spas ?? []).some((d) => d.id === s.id) }));
  for (const [stat, value] of sets) {
    const [kind, id] = splitStat(stat);
    if (kind === "pool") b.pools[id] = value;
    else if (kind === "money") b.money.amount += value;
    else if (kind === "mod" || kind === "budget") b.values[stat] = value;
  }
  for (const g of grants) {
    const [kind, id] = splitStat(g.grant.stat);
    if (kind === "pool") b.pools[id] = (b.pools[id] ?? 0) + g.grant.amount;
    else if (kind === "money") b.money.amount += g.grant.amount;
    else if (kind === "budget") b.values[g.grant.stat] = (b.values[g.grant.stat] ?? 0) + g.grant.amount;
  }
  for (const def of module.attributes) {
    const s = b.attributes[def.id];
    if (s) s.score = module.rules.rating(def, s.raw, b);
  }
  for (const def of module.skills) {
    const s = b.skills[def.id];
    if (s) s.rating = module.rules.rating(def, s.raw, b);
  }

  // 5. Opposed traits cancel.
  for (const def of module.traits) {
    const t = b.traits[def.id];
    if (!t?.active) continue;
    for (const other of def.opposes ?? []) {
      const o = b.traits[other];
      if (o?.active) {
        t.active = false;
        t.cancelledBy = other;
        o.active = false;
        o.cancelledBy = def.id;
      }
    }
  }

  // Rolls: what each roll step's dice came to.
  for (const step of procedure.steps) {
    if (step.kind !== "roll" || !stepApplies(step, flags)) continue;
    const pick = [...character.build].reverse().find((p) => p.kind === "roll" && p.step === step.id);
    if (!pick || pick.kind !== "roll" || pick.dice.length === 0) continue;
    const table = module.tables[step.table];
    const modifier = (step.baseModifier ?? 0) + (step.modifierStat !== undefined ? (sets.get(step.modifierStat) ?? 0) : 0);
    const dice = pick.dice;
    const total = (table ? totalOf(table.dice, dice) : dice.reduce((a, c) => a + c, 0)) + modifier;
    const looked = rowFor(table, total);
    b.rolls.push({ step: step.id, table: step.table, dice, modifier, total, ...(looked.row ? { row: looked.row } : {}), ...(looked.clamped ? { clamped: looked.clamped } : {}), ...(table ? { tableDef: table } : {}) });
  }

  // 6. Prices into the budgets' ledgers.
  const priceLines: CostLine[] = [];
  for (const e of ordered) {
    const applied = b.applied.find((a) => a.pick === e.pick);
    if (applied && !applied.applicable) continue;
    const step = stepById.get(e.pick.step);
    if (!stepApplies(step, flags)) continue;
    for (const line of module.rules.price(e.pick, b)) priceLines.push({ ...line, ...(e.index >= 0 ? { pickIndex: e.index } : {}) });
  }
  const creationLines = [...optionLines, ...priceLines];
  for (const def of procedure.budgets) {
    const lines = creationLines.filter((l) => l.currency === def.currency);
    const available = def.from === "fixed" ? (b.values[`budget:${def.currency}`] ?? def.amount ?? 0) : def.from === "option" ? (b.values[`budget:${def.currency}`] ?? 0) : 0;
    const spent = lines.reduce((s, l) => s + l.amount, 0);
    b.budgets.push({ currency: def.currency, name: def.name, available, spent, left: available - spent, lines, ...(def.mustSpendAll ? { mustSpendAll: true } : {}) });
  }
  for (const line of creationLines) {
    if (line.currency === "money") {
      b.money.lines.push(line);
      b.money.amount -= line.amount;
    } else if (!procedure.budgets.some((d) => d.currency === line.currency)) {
      add("warning", "unknown-currency", `${line.label} costs ${String(line.amount)} ${line.currency}, which this procedure has no budget for.`, line.cite);
    }
  }
  for (const s of Object.values(b.attributes)) s.created = s.raw;
  for (const s of Object.values(b.skills)) s.created = s.raw;

  // 7. Advancement.
  applyAdvances(b);

  // 8. Derived figures, skill lines.
  b.derived = module.rules.derive(b);
  b.lines = module.skills.map((def: SkillDef) => ({ key: def.id, ...module.rules.skillLine(def.id, b) }));

  // 9. Checks.
  b.findings = [...findings, ...runChecks(b, rollIds)];
  return b;
}

/** The row of a table a total lands on. A total off either end is read at that end (`clamped`). */
export function rowFor(table: RollTable | undefined, total: number): { row?: RollRow; clamped?: "low" | "high" } {
  if (!table || table.rows.length === 0) return {};
  const rows = [...table.rows].sort((a, c) => a.from - c.from);
  const first = rows[0];
  const last = rows[rows.length - 1];
  if (!first || !last) return {};
  if (total < first.from) return { row: first, clamped: "low" };
  if (total > last.to) return { row: last, clamped: "high" };
  const row = rows.find((r) => total >= r.from && total <= r.to);
  return row ? { row } : {};
}
