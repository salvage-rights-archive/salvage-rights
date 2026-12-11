// MechWarrior, First Edition: the edition's own rule functions (design 3.1). Prices, the skill line, derived figures, the checks the standard
// ones cannot say, and the converter's input. Everything reads the built character; nothing is stored. Page numbers are the printed ones.
import type { Cite } from "../types";
import { BOOKS } from "../types";
import type { Built, CostLine, Derived, RpgFinding } from "../engine/build";
import { byTable, cumulative } from "../engine/cost";
import { d6 } from "../engine/dice";
import type { RpgRules } from "../engine/module";
import { avgDown } from "../engine/resolution";
import { splitStat } from "../engine/state";
import type { Mw1Input } from "./convert";
import {
  ADVANCE_SKILL_CUMULATIVE,
  ATTRIBUTE_COST,
  ATTRIBUTE_INCREASE,
  BACKUP,
  BASE_SKILL_TARGET,
  BONUS_LEVELS,
  DAMAGE_CAPACITY,
  EXPERIENCE_CLASSES,
  MECH_MINUS,
  MECH_PLUS,
  MW1_ATTRS,
  SKILLS,
  SKILL_CUMULATIVE,
  SLIP_ELITE_EDGE,
  SUBSKILL_GROUPS,
  TOP_SKILL_IDS,
} from "./data";
import type { Mw1Attr } from "./data";

const c = (page: string): Cite => ({ book: BOOKS.mw1, page });
const isAttr = (id: string): id is Mw1Attr => (MW1_ATTRS as readonly string[]).includes(id);

// ---- Pure helpers (the rules as the book states them) --------------------------------------------------------------------------------------

const tableScore = (n: number): number => Math.min(12, Math.max(2, n));
/** The Base Skill Roll Target for a score (p. 10); a score off the table is read at its edge. */
export const baseSkillTarget = (score: number): number => BASE_SKILL_TARGET[tableScore(score)] ?? 9;
/** The Base Saving Roll Target: 14 minus the score (p. 10). */
export const savingTarget = (score: number): number => 14 - score;
/** A skill's attribute target: the base target of its attribute, or of the average of its two, rounded down (p. 11). */
export const attributeTarget = (scores: readonly number[]): number => baseSkillTarget(avgDown(scores));

export const attributeCost = (attr: Mw1Attr, score: number): number => byTable(ATTRIBUTE_COST[attr], score);
/** The cp for a modifier to the 'Mech roll: 20 for each plus, a credit of 15 for each minus (p. 17). */
export const modifierCost = (modifier: number): number => (modifier > 0 ? modifier * MECH_PLUS.perPoint : modifier * MECH_MINUS.perPoint);
export const backupCost = (extra: number): number => BACKUP.base + extra * BACKUP.perPoint;
export const backupModifier = (extra: number): number => BACKUP.startModifier + extra;

/** PIB (p. 71): the bonuses and penalties from DEX, LRN, Tactics and Leadership. The NPC table's leader and class modifiers are not applied. */
export function pib(attrs: Record<Mw1Attr, number>, levels: Record<string, number>): number {
  const dex = attrs.dex <= 3 ? -2 : attrs.dex <= 5 ? -1 : attrs.dex <= 7 ? 0 : attrs.dex <= 9 ? 1 : attrs.dex <= 11 ? 2 : 3;
  const lrn = attrs.lrn >= 10 ? 1 : attrs.lrn <= 5 ? -1 : 0;
  return dex + lrn + (levels.tactics ?? 0) + Math.floor((levels.leadership ?? 0) / 4);
}

/** Damage capacity by location for a BODY score (p. 83): head, torso, each arm, each leg. Off the table's 2 to 12 the book's percentages are used (10, 30, 15, 15). */
export function damageCapacity(body: number): { head: number; torso: number; arm: number; leg: number } {
  const row = DAMAGE_CAPACITY[body];
  if (row) return { head: row[0], torso: row[1], arm: row[2], leg: row[3] };
  const b = Math.max(1, body);
  return { head: b, torso: 3 * b, arm: Math.floor(1.5 * b), leg: Math.ceil(1.5 * b) };
}

export function experienceClass(totalXp: number): (typeof EXPERIENCE_CLASSES)[number] {
  return [...EXPERIENCE_CLASSES].reverse().find((k) => totalXp >= k.from) ?? EXPERIENCE_CLASSES[0];
}

/** Levels the book adds on top of a skill, which do not count toward the LRN limit (pp. 12-14). */
export function bonusLevels(levels: Record<string, number>): string[] {
  const out: string[] = [];
  for (const r of BONUS_LEVELS) {
    const level = levels[r.skill] ?? 0;
    const n = Math.floor(level / r.per);
    if (n > 0) out.push(`${SKILLS.find((s) => s.id === r.skill)?.name ?? r.skill} ${String(level)} gives ${String(n)} ${n === 1 ? "level" : "levels"} ${r.text}.`);
  }
  return out;
}

// ---- Reading the build ---------------------------------------------------------------------------------------------------------------------

/** The levels that cost nothing: the largest "floor" grant on the skill (the class's free levels). */
export const freeLevel = (b: Built, skill: string): number => Math.max(0, ...(b.skills[skill]?.sources ?? []).filter((s) => s.mode === "floor").map((s) => s.amount));
const levelsNow = (b: Built): Record<string, number> => Object.fromEntries(Object.entries(b.skills).map(([k, s]) => [k, s.raw]));
const scoresNow = (b: Built): Record<Mw1Attr, number> => ({ body: b.attributes.body?.score ?? 6, dex: b.attributes.dex?.score ?? 6, lrn: b.attributes.lrn?.score ?? 6, cha: b.attributes.cha?.score ?? 6 });
export const classBonusNote = (id: string): string => `Reaching ${id} gave +1 to one attribute and +1 level in each of two skills (p. 23); enter them as free advances. Each further 100,000 xp gives them again to an Elite.`;

// ---- Prices --------------------------------------------------------------------------------------------------------------------------------

function price(pick: Parameters<RpgRules["price"]>[0], b: Built): CostLine[] {
  if (pick.kind !== "set") return [];
  const [kind, id] = splitStat(pick.stat);
  if (kind === "attr" && isAttr(id)) {
    const amount = attributeCost(id, pick.value);
    if (amount === 0) return [];
    return [{ currency: "cp", amount, label: `${id.toUpperCase()} ${String(pick.value)}`, working: `${id.toUpperCase()} ${String(pick.value)} costs ${String(amount)} cp on the Attribute Cost Table.`, cite: c("p. 10") }];
  }
  if (kind === "skill" && !id.includes("/")) {
    const state = b.skills[id];
    if (!state || state.barred) return [];
    const free = freeLevel(b, id);
    const level = Math.max(pick.value, free);
    const full = cumulative(SKILL_CUMULATIVE, level, free);
    const aptitude = b.chosen["natural-aptitude.skill"] === id && (b.picked.abilities ?? []).includes("natural-aptitude");
    const amount = aptitude ? full / 2 : full;
    if (amount === 0) return [];
    const name = SKILLS.find((s) => s.id === id)?.name ?? id;
    return [{ currency: "cp", amount, label: `${name} ${String(level)}`, working: `${name} to level ${String(level)}: ${String(cumulative(SKILL_CUMULATIVE, level))} cp${free > 0 ? `, less ${String(cumulative(SKILL_CUMULATIVE, free))} for the ${String(free)} free` : ""}${aptitude ? ", halved by Natural Aptitude" : ""} = ${String(amount)} cp.`, cite: c("p. 11") }];
  }
  if (pick.stat === "mod:mech-roll" || pick.stat === "mod:fighter-roll") {
    const amount = modifierCost(pick.value);
    if (amount === 0) return [];
    return [{ currency: "cp", amount, label: `Roll modifier ${pick.value > 0 ? "+" : ""}${String(pick.value)}`, working: `${pick.value > 0 ? "+" : ""}${String(pick.value)} on the roll: ${pick.value > 0 ? "20 cp for each plus" : "a credit of 15 cp for each minus"} = ${String(amount)} cp.`, cite: c("p. 17") }];
  }
  if (pick.stat === "mod:backup-extra") {
    const amount = pick.value * BACKUP.perPoint;
    if (amount === 0) return [];
    return [{ currency: "cp", amount, label: `Backup 'Mech +${String(pick.value)}`, working: `${String(pick.value)} step${pick.value === 1 ? "" : "s"} of 20 cp above the 50 cp base, rolling at ${String(backupModifier(pick.value))}.`, cite: c("p. 17") }];
  }
  return [];
}

function advancePrice(pick: Parameters<RpgRules["advancePrice"]>[0], b: Built): CostLine[] {
  if (pick.kind === "set") {
    const [kind, id] = splitStat(pick.stat);
    if (kind === "attr" && isAttr(id)) {
      const s = b.attributes[id];
      const done = Math.max(0, (s?.raw ?? 0) - (s?.created ?? 0));
      const amount = ATTRIBUTE_INCREASE[id].slice(done, done + Math.max(0, pick.value)).reduce((x, y) => x + y, 0);
      return [{ currency: "adv-cp", amount, label: `${id.toUpperCase()} +${String(pick.value)}`, working: `Increases ${String(done + 1)} to ${String(done + pick.value)} of ${id.toUpperCase()} cost ${String(amount)} cp (p. 23).`, cite: c("p. 23") }];
    }
    if (kind === "skill" && !id.includes("/")) {
      const level = b.skills[id]?.raw ?? 0;
      const amount = cumulative(ADVANCE_SKILL_CUMULATIVE, level + pick.value, level);
      const name = SKILLS.find((s) => s.id === id)?.name ?? id;
      return [{ currency: "adv-cp", amount, label: `${name} ${String(level + pick.value)}`, working: `${name} from level ${String(level)} to ${String(level + pick.value)} costs ${String(amount)} cp (p. 24).`, cite: c("p. 24") }];
    }
    return [];
  }
  if (pick.kind === "item") {
    const def = b.module.items?.find((i) => i.id === pick.item);
    if (!def || def.cost === undefined) return [];
    // Other character classes pay double for contacts (p. 24).
    const factor = def.list === "connections" && !b.flags.has("class:scout") ? 2 : 1;
    const amount = def.cost * factor * pick.count;
    return [{ currency: "adv-cp", amount, label: def.name, working: `${def.name}: ${String(pick.count)} x ${String(def.cost * factor)} cp${factor === 2 ? " (double for a class other than Scout)" : ""} = ${String(amount)} cp.`, cite: c("p. 24") }];
  }
  return [];
}

// ---- Skill line ----------------------------------------------------------------------------------------------------------------------------

function skillLine(key: string, b: Built): ReturnType<RpgRules["skillLine"]> {
  const def = SKILLS.find((s) => s.id === key);
  const level = b.skills[key]?.raw ?? 0;
  const scores = (def?.links ?? []).map((a) => b.attributes[a]?.score ?? 6);
  const target = attributeTarget(scores);
  const modified = target - level;
  const names = (def?.links ?? []).map((a) => `${a.toUpperCase()} ${String(b.attributes[a]?.score ?? 6)}`).join(" and ");
  return {
    label: def?.name ?? key,
    rating: String(level),
    resolution: { kind: "target", dice: d6(2), target: modified },
    columns: { level: level > 0 ? String(level) : "", "attribute-target": String(target), "modified-target": level > 0 ? String(modified) : "" },
    working: `${names}${scores.length > 1 ? `, averaged and rounded down to ${String(avgDown(scores))}` : ""}: base target ${String(target)}${level > 0 ? `, less level ${String(level)} = ${String(modified)}` : ""}.`,
    cite: c("p. 11"),
  };
}

// ---- Derived figures -----------------------------------------------------------------------------------------------------------------------

function derive(b: Built): Derived[] {
  const out: Derived[] = [];
  const scores = scoresNow(b);
  const levels = levelsNow(b);
  for (const a of MW1_ATTRS) {
    out.push({ id: `save-${a}`, label: `${a.toUpperCase()} saving target`, value: savingTarget(scores[a]), working: `14 less ${a.toUpperCase()} ${String(scores[a])}.`, cite: c("p. 10") });
    out.push({ id: `target-${a}`, label: `${a.toUpperCase()} base skill target`, value: baseSkillTarget(scores[a]), working: `Base Skill Roll Target for a score of ${String(scores[a])}.`, cite: c("p. 10") });
  }
  out.push({ id: "htk", label: "HTK", value: scores.body * 10, working: `BODY ${String(scores.body)} x 10.`, cite: c("p. 10") });
  const p = pib(scores, levels);
  out.push({ id: "pib", label: "PIB", value: p, working: `From DEX ${String(scores.dex)}, LRN ${String(scores.lrn)}, Tactics ${String(levels.tactics ?? 0)} and Leadership ${String(levels.leadership ?? 0)}.`, cite: c("p. 71") });
  const thick = (b.picked.abilities ?? []).includes("thick-skin");
  const damageBody = scores.body + (thick ? 2 : 0);
  const cap = damageCapacity(damageBody);
  const why = `Damage capacity for BODY ${String(damageBody)}${thick ? " (Thick Skin counts as BODY +2)" : ""}.`;
  out.push({ id: "damage-head", label: "Head", value: cap.head, working: why, cite: c("p. 83") });
  out.push({ id: "damage-torso", label: "Torso", value: cap.torso, working: why, cite: c("p. 83") });
  out.push({ id: "damage-arm", label: "Each arm", value: cap.arm, working: why, cite: c("p. 83") });
  out.push({ id: "damage-leg", label: "Each leg", value: cap.leg, working: why, cite: c("p. 83") });
  const total = b.pools["xp-total"] ?? 0;
  const klass = experienceClass(total);
  out.push({ id: "experience-class", label: "Experience class", value: klass.id, working: `${klass.name}: Total xp ${String(total)}.${total === 100000 ? ` ${SLIP_ELITE_EDGE}` : ""}`, cite: c("p. 23") });
  for (const r of b.rolls) {
    const tons = r.row?.data?.tons;
    if (tons === undefined) continue;
    const label = r.step === "fighter-roll" ? "Fighter" : r.step === "backup-roll" ? "Backup 'Mech" : "'Mech";
    const designs = r.row?.data?.designs;
    out.push({ id: r.step, label, value: `${String(tons)} tons`, working: `${r.dice.join(" + ")}${r.modifier !== 0 ? `, ${r.modifier > 0 ? "+" : "−"}${String(Math.abs(r.modifier))}` : ""} = ${String(r.total)}${typeof designs === "string" && designs !== "" ? `; for example ${designs}` : ""}.`, cite: r.tableDef?.cite ?? c("p. 17") });
  }
  return out;
}

// ---- Checks the standard ones cannot say ---------------------------------------------------------------------------------------------------

function mw1Checks(b: Built): RpgFinding[] {
  const out: RpgFinding[] = [];
  const add = (level: RpgFinding["level"], check: string, message: string, cite?: Cite, field?: string): void => {
    out.push({ check, level, message, ...(cite ? { cite } : {}), ...(field ? { where: { field } } : {}) });
  };
  const lrn = b.attributes.lrn?.score ?? 6;

  // Skill limits (p. 11), counted as the audit's two readings state: areas include free levels, levels bought do not.
  const tops = TOP_SKILL_IDS.map((id) => ({ id, state: b.skills[id] })).filter((s) => (s.state?.raw ?? 0) > 0);
  if (tops.length > lrn) add("error", "skill-areas", `${String(tops.length)} skill areas are held (the free ones and a package's count too); the character's LRN of ${String(lrn)} allows ${String(lrn)}.`, c("pp. 11, 15"), "skills");
  const bought = tops.reduce((sum, s) => sum + (s.state?.raw ?? 0) - freeLevel(b, s.id), 0);
  if (bought > lrn * 4) add("error", "skill-levels", `${String(bought)} skill levels are bought (a package's count, the free levels do not); LRN ${String(lrn)} x 4 allows ${String(lrn * 4)}.`, c("p. 11"), "skills");

  // Subskills (pp. 14-15).
  for (const group of SUBSKILL_GROUPS) {
    const parentLevel = b.skills[group.parent]?.raw ?? 0;
    const name = SKILLS.find((s) => s.id === group.parent)?.name ?? group.parent;
    const levels = group.subs.map((s) => b.skills[`${group.parent}/${s.id}`]?.raw ?? 0);
    const placed = levels.reduce((x, y) => x + y, 0);
    const room = parentLevel * group.perLevel;
    if (placed > room) add("error", "subskill-total", `${name} ${String(parentLevel)} allows ${String(room)} subskill levels (${String(group.perLevel)} for each level); ${String(placed)} are placed.`, c("pp. 14-15"), `skill-${group.parent}`);
    else if (placed < room) add("note", "subskill-room", `${String(room - placed)} of the ${String(room)} ${name} subskill levels are still to place.`, c("pp. 14-15"), `skill-${group.parent}`);
    if (levels.some((l) => l > parentLevel)) add("error", "subskill-level", `No ${name} subskill may be higher than ${name} itself (${String(parentLevel)}): each level of ${name} gives one level in each of ${String(group.perLevel)} different subskills.`, c("pp. 14-15"), `skill-${group.parent}`);
  }

  // Class and equipment notes.
  if (b.flags.has("class:tech")) add("note", "tech-mech", "A Tech does not buy a 'Mech.", c("p. 18"));
  if ((b.picked.backup ?? []).includes("backup-mech")) add("note", "backup-limit", "The cp spent on a backup 'Mech count toward the 250 cp limit on a character.", c("p. 17"), "step-backup");

  // Experience and advancement.
  const total = b.pools["xp-total"] ?? 0;
  const klass = experienceClass(total);
  if (total > 0 && total === EXPERIENCE_CLASSES[3].from) add("note", "class-undetermined", SLIP_ELITE_EDGE, c("p. 23"), "xp-total");
  if (klass.id !== "GRN") add("note", "class-bonus", classBonusNote(klass.name), c("p. 23"));
  for (const a of MW1_ATTRS) {
    const s = b.attributes[a];
    if (s && s.raw - s.created > ATTRIBUTE_INCREASE[a].length) add("warning", "attribute-increase-count", `The book prices only ${String(ATTRIBUTE_INCREASE[a].length)} increases of an attribute; the ones after that are not priced.`, c("p. 23"), `adv-${a}`);
  }
  if (b.items.some((i) => i.item === "baron") && klass.id !== "EL") add("note", "title", "Higher titles are usually granted only to Elite characters, and by House rulers.", c("p. 24"), "adv-title");
  return out;
}

function pilotInput(b: Built): { edition: "mw1" } & Mw1Input {
  return { edition: "mw1", dex: b.attributes.dex?.score ?? 6, lrn: b.attributes.lrn?.score ?? 6, gunneryLevel: b.skills["gunnery-mech"]?.raw ?? 0, pilotingLevel: b.skills["piloting-mech"]?.raw ?? 0 };
}

export const MW1_RULES: RpgRules = {
  rating: (_def, raw) => raw,
  price,
  advancePrice: (pick, b) => advancePrice(pick, b),
  skillLine,
  derive,
  checks: [{ id: "mw1", run: mw1Checks }],
  pilotInput,
};

