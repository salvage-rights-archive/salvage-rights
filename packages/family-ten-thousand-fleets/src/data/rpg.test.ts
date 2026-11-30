import { describe, expect, it } from "vitest";
import {
  BACKGROUNDS,
  blankCharacter,
  CHARACTERISTICS,
  characteristicBase,
  characteristicPointsSpent,
  characterSummary,
  createCharacter,
  derivedStats,
  HUMAN_BASELINE,
  MAX_START_CHARACTERISTIC,
  RACE_MODIFIERS,
  racialEdges,
  rollSkill,
  skillPointsSpent,
  skillRating,
  skillTargetNumber,
  startingSkillPoints,
  validateCharacter,
} from "./rpg";
import { PILOT_RACES } from "./pilots";

describe("human baseline", () => {
  it("is 3 in all six characteristics", () => {
    expect(Object.keys(HUMAN_BASELINE)).toHaveLength(6);
    for (const { id } of CHARACTERISTICS) expect(HUMAN_BASELINE[id]).toBe(3);
  });

  it("gives a human 12 wounds, composure 10, initiative 6, move 6 and defence 11", () => {
    const derived = derivedStats(blankCharacter("c1"));
    expect(derived).toEqual({
      wounds: 12,
      composure: 10,
      initiative: 6,
      move: 6,
      defence: 11,
      load: 30,
    });
  });

  it("gives humans one more skill point than the specialists", () => {
    expect(startingSkillPoints("human")).toBeGreaterThan(
      startingSkillPoints("torean"),
    );
  });
});

describe("race modifiers", () => {
  it("covers every people the setting names", () => {
    expect(Object.keys(RACE_MODIFIERS).sort()).toEqual(
      PILOT_RACES.map((race) => race.id).sort(),
    );
  });

  it("makes Toreans quick and light, Alu'kan strong and slow, LeShaii aware", () => {
    const torean = characteristicBase("torean");
    expect(torean.agility).toBe(5);
    expect(torean.fitness).toBe(2);

    const alukan = characteristicBase("alukan");
    expect(alukan.fitness).toBe(5);
    expect(alukan.agility).toBe(2);

    const leshii = characteristicBase("leshii");
    expect(leshii.perception).toBe(4);
    expect(leshii.presence).toBe(4);
    expect(leshii.fitness).toBe(2);
  });

  it("keeps every racial base inside the starting range", () => {
    for (const { id } of PILOT_RACES) {
      const base = characteristicBase(id);
      for (const { id: characteristic } of CHARACTERISTICS) {
        expect(base[characteristic]).toBeGreaterThanOrEqual(1);
        expect(base[characteristic]).toBeLessThanOrEqual(
          MAX_START_CHARACTERISTIC,
        );
      }
    }
  });

  it("gives a LeShaii a psi figure and everyone else none", () => {
    // Presence 4 + Resolve 3.
    const leshii = createCharacter({
      name: "A",
      raceId: "leshii",
      backgroundId: "cadet",
    });
    expect(derivedStats(leshii).psi).toBe(7);
    const alukan = createCharacter({
      name: "B",
      raceId: "alukan",
      backgroundId: "cadet",
    });
    expect(derivedStats(alukan).psi).toBeUndefined();
  });
});

describe("creation", () => {
  it("counts points above the racial base, not the base itself", () => {
    const human = createCharacter({
      name: "A",
      raceId: "human",
      backgroundId: "cadet",
    });
    expect(characteristicPointsSpent(human)).toBe(0);
    const bought = createCharacter({
      name: "A",
      raceId: "torean",
      backgroundId: "cadet",
      characteristics: { agility: 6 },
    });
    expect(characteristicPointsSpent(bought)).toBe(1);
    expect(
      characteristicPointsSpent(
        createCharacter({
          name: "B",
          raceId: "human",
          backgroundId: "cadet",
          characteristics: { fitness: 5 },
        }),
      ),
    ).toBe(2);
  });

  it("adds the background's skill level without charging a point for it", () => {
    const character = createCharacter({
      name: "A",
      raceId: "human",
      backgroundId: "marine",
      skills: { shooting: 1 },
    });
    expect(skillRating(character, "shooting")).toBe(2);
    expect(skillPointsSpent(character)).toBe(1);
  });

  it("reports overspending but still builds the record", () => {
    const over = createCharacter({
      name: "A",
      raceId: "human",
      backgroundId: "cadet",
      characteristics: { fitness: 6, agility: 5 },
    });
    const codes = validateCharacter(over).map((finding) => finding.code);
    expect(codes).toContain("points");
    expect(over.characteristics.fitness).toBe(6);
  });

  it("reports a characteristic below the racial base and a skill above the starting cap", () => {
    const character = createCharacter({
      name: "A",
      raceId: "alukan",
      backgroundId: "cadet",
      characteristics: { agility: 1 },
      skills: { pilot: 3 },
    });
    const codes = validateCharacter(character).map((finding) => finding.code);
    expect(codes).toContain("characteristic");
    expect(codes).toContain("skill");
  });

  it("keeps every background pointing at a real skill", () => {
    for (const background of BACKGROUNDS)
      expect(
        skillRating(blankCharacter("c1"), background.skillId),
      ).toBeGreaterThanOrEqual(0);
  });
});

describe("checks", () => {
  it("rolls 2D6 + characteristic + skill against 8 + difficulty", () => {
    const character = createCharacter({
      name: "A",
      raceId: "human",
      backgroundId: "cadet",
      skills: { athletics: 1 },
    });
    // 8 + 0 − Fitness 3 − Athletics 1 = 4.
    expect(skillTargetNumber(character, "athletics")).toBe(4);
    expect(skillTargetNumber(character, "athletics", 4)).toBe(8);
    // Clamped, never easier than 2.
    expect(
      skillTargetNumber(
        {
          ...character,
          characteristics: { ...character.characteristics, fitness: 6 },
        },
        "athletics",
      ),
    ).toBe(2);
  });

  it("uses the shared 2D6 check, so a natural 12 always succeeds", () => {
    const character = createCharacter({
      name: "A",
      raceId: "human",
      backgroundId: "cadet",
    });
    const result = rollSkill(character, "tech", 6, () => 0.99);
    expect(result.success).toBe(true);
    expect(result.die).toBe(12);
  });
});

describe("record", () => {
  it("prints the people, background, characteristics and derived figures", () => {
    const lines = characterSummary(
      createCharacter({ name: "Vee", raceId: "torean", backgroundId: "cadet" }),
    );
    expect(lines[0]).toBe("Vee — Torean");
    expect(lines[1]).toBe("Background: Academy cadet");
    expect(lines.join(" ")).toContain("Agility 5");
    expect(lines.join(" ")).toContain("Wounds 10");
  });

  it("carries the racial edges as proposals", () => {
    const edges = racialEdges("torean");
    expect(edges.length).toBeGreaterThan(0);
    expect(edges.join(" ")).toContain("proposal");
  });
});
