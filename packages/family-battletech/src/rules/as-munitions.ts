// Alternate munitions and the other ways an Alpha Strike attack changes what it does (ASCE pp. 76-91, 143-150, 162-163, 172-175, errata
// v7.02): autocannon, missile and Narc loads, special armor, the long ranges, targeting systems, shielding, Multiple Damage Rolls and the
// electrical weapons. Pure functions, then the calculators that show them. A roll is passed in.
import { asceCite } from "../data/alpha-strike";
import { check, choice, num, number, on, roll1, roll2, rolled, signed, type CalcField, type Calculator } from "./as-calc";
import type { AttackPart, RangeId } from "./as-attack";

// ---- Munitions ---------------------------------------------------------------------------------------------------------------

export type MunitionWeapon = "AC" | "LRM" | "SRM" | "LRM/SRM" | "NARC";

export interface Munition {
  id: string;
  name: string;
  weapon: MunitionWeapon;
  page: number | string;
  /** What it does, in our words. */
  summary: string;
}

export const MUNITIONS: readonly Munition[] = [
  { id: "ap", name: "Armor-piercing", weapon: "AC", page: 145, summary: "+1 to hit and 1 less damage (least 1); on a hit 2D6, and 10 or more is a critical hit roll even through armor. Aerospace units and infantry take standard damage instead." },
  { id: "flak", name: "Flak", weapon: "AC", page: 145, summary: "Against an airborne target, or a VTOL, WiGE or aerospace unit that used its flight this turn: a miss by 1 or 2 still does the AC value." },
  { id: "flechette", name: "Flechette", weapon: "AC", page: 145, summary: "Against conventional infantry, woods or jungle: adds the AC value. Against anything else: takes off half the AC value, rounded down." },
  { id: "precision", name: "Precision", weapon: "AC", page: 145, summary: "Against a target with a TMM of 2 or more: a miss by 1 or 2 still does the AC value." },
  { id: "tracer", name: "Tracer", weapon: "AC", page: 145, summary: "Takes away the dusk and dawn modifier, and 1 from any other darkness modifier." },
  { id: "anti-tsm", name: "Anti-TSM warheads", weapon: "LRM/SRM", page: 148, summary: "1 less damage. A target with prototype or industrial TSM takes 2 more and an extra critical hit roll; a 2\" cloud of light smoke covers it." },
  { id: "dead-fire", name: "Dead-fire", weapon: "LRM/SRM", page: 149, summary: "+1 to hit and 1 more missile damage, but each range bracket counts as one farther: no attack at the farthest one." },
  { id: "heat-seeking", name: "Heat-seeking", weapon: "LRM/SRM", page: 149, summary: "Against a target with heat 1 or more: a miss by 1 or 2 still does the missile value." },
  { id: "inferno", name: "Inferno", weapon: "SRM", page: 149, summary: "Up to the SRM value of the damage, 2 at most, becomes heat on a unit that tracks heat. Others take standard damage; DropShips ignore the heat." },
  { id: "listen-kill", name: "Listen-Kill", weapon: "LRM/SRM", page: 149, summary: "A miss by exactly 1 still does the missile value. Only in games set from 3037 to 3039." },
  { id: "magnetic-pulse", name: "Magnetic pulse", weapon: "LRM/SRM", page: 149, summary: "The missile value comes off the damage; on a hit the target (not conventional infantry) has +1 on its weapon attacks next turn." },
  { id: "mine-clearance", name: "Mine clearance", weapon: "LRM/SRM", page: 149, summary: "Aimed at a point: every minefield within 2\" loses density equal to the missile value. Used in a standard attack, three quarters of the missile value (rounded down) comes off the damage." },
  { id: "semi-guided", name: "Semi-guided", weapon: "LRM", page: 150, summary: "Against a target a friend has hit with TAG this turn: a miss by 1 or 2 still does the LRM value. Works with indirect fire." },
  { id: "smoke", name: "Smoke", weapon: "LRM/SRM", page: 150, summary: "The missile value comes off the damage and a 2\" smoke cloud covers the target: light below a value of 3, heavy at 3 or more." },
  { id: "swarm", name: "Swarm", weapon: "LRM", page: 150, summary: "On a miss, roll again against a random unit within 2\" of the target for the LRM value, friend or foe, until one is hit or none is left. Swarm-I skips friends." },
  { id: "tandem", name: "Tandem-charge", weapon: "SRM", page: 150, summary: "Against a 'Mech, ProtoMech or vehicle: 2D6 on a hit, and 10 or more is a critical hit roll. Conventional infantry take 1 less (least 0)." },
  { id: "thunder", name: "Thunder", weapon: "LRM", page: 150, summary: "The LRM value comes off the damage and a minefield of that density (1 to 5) lands on the target point; on a miss it scatters 2\" at half the density." },
  { id: "narc-ecm", name: "iNarc ECM pod", weapon: "NARC", page: 148, summary: "Through the next turn the target counts as inside a hostile ECM field." },
  { id: "narc-explosive", name: "Narc explosive pod", weapon: "NARC", page: 148, summary: "1 damage for every 2 pods that hit." },
  { id: "narc-haywire", name: "iNarc Haywire pod", weapon: "NARC", page: 148, summary: "Through the next turn the target has +1 on its weapon attacks and cannot spot." },
  { id: "narc-sit", name: "Narc shoot-and-sit pod", weapon: "NARC", page: 148, summary: "1 damage for every 2 hits, now or stored on the target and set off later by a unit that can see it." },
  // Fan-made rounds (Pleiades Mechworks; the abilities BAC, BEE and SPF of data/as-fan-abilities.ts).
  { id: "boosted-ac", name: "Boosted rounds, fan-made", weapon: "AC", page: "fan-made", summary: "An attack with the AC value alone: +1 to hit at Short range, -1 at Long, and no change at Medium, except -1 for a 20 bore. A 5 bore also reaches Extreme range with its Long value, a 10 bore Long range with its Medium value. Bores of 10 and up add 1 heat to the firer." },
  { id: "beehive", name: "Beehive, fan-made", weapon: "LRM", page: "fan-made", summary: "An attack with the LRM value alone, at 12\" or less: +1 to hit. Use the Medium LRM value even at Short range." },
  { id: "spitfire", name: "Spitfire, fan-made", weapon: "LRM", page: "fan-made", summary: "1 less damage (least 1). If the attack damages structure, make two critical hit rolls and not one." },
];

export const munitionById = (id: string): Munition | undefined => MUNITIONS.find((m) => m.id === id);

export interface MunitionInput {
  id: string;
  /** The damage of the attack with standard loads at this range. */
  damage: number;
  /** The AC, LRM or SRM value at this range. */
  value: number;
  targetType: string;
  /** The target has anti-penetrative ablative armor (ABA). */
  aba?: boolean;
  /** It has prototype (TSMX) or industrial (I-TSM) myomer. */
  weakMyomer?: boolean;
  /** Its TMM and heat now; whether it is in the air, or flew this turn. */
  tmm?: number;
  heat?: number;
  airborne?: boolean;
  /** A friend has hit it with TAG this turn. */
  tagged?: boolean;
  /** Boosted autocannon rounds: the range, and whether the bore is 20. */
  range?: string;
  bore20?: boolean;
}

export interface MunitionEffect {
  /** Added to the Target Number. */
  tn: number;
  /** Damage and heat on a hit. */
  damage: number;
  heat: number;
  /** A miss by this many or fewer still does `nearDamage`. 0: no such effect. */
  nearMiss: number;
  nearDamage: number;
  /** A hit rolls 2D6, and 10 or more is a critical hit roll even through armor. */
  piercing: boolean;
  /** A hit is a critical hit roll with no roll to earn it. */
  critical: boolean;
  /** The target has +1 on its weapon attacks next turn. */
  jams: boolean;
  /** The density of the minefield it lays, or of mines it clears. */
  density: number;
}

const TRACKS_HEAT = ["BM", "IM", "AF"];
const AEROSPACE = ["AF", "CF", "SC", "DS", "DA"];

/** What one attack with a munition does (ASCE pp. 143-150). A near miss needs the normal roll to miss. */
export function munitionEffect(input: MunitionInput): MunitionEffect {
  const { damage, value, targetType: type } = input;
  const out: MunitionEffect = { tn: 0, damage, heat: 0, nearMiss: 0, nearDamage: 0, piercing: false, critical: false, jams: false, density: 0 };
  const infantry = type === "CI" || type === "BA";
  const near = (margin: number) => { out.nearMiss = margin; out.nearDamage = value; };
  switch (input.id) {
    case "ap":
      if (infantry || AEROSPACE.includes(type)) return { ...out, tn: 1 };
      return { ...out, tn: 1, damage: damage > 0 ? Math.max(1, damage - 1) : 0, piercing: input.aba !== true };
    case "flak":
      if (input.airborne === true) near(2);
      return out;
    case "flechette":
      return { ...out, damage: type === "CI" ? damage + value : Math.max(0, damage - Math.floor(value / 2)) };
    case "precision":
      if ((input.tmm ?? 0) >= 2) near(2);
      return out;
    case "anti-tsm":
      return { ...out, damage: Math.max(0, damage - 1) + (input.weakMyomer === true ? 2 : 0), critical: input.weakMyomer === true };
    case "dead-fire":
      return { ...out, tn: 1, damage: damage > 0 ? damage + 1 : 0 };
    case "heat-seeking":
      if ((input.heat ?? 0) >= 1) near(2);
      return out;
    case "inferno": {
      if (!TRACKS_HEAT.includes(type)) return out;
      const heat = Math.min(2, value, damage);
      return { ...out, damage: damage - heat, heat };
    }
    case "listen-kill":
      near(1);
      return out;
    case "magnetic-pulse":
      return { ...out, damage: Math.max(0, damage - value), jams: type !== "CI" };
    case "mine-clearance":
      return { ...out, damage: Math.max(0, damage - Math.floor(value * 0.75)), density: value };
    case "semi-guided":
      if (input.tagged === true) near(2);
      return out;
    case "smoke":
      return { ...out, damage: Math.max(0, damage - value) };
    case "swarm":
      return out;
    case "tandem":
      if (type === "CI") return { ...out, damage: Math.max(0, damage - 1) };
      return { ...out, piercing: !["BA", ...AEROSPACE].includes(type) && input.aba !== true };
    case "thunder":
      return { ...out, damage: Math.max(0, damage - value), density: Math.min(5, Math.max(1, value)) };
    case "boosted-ac":
      return { ...out, tn: input.range === "S" ? 1 : input.range === "L" || (input.range === "M" && input.bore20 === true) ? -1 : 0, damage: value };
    case "beehive":
      return { ...out, tn: 1, damage: value };
    case "spitfire":
      return { ...out, damage: damage > 0 ? Math.max(1, damage - 1) : 0 };
    default:
      return out;
  }
}

// ---- Special armor and defences against one attack ------------------------------------------------------------------------------

export interface ArmorInput {
  damage: number;
  heat?: number;
  /** The attack: a weapon attack, a physical attack, or an area-effect one (artillery, bombs, capital missiles). */
  attack: "weapon" | "physical" | "area";
  /** Codes of the attacker's card (AC, ENE, FLK, HT, IATM, IF, LRM, REL, SRM). */
  attacker: readonly string[];
  /** Codes of the target's card (AMS, BRA, IRA, RAMS, RCA, RFA, SHLD). */
  target: readonly string[];
  /** The damage comes from the FLK value (a near miss at an aircraft), or from a strafing run. */
  flak?: boolean;
  strafing?: boolean;
}

export interface ArmorResult {
  damage: number;
  heat: number;
  notes: string[];
}

const half = (n: number): number => Math.ceil(n / 2);

/** What special armor and missile defence leave of one attack's damage (ASCE pp. 76-91). A hit that did damage never drops below 1 except by a shield. */
export function armorDamage(input: ArmorInput): ArmorResult {
  const has = (code: string): boolean => input.target.includes(code);
  const uses = (...codes: string[]): boolean => codes.some((c) => input.attacker.includes(c));
  const notes: string[] = [];
  let damage = input.damage;
  let heat = input.heat ?? 0;
  const change = (to: number, why: string) => {
    if (to === damage) return;
    notes.push(`${why}: ${String(damage)} becomes ${String(to)}`);
    damage = to;
  };
  if (input.attack === "weapon" && (has("AMS") || has("RAMS")) && uses("IF", "LRM", "SRM") && damage > 1) change(damage - 1, "Anti-missile system");
  if (has("BRA") && input.attack === "weapon" && uses("AC", "FLK", "IATM", "IF", "LRM", "SRM")) change(half(damage), "Ballistic-reinforced armor");
  if (has("RCA") && (input.attack === "area" || input.flak === true)) change(half(damage), "Reactive armor");
  if (has("RFA")) {
    if (input.attack !== "weapon") change(damage * 2, "Reflective armor doubles it");
    else if (uses("REL")) notes.push("Re-engineered lasers: the reflective armor does not count");
    else {
      if (heat > 0) {
        const cooled = Math.max(1, Math.floor(heat / 2));
        if (cooled !== heat) notes.push(`Reflective armor: heat ${String(heat)} becomes ${String(cooled)}`);
        heat = cooled;
      }
      if (damage > 1) change(uses("ENE") || input.strafing === true ? Math.max(1, Math.floor(damage / 2)) : damage - 1, "Reflective armor");
    }
  }
  if (has("IRA") && input.attack === "physical" && damage > 1) change(damage - 1, "Impact-resistant armor");
  if (has("SHLD") && input.attack !== "area" && damage > 0) change(damage - 1, "Shield");
  if (has("CR")) notes.push(`Critical-resistant armor: ${uses("REL") ? "-1" : "-2"} on its critical hit rolls${uses("REL") ? ", against re-engineered lasers" : ""}`);
  if (has("IRA")) notes.push("Impact-resistant armor: +1 on its critical hit and hull breach rolls while any armor is left");
  return { damage, heat, notes };
}

// ---- Ranges, targeting systems and shielding -------------------------------------------------------------------------------------

/** Damage at Extreme or Horizon range from the Long value: 1 less, or half rounded down (ASCE p. 163). Horizon needs damage at Extreme. */
export const longRangeDamage = (long: number, range: "E" | "H"): number => (range === "E" ? Math.max(0, long - 1) : long - 1 <= 0 ? 0 : Math.floor(long / 2));

export type TargetingSystem = "standard" | "long" | "short" | "anti-air";
const TARGETING: Record<"long" | "short", Record<RangeId, number>> = {
  long: { S: 1, M: 2, L: 3, E: 4, H: 6 },
  short: { S: -1, M: 2, L: 5, E: 7, H: 10 },
};
const RANGE: Record<RangeId, number> = { S: 0, M: 2, L: 4, E: 6, H: 8 };

/** What a targeting system changes at a range, as a term beside the usual range modifier (ASCE p. 173). */
export function targetingPart(system: TargetingSystem, range: RangeId, targetAirborne = false): AttackPart | null {
  const cite = asceCite(173);
  if (system === "standard") return null;
  if (system === "anti-air") return { id: "targeting", label: "Anti-aircraft targeting system", value: targetAirborne ? -2 : 1, cite };
  const value = TARGETING[system][range] - RANGE[range];
  return value === 0 ? null : { id: "targeting", label: system === "long" ? "Long-range targeting system" : "Short-range targeting system", value, cite };
}

/** Shielding (ASCE p. 172): units in the way add 1 for a vehicle and 2 for a 'Mech or ProtoMech; a miss by that much or less hits one of them. */
export const shieldingModifier = (vehicles: number, mechs: number): number => vehicles + 2 * mechs;

/** Optional Multiple Damage Rolls (ASCE p. 174): one die for each point, 3 or more does 1; a hit does at least 1. A 0* point needs 5 or more. */
export const multipleDamage = (dice: readonly number[], minimal = false): number =>
  minimal ? (dice.some((d) => d >= 5) ? 1 : 0) : dice.length === 0 ? 0 : Math.max(1, dice.filter((d) => d >= 3).length);

/** A Taser or TSEMP hit (ASCE p. 90): 2D6 with its modifiers, 8 or more shuts the target down for a turn; less is interference. */
export function shockResult(weapon: "MTAS" | "BTAS" | "TSEMP", targetType: string, large: boolean, roll: number): "none" | "interference" | "shutdown" {
  if (targetType === "CI" || targetType === "DS" || targetType === "DA") return "none";
  if (weapon !== "TSEMP" && large) return "none";
  const modifier = weapon === "TSEMP"
    ? (["BM", "AF", "CF", "SC"].includes(targetType) ? -1 : 0) + (large ? -2 : 0) + (targetType === "SV" ? 2 : 0)
    : (weapon === "BTAS" ? -2 : 0) + (targetType === "BM" ? -2 : 0) + (targetType === "BA" ? 2 : 0);
  return roll + modifier >= 8 ? "shutdown" : "interference";
}

// ---- The calculators -------------------------------------------------------------------------------------------------------------

export const TARGET_TYPES: readonly (readonly [string, string])[] = [
  ["BM", "BattleMech"], ["IM", "IndustrialMech"], ["PM", "ProtoMech"], ["CV", "Combat vehicle"], ["SV", "Support vehicle"], ["BA", "Battle armor"],
  ["CI", "Conventional infantry"], ["AF", "Aerospace fighter"], ["CF", "Conventional fighter"], ["SC", "Small craft"], ["DS", "DropShip"],
];

const munitionIs = (...ids: string[]): CalcField["when"] => (v) => ids.includes(v.munition ?? "");
const narc = (v: Readonly<Record<string, string>>): boolean => munitionById(v.munition ?? "")?.weapon === "NARC";

const munitionCalc: Calculator = {
  id: "munitions",
  title: "Alternate munitions",
  group: "attacks",
  cite: asceCite("143-150"),
  hint: "One munition for each attack. Infantry cannot use them, and aerospace units only as bombs. A Narc beacon does nothing for missiles with an alternate load.",
  fields: [
    choice("munition", "Munition", MUNITIONS.map((m): [string, string] => [m.id, `${m.name} (${m.weapon === "NARC" ? "Narc pod" : m.weapon})`])),
    number("damage", "Normal damage at this range", 3, 0, 20, (v) => !narc(v)),
    number("value", "AC, LRM or SRM value at this range", 1, 0, 9, (v) => !narc(v)),
    number("pods", "Pods that hit", 1, 0, 9, munitionIs("narc-explosive", "narc-sit")),
    choice("type", "Target", TARGET_TYPES, (v) => !narc(v)),
    number("tmm", "Target TMM", 2, 0, 9, munitionIs("precision")),
    number("heat", "Target heat", 0, 0, 4, munitionIs("heat-seeking")),
    check("air", "The target is in the air, or flew this turn", munitionIs("flak")),
    check("tag", "A friend hit the target with TAG this turn", munitionIs("semi-guided")),
    choice("range", "Range", [["S", "Short"], ["M", "Medium"], ["L", "Long"], ["E", "Extreme"]], munitionIs("boosted-ac")),
    check("bore20", "The autocannon is a 20 bore", munitionIs("boosted-ac")),
    check("myomer", "The target has prototype (TSMX) or industrial (I-TSM) myomer", munitionIs("anti-tsm")),
    check("aba", "The target has ablative armor (ABA)", munitionIs("ap", "tandem")),
    roll2("pierce", "2D6 to pierce, on a hit", munitionIs("ap", "tandem")),
  ],
  run: (v) => {
    const m = munitionById(v.munition ?? "");
    if (!m) return ["Choose a munition."];
    const lines = [m.summary];
    if (m.weapon === "NARC") {
      if (m.id === "narc-explosive" || m.id === "narc-sit") lines.push(`${String(num(v, "pods"))} pods: ${String(Math.floor(num(v, "pods") / 2))} damage.`);
      return lines;
    }
    const value = num(v, "value");
    const e = munitionEffect({ id: m.id, damage: num(v, "damage"), value, targetType: v.type ?? "BM", aba: on(v, "aba"), weakMyomer: on(v, "myomer"), tmm: num(v, "tmm"), heat: num(v, "heat"), airborne: on(v, "air"), tagged: on(v, "tag"), range: v.range ?? "S", bore20: on(v, "bore20") });
    lines.push(`On a hit: ${String(e.damage)} damage${e.heat > 0 ? ` and ${String(e.heat)} heat` : ""}${e.tn !== 0 ? `, at ${signed(e.tn)} to the Target Number` : ""}.`);
    if (e.nearMiss > 0) lines.push(`A miss by ${e.nearMiss === 1 ? "1" : `${String(e.nearMiss)} or less`} still does ${String(e.nearDamage)}.`);
    if (e.critical) lines.push("Stage it with a critical hit roll.");
    if (e.piercing) {
      const roll = rolled(v, "pierce");
      lines.push(roll === undefined ? "On a hit roll 2D6: 10 or more is a critical hit roll, armor or not." : roll >= 10 ? `${String(roll)}: stage it with a critical hit roll.` : `${String(roll)}: no extra critical hit roll.`);
    }
    if (e.jams) lines.push("Mark the target's hit as interference: +1 on its weapon attacks next turn. Two such hits do not add up.");
    if (m.id === "smoke") lines.push(`The cloud is ${value >= 3 ? "heavy (+2 through it)" : "light (+1 through it)"}.`);
    if (m.id === "thunder") lines.push(`Minefield density ${String(e.density)} on the target point; on a miss, density ${String(Math.floor(e.density / 2))}, 2" away in a random direction.`);
    if (m.id === "mine-clearance") lines.push(`Aimed at a point, it takes ${String(e.density)} off the density of every minefield within 2".`);
    if (m.id === "flechette" && v.type !== "CI") lines.push(`Against woods or jungle: ${String(num(v, "damage") + value)}. As an AC attack alone: ${String(value * 2)} against infantry, woods or jungle, ${String(Math.floor(value / 2))} against others.`);
    if (["ap", "flechette", "anti-tsm"].includes(m.id)) lines.push("With Multiple Attack Rolls, give it two of the attack rolls and drop one, in place of the lower damage (p. 175).");
    return lines;
  },
};

const ATTACK_CODES = ["AC", "ENE", "FLK", "HT", "IATM", "IF", "LRM", "REL", "SRM"];
const ARMOR_CODES: [string, string][] = [["AMS", "Anti-missile system (AMS, RAMS)"], ["BRA", "Ballistic-reinforced (BRA)"], ["CR", "Critical-resistant (CR)"], ["IRA", "Impact-resistant (IRA)"], ["RCA", "Reactive (RCA)"], ["RFA", "Reflective (RFA)"], ["SHLD", "Shield (SHLD)"]];

const armorCalc: Calculator = {
  id: "armor",
  title: "Special armor and missile defence",
  group: "attacks",
  cite: asceCite("76-91"),
  hint: "Work the damage out here, then stage what is left. With Multiple Attack Rolls, count the successful rolls first and take the armor off the total.",
  fields: [
    number("damage", "Damage of the attack", 4, 0, 30),
    number("heat", "Heat it adds (HT)", 0, 0, 9),
    choice("attack", "Kind of attack", [["weapon", "Weapon attack"], ["physical", "Physical attack"], ["area", "Artillery, bomb, capital missile or other area effect"]]),
    ...ATTACK_CODES.map((c) => check(`a-${c}`, `The attacker has ${c}`, (v) => v.attack === "weapon")),
    check("strafing", "It is an air-to-ground strafing run", (v) => v.attack === "weapon"),
    check("flak", "It is a near miss that does the FLK value", (v) => v.attack === "weapon"),
    ...ARMOR_CODES.map(([c, name]) => check(`t-${c}`, `Target: ${name}`)),
  ],
  run: (v) => {
    const r = armorDamage({
      damage: num(v, "damage"),
      heat: num(v, "heat"),
      attack: v.attack === "physical" ? "physical" : v.attack === "area" ? "area" : "weapon",
      attacker: v.attack === "weapon" ? ATTACK_CODES.filter((c) => on(v, `a-${c}`)) : [],
      target: ARMOR_CODES.map(([c]) => c).filter((c) => on(v, `t-${c}`)),
      flak: on(v, "flak"),
      strafing: on(v, "strafing"),
    });
    return [`Damage taken: ${String(r.damage)}${r.heat > 0 ? ` and ${String(r.heat)} heat` : ""}.`, ...r.notes.map((n) => `${n}.`)];
  },
};

const rangesCalc: Calculator = {
  id: "long-ranges",
  title: "Extreme and Horizon range",
  group: "attacks",
  cite: asceCite("162-163"),
  hint: "A ground unit sees 42\" at most, so a friend must have line of sight and sensor range to the target; that friend pays no spotting penalty.",
  fields: [number("distance", "Distance in inches", 50, 0, 300), number("long", "Long damage on the card", 3, 0, 30), check("ovl", "The unit has OVL"), check("aero", "The attacker is an aerospace unit")],
  run: (v) => {
    const distance = num(v, "distance");
    if (distance <= 42) return ["Within 42\" it is a normal attack at Short, Medium or Long range."];
    const range = distance <= 60 ? "E" : "H";
    if (range === "H" && on(v, "aero")) return ["Aerospace units never use Horizon range."];
    const damage = longRangeDamage(num(v, "long"), range);
    if (damage <= 0) return [`${range === "E" ? "Extreme" : "Horizon"} range: no damage left, so no attack.`];
    return [
      `${range === "E" ? "Extreme range: +6" : "Horizon range: +8"} to the Target Number, ${String(damage)} damage.`,
      on(v, "ovl") ? "Overheat may be added (OVL)." : "No Overheat at this range without OVL.",
      range === "E" ? "A C3 network still helps here." : "No C3 network reaches this far.",
    ];
  },
};

const targetingCalc: Calculator = {
  id: "targeting",
  title: "Targeting systems",
  group: "attacks",
  cite: asceCite(173),
  hint: "Chosen before the game and kept for all of it, by any unit but infantry. A unit with a variable range system (VRT) may change it in any End Phase.",
  fields: [
    choice("system", "Targeting system", [["long", "Long-range"], ["short", "Short-range"], ["anti-air", "Anti-aircraft"]]),
    check("air", "The target is airborne", (v) => v.system === "anti-air"),
  ],
  run: (v) => {
    if (v.system === "anti-air") return [`Every attack takes ${on(v, "air") ? "-2, the target being airborne" : "+1, the target being on the ground"}.`];
    const system = v.system === "short" ? "short" : "long";
    const t = TARGETING[system];
    return [`Range modifiers: Short ${signed(t.S)}, Medium ${signed(t.M)}, Long ${signed(t.L)}, Extreme ${signed(t.E)}, Horizon ${signed(t.H)}, in place of the usual ones.`];
  },
};

const shieldingCalc: Calculator = {
  id: "shielding",
  title: "Shielding",
  group: "attacks",
  cite: asceCite(172),
  hint: "Units standing in the line of fire shield the target. It does not work against area-effect or air-to-ground attacks.",
  fields: [number("vehicles", "Vehicles in the way", 1, 0, 9), number("mechs", "'Mechs and ProtoMechs in the way", 0, 0, 9), number("tn", "Target Number without them", 7, 2, 20), roll2("roll", "Attack roll (2D6)")],
  run: (v) => {
    const add = shieldingModifier(num(v, "vehicles"), num(v, "mechs"));
    const tn = num(v, "tn") + add;
    const lines = [`Shielding ${signed(add)}: Target Number ${String(tn)}.`];
    const roll = rolled(v, "roll");
    if (roll === undefined) lines.push(add > 0 ? `A miss by ${String(add)} or less hits a shielding unit instead (choose at random among several).` : "Nothing shields the target.");
    else lines.push(roll >= tn ? "A hit on the target." : tn - roll <= add ? "The attack misses the target and hits a shielding unit." : "A clean miss.");
    return lines;
  },
};

const multipleDamageCalc: Calculator = {
  id: "multiple-damage",
  title: "Multiple Damage Rolls",
  group: "attacks",
  cite: asceCite(174),
  hint: "One attack roll, then one die for every point of damage, Overheat and the rear bonus included. Not together with Multiple Attack Rolls. Heat from HT is never rolled for, and armor is taken off afterwards.",
  fields: [
    number("points", "Points of damage", 4, 0, 30, (v) => !on(v, "minimal")),
    check("minimal", "The damage is 0*"),
    number("good", "Dice of 3 or more", 3, 0, 30, (v) => !on(v, "minimal")),
    roll1("die", "The one die (1D6)", (v) => on(v, "minimal")),
  ],
  run: (v) => {
    if (on(v, "minimal")) {
      const die = rolled(v, "die", 1);
      return [die === undefined ? "Roll 1D6: 5 or more does 1 damage." : die >= 5 ? `${String(die)}: 1 damage.` : `${String(die)}: no damage.`];
    }
    const points = num(v, "points");
    if (points <= 0) return ["No damage to roll for."];
    const good = Math.min(points, num(v, "good"));
    return [`Roll ${String(points)} dice; each 3 or more does 1.`, `${String(good)} good: ${String(Math.max(1, good))} damage${good === 0 ? " (a hit always does 1)" : ""}.`];
  },
};

const shockCalc: Calculator = {
  id: "shock",
  title: "Taser and TSEMP hits",
  group: "attacks",
  cite: asceCite(90),
  hint: "An extra attack beside the normal one: a Taser at Short range, a TSEMP at Short or Medium. It does no damage.",
  fields: [
    choice("weapon", "Weapon", [["MTAS", "'Mech Taser (MTAS)"], ["BTAS", "Battle armor Taser (BTAS)"], ["TSEMP", "TSEMP"]]),
    choice("type", "Target", TARGET_TYPES),
    check("large", "The target is Large (LG, VLG or SLG)"),
    check("aba", "The target has ablative armor (ABA)", (v) => v.weapon !== "TSEMP"),
    roll2("roll", "2D6 on a hit"),
  ],
  run: (v) => {
    const weapon = v.weapon === "BTAS" ? "BTAS" : v.weapon === "TSEMP" ? "TSEMP" : "MTAS";
    if (on(v, "aba") && weapon !== "TSEMP") return ["Ablative armor: Tasers do nothing to it."];
    const type = v.type ?? "BM";
    const roll = rolled(v, "roll");
    const result = shockResult(weapon, type, on(v, "large"), roll ?? 12);
    if (result === "none") return ["This target ignores the weapon."];
    if (roll === undefined) return ["Roll 2D6: 8 or more after the modifiers shuts the target down for the next turn; less is interference."];
    return [result === "shutdown" ? `${String(roll)}: the target shuts down for the next turn. Tick "shuts it down" on its hit at the table.` : `${String(roll)}: interference, +1 on all its attacks and Control Rolls next turn. Tick "interference" on its hit at the table.`];
  },
};

const viralCalc: Calculator = {
  id: "viral-jammer",
  title: "Viral jammers",
  group: "attacks",
  cite: asceCite(89),
  hint: "Switched on at the start of the unit's move, for 5 turns. Every unit within 34\" that it can see rolls 2D6, friend and foe alike.",
  fields: [choice("jammer", "Jammer", [["DJ", "Decoy jammer (DJ)"], ["HJ", "Homing jammer (HJ)"]]), roll2("roll", "2D6 of a unit in the field")],
  run: (v) => {
    const effect = v.jammer === "HJ" ? "no TAG, C3 or NOVA, and +1 on attacks that use IATM, LRM, SRM or Narc" : "its ECM, STL and Watchdog (WAT) specials stop working";
    const roll = rolled(v, "roll");
    return [roll === undefined ? `9 or more: unaffected. Less: ${effect} until the jammer stops.` : roll >= 9 ? `${String(roll)}: unaffected.` : `${String(roll)}: ${effect} until the jammer stops.`];
  },
};

export const ATTACK_CALCULATORS: readonly Calculator[] = [munitionCalc, armorCalc, rangesCalc, targetingCalc, shieldingCalc, multipleDamageCalc, shockCalc, viralCalc];
