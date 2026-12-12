// What every step component is given, and the few words they all say the same way. A step component reads the built character and the
// module's declarations and writes picks for its own step id; it knows nothing about any one edition.
import type { Built } from "../../../rpg/engine/build";
import type { Character } from "../../../rpg/engine/character";
import type { Grant, OptionDef, Requirement, RpgModule, StepDef } from "../../../rpg/engine/module";
import { diceText, d6 } from "../../../rpg/engine/dice";
import { rollStatus, statLabel } from "../../../rpg/engine/state";
import type { Cite } from "../../../rpg/types";

export type Edit = (change: (draft: Character) => void, field?: string) => void;

export interface StepProps<K extends StepDef["kind"] = StepDef["kind"]> {
  built: Built;
  step: Extract<StepDef, { kind: K }>;
  edit: Edit;
}

export const citeText = (cite: Cite | undefined): string => (cite ? `${cite.book}, ${cite.page}` : "");

/** The errors on one field, as the words under it. */
export function errorOn(built: Built, field: string): string | undefined {
  const messages = built.findings.filter((f) => f.level === "error" && f.where?.field === field).map((f) => f.message);
  return messages.length > 0 ? messages.join(" ") : undefined;
}

/** A price as the books write it: "75 cp", or "gives 15 cp" for a credit. */
export const priceText = (amount: number, currency: string): string => {
  const unit = currency === "money" ? "Cb" : currency;
  return amount < 0 ? `gives ${String(-amount)} ${unit}` : `${String(amount)} ${unit}`;
};

export function optionPrice(option: OptionDef): string {
  return (option.cost ?? []).map((c) => (c.amount === 0 ? "free" : priceText(c.amount, c.currency))).join(", ");
}

function grantText(module: RpgModule, g: Grant): string {
  const name = statLabel(module, g.stat);
  if (g.mode === "fix") return `${name} ${String(g.amount)}`;
  if (g.mode === "floor") return `${name} ${String(g.amount)} free`;
  return `${name} +${String(g.amount)}`;
}

/** The skills and scores an option gives, in one line. */
export function grantsText(module: RpgModule, option: OptionDef): string {
  const fixed = (option.grants ?? []).filter((g) => g.mode === "fix");
  const free = (option.grants ?? []).filter((g) => g.mode !== "fix");
  const parts: string[] = [];
  if (free.length > 0) parts.push(`Gives ${free.map((g) => grantText(module, g)).join(", ")}.`);
  if (fixed.length > 0) parts.push(`Sets ${fixed.map((g) => grantText(module, g)).join(", ")}; no more levels may be bought in those.`);
  const minimums = (option.limits ?? []).filter((l) => l.min !== undefined);
  if (minimums.length > 0) parts.push(`Needs at least ${minimums.map((l) => `${statLabel(module, l.stat)} ${String(l.min)}`).join(" and ")}.`);
  return parts.join(" ");
}

/** A requirement in words; a roll says what is needed and how it went. */
export function requirementText(built: Built, req: Requirement): string {
  if ("text" in req) return req.text;
  if ("stat" in req) {
    const name = statLabel(built.module, req.stat);
    return req.message ?? (req.atLeast !== undefined ? `Needs ${name} ${String(req.atLeast)} or more.` : `Needs ${name} ${String(req.atMost)} or less.`);
  }
  if ("roll" in req) {
    const r = rollStatus(built, req);
    const how = r.status === "none" ? "Not rolled yet." : `Rolled ${String(r.total)}: ${r.status === "passed" ? "admitted" : "not admitted"}.`;
    return `Needs ${String(r.target)} or more on ${diceText(req.dice ?? d6(2))} to get in. ${how}`;
  }
  return req.message ?? "";
}

/** Hide, do not mark: an option from a book not in use, or closed to this kind of character, is not offered unless it is already taken. */
export function offered(built: Built, option: OptionDef, taken: boolean): boolean {
  if (taken) return true;
  if (option.book !== undefined && !built.character.books.includes(option.book) && built.module.books[option.book]?.core !== true) return false;
  return (option.requires ?? []).every((r) => !("flag" in r) || built.flags.has(r.flag) !== (r.not === true));
}
