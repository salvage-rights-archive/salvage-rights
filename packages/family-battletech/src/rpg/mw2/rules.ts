// MechWarrior, Second Edition: the edition's own rule functions (design 3.1). Prices, the skill line, derived figures, the checks the standard ones
// cannot say, and the converter's input. Everything reads the built character; nothing is stored. Page numbers are the printed ones.
import type { Cite } from "../types";
import { BOOKS } from "../types";
import type { Built, CostLine, Derived, RpgFinding } from "../engine/build";
import { d6 } from "../engine/dice";
import type { RpgRules } from "../engine/module";
import { splitStat } from "../engine/state";
import type { Mw2Input } from "./convert";
import {
  CHARACTERISTICS,
  CHARACTERISTIC_BASE,
  CHARACTER_VEHICLES,
  CORE_CHARACTERISTIC,
  EXPERIENCE_CLASSES,
  MAX_LEVEL,
  MW2_ATTRS,
  PRIORITY_COLUMNS,
  PRIORITY_POOL,
  SAVING_BASE,
  SKILLS,
  SKILL_CHARACTERISTIC,
  SKILL_COST,
  SKILL_LISTS,
  SKILL_POINTS_PER_LEVEL,
  SLIP_SP_TALLY,
  SLIP_WITHOUT_AP,
  SLOT_PACKAGES,
  ASSETS,
  attributePoints,
} from "./data";
import type { Mw2Attr, Mw2Characteristic } from "./data";

const c = (page: string): Cite => ({ book: BOOKS.mw2, page });
const cc = (page: string): Cite => ({ book: BOOKS.mw2Companion, page });
const isAttr = (id: string): id is Mw2Attr => (MW2_ATTRS as readonly string[]).includes(id);

// ---- Pure helpers (the rules as the book states them) --------------------------------------------------------------------------------------

/** The saving roll for an attribute score, as the stat blocks print it: 12 less the score. */
export const savingTarget = (score: number): number => SAVING_BASE - score;
/** A characteristic: 18 less its two attributes (p. 19). */
export const characteristicOf = (a: number, b: number): number => CHARACTERISTIC_BASE - a - b;
/** The skill cost from nothing to a level: 1, 3, 6, 10, 15, 21 ... (p. 16). */
export const skillCost = (level: number): number => SKILL_COST[Math.min(MAX_LEVEL, Math.max(0, Math.trunc(level)))] ?? 0;
/** What a package costs when the skills are priced one by one, and what it saves: a quarter for the Inner Sphere, a third for a Clan (pp. 16-17). */
export const experienceClass = (totalAp: number): (typeof EXPERIENCE_CLASSES)[number] => [...EXPERIENCE_CLASSES].reverse().find((k) => totalAp >= k.from) ?? EXPERIENCE_CLASSES[0];

// ---- Reading the build ---------------------------------------------------------------------------------------------------------------------

const companionInUse = (b: Built): boolean => b.character.books.includes("companion");
const score = (b: Built, a: Mw2Attr): number => b.attributes[a]?.score ?? 1;
/** The levels that cost nothing: the largest "floor" grant on the skill (a package's levels). */
export const freeLevel = (b: Built, skill: string): number => Math.max(0, ...(b.skills[skill]?.sources ?? []).filter((s) => s.mode === "floor").map((s) => s.amount));

/** The characteristic a skill uses. Piloting/Battlesuit is Athletic when the Companion is in use (Companion p. 20) and Physical in the core book (p. 43). */
export function characteristicFor(b: Built, skill: string): Mw2Characteristic {
  if (!companionInUse(b)) return CORE_CHARACTERISTIC[skill] ?? SKILL_CHARACTERISTIC[skill] ?? "mental";
  return SKILL_CHARACTERISTIC[skill] ?? "mental";
}
export function characteristicValue(b: Built, id: Mw2Characteristic): number {
  const def = CHARACTERISTICS.find((x) => x.id === id);
  return def ? characteristicOf(score(b, def.attrs[0]), score(b, def.attrs[1])) : CHARACTERISTIC_BASE;
}
const edgeBase = (b: Built): number => 1 + (b.traits["extra-edge"]?.points ?? 0);
const edgeNow = (b: Built): number => edgeBase(b) + (b.items.find((i) => i.item === "edge")?.count ?? 0);
const wealthLevel = (b: Built): number => b.traits.wealth?.points ?? 0;
const equipmentLevel = (b: Built): number => b.traits["well-equipped"]?.points ?? 0;

// ---- Prices --------------------------------------------------------------------------------------------------------------------------------

function price(pick: Parameters<RpgRules["price"]>[0], b: Built): CostLine[] {
  if (pick.kind === "priority" && pick.column === "attributes") {
    // An attribute left alone stands at its lowest, 1, which costs a point (two for Intuition).
    const unset = MW2_ATTRS.filter((a) => !b.character.build.some((p) => p.kind === "set" && p.stat === `attr:${a}`));
    return unset.map((a) => ({ currency: "attributes", amount: attributePoints(a, 1), label: `${a.toUpperCase()} 1`, working: `${a.toUpperCase()} is left at 1, which costs ${String(attributePoints(a, 1))} attribute point${attributePoints(a, 1) === 1 ? "" : "s"}.`, cite: c("p. 15") }));
  }
  if (pick.kind !== "set") return [];
  const [kind, id] = splitStat(pick.stat);
  if (kind === "attr" && isAttr(id)) {
    const amount = attributePoints(id, pick.value);
    return [{ currency: "attributes", amount, label: `${id.toUpperCase()} ${String(pick.value)}`, working: `${id.toUpperCase()} ${String(pick.value)} costs ${String(amount)} attribute point${amount === 1 ? "" : "s"}${id === "int" ? " (Intuition costs double: its final value is half the points)" : ""}.`, cite: c("p. 15") }];
  }
  if (kind === "skill") {
    const state = b.skills[id];
    if (!state) return [];
    const free = freeLevel(b, id);
    const level = Math.max(pick.value, free);
    const amount = skillCost(level) - skillCost(free);
    if (amount === 0) return [];
    const name = SKILLS.find((s) => s.id === id)?.name ?? id;
    return [{ currency: "skills", amount, label: `${name} ${String(level)}`, working: `${name} to level ${String(level)}: ${String(skillCost(level))} skill points${free > 0 ? `, less ${String(skillCost(free))} for the ${String(free)} the package gives` : ""} = ${String(amount)}.`, cite: c("p. 16") }];
  }
  return [];
}

/** The AP a step of a skill costs to reach `level` (p. 51): the value of the new level. */
function skillStep(level: number, marks: Record<string, boolean | number> | undefined): { sp: number; ap: number; how: string } {
  const normalAp = level;
  if (marks?.["no-ap"] === true) return { sp: SKILL_POINTS_PER_LEVEL * normalAp, ap: 0, how: `without AP, ${String(SKILL_POINTS_PER_LEVEL * normalAp)} Skill Points` };
  if (marks?.["no-sp"] === true) return { sp: 0, ap: 2 * normalAp, how: `without Skill Points, double the AP (${String(2 * normalAp)})` };
  return { sp: SKILL_POINTS_PER_LEVEL, ap: normalAp, how: `${String(SKILL_POINTS_PER_LEVEL)} Skill Points and ${String(normalAp)} AP` };
}

function advancePrice(pick: Parameters<RpgRules["advancePrice"]>[0], b: Built, marks?: Record<string, boolean | number>): CostLine[] {
  if (pick.kind === "set") {
    const [kind, id] = splitStat(pick.stat);
    if (kind === "attr" && isAttr(id)) {
      const raw = b.attributes[id]?.raw ?? 1;
      let amount = 0;
      for (let k = 1; k <= pick.value; k++) amount += 10 * (raw + k) * (id === "int" ? 2 : 1);
      return [{ currency: "ap", amount, label: `${id.toUpperCase()} +${String(pick.value)}`, working: `${id.toUpperCase()} from ${String(raw)} to ${String(raw + pick.value)} costs ${String(amount)} AP: 10 times the new value${id === "int" ? ", twice that for Intuition" : ""} (p. 51).`, cite: c("p. 51") }];
    }
    if (kind === "skill") {
      const raw = b.skills[id]?.raw ?? 0;
      const name = SKILLS.find((s) => s.id === id)?.name ?? id;
      let sp = 0;
      let ap = 0;
      const hows: string[] = [];
      for (let k = 1; k <= pick.value; k++) {
        const step = skillStep(raw + k, marks);
        sp += step.sp;
        ap += step.ap;
        hows.push(`level ${String(raw + k)}: ${step.how}`);
      }
      const lines: CostLine[] = [];
      if (ap > 0) lines.push({ currency: "ap", amount: ap, label: `${name} +${String(pick.value)}`, working: `${name}, ${hows.join("; ")} (p. 51).`, cite: c("p. 51") });
      if (sp > 0) lines.push({ currency: "sp", amount: sp, label: `${name} +${String(pick.value)}`, working: `${name}, ${hows.join("; ")} (p. 51).`, cite: c("p. 51") });
      return lines;
    }
    return [];
  }
  if (pick.kind === "item" && pick.item === "edge") {
    const now = edgeNow(b);
    let amount = 0;
    for (let k = 1; k <= pick.count; k++) amount += 10 * (now + k);
    return [{ currency: "ap", amount, label: "Greater Edge", working: `Edge from ${String(now)} to ${String(now + pick.count)} costs ${String(amount)} AP: 10 times the new score (p. 51).`, cite: c("p. 51") }];
  }
  return [];
}

// ---- Skill line ----------------------------------------------------------------------------------------------------------------------------

function skillLine(key: string, b: Built): ReturnType<RpgRules["skillLine"]> {
  const def = SKILLS.find((s) => s.id === key);
  const level = b.skills[key]?.raw ?? 0;
  const ch = characteristicFor(b, key);
  const chDef = CHARACTERISTICS.find((x) => x.id === ch);
  const base = characteristicValue(b, ch);
  const target = base - level;
  const how = chDef ? `${chDef.name} ${String(base)} (18 less ${chDef.attrs.map((a) => `${a.toUpperCase()} ${String(score(b, a))}`).join(" and ")})` : "";
  return {
    label: def?.name ?? key,
    rating: String(level),
    // Untrained, a skill is rolled on 3D6 taking the lowest two against the characteristic itself (p. 10).
    resolution: level > 0 ? { kind: "target", dice: d6(2), target } : { kind: "target", dice: { count: 3, sides: 6, keep: { n: 2, which: "low" } }, target: base },
    columns: { level: level > 0 ? String(level) : "", roll: level > 0 ? `${String(target)}+` : "", pts: "" },
    working: level > 0 ? `${how}, less level ${String(level)} = ${String(target)}+ on 2D6.` : `${how}; untrained, ${String(base)}+ on 3D6 taking the lowest two.`,
    cite: key === "piloting-battlesuit" || def?.book === "companion" ? cc("pp. 25-26") : c("pp. 10, 19"),
  };
}

// ---- Derived figures -----------------------------------------------------------------------------------------------------------------------

function vehicleText(b: Built): string | undefined {
  const level = b.priorities.vehicle;
  if (level === undefined) return undefined;
  const kind = companionInUse(b) ? ((b.picked["vehicle-kind"] ?? [])[0] ?? "battlemech") : "battlemech";
  return CHARACTER_VEHICLES[kind]?.[level] ?? "";
}

function derive(b: Built): Derived[] {
  const out: Derived[] = [];
  for (const a of MW2_ATTRS) {
    const s = score(b, a);
    out.push({ id: `save-${a}`, label: `${a.toUpperCase()} saving roll`, value: `${String(savingTarget(s))}+`, working: `${String(SAVING_BASE)} less ${a.toUpperCase()} ${String(s)}.`, cite: c("p. 19") });
  }
  for (const ch of CHARACTERISTICS) {
    const v = characteristicValue(b, ch.id);
    out.push({ id: ch.id, label: ch.name, value: `${String(v)}+`, working: `18 less ${ch.attrs.map((a) => `${a.toUpperCase()} ${String(score(b, a))}`).join(" and ")}.`, cite: c("p. 19") });
  }
  const edge = edgeNow(b);
  out.push({ id: "edge", label: "Edge", value: edge, working: `1, plus ${String(edge - 1)} from Extra Edge and Greater Edge.`, cite: c("p. 21") });
  const total = b.pools["ap-total"] ?? 0;
  const klass = experienceClass(total);
  out.push({ id: "ap-total", label: "Total AP earned", value: total, working: "All the AP earned in play.", cite: c("p. 50") });
  out.push({ id: "ap-spent", label: "AP spent", value: b.budgets.find((x) => x.currency === "ap")?.spent ?? 0, working: "AP spent on skills, attributes and Edge.", cite: c("p. 51") });
  out.push({ id: "experience-class", label: "Experience class", value: klass.name, working: `${klass.name}: Total AP ${String(total)} (Green 0-4, Regular 5-12, Veteran 13-24, Elite 25 or more).`, cite: c("p. 50") });
  const bld = score(b, "bld");
  const why = `BLD ${String(bld)} times`;
  out.push({ id: "damage-head", label: "Head", value: bld * 2, working: `${why} 2.`, cite: cc("p. 135") });
  out.push({ id: "damage-torso", label: "Torso", value: bld * 6, working: `${why} 6.`, cite: cc("p. 135") });
  out.push({ id: "damage-arm", label: "Each arm", value: bld * 3, working: `${why} 3.`, cite: cc("p. 135") });
  out.push({ id: "damage-leg", label: "Each leg", value: bld * 3, working: `${why} 3.`, cite: cc("p. 135") });
  out.push({ id: "condition-boxes", label: "Condition boxes", value: 8, working: "Eight boxes for each wound factor on the record sheet.", cite: cc("p. 135") });
  const assets = ASSETS[wealthLevel(b)] ?? ASSETS[0] ?? 500;
  out.push({ id: "assets", label: "C-Bills", value: assets, working: wealthLevel(b) > 0 ? `Wealth ${String(wealthLevel(b))}.` : "The usual 500 C-Bills.", cite: c("p. 21") });
  const allowance = [200, 1000, 5000, 25000][equipmentLevel(b)] ?? 200;
  out.push({ id: "equipment-allowance", label: "Equipment allowance", value: allowance, working: equipmentLevel(b) > 0 ? `Well-Equipped ${String(equipmentLevel(b))}.` : "The usual 200 C-Bills.", cite: c("p. 21") });
  const pkg = b.picked.package?.[0];
  const pkgName = pkg === undefined ? undefined : b.module.options.find((o) => o.id === pkg)?.name;
  if (pkgName !== undefined) out.push({ id: "skill-package", label: "Skill package", value: pkgName, working: "The package taken on the Skills page.", cite: c("p. 16") });
  const vehicle = vehicleText(b);
  if (vehicle !== undefined) out.push({ id: "vehicle", label: "Vehicle", value: vehicle || "none", working: `Priority ${String(b.priorities.vehicle)} on Vehicle.`, cite: c("p. 14") });
  const given = Object.values(b.priorities).reduce((x, y) => x + y, 0);
  out.push({ id: "priority-points", label: "Priority points given out", value: given, working: `Of ${String(PRIORITY_POOL)}.`, cite: c("p. 14") });
  return out;
}

// ---- Checks the standard ones cannot say ---------------------------------------------------------------------------------------------------

function mw2Checks(b: Built): RpgFinding[] {
  const out: RpgFinding[] = [];
  const add = (level: RpgFinding["level"], check: string, message: string, cite?: Cite, field?: string): void => {
    out.push({ check, level, message, ...(cite ? { cite } : {}), ...(field ? { where: { field } } : {}) });
  };
  const lrn = score(b, "lrn");

  // Priorities (pp. 14-15): each level of 0 to 4 once, or, flexibly, ten points over the five columns.
  const levels = PRIORITY_COLUMNS.map((col) => b.priorities[col]).filter((x): x is number => x !== undefined);
  const given = levels.reduce((x, y) => x + y, 0);
  const flexible = b.flags.has("priorities:flexible");
  if (levels.length > 0) {
    const missing = PRIORITY_COLUMNS.filter((col) => b.priorities[col] === undefined);
    if (missing.length > 0) add("note", "priority-missing", `No priority is given yet to ${missing.join(", ")}; each has nothing to spend until it is.`, c("p. 14"), "step-priorities");
    if (flexible) {
      if (given > PRIORITY_POOL) add("error", "priority-total", `${String(given)} priority points are given out; the flexible way has ${String(PRIORITY_POOL)}.`, c("p. 15"), "step-priorities");
      else if (given < PRIORITY_POOL && missing.length === 0) add("note", "priority-total", `${String(PRIORITY_POOL - given)} of the ${String(PRIORITY_POOL)} priority points are not given out.`, c("p. 15"), "step-priorities");
    } else {
      const dupes = levels.filter((l, i) => levels.indexOf(l) !== i);
      if (dupes.length > 0) add("error", "priority-levels", `Each level from 0 to 4 goes to one column only; ${[...new Set(dupes)].join(", ")} is given twice. The flexible way lets ten points go in any split.`, c("p. 14"), "step-priorities");
    }
  }

  // Minimum values (p. 15), for a MechWarrior: a character with a BattleMech skill.
  const mech = (b.skills["gunnery-battlemech"]?.created ?? 0) > 0 || (b.skills["piloting-battlemech"]?.created ?? 0) > 0;
  if (mech) {
    const primary = (b.picked.package ?? []).includes("primary-clan-warrior");
    const need = primary ? 5 : 4;
    for (const a of ["ref", "int"] as const) {
      if (score(b, a) < need) add("error", "mechwarrior-minimum", `${primary ? "A Primary Clan MechWarrior" : "A MechWarrior"} may not have ${a.toUpperCase()} under ${String(need)}; this one has ${String(score(b, a))}.`, c("p. 15"), `attr-${a}`);
    }
  }

  // No skill above LRN at creation (p. 16).
  for (const def of SKILLS) {
    const s = b.skills[def.id];
    if (s && s.created > lrn) add("error", "skill-over-learn", `${def.name} starts at level ${String(s.created)}; no skill may start above LRN (${String(lrn)}).`, c("p. 16"), `skill-${def.id}`);
  }

  // Inner Sphere packages (pp. 17-19): the training lists and the skills taken from them.
  for (const pkg of SLOT_PACKAGES) {
    if (!(b.picked.package ?? []).includes(pkg.id)) continue;
    const listIds = ["mos1", "mos2"].map((k) => b.chosen[`${pkg.id}.${k}`]).filter((x): x is string => x !== undefined && x !== "none");
    const lists = [SKILL_LISTS[0], ...listIds.map((id) => SKILL_LISTS.find((l) => l.id === id))].filter((l): l is (typeof SKILL_LISTS)[number] => l !== undefined);
    const fromPackage = (skill: string): boolean => (b.skills[skill]?.sources ?? []).some((s) => s.from === pkg.id && s.mode === "floor");
    const filled = pkg.slots.filter((_, i) => b.chosen[`${pkg.id}.s${String(i + 1)}`] !== undefined).length;
    if (filled < pkg.slots.length) add("note", "package-slots", `${pkg.name}: ${String(pkg.slots.length - filled)} of its ${String(pkg.slots.length)} skills are not chosen yet.`, c("p. 18"), "step-package");
    if (listIds.length === 0) add("note", "package-list", `${pkg.name}: no MOS or field of study is chosen; the skills come from Basic Training and the lists.`, c("p. 18"), "step-package");
    const onLists = new Set(lists.flatMap((l) => [...l.required, ...l.electives]));
    for (const l of lists) {
      const have = l.required.filter(fromPackage);
      const needed = l.pick ?? l.required.length;
      if (have.length < needed) add("warning", "package-required", `${l.name} requires ${l.pick === undefined ? l.required.map((s) => SKILLS.find((x) => x.id === s)?.name ?? s).join(" and ") : `${String(needed)} of ${l.required.map((s) => SKILLS.find((x) => x.id === s)?.name ?? s).join(", ")}`} among the package's skills; ${String(have.length)} ${have.length === 1 ? "is" : "are"} there.`, l.cite, "step-package");
    }
    pkg.slots.forEach((_, i) => {
      const skill = b.chosen[`${pkg.id}.s${String(i + 1)}`];
      if (skill !== undefined && listIds.length > 0 && !onLists.has(skill)) add("warning", "package-off-list", `${SKILLS.find((x) => x.id === skill)?.name ?? skill} is on none of the chosen lists, so the package does not give it.`, c("p. 18"), "step-package");
    });
  }

  // Advancement without AP or Skill Points may not go above LRN (p. 51).
  for (const adv of b.character.advances) {
    if (adv.kind !== "spend" || adv.pick.kind !== "set" || (adv.marks?.["no-ap"] !== true && adv.marks?.["no-sp"] !== true)) continue;
    const [kind, id] = splitStat(adv.pick.stat);
    if (kind === "skill" && (b.skills[id]?.raw ?? 0) > lrn) add("error", "advance-over-learn", `${SKILLS.find((s) => s.id === id)?.name ?? id} is above LRN (${String(lrn)}); a skill may not be raised past LRN without spending both AP and Skill Points.`, c("p. 51"), `adv-${id}`);
  }
  if (b.pools.sp !== undefined || b.character.advances.some((a) => a.kind === "earn" && a.currency === "sp")) add("note", "sp-tally", SLIP_SP_TALLY, c("p. 51"), "pool-sp");
  if (b.character.advances.some((a) => a.kind === "spend" && a.marks?.["no-ap"] === true)) add("note", "without-ap", SLIP_WITHOUT_AP, c("p. 51"));
  return out;
}

function pilotInput(b: Built): { edition: "mw2" } & Mw2Input {
  return { edition: "mw2", kind: "levels", reflexes: score(b, "ref"), intuition: score(b, "int"), gunneryLevel: b.skills["gunnery-battlemech"]?.raw ?? 0, pilotingLevel: b.skills["piloting-battlemech"]?.raw ?? 0 };
}

export const MW2_RULES: RpgRules = {
  rating: (_def, raw) => raw,
  price,
  advancePrice,
  skillLine,
  derive,
  checks: [{ id: "mw2", run: mw2Checks }],
  pilotInput,
};
