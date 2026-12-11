// Helpers every part of the fold shares: reading a stat key, finding a stat's state, and working out whether a requirement holds.
import type { RpgModule, Requirement, ModuleDef, OptionDef, StepDef } from "./module";
import type { StatKey } from "./character";
import type { Built } from "./build";
import { d6, diceText, totalOf } from "./dice";

/** "attr:dex" -> ["attr", "dex"]; a key with no colon is its own kind ("money"). */
export function splitStat(key: StatKey): [string, string] {
  const at = key.indexOf(":");
  return at < 0 ? [key, ""] : [key.slice(0, at), key.slice(at + 1)];
}

/** The stat's current value as the rules read it (a rating for attributes and skills), or undefined when the key names nothing here. */
export function statValue(b: Built, key: StatKey): number | undefined {
  const [kind, id] = splitStat(key);
  if (kind === "attr") return b.attributes[id]?.score;
  if (kind === "skill") return b.skills[id]?.rating;
  if (kind === "trait") return b.traits[id]?.points;
  if (kind === "pool") return b.pools[id];
  if (kind === "money") return b.money.amount;
  return b.values[key];
}

/** The stat's name for a message: "LRN", "Gunnery/Mech", "Thick Skin". */
export function statLabel(module: RpgModule, key: StatKey): string {
  const [kind, id] = splitStat(key);
  if (kind === "attr") return module.attributes.find((a) => a.id === id)?.abbr ?? id;
  if (kind === "skill") return module.skills.find((s) => s.id === id)?.name ?? id;
  if (kind === "trait") return module.traits.find((t) => t.id === id)?.name ?? id;
  return key;
}

/** Whether the key names something this module knows how to hold. */
export function knownStat(module: RpgModule, key: StatKey, extra: ReadonlySet<string>): boolean {
  const [kind, id] = splitStat(key);
  if (kind === "attr") return module.attributes.some((a) => a.id === id);
  if (kind === "skill") return module.skills.some((s) => s.id === id);
  if (kind === "trait") return module.traits.some((t) => t.id === id);
  if (kind === "spa") return (module.spas ?? []).some((s) => s.id === id);
  if (kind === "pool") return true;
  if (kind === "money") return true;
  if (kind === "mod" || kind === "budget") return extra.has(key) || kind === "budget";
  return false;
}

/** Re-works the rating after a raw change (an advancement spend or an adjustment). */
export function rerate(b: Built, key: StatKey): void {
  const [kind, id] = splitStat(key);
  if (kind === "attr") {
    const def = b.module.attributes.find((a) => a.id === id);
    const s = b.attributes[id];
    if (def && s) s.score = b.module.rules.rating(def, s.raw, b);
  } else if (kind === "skill") {
    const def = b.module.skills.find((k) => k.id === id);
    const s = b.skills[id];
    if (def && s) s.rating = b.module.rules.rating(def, s.raw, b);
  }
}

/** Adds `delta` to an attribute's or skill's raw value, with its source. */
export function bump(b: Built, key: StatKey, delta: number, label: string): void {
  const [kind, id] = splitStat(key);
  const state = kind === "attr" ? b.attributes[id] : kind === "skill" ? b.skills[id] : undefined;
  if (!state) return;
  state.raw += delta;
  state.sources.push({ from: "advance", label, amount: delta });
  rerate(b, key);
}

export type RollStatus = "none" | "passed" | "failed";

/** The target a requirement roll needs for this character: the base target, adjusted per stat at or above a figure. */
export function rollTarget(b: Built, req: Extract<Requirement, { roll: string }>): number {
  let target = req.target;
  if (req.perStat) {
    const { prefix, atLeast, per } = req.perStat;
    const n = prefix === "attr:" ? Object.values(b.attributes).filter((s) => s.score >= atLeast).length : 0;
    target += per * n;
  }
  return target;
}

export function rollStatus(b: Built, req: Extract<Requirement, { roll: string }>): { status: RollStatus; target: number; total?: number } {
  const target = rollTarget(b, req);
  const pick = [...b.character.build].reverse().find((p) => p.kind === "roll" && p.step === req.roll);
  if (!pick || pick.kind !== "roll" || pick.dice.length === 0) return { status: "none", target };
  const total = totalOf(req.dice ?? d6(2), pick.dice);
  return { status: total >= target ? "passed" : "failed", target, total };
}

export const rollWords = (req: Extract<Requirement, { roll: string }>): string => diceText(req.dice ?? d6(2));

export type Held = { met: boolean; note?: string };

/** Whether a requirement holds, for the flags and ratings the build has now. Rolls and book conditions are reported by the checks, not here. */
export function holds(b: Built, req: Requirement, flags: ReadonlySet<string> = b.flags): boolean {
  if ("any" in req) return req.any.some((r) => holds(b, r, flags));
  if ("flag" in req) return flags.has(req.flag) !== (req.not === true);
  if ("stat" in req) {
    const v = statValue(b, req.stat);
    if (v === undefined) return true;
    return (req.atLeast === undefined || v >= req.atLeast) && (req.atMost === undefined || v <= req.atMost);
  }
  if ("roll" in req) return rollStatus(b, req).status !== "failed";
  return true;
}

/** Whether a step applies to this character: every `when` requirement holds. Flags are all a `when` should read. */
export function stepApplies(step: StepDef | undefined, flags: ReadonlySet<string>): boolean {
  if (!step?.when) return true;
  return step.when.every((r) => flagsHold(r, flags));
}

function flagsHold(req: Requirement, flags: ReadonlySet<string>): boolean {
  if ("any" in req) return req.any.some((r) => flagsHold(r, flags));
  if ("flag" in req) return flags.has(req.flag) !== (req.not === true);
  return true;
}

export function optionOf(module: RpgModule, group: string | undefined, id: string): OptionDef | undefined {
  return module.options.find((o) => o.id === id && (group === undefined || o.group === group)) ?? module.options.find((o) => o.id === id);
}
export const moduleDefOf = (module: RpgModule, id: string): ModuleDef | undefined => module.modules?.find((m) => m.id === id);
