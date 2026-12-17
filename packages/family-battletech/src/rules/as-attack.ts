// The Alpha Strike attack: the Target Number built from its parts, the odds of a 2D6 roll, the optional multiple attack rolls and the
// physical attack damage. Pure; shared by Alpha Strike play and Aces. Every part names its page; labels are our own short words.
import {
  AS_ANTI_MECH_EXTRA,
  AS_ATTACKER_MOVE,
  AS_ATTACK_FLAGS,
  AS_EMPLACEMENT_ATTACKER,
  AS_FIRE_CONTROL,
  AS_HEAT_CITE,
  AS_HIT_LIMITS,
  AS_PARTIAL_COVER_TYPES,
  AS_PHYSICAL_DAMAGE_CITE,
  AS_PHYSICAL_TYPES,
  AS_RANGE_BRACKETS,
  AS_RANGE_CITE,
  AS_STEALTH,
  AS_TARGET_MOVE,
  AS_TARGET_TYPE_ROWS,
  AS_WEAPON_ONLY_FLAGS,
  asceCite,
  type AsAttackFlag,
  type AsPhysicalType,
} from "../data/alpha-strike";
import { quirkParts } from "./as-quirks";
import type { QuirkAttack } from "./as-quirks";
import { spaHas, spaRangeModifier, spaValue, SPA_RANGE_CITE } from "./as-spa";

export type AttackerMove = "standstill" | "immobile" | "ground" | "jump" | "sprint";
export type TargetMove = "standstill" | "ground" | "jump" | "immobile" | "dropped";
export type RangeId = "S" | "M" | "L" | "E" | "H";

/** The card parts these helpers read: its type code and specials. */
interface CardFacts {
  type: string;
  specials: readonly { code: string }[];
}

/**
 * The Target Number terms an attacker's own card settles, so the players need not set them (ASCE p. 44 notes 5-6): a shield (SHLD),
 * an IndustrialMech without Advanced Fire Control, and a support vehicle with Basic Fire Control or none. The shield is a weapon
 * term only; targetNumber drops it for a physical attack.
 */
export function cardAttackFlags(card: CardFacts): AsAttackFlag[] {
  const has = (code: string): boolean => card.specials.some((s) => s.code === code);
  const flags: AsAttackFlag[] = [];
  if (has("SHLD")) flags.push("shield");
  if (has("I-TSM")) flags.push("i-tsm");
  if (card.type === "IM" && !has("AFC")) flags.push("im-no-afc");
  if (card.type === "SV" && !has("AFC")) flags.push(has("BFC") ? "sv-bfc" : "sv-no-fc");
  return flags;
}

/** A target's mimetic armor for `AttackInput.mimetic`: 3 for MAS, 2 for LMAS, 0 for none (ASCE p. 78). */
export const mimeticOf = (card: CardFacts): number =>
  card.specials.some((s) => s.code === "MAS") ? 3 : card.specials.some((s) => s.code === "LMAS") ? 2 : 0;

export interface AttackPart {
  id: string;
  label: string;
  value: number;
  cite: string;
}

export interface AttackInput {
  /** The attacker's Skill (the base Target Number). */
  skill: number;
  /** Card type codes: BM, CV, BA, CI, BD (emplacement) and so on. */
  attackerType: string;
  attackerMove: AttackerMove;
  /** Inches from base edge to base edge; ignored for physical attacks. */
  distance: number;
  targetType: string;
  /** The target's current TMM (after damage) and how it moved. Standstill reads as 0, immobile as -4. */
  targetTmm: number;
  targetMove: TargetMove;
  /** Net JMPS# (plus) or JMPW# (minus) of a jumping target. */
  jumpSpecial?: number;
  stealth?: boolean;
  /** The target's mimetic armor: 3 for MAS, 2 for LMAS, added to non-physical attacks when it is immobile or stood still (ASCE p. 78). */
  mimetic?: number;
  /** The attacker's heat level and Fire Control hits, for weapon attacks. */
  heat?: number;
  fireControlHits?: number;
  /** The attacker is Large (LG, VLG, SLG): its physical attacks take +1 (ASCE p. 64). */
  attackerLarge?: boolean;
  /** The target is Large (LG, VLG, SLG): attacks against it take -1 (ASCE p. 64). */
  targetLarge?: boolean;
  /** Terrain and situation terms the player or the game has settled. */
  flags?: AsAttackFlag[];
  /** Indirect fire: how the spotting unit moved, its own movement term counts (Aces p. 3). */
  spotterMove?: AttackerMove;
  spotterType?: string;
  physical?: AsPhysicalType;
  /** An Anti-Mech attack on a unit that carries battle armor. */
  targetCarriesBa?: boolean;
  /** Extreme range is an option and off by default. */
  extreme?: boolean;
  /** Horizon range (over 60 inches) is an option too, for ground units only (ASCE p. 163). */
  horizon?: boolean;
  /** Terms other rules have worked out: conditions, targeting systems, munitions, shielding and the like. They are added as they are. */
  extra?: readonly AttackPart[];
  /** Special pilot abilities (ASCE pp. 92-101, errata v7.02) that change the Target Number. */
  spas?: AttackSpas;
  /** Design quirks of both units, by id in `AS_QUIRKS`, when the game plays with them (Alpha Strike Companion pp. 59-67). */
  quirks?: { attacker?: readonly string[]; target?: readonly string[] };
}

/** The kind of attack a quirk sees: the range of a weapon attack (none at Horizon), or the sort of physical attack. */
const quirkKind = (physical: AsPhysicalType | undefined, range: RangeId | null): QuirkAttack | undefined =>
  physical === undefined ? (range === null || range === "H" ? undefined : range) : physical === "standard" ? "physical" : physical === "anti-mech" ? "anti-mech" : "other-physical";

/** The pilot abilities and choices that bear on one attack's Target Number. */
export interface AttackSpas {
  /** The attacker's abilities, by id in `AS_SPAS`. */
  attacker?: readonly string[];
  /** The target's abilities (Dodge, Urban Guerrilla, the Terrain Masters). */
  target?: readonly string[];
  /** The spotter's abilities (Forward Observer). */
  spotter?: readonly string[];
  /** The band a Range Master chose. */
  rangeMaster?: "M" | "L" | "E";
  /** The target is the Blood Stalker's chosen enemy. */
  chosenEnemy?: boolean;
  /** An Oblique Attacker's indirect IF attack made with no spotter. */
  noSpotter?: boolean;
  /** The indirect attack uses the IF special (Oblique Attacker); Sniper does nothing for IF or ART. */
  usingIf?: boolean;
  /** Where the target stands: woods or jungle, water 1 to 2 inches deep, or mud or swamp (the Terrain Masters). */
  targetTerrain?: "woods" | "water" | "swamp";
}

export interface AttackBlock {
  id: "sprint" | "out-of-range";
  cite: string;
}

export interface AttackResult {
  total: number;
  parts: AttackPart[];
  range: RangeId | null;
  /** Set when the unit may not make this attack at all. */
  blocked?: AttackBlock;
}

const part = (id: string, row: { label: string; cite: string }, value: number): AttackPart => ({ id, label: row.label, value, cite: row.cite });
const isInfantry = (type: string): boolean => type === "CI" || type === "BA";

/** The movement term for one unit that attacks or spots: infantry never use it, an emplacement is immobile. */
function movementPart(id: string, type: string, move: AttackerMove): AttackPart | null {
  if (move === "sprint") return null;
  if (type === "BD") return part(id, AS_EMPLACEMENT_ATTACKER, AS_EMPLACEMENT_ATTACKER.value);
  const row = AS_ATTACKER_MOVE[move];
  if (isInfantry(type) && move !== "ground") return part(id, { label: "Infantry ignore movement", cite: asceCite(42) }, 0);
  return part(id, row, row.value);
}

/** The range bracket of a distance in inches; beyond Long it is Extreme, and beyond that Horizon, when those options are on, else out of range. */
export function rangeBracket(distance: number, extreme = false, horizon = false): RangeId | null {
  const found = AS_RANGE_BRACKETS.find((b) => distance <= b.upTo);
  if (!found && horizon) return "H";
  if (!found || (found.id === "E" && !extreme)) return null;
  return found.id;
}

export function targetNumber(input: AttackInput): AttackResult {
  if (input.attackerMove === "sprint") return { total: 0, parts: [], range: null, blocked: { id: "sprint", cite: asceCite(38) } };
  const flags = new Set(input.flags ?? []);
  const physical = input.physical;
  const parts: AttackPart[] = [{ id: "skill", label: "Skill", value: input.skill, cite: asceCite(42) }];
  let range: RangeId | null = null;

  const spa = input.spas;
  const mine = spa?.attacker;
  const obliqueNoSpotter = spaHas(mine, "oblique-attacker") && spa?.noSpotter === true && flags.has("indirect");
  let mover = movementPart("attacker-move", input.attackerType, input.attackerMove);
  // Jumping Jack: a +1 attacker movement modifier for jumping instead of +2 (ASCE errata v7.02, p. 97).
  if (mover && input.attackerMove === "jump" && spaHas(mine, "jumping-jack") && mover.value === 2) mover = { ...mover, label: "Attacker jumped (Jumping Jack)", value: 1, cite: asceCite(97) };
  if (mover) parts.push(mover);
  const spotter = flags.has("indirect") && input.spotterMove !== undefined && !obliqueNoSpotter ? movementPart("spotter-move", input.spotterType ?? "", input.spotterMove) : null;
  if (spotter) parts.push({ ...spotter, label: "Spotter movement" });

  // Target speed: an immobile target (or an emplacement) is -4, a standstill target 0, otherwise its TMM, one more when it jumped.
  const targetMove = input.targetType === "BD" ? "immobile" : input.targetMove;
  if (targetMove === "immobile") parts.push(part("target-move", AS_TARGET_MOVE.immobile, AS_TARGET_MOVE.immobile.value));
  else if (targetMove === "dropped") parts.push(part("target-move", AS_TARGET_MOVE.dropped, AS_TARGET_MOVE.dropped.value));
  else if (targetMove === "standstill" || flags.has("target-hull-down")) parts.push(part("target-move", AS_TARGET_MOVE.tmm, 0)); // a hull-down unit has +0 TMM (p. 38, errata v7.02)
  else {
    parts.push(part("target-move", AS_TARGET_MOVE.tmm, input.targetTmm));
    if (targetMove === "jump") {
      parts.push(part("target-jump", AS_TARGET_MOVE.jumped, AS_TARGET_MOVE.jumped.value));
      if (input.jumpSpecial) parts.push(part("target-jump-jets", AS_TARGET_MOVE.jumpSpecial, input.jumpSpecial));
    }
  }

  if (physical === undefined) {
    range = rangeBracket(flags.has("underwater") ? input.distance * 2 : input.distance, input.extreme, input.horizon);
    // Artillery attacks (not cannons) are at Long range from 0" to 42" (p. 44 note 12).
    if ((range === "S" || range === "M") && flags.has("artillery-attack")) range = "L";
    if (range === null) return { total: 0, parts: [], range: null, blocked: { id: "out-of-range", cite: AS_RANGE_CITE } };
    const bracket = range === "H" ? { label: "Horizon", value: 8 } : AS_RANGE_BRACKETS.find((b) => b.id === range);
    const sniper = spaHas(mine, "sniper") && !flags.has("indirect") && !flags.has("artillery-attack") && spa?.usingIf !== true;
    const band = spa?.rangeMaster ?? spaValue(mine, "range-master");
    const master = spaHas(mine, "range-master") && (band === "M" || band === "L" || band === "E") ? band : undefined;
    parts.push(sniper || master !== undefined
      ? { id: "range", label: `${bracket?.label ?? "Range"} (Sniper or Range Master)`, value: spaRangeModifier(range, { sniper, rangeMaster: master }), cite: SPA_RANGE_CITE }
      : { id: "range", label: bracket?.label ?? "Range", value: bracket?.value ?? 0, cite: AS_RANGE_CITE });
    if (input.stealth) {
      const table = input.targetType === "BA" ? AS_STEALTH.ba : AS_STEALTH.standard;
      const stealth = table[range === "E" || range === "H" ? "L" : range];
      if (stealth) parts.push({ id: "stealth", label: "Target stealth", value: stealth, cite: AS_STEALTH.cite });
    }
    if (input.mimetic && (targetMove === "standstill" || targetMove === "immobile")) {
      parts.push({ id: "mimetic", label: input.mimetic >= 3 ? "Target mimetic armor (MAS), still" : "Target light mimetic armor (LMAS), still", value: input.mimetic, cite: asceCite(78) });
    }
    // Hot Dog counts as one heat level lower, and at heat 4 takes +3 instead of shutting down (ASCE p. 97).
    const hotDog = spaHas(mine, "hot-dog");
    const heat = hotDog ? Math.max(0, (input.heat ?? 0) - 1) : (input.heat ?? 0);
    if (heat) parts.push({ id: "heat", label: hotDog ? "Attacker heat (Hot Dog)" : "Attacker heat", value: heat, cite: hotDog ? asceCite(97) : AS_HEAT_CITE });
    if (input.fireControlHits) parts.push({ id: "fire-control", label: "Fire control hits", value: input.fireControlHits * AS_FIRE_CONTROL.perHit, cite: AS_FIRE_CONTROL.cite });
  } else {
    const kind = AS_PHYSICAL_TYPES[physical];
    parts.push(part("physical", kind, kind.value));
    if (physical === "anti-mech") {
      if (input.attackerType === "CI") parts.push(part("anti-mech-infantry", AS_ANTI_MECH_EXTRA.infantry, AS_ANTI_MECH_EXTRA.infantry.value));
      if (input.targetCarriesBa) parts.push(part("anti-mech-carrier", AS_ANTI_MECH_EXTRA.transporting, AS_ANTI_MECH_EXTRA.transporting.value));
    }
  }

  if (input.targetLarge) parts.push({ id: "target-large", label: AS_ATTACK_FLAGS["target-large"].label, value: AS_ATTACK_FLAGS["target-large"].value, cite: asceCite(64) });
  if (physical !== undefined && input.attackerLarge) parts.push({ id: "attacker-large", label: "Attacker is large (physical attack)", value: 1, cite: asceCite(64) });
  const targetRow = AS_TARGET_TYPE_ROWS[input.targetType];
  if (targetRow) parts.push(part("target-type", targetRow, targetRow.value));

  for (const flag of flags) {
    if (!(flag in AS_ATTACK_FLAGS)) continue;
    if (physical !== undefined && AS_WEAPON_ONLY_FLAGS.includes(flag)) continue;
    if (physical === undefined && flag === "i-tsm") continue;
    // From the target's rear there is no hull-down modifier; the flag itself adds nothing (p. 38, errata v7.02).
    if (flag === "from-rear" || (flag === "target-hull-down" && flags.has("from-rear"))) continue;
    // A Forward Observer that also attacks spots without the +1; an Oblique Attacker with no spotter replaces every spotter term (pp. 96, 98).
    if (flag === "also-spotting" && spaHas(spa?.spotter, "forward-observer")) continue;
    if (obliqueNoSpotter && (flag === "also-spotting" || flag === "tag-spotter" || flag === "spotter-remote-sensor")) continue;
    // A Sea Monster ignores the underwater attacker modifier (p. 101).
    if (flag === "underwater" && spaHas(mine, "terrain-master-sea-monster")) continue;
    // A hull-down unit cannot also have partial cover (p. 38).
    if (flag === "partial-cover" && (!AS_PARTIAL_COVER_TYPES.includes(input.targetType) || flags.has("target-hull-down"))) continue;
    parts.push(part(flag, AS_ATTACK_FLAGS[flag], AS_ATTACK_FLAGS[flag].value));
  }

  if (spa) addSpaParts(parts, spa, flags, physical, input.targetType, input.attackerType);
  if (input.quirks) parts.push(...quirkParts(quirkKind(physical, range), input.quirks.attacker, input.quirks.target));
  for (const p of input.extra ?? []) if (p.value !== 0) parts.push({ ...p });

  return { total: parts.reduce((sum, p) => sum + p.value, 0), parts, range };
}

/** The Target Number terms the pilot abilities add (ASCE pp. 92-101, errata v7.02). */
function addSpaParts(parts: AttackPart[], spa: AttackSpas, flags: ReadonlySet<AsAttackFlag>, physical: AsPhysicalType | undefined, targetType: string, attackerType: string): void {
  const mine = spa.attacker;
  const theirs = spa.target;
  const add = (id: string, label: string, value: number, page: number) => { parts.push({ id, label, value, cite: asceCite(page) }); };
  // Blood Stalker: -1 on the chosen enemy, +2 on any other (p. 93).
  if (spaHas(mine, "blood-stalker")) {
    if (spa.chosenEnemy === true) add("blood-stalker", "Blood Stalker: chosen enemy", -1, 93);
    else add("blood-stalker", "Blood Stalker: not the chosen enemy", 2, 93);
  }
  if (physical !== undefined) {
    if (spaHas(mine, "melee-specialist")) add("melee-specialist", "Melee Specialist", -1, 98);
    if (spaHas(theirs, "dodge")) add("dodge", "Target has Dodge", 2, 95);
  } else if (flags.has("indirect")) {
    // Oblique Attacker: -1 for an indirect IF attack, or +2 with no spotter in place of the spotter terms (p. 98).
    if (spaHas(mine, "oblique-attacker") && spa.usingIf !== false) {
      if (spa.noSpotter === true) add("oblique-attacker", "Oblique Attacker with no spotter", 2, 98);
      else add("oblique-attacker", "Oblique Attacker", -1, 98);
    }
    if (spaHas(mine, "oblique-artilleryman") && flags.has("artillery-attack")) add("oblique-artilleryman", "Oblique Artilleryman", -1, 98);
  }
  // Shaky Stick: an airborne unit is harder to hit from the ground (p. 99).
  const aerospace = (type: string): boolean => ["AF", "CF", "SC", "DS", "DA"].includes(type);
  if (spaHas(theirs, "shaky-stick") && !aerospace(attackerType) && (aerospace(targetType) || flags.has("target-vtol"))) add("shaky-stick", "Target has Shaky Stick", 1, 99);
  // The Terrain Masters: attacks on them take +1 while they stand in their terrain (pp. 100-101).
  const terrainMaster: Record<string, { id: string; label: string; page: number }> = {
    woods: { id: "terrain-master-forest-ranger", label: "Target is a Forest Ranger in woods or jungle", page: 100 },
    water: { id: "terrain-master-sea-monster", label: "Target is a Sea Monster in water", page: 101 },
    swamp: { id: "terrain-master-swamp-beast", label: "Target is a Swamp Beast in mud or swamp", page: 101 },
  };
  const tm = spa.targetTerrain === undefined ? undefined : terrainMaster[spa.targetTerrain];
  if (tm && spaHas(theirs, tm.id)) add(tm.id, tm.label, 1, tm.page);
  if (spaHas(theirs, "urban-guerrilla") && (targetType === "CI" || targetType === "BA")) add("urban-guerrilla", "Target has Urban Guerrilla", 1, 101);
}

// ---- Odds -------------------------------------------------------------------------------------------------------------------

/** The chance that 2D6 meets the Target Number: 2 or less always hits, above 12 never (a natural 12 is no automatic hit). */
export function odds2d6(tn: number): number {
  if (tn <= AS_HIT_LIMITS.autoHit) return 1;
  if (tn > AS_HIT_LIMITS.autoMiss) return 0;
  let ways = 0;
  for (let a = 1; a <= 6; a += 1) for (let b = 1; b <= 6; b += 1) if (a + b >= tn) ways += 1;
  return ways / 36;
}

// ---- Multiple attack rolls (optional rule) ------------------------------------------------------------------------------------

export interface MultipleRollsResult {
  rolls: number;
  successes: number;
  /** After the target's own damage reduction, applied once to the total; a hit always delivers at least 1. */
  damage: number;
  /** Successful rolls that were a natural 12 (two sixes). */
  naturalTwelves: number;
  /** A natural 12 causes at most one critical hit per target, however many came up. */
  criticalFromTwelve: boolean;
}

/**
 * One 2D6 roll per point of damage (the attacker's damage after its own modifiers); the successes are the damage, delivered as one
 * attack. `dice` are the 2D6 totals in order. A reduction on the target (armor ability, AMS) is taken off the total, not off each roll.
 */
export function resolveMultipleRolls(damage: number, tn: number, dice: number[], targetReduction = 0, critical = false): MultipleRollsResult {
  const used = dice.slice(0, damage);
  // Optional Critical Success and Failure (Alpha Strike Companion p. 18): each natural 12 hits, each natural 2 misses.
  const hits = used.filter((roll) => (critical && roll === 12) || (!(critical && roll === 2) && tn <= AS_HIT_LIMITS.autoMiss && roll >= tn));
  const successes = hits.length;
  const delivered = successes === 0 ? 0 : Math.max(1, successes - targetReduction);
  const naturalTwelves = hits.filter((roll) => roll === 12).length;
  return { rolls: damage, successes, damage: delivered, naturalTwelves, criticalFromTwelve: naturalTwelves > 0 && delivered > 0 };
}

export interface SplitResult {
  /** Damage left to assign to a second target at its range bracket after the first target's share, never below 0. */
  secondary: number;
}

/**
 * Splitting one unit's attack between two targets (ASCE p. 174-175): the damage given to the first target comes out of the damage
 * value at the second target's range. The second target's Target Number takes the `secondary` flag.
 */
export function splitDamage(byRange: Record<RangeId, number>, firstShare: number, secondRange: RangeId): SplitResult {
  return { secondary: Math.max(0, (byRange[secondRange] ?? 0) - firstShare) };
}

// ---- Physical attack damage (ASCE p. 46) --------------------------------------------------------------------------------------

export interface PhysicalDamage {
  toTarget: number;
  /** Damage the attacker takes when the attack hits and when it misses. */
  toAttackerOnHit: number;
  toAttackerOnMiss: number;
  cite: string;
}

export interface PhysicalInput {
  type: AsPhysicalType;
  size: number;
  tmm: number;
  targetSize: number;
  /** Strong jump jets (JMPS#, 2 or more) add 1 to DFA damage, weak ones (JMPW#) take 1 off. */
  jumpJets?: "strong" | "weak";
  /** The unit's Short damage, for the Anti-'Mech attack. */
  shortDamage?: number;
  /** Extra damage to the target from myomers (myomerDamage). */
  bonus?: number;
}

/**
 * Extra physical damage from myomers: TSM adds 1 to a Standard or Melee attack while the unit has heat (ASCE p. 79), I-TSM adds 1
 * to a Standard or Melee attack at any heat (p. 78), and prototype TSM adds 1 to every physical attack at any heat (p. 88).
 */
export function myomerDamage(card: CardFacts, heat: number, type: AsPhysicalType): number {
  const has = (code: string): boolean => card.specials.some((s) => s.code === code);
  if (type === "anti-mech") return 0;
  if (has("TSMX")) return 1;
  if (type !== "standard" && type !== "melee") return 0;
  return has("I-TSM") || (has("TSM") && heat >= 1) ? 1 : 0;
}

export function physicalDamage(input: PhysicalInput): PhysicalDamage {
  const p = physicalBase(input);
  return input.bonus ? { ...p, toTarget: p.toTarget + input.bonus } : p;
}

function physicalBase(input: PhysicalInput): PhysicalDamage {
  const half = Math.floor(input.tmm / 2);
  const out = { toTarget: input.size, toAttackerOnHit: 0, toAttackerOnMiss: 0, cite: AS_PHYSICAL_DAMAGE_CITE };
  switch (input.type) {
    case "melee":
      return { ...out, toTarget: input.size + 1 };
    case "charge":
      return { ...out, toTarget: input.size + half, toAttackerOnHit: half + (input.targetSize >= 3 ? 1 : 0) };
    case "dfa": {
      const jets = input.jumpJets === "strong" ? 1 : input.jumpJets === "weak" ? -1 : 0;
      return { ...out, toTarget: input.size + 1 + half + jets, toAttackerOnHit: input.size, toAttackerOnMiss: input.size + 1 };
    }
    case "anti-mech":
      return { ...out, toTarget: input.shortDamage ?? 0 };
    default:
      return out;
  }
}
