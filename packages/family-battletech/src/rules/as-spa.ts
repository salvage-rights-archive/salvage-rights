// Special pilot abilities (ASCE pp. 92-101, with errata v7.02) that change a number the app works out: the attack Target Number, the damage an
// attack delivers, and (in as-play.ts) Move, TMM and heat. Pure functions of the ability ids and the situation; the text of each ability
// (our own words) is in data/as-spa-info.ts. Nothing here rolls dice.
import { asceCite } from "../data/alpha-strike";
import type { RangeId } from "./as-attack";

/** The abilities of one pilot, by id in `AS_SPAS`, and the band a Range Master chose. */
export interface SpaSet {
  ids: readonly string[];
  /** The range band a Range Master specializes in (Medium, Long or Extreme). */
  rangeMaster?: "M" | "L" | "E";
}

export const spaHas = (ids: readonly string[] | undefined, id: string): boolean => ids?.includes(id) === true;

/** What an ability is taken with: the Range Master's band, the Environmental Specialist's condition, or the points behind a counted ability. */
function spaSetting(pick: { id: string; points?: number; choice?: string }): string | undefined {
  if (pick.id === "range-master") return pick.choice ?? "M";
  if (pick.id === "environmental-specialist") return pick.choice ?? "light";
  if (pick.id === "lucky" || pick.id === "float-like-a-butterfly") return String(Math.min(4, Math.max(1, Math.round(pick.points ?? 1))));
  return undefined;
}

/** A pilot's abilities as play reads them: each id, and `id:setting` beside it for an ability taken with a choice or with points. */
export const spaIds = (picks: readonly { id: string; points?: number; choice?: string }[] | undefined): string[] =>
  (picks ?? []).flatMap((p) => {
    const setting = spaSetting(p);
    return setting === undefined ? [p.id] : [p.id, `${p.id}:${setting}`];
  });

/** The setting an ability was taken with, from a list made by `spaIds`. */
export const spaValue = (ids: readonly string[] | undefined, id: string): string | undefined => ids?.find((x) => x.startsWith(`${id}:`))?.slice(id.length + 1);

/** Range modifiers with no ability: Short, Medium, Long, Extreme (p. 44). */
const BASE_RANGE: Record<RangeId, number> = { S: 0, M: 2, L: 4, E: 6, H: 8 };
/** Sniper's replacement for Medium, Long and Extreme (p. 99); Short and Horizon are unchanged. */
const SNIPER_RANGE: Record<RangeId, number> = { S: 0, M: 1, L: 2, E: 3, H: 8 };

/**
 * The range modifier for a bracket with Sniper and Range Master (pp. 98-99). Sniper replaces Medium, Long and Extreme with +1, +2, +3 and
 * does nothing for IF or ART attacks. A Range Master takes 2 off the chosen band (never below 0) and adds 2 at Short. This reproduces every
 * row of the book's table of range modifiers with those two abilities.
 */
export function spaRangeModifier(range: RangeId, spa: { sniper: boolean; rangeMaster?: "M" | "L" | "E" | undefined }): number {
  let value = spa.sniper ? SNIPER_RANGE[range] : BASE_RANGE[range];
  if (spa.rangeMaster !== undefined) {
    if (range === "S") value += 2;
    else if (range === spa.rangeMaster) value = Math.max(0, value - 2);
  }
  return value;
}

export const SPA_RANGE_CITE = `${asceCite("98-99")}, range modifiers with Range Master and Sniper`;

// ---- Damage -------------------------------------------------------------------------------------------------------------------

export interface SpaDamageInput {
  /** The attacker's abilities and the target's. */
  attacker: readonly string[];
  target?: readonly string[];
  /** A weapon attack, or the kind of physical attack. */
  attack: "weapon" | "standard" | "melee" | "charge" | "dfa" | "anti-mech";
  range?: RangeId;
  /** The damage the attack would deliver before abilities, at this range or for this physical attack. */
  base: number;
  /** The attacker stood still in its Movement Phase. */
  stoodStill?: boolean;
  /** Codes of the specials the attack uses or the unit has (AC, FLK, IATM, LRM, SRM, TOR for Sandblaster; FLK, LRM, SRM for Cluster Hitter). */
  specials?: readonly string[];
  /** The attacking unit's Size and its Short damage (Melee Master, Fist Fire); whether it has MEL (Swordsman). */
  size?: number;
  shortDamage?: number;
  hasMel?: boolean;
  /** The target is in base contact (Heavy Horse). */
  inBaseContact?: boolean;
  /** One of two targets of a divided attack (Multi-Tasker). */
  divided?: boolean;
  /** The weapon attack missed by exactly 1 (Weapon Specialist). */
  missedByOne?: boolean;
  /** Where an Urban Guerrilla target stands (Urban Guerrilla). */
  targetInCover?: boolean;
}

export interface SpaDamage {
  damage: number;
  /** One line for each ability that changed the damage or adds an effect, our own words. */
  notes: string[];
  /** A margin of success of 3 or more adds a critical check (Marksman, Sharpshooter) even through armor. */
  criticalAtMargin3: boolean;
  /** Swordsman may take an extra critical check in place of 1 damage. */
  swordsmanCriticalOption: boolean;
}

const AMMO_SPECIALS = ["AC", "FLK", "IATM", "LRM", "SRM", "TOR"];
const CLUSTER_SPECIALS = ["FLK", "LRM", "SRM"];

/**
 * The damage an attack delivers with pilot abilities (pp. 97-101, errata v7.02): the halvings come first (Marksman, Multi-Tasker, Weapon
 * Specialist, each rounded down to at least 1), then the additions. Zero damage stays zero.
 */
export function spaDamage(input: SpaDamageInput): SpaDamage {
  const a = input.attacker;
  const specials = input.specials ?? [];
  const weapon = input.attack === "weapon";
  const physical = !weapon;
  const notes: string[] = [];
  let damage = input.base;
  const halve = (label: string) => {
    if (damage <= 0) return;
    const next = Math.max(1, Math.floor(damage / 2));
    notes.push(`${label}: damage ${String(damage)} halved to ${String(next)}`);
    damage = next;
  };
  if (weapon && input.stoodStill === true && spaHas(a, "marksman")) halve("Marksman");
  if (weapon && input.divided === true && spaHas(a, "multi-tasker")) halve("Multi-Tasker");
  if (weapon && input.missedByOne === true && spaHas(a, "weapon-specialist")) halve("Weapon Specialist");
  const add = (label: string, n: number) => {
    if (damage <= 0 || n === 0) return;
    damage += n;
    notes.push(`${label}: ${n > 0 ? "+" : ""}${String(n)} damage`);
  };
  if (weapon && input.stoodStill === true && spaHas(a, "cluster-hitter") && specials.some((s) => CLUSTER_SPECIALS.includes(s))) add("Cluster Hitter", 1);
  if (weapon && spaHas(a, "sandblaster") && specials.some((s) => AMMO_SPECIALS.includes(s))) add("Sandblaster", input.range === "S" ? 2 : 1);
  if (physical && spaHas(a, "melee-master")) add("Melee Master", Math.ceil((input.size ?? 0) / 2));
  const stdOrMelee = input.attack === "standard" || input.attack === "melee";
  if (stdOrMelee && spaHas(a, "zweihander")) add("Zweihander", 1);
  if (stdOrMelee && spaHas(a, "fist-fire")) add("Fist Fire", Math.ceil((input.shortDamage ?? 0) / 2));
  const swordsman = stdOrMelee && input.hasMel === true && spaHas(a, "swordsman");
  if (swordsman) notes.push("Swordsman: choose 1 extra damage or one extra critical check");
  if (input.inBaseContact === true && spaHas(a, "heavy-horse")) add("Heavy Horse", 1);
  if (input.targetInCover === true && spaHas(input.target, "urban-guerrilla")) add("Urban Guerrilla (target)", -1);
  const stood = input.stoodStill === true;
  const critical = weapon && stood && (spaHas(a, "marksman") || spaHas(a, "sharpshooter"));
  if (critical) notes.push(`${spaHas(a, "sharpshooter") ? "Sharpshooter" : "Marksman"}: a margin of success of 3 or more adds a critical check, even through armor`);
  return { damage, notes, criticalAtMargin3: critical, swordsmanCriticalOption: swordsman };
}

/** Whether an ability changes a number in the attack calculator (a to-hit term, or damage): the others show their summary only. */
export const SPA_ATTACK_IDS: readonly string[] = [
  "blood-stalker", "cluster-hitter", "dodge", "fist-fire", "forward-observer", "heavy-horse", "hot-dog", "jumping-jack", "marksman", "melee-master",
  "melee-specialist", "multi-tasker", "oblique-artilleryman", "oblique-attacker", "range-master", "sandblaster", "shaky-stick", "sharpshooter", "sniper", "swordsman",
  "terrain-master-forest-ranger", "terrain-master-sea-monster", "terrain-master-swamp-beast", "urban-guerrilla", "weapon-specialist", "zweihander",
];
