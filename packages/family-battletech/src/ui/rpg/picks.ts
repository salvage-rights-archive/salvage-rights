// The changes the builder makes to a character: each writes the pick of one step, in place, on the copy `useRecordHistory.edit` hands it.
// A choice that is put back to nothing is taken out of the record, so the record holds only what the player chose. Pure.
import type { Advance, Character, Pick, StatKey } from "../../rpg/engine/character";

function replace(c: Character, matches: (p: Pick) => boolean, next: Pick | undefined): void {
  const at = c.build.findIndex(matches);
  const rest = c.build.filter((p) => !matches(p));
  if (next) rest.splice(at < 0 ? rest.length : at, 0, next);
  c.build = rest;
}

/** A score, a level, a modifier or the points to spend. `undefined` takes the choice back. */
export function setValue(c: Character, step: string, stat: StatKey, value: number | undefined): void {
  replace(c, (p) => p.kind === "set" && p.stat === stat, value === undefined ? undefined : { kind: "set", step, stat, value });
}

/** The one option of a step, with what was chosen inside it. */
export function setOption(c: Character, step: string, option: string | undefined, choose?: Record<string, string>): void {
  replace(c, (p) => p.kind === "option" && p.step === step, option === undefined ? undefined : { kind: "option", step, option, ...(choose ? { choose } : {}) });
}

/** One of several options of a step, taken or put down. */
export function toggleOption(c: Character, step: string, option: string, on: boolean): void {
  const have = c.build.find((p) => p.kind === "options" && p.step === step);
  const list = have?.kind === "options" ? have.options : [];
  const options = on ? [...list.filter((o) => o !== option), option] : list.filter((o) => o !== option);
  const choose = have?.kind === "options" ? have.choose : undefined;
  replace(c, (p) => p.kind === "options" && p.step === step, options.length === 0 ? undefined : { kind: "options", step, options, ...(choose ? { choose } : {}) });
}

/** What is chosen inside one of several options (the skill a Natural Aptitude fell on). An empty value takes it back. */
export function chooseWithin(c: Character, step: string, id: string, value: string): void {
  const have = c.build.find((p) => p.kind === "options" && p.step === step);
  if (have?.kind !== "options") return;
  const choose = { ...have.choose };
  if (value === "") delete choose[id];
  else choose[id] = value;
  replace(c, (p) => p === have, { ...have, choose });
}

/** The dice entered for a roll; none takes the roll back. */
export function setRoll(c: Character, step: string, table: string, dice: number[]): void {
  replace(c, (p) => p.kind === "roll" && p.step === step, dice.length === 0 ? undefined : { kind: "roll", step, table, dice });
}

export function setItem(c: Character, step: string, item: string, count: number): void {
  replace(c, (p) => p.kind === "item" && p.step === step && p.item === item, count <= 0 ? undefined : { kind: "item", step, item, count });
}

export function addAdvance(c: Character, advance: Advance): void {
  c.advances = [...c.advances, advance];
}

export function removeAdvance(c: Character, index: number): void {
  c.advances = c.advances.filter((_, i) => i !== index);
}
