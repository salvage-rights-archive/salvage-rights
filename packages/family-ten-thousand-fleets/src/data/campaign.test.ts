import { describe, expect, it } from "vitest";
import { ARCS, NPCS, missionById, missionsOf } from "./campaign";
import { LIFEFORMS } from "./bestiary";
import { DIFFICULTIES, SKILLS } from "./rpg";

const scenes = ARCS.flatMap((arc) =>
  arc.missions.flatMap((mission) => mission.scenes),
);

describe("the campaign data", () => {
  it("holds three arcs and ten missions", () => {
    expect(ARCS).toHaveLength(3);
    expect(ARCS.reduce((sum, arc) => sum + arc.missions.length, 0)).toBe(10);
  });

  it("gives every arc and mission a unique id", () => {
    const arcIds = ARCS.map((arc) => arc.id);
    expect(new Set(arcIds).size).toBe(arcIds.length);
    const missionIds = ARCS.flatMap((arc) =>
      arc.missions.map((mission) => mission.id),
    );
    expect(new Set(missionIds).size).toBe(missionIds.length);
  });

  it("gives every scene a unique id across the whole campaign", () => {
    const ids = scenes.map((scene) => scene.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("gives every test scene approaches that exist and a real difficulty", () => {
    const skillIds = new Set(SKILLS.map((skill) => skill.id));
    const difficulties = new Set(
      DIFFICULTIES.map((difficulty) => difficulty.id),
    );
    for (const scene of scenes) {
      if (scene.kind === "story") {
        expect(scene.test).toBeUndefined();
        expect(scene.fight).toBeUndefined();
        expect(scene.narrative.length).toBeGreaterThan(20);
        continue;
      }
      if (scene.kind === "fight") {
        const fight = scene.fight;
        expect(fight).toBeDefined();
        if (fight === undefined) continue;
        expect(fight.enemies.length).toBeGreaterThan(0);
        for (const enemy of fight.enemies) {
          expect(LIFEFORMS.some((form) => form.id === enemy.lifeId)).toBe(true);
          expect(enemy.count).toBeGreaterThan(0);
        }
        for (const outcome of [fight.success, fight.failure]) {
          expect(outcome.xp).toBeGreaterThan(0);
          expect(outcome.text.length).toBeGreaterThan(10);
        }
        continue;
      }
      const spec = scene.test;
      expect(spec).toBeDefined();
      if (spec === undefined) continue;
      expect(spec.skills.length).toBeGreaterThan(0);
      for (const skill of spec.skills) expect(skillIds.has(skill)).toBe(true);
      expect(difficulties.has(spec.difficulty)).toBe(true);
      expect(spec.prompt.length).toBeGreaterThan(10);
      for (const outcome of [spec.success, spec.failure]) {
        expect(outcome.xp).toBeGreaterThan(0);
        expect(outcome.text.length).toBeGreaterThan(10);
      }
    }
  });

  it("names only characters that exist", () => {
    const npcIds = new Set(NPCS.map((npc) => npc.id));
    for (const scene of scenes) {
      for (const id of scene.npcs ?? []) expect(npcIds.has(id)).toBe(true);
    }
  });

  it("pays a mission for finishing it, and every mission has a brief", () => {
    for (const arc of ARCS) {
      for (const mission of arc.missions) {
        expect(mission.rewardXp).toBeGreaterThan(0);
        expect(mission.brief.length).toBeGreaterThan(20);
        expect(mission.scenes.length).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it("opens every arc with a story beat, so a table starts on narration rather than a die", () => {
    for (const arc of ARCS) {
      const first = missionsOf(arc.id)[0]?.scenes[0];
      expect(first?.kind).toBe("story");
    }
  });

  it("keeps the ending beats inside the arc they finish", () => {
    expect(missionById("hard-burn", "first-sortie")?.scenes.at(-1)?.kind).toBe(
      "story",
    );
    expect(
      missionById("sins-of-emperors", "before-the-throne")?.scenes.at(-1)
        ?.title,
    ).toBe("The empty throne");
  });
});
