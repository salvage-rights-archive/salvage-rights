// Advancement: experience in, ranks and a bigger character out. Nothing here invents a second ladder for the
// tabletop game; it is the roleplaying layer's own book-keeping, built on the character record in data/rpg.
// Costs rise with the value being bought, so a fifth point of a skill costs more than the second, and the rank
// follows total experience rather than being bought. Every number is proposal and awaits playtest.
import {
  CHARACTERISTICS,
  characterXp,
  EDGE_BONUS,
  EDGES,
  edgeById,
  edgesOf,
  nextRank,
  rankForXp,
  SKILLS,
  skillById,
  skillRating,
  type Character,
  type CharacteristicId,
  type EdgeId,
  type Rank,
  type SkillId,
} from "../data/rpg";

/** The ceiling a character can reach by advancement, above the starting caps. */
export const MAX_CHARACTERISTIC = 9;
export const MAX_SKILL = 5;
export const EDGE_COST = 6;

/** A higher characteristic is dearer to raise: the low ground is cheap, the top of the range is not. */
export const characteristicCost = (value: number): number =>
  value >= 8 ? 8 : value >= 6 ? 5 : 3;

/** The same curve for skills, measured on the rating the sheet prints. */
export const skillCost = (rating: number): number =>
  rating >= 4 ? 6 : rating >= 3 ? 4 : 2;

export type AdvancementKind = "characteristic" | "skill" | "edge";

export interface AdvancementOption {
  readonly kind: AdvancementKind;
  readonly id: string;
  readonly label: string;
  readonly detail: string;
  readonly cost: number;
  /** True when the experience covers the cost and nothing else blocks it. */
  readonly affordable: boolean;
  /** Why the option is closed, in one line; empty when it is open. */
  readonly blocked: string;
}

const affordable = (xp: number, cost: number): boolean => xp >= cost;

/** Every way the character could spend experience right now, including the ones they cannot afford yet. */
export const advancementOptions = (
  character: Character,
): AdvancementOption[] => {
  const xp = characterXp(character);
  const options: AdvancementOption[] = [];
  for (const { id, name } of CHARACTERISTICS) {
    const value = character.characteristics[id];
    const cost = characteristicCost(value);
    const capped = value >= MAX_CHARACTERISTIC;
    const canBuy = !capped && affordable(xp, cost);
    options.push({
      kind: "characteristic",
      id,
      label: `${name} ${String(value)} → ${String(Math.min(value + 1, MAX_CHARACTERISTIC))}`,
      detail: `${name} covers a whole family of checks.`,
      cost,
      affordable: canBuy,
      blocked: capped
        ? `Already at the maximum of ${String(MAX_CHARACTERISTIC)}.`
        : canBuy
          ? ""
          : `Needs ${String(cost)} XP.`,
    });
  }
  for (const { id, name } of SKILLS) {
    const rating = skillRating(character, id);
    const cost = skillCost(rating);
    const capped = rating >= MAX_SKILL;
    const canBuy = !capped && affordable(xp, cost);
    options.push({
      kind: "skill",
      id,
      label: `${name} ${String(rating)} → ${String(Math.min(rating + 1, MAX_SKILL))}`,
      detail: `Training on top of the characteristic it is checked against.`,
      cost,
      affordable: canBuy,
      blocked: capped
        ? `Already at the maximum of ${String(MAX_SKILL)}.`
        : canBuy
          ? ""
          : `Needs ${String(cost)} XP.`,
    });
  }
  const owned = edgesOf(character);
  for (const edge of EDGES) {
    if (owned.includes(edge.id)) continue;
    options.push({
      kind: "edge",
      id: edge.id,
      label: edge.name,
      detail: `${edge.effect} (+${String(EDGE_BONUS)} to ${skillById(edge.skillId)?.name ?? edge.skillId})`,
      cost: EDGE_COST,
      affordable: affordable(xp, EDGE_COST),
      blocked: affordable(xp, EDGE_COST)
        ? ""
        : `Needs ${String(EDGE_COST)} XP.`,
    });
  }
  return options;
};

export type AdvancementChoice =
  | { readonly kind: "characteristic"; readonly id: CharacteristicId }
  | { readonly kind: "skill"; readonly id: SkillId }
  | { readonly kind: "edge"; readonly id: EdgeId };

export type AdvancementResult =
  | { readonly ok: true; readonly character: Character }
  | { readonly ok: false; readonly reason: string };

/**
 * Spends experience on one option. The option is looked up again here rather than trusted from the page, so a stale
 * button cannot buy something the character cannot afford.
 */
export const applyAdvancement = (
  character: Character,
  choice: AdvancementChoice,
): AdvancementResult => {
  const option = advancementOptions(character).find(
    (entry) => entry.kind === choice.kind && entry.id === choice.id,
  );
  if (!option)
    return {
      ok: false,
      reason: "That is not something this character can learn.",
    };
  if (option.blocked !== "") return { ok: false, reason: option.blocked };
  if (!option.affordable)
    return { ok: false, reason: `Needs ${String(option.cost)} XP.` };

  const xp = characterXp(character) - option.cost;
  if (choice.kind === "characteristic") {
    return {
      ok: true,
      character: {
        ...character,
        xp,
        characteristics: {
          ...character.characteristics,
          [choice.id]: character.characteristics[choice.id] + 1,
        },
      },
    };
  }
  if (choice.kind === "skill") {
    const bought = character.skills[choice.id] ?? 0;
    return {
      ok: true,
      character: {
        ...character,
        xp,
        skills: { ...character.skills, [choice.id]: bought + 1 },
      },
    };
  }
  if (edgeById(choice.id) === undefined)
    return { ok: false, reason: "That edge does not exist." };
  return {
    ok: true,
    character: { ...character, xp, edges: [...edgesOf(character), choice.id] },
  };
};

/** Experience is never negative on the record, whatever a table writes down. */
export const awardXp = (character: Character, xp: number): Character => ({
  ...character,
  xp: Math.max(0, characterXp(character) + Math.max(0, Math.round(xp))),
});

export interface RankProgress {
  readonly rank: Rank;
  readonly next: Rank | undefined;
  /** Experience beyond the current rank's threshold. */
  readonly into: number;
  /** Experience the next rank needs, in total; undefined at the top of the ladder. */
  readonly needed: number | undefined;
}

export const rankProgress = (character: Character): RankProgress => {
  const xp = characterXp(character);
  const rank = rankForXp(xp);
  const next = nextRank(xp);
  return {
    rank,
    next,
    into: xp - rank.xp,
    needed: next === undefined ? undefined : next.xp - rank.xp,
  };
};
