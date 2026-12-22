// The standard checks, written once and driven by data (design 2.4), then the edition's own. Findings are advice, never refusals: the
// builder lets the player do anything and says what does not add up, with the page.
import type { Cite } from "../types";
import type { Built, RpgFinding } from "./build";
import { findItem } from "./catalog";
import { FAN_GEAR, LICENSED_NON_CANON, isReconstructed, itemStanding } from "./canon";
import { diceText } from "./dice";
import type { Requirement } from "./module";
import { rollStatus, rollWords, splitStat, statLabel, statValue } from "./state";

export type { RpgFinding } from "./build";
export interface Check { id: string; run(b: Built): RpgFinding[] }

const plural = (n: number, one: string, many: string): string => (n === 1 ? one : many);

export function standardChecks(b: Built, requirementRolls: ReadonlySet<string>): RpgFinding[] {
  const out: RpgFinding[] = [];
  const { module, procedure } = b;
  const add = (level: RpgFinding["level"], check: string, message: string, cite?: Cite, field?: string): void => {
    out.push({ check, level, message, ...(cite ? { cite } : {}), ...(field ? { where: { field } } : {}) });
  };

  // Budgets.
  for (const def of procedure.budgets) {
    const budget = b.budgets.find((x) => x.currency === def.currency);
    if (!budget) continue;
    const field = `budget-${def.currency}`;
    if ((def.min !== undefined && budget.available < def.min) || (def.max !== undefined && budget.available > def.max)) {
      add("error", "budget-allotment", `${def.name} may be ${String(def.min ?? "any")} to ${String(def.max ?? "any")} here; this character has ${String(budget.available)}.`, def.cite, field);
    }
    if (budget.left < 0) add("error", "budget-over", `${String(-budget.left)} ${def.unit ?? def.currency} more has been spent than the character has (${String(budget.spent)} of ${String(budget.available)}).`, def.cite, field);
    else if (budget.left > 0) add(def.mustSpendAll ? "warning" : "note", def.mustSpendAll ? "budget-spend-all" : "budget-left", `${String(budget.left)} ${def.unit ?? def.currency} is still unspent${def.mustSpendAll ? "; the book wants every point spent" : ""}.`, def.cite, field);
  }
  for (const l of b.budgets) {
    if (!procedure.budgets.some((d) => d.currency === l.currency) && l.left < 0) add("error", "budget-over", `${String(-l.left)} ${l.currency} more has been spent than the character has earned (${String(l.spent)} of ${String(l.available)}).`, undefined, `budget-${l.currency}`);
  }
  for (const p of module.pools) {
    if (!p.ledger && (b.pools[p.currency] ?? 0) < 0) add("error", "pool-negative", `${p.name} has fallen below 0 (${String(b.pools[p.currency])}): more has been converted or spent than the character has.`, undefined, `pool-${p.currency}`);
  }

  // Attributes and skills against their scales.
  for (const def of module.attributes) {
    const s = b.attributes[def.id];
    if (!s) continue;
    if (s.score < s.min && s.minFrom !== undefined) add("error", "attribute-minimum", `A ${s.minFrom} may not have ${def.abbr} under ${String(s.min)}; this one has ${String(s.score)}.`, def.cite, `attr-${def.id}`);
    else if (s.score < def.min || s.score > Math.max(def.max, s.max)) add("warning", "attribute-scale", `${def.abbr} is ${String(s.score)}; the book's scale runs ${String(def.min)} to ${String(def.max)}.`, def.cite, `attr-${def.id}`);
    else if (s.score > s.max) add("warning", "attribute-maximum", `${def.abbr} is ${String(s.score)}; the most allowed here is ${String(s.max)}.`, def.cite, `attr-${def.id}`);
  }
  const top = module.scale.levels.max;
  for (const def of module.skills) {
    const s = b.skills[def.id];
    if (s && s.rating > top) add("warning", "skill-level-top", `${def.name} is level ${String(s.rating)}; the scale stops at ${String(top)}, so the levels after it are not priced.`, def.cite, `skill-${def.id}`);
  }

  // Picks.
  const perStep = new Map<string, number>();
  for (const a of b.applied) {
    const { pick, step } = a;
    const title = step?.title ?? pick.step;
    if (step === undefined && !(pick.kind === "roll" && requirementRolls.has(pick.step))) add("note", "unknown-id", `A choice for "${pick.step}" is kept, but this edition has no such step.`, undefined, `step-${pick.step}`);
    if (!a.applicable) {
      // A default the player never picked is not theirs to be told about.
      if (a.index < 0) continue;
      add("warning", "step-not-applicable", `${title} does not apply to this character; what was entered there is not counted.`, step?.cite, `step-${pick.step}`);
      continue;
    }
    if (pick.kind === "option" || pick.kind === "options" || pick.kind === "module") {
      const ids = pick.kind === "option" ? [pick.option] : pick.kind === "options" ? pick.options : [pick.module];
      for (const id of ids) {
        if (!a.options.some((o) => o.id === id)) add("warning", "unknown-id", `"${id}" is not in this edition's data for ${title}; it is kept as chosen.`, undefined, `step-${pick.step}`);
      }
      perStep.set(pick.step, (perStep.get(pick.step) ?? 0) + ids.length);
      for (const o of a.options) {
        if (o.book !== undefined && !b.character.books.includes(o.book) && module.books[o.book]?.core !== true) add("warning", "book-not-in-use", `${o.name} is from ${module.books[o.book]?.title ?? o.book}, which this character does not use.`, o.cite, `step-${pick.step}`);
        for (const x of o.excludes ?? []) {
          if (Object.values(b.picked).some((list) => list.includes(x))) add("error", "excluded-pair", `${o.name} cannot be taken together with ${module.options.find((q) => q.id === x)?.name ?? x}.`, o.cite, `step-${pick.step}`);
        }
        for (const req of o.requires ?? []) requirementFinding(b, o.name, req, o.cite, `step-${pick.step}`, add);
        if (o.slip !== undefined) add("note", "print-slip", o.slip, o.cite, `step-${pick.step}`);
        for (const cd of o.choose ?? []) {
          if (b.chosen[`${o.id}.${cd.id}`] === undefined) add("warning", "choice-missing", `${o.name}: ${cd.label} is not chosen yet.`, o.cite, `step-${pick.step}`);
        }
      }
    } else if (pick.kind === "set") {
      const [kind, id] = splitStat(pick.stat);
      const known = kind === "attr" ? module.attributes.some((x) => x.id === id) : kind === "skill" ? module.skills.some((x) => x.id === id) : kind === "trait" ? module.traits.some((x) => x.id === id) : true;
      if (!known) add("warning", "unknown-id", `"${pick.stat}" is not a stat this edition knows; it is kept as chosen.`, undefined, `step-${pick.step}`);
      const skill = kind === "skill" ? b.skills[id] : undefined;
      if (skill?.barred && pick.value > skill.barred.amount) {
        add("error", "barred-raise", `${skill.barred.label} fixes ${statLabel(module, pick.stat)} at level ${String(skill.barred.amount)}; no more levels may be bought in it at creation.`, skill.barred.cite, `skill-${id}`);
      }
      if (step?.kind === "roll" && step.modifierStat === pick.stat && step.modifierRange && (pick.value < step.modifierRange.min || pick.value > step.modifierRange.max)) {
        add("error", "modifier-range", `The ${title} modifier may run ${String(step.modifierRange.min)} to ${String(step.modifierRange.max)}; this one is ${String(pick.value)}.`, step.cite, `step-${pick.step}`);
      }
    } else if (pick.kind === "item") {
      if (!a.known) add("warning", "unknown-id", `"${pick.item}" is not in this edition's lists; it is kept as chosen.`, undefined, `step-${pick.step}`);
      else itemFindings(b, pick.item, `step-${pick.step}`, add);
    } else if (pick.kind === "roll") {
      const table = step?.kind === "roll" ? module.tables[step.table] : undefined;
      if (table && (pick.dice.length !== table.dice.count || pick.dice.some((d) => !Number.isInteger(d) || d < 1 || d > table.dice.sides))) {
        add("warning", "roll-invalid", `${title}: enter ${diceText(table.dice)} as ${String(table.dice.count)} dice, each from 1 to ${String(table.dice.sides)}.`, step?.cite, `step-${pick.step}`);
      }
    } else if (pick.kind === "priority") {
      if (!a.known) add("warning", "priority-unknown", `${title}: level ${String(pick.priority)} of "${pick.column}" is not on the table; it is kept as chosen.`, step?.cite, `step-${pick.step}`);
    } else if (pick.kind !== "text") {
      add("note", "unknown-id", `A choice of an unknown kind for "${(pick as { step: string }).step}" is kept as read.`);
    }
  }
  for (const step of procedure.steps) {
    const applicableStep = step.when === undefined || step.when.every((r) => requirementHolds(b, r));
    if (!applicableStep) continue;
    const count = perStep.get(step.id) ?? 0;
    if (step.kind === "option" && count > 1) add("error", "pick-count", `${step.title}: only one may be taken; ${String(count)} are.`, step.cite, `step-${step.id}`);
    if (step.kind === "option" && step.required && count === 0 && step.default === undefined) add("error", "step-required", `${step.title}: a choice is needed.`, step.cite, `step-${step.id}`);
    if (step.kind === "options") {
      if (step.min !== undefined && count < step.min) add("warning", "pick-count", `${step.title}: at least ${String(step.min)} ${plural(step.min, "is", "are")} wanted; ${String(count)} taken.`, step.cite, `step-${step.id}`);
      if (step.max !== undefined && count > step.max) add("error", "pick-count", `${step.title}: at most ${String(step.max)} may be taken; ${String(count)} are.`, step.cite, `step-${step.id}`);
    }
    if (step.kind === "roll") {
      const table = module.tables[step.table];
      const result = b.rolls.find((r) => r.step === step.id);
      if (!result) add("note", "roll-missing", `${step.title}: not rolled yet; roll ${table ? diceText(table.dice) : "the dice"} and enter it.`, step.cite, `step-${step.id}`);
      else {
        if (result.clamped) add("note", "roll-clamped", result.tableDef?.slip ?? `${step.title}: the roll came to ${String(result.total)}, off the table; it is read at the nearest end.`, result.tableDef?.cite ?? step.cite, `step-${step.id}`);
        if (result.row?.slip !== undefined) add("note", "print-slip", result.row.slip, result.tableDef?.cite ?? step.cite, `step-${step.id}`);
      }
      const touched = result !== undefined || (step.modifierStat !== undefined && (b.values[step.modifierStat] ?? 0) !== 0);
      if (step.slip !== undefined && touched) add("note", "print-slip", step.slip, step.cite, `step-${step.id}`);
    }
  }
  return out;
}

/** What an item taken says about its standing in this edition: kept but not carried by the book, Licensed non-canon, completed from outside references, or lacking a figure the source does not print. */
function itemFindings(b: Built, id: string, field: string, add: (level: RpgFinding["level"], check: string, message: string, cite?: Cite, field?: string) => void): void {
  const def = findItem(b.module, id);
  if (def === undefined) return;
  const standing = itemStanding(def, b.module.id);
  if (standing === undefined) add("warning", "item-not-in-book", `${def.name} was printed after this book, so this book does not carry it; it is kept as chosen.`, def.cite, field);
  else if (standing === "apocryphal") add("note", "item-apocryphal", `${def.name} is ${LICENSED_NON_CANON} in this book.`, def.cite, field);
  else if (standing === "fan-made") add("note", "item-fan-made", `${def.name} is Fan-made: a player's own, from no licensed book.${b.character.books.includes(FAN_GEAR) ? "" : " Fan-made gear is turned off for this character; it is kept as chosen."}`, def.cite, field);
  if (isReconstructed(def)) add("note", "item-reconstructed", `${def.name}: ${Object.keys(def.completed ?? {}).join(", ")} was completed from the rules and outside references and is not printed in the source.`, def.cite, field);
  const missing = (def.unprinted ?? []).filter((k) => def.completed?.[k] === undefined);
  if (missing.length > 0) add("note", "item-unprinted", `${def.name}: the source does not print its ${missing.join(", ")}; the referee sets it.`, def.cite, field);
}

function requirementHolds(b: Built, req: Requirement): boolean {
  if ("any" in req) return req.any.some((r) => requirementHolds(b, r));
  if ("flag" in req) return b.flags.has(req.flag) !== (req.not === true);
  return true;
}

function requirementFinding(b: Built, name: string, req: Requirement, cite: Cite | undefined, field: string, add: (level: RpgFinding["level"], check: string, message: string, cite?: Cite, field?: string) => void): void {
  const at = req.cite ?? cite;
  if ("text" in req) {
    add("note", "requirement-note", req.message ?? req.text, at, field);
  } else if ("flag" in req) {
    if (b.flags.has(req.flag) === (req.not === true)) add("error", "requirement", req.message ?? `${name} is not open to this character.`, at, field);
  } else if ("stat" in req) {
    const v = statValue(b, req.stat);
    if (v === undefined) return;
    const label = statLabel(b.module, req.stat);
    if (req.atLeast !== undefined && v < req.atLeast) add("error", "requirement", req.message ?? `${name} needs ${label} of ${String(req.atLeast)} or more; this character has ${String(v)}.`, at, field);
    else if (req.atMost !== undefined && v > req.atMost) add("error", "requirement", req.message ?? `${name} needs ${label} of ${String(req.atMost)} or less; this character has ${String(v)}.`, at, field);
  } else if ("roll" in req) {
    const r = rollStatus(b, req);
    if (r.status === "none") add("warning", "requirement-roll", req.message ?? `${name} takes a character only on a ${rollWords(req)} roll of ${String(r.target)} or more; make the roll and enter it.`, at, field);
    else if (r.status === "failed") add("error", "requirement-roll", `${name}: rolled ${String(r.total)}, but a roll of ${String(r.target)} or more is needed.`, at, field);
  } else if ("any" in req) {
    if (!requirementHolds(b, req)) add("error", "requirement", req.message ?? `${name} is not open to this character.`, at, field);
  }
}

/** The standard checks, then the edition's own. */
export function runChecks(b: Built, requirementRolls: ReadonlySet<string> = new Set()): RpgFinding[] {
  const out = standardChecks(b, requirementRolls);
  for (const c of b.module.rules.checks) out.push(...c.run(b));
  return out;
}
