import { describe, expect, it } from "vitest";
import { AS_SPAS } from "./as-abilities";
import { CO_AIRBORNE, CO_EDGES, CO_SPAS, CO_SPA_LIMITS, CO_UNITS, coSpaById } from "./co-spas";

// The costs and page references of the SPA tables (Campaign Operations pp. 251-252), read from the page images, with errata v5.0
// applied: Iron Will 1 (printed 2) and Drag Racer 1 (printed 3).
const TABLE: Record<string, [cost: number | [number, number], page: number]> = {
  "animal-mimicry": [2, 72],
  antagonizer: [3, 73],
  "blood-stalker": [2, 73],
  "cluster-hitter": [2, 73],
  "combat-intuition": [3, 73],
  "cross-country": [2, 73],
  demoralizer: [3, 74],
  dodge: [2, 74],
  "eagles-eyes": [2, 74],
  "environmental-specialist": [2, 74],
  "fist-fire": [2, 75],
  "forward-observer": [1, 75],
  "heavy-lifter": [1, 76],
  hopper: [1, 76],
  "hot-dog": [2, 76],
  "human-tro": [1, 76],
  "iron-will": [1, 76],
  "jumping-jack": [2, 76],
  lucky: [[1, 4], 77],
  "maneuvering-ace": [2, 77],
  marksman: [2, 77],
  "melee-master": [2, 77],
  "melee-specialist": [1, 77],
  "multi-tasker": [2, 78],
  "natural-grace": [3, 78],
  "oblique-artilleryman": [1, 78],
  "oblique-attacker": [1, 78],
  "range-master": [2, 78],
  sandblaster: [2, 79],
  sharpshooter: [4, 79],
  slugger: [1, 80],
  sniper: [3, 80],
  "speed-demon": [2, 80],
  "stand-aside": [1, 80],
  "street-fighter": [2, 80],
  swordsman: [2, 80],
  "tactical-genius": [3, 80],
  "terrain-master-drag-racer": [1, 81],
  "terrain-master-forest-ranger": [3, 81],
  "terrain-master-frogman": [3, 81],
  "terrain-master-mountaineer": [3, 81],
  "terrain-master-nightwalker": [3, 81],
  "terrain-master-swamp-beast": [3, 81],
  "weapon-specialist": [3, 82],
  zweihander: [2, 82],
  "dust-off": [2, 74],
  "golden-goose": [3, 75],
  "ground-hugger": [2, 75],
  "ride-the-wash": [4, 79],
  "shaky-stick": [2, 79],
  "wind-walker": [2, 82],
  "foot-cavalry": [1, 75],
  "heavy-horse": [2, 75],
  "light-horseman": [2, 76],
  "urban-guerrilla": [1, 82],
};

describe("Campaign Operations special pilot abilities", () => {
  it("holds every ability of the tables, no more", () => {
    expect(CO_SPAS.map((s) => s.id).sort()).toEqual(Object.keys(TABLE).sort());
    expect(CO_SPAS).toHaveLength(55);
    expect(new Set(CO_SPAS.map((s) => s.id)).size).toBe(CO_SPAS.length);
  });

  it("gives each its page, cost, unit types and a description", () => {
    for (const spa of CO_SPAS) {
      const [cost, page] = TABLE[spa.id] ?? [];
      expect(spa.cost, spa.id).toEqual(cost);
      expect(spa.page, spa.id).toBe(page);
      expect(spa.units.length, spa.id).toBeGreaterThan(0);
      for (const unit of spa.units) expect(CO_UNITS, spa.id).toContain(unit);
      expect(spa.summary.length, spa.id).toBeGreaterThan(10);
      expect(spa.name.length).toBeGreaterThan(2);
    }
  });

  it("applies errata v5.0", () => {
    expect(coSpaById("iron-will")?.cost).toBe(1);
    expect(coSpaById("terrain-master-drag-racer")?.cost).toBe(1);
    expect(coSpaById("terrain-master-frogman")?.cost).toBe(3);
    expect(coSpaById("sandblaster")?.units).not.toContain("aerospace");
    expect(coSpaById("sandblaster")?.units).toContain("mech");
    expect(coSpaById("tactical-genius")?.errata).toMatch(/two turns/);
  });

  it("states the exclusive pairs from both sides, and every partner exists", () => {
    for (const spa of CO_SPAS) {
      for (const other of spa.excludes ?? []) {
        const partner = coSpaById(other);
        expect(partner, `${spa.id} excludes ${other}`).toBeDefined();
        expect(partner?.excludes, `${other} should name ${spa.id}`).toContain(spa.id);
      }
    }
    expect(coSpaById("slugger")?.excludes).toEqual(["zweihander"]);
    expect(coSpaById("cluster-hitter")?.excludes).toEqual(["oblique-attacker", "sandblaster"]);
  });

  it("names the choice an ability needs", () => {
    expect(coSpaById("weapon-specialist")?.choice?.kind).toBe("weapon");
    expect(coSpaById("range-master")?.choice?.options).toEqual(["Medium", "Long", "Extreme"]);
    expect(coSpaById("lucky")?.choice?.kind).toBe("points");
    expect(coSpaById("sandblaster")?.choice?.kind).toBe("cluster-weapon");
    expect(coSpaById("human-tro")?.choice?.kind).toBe("unit-type");
  });

  it("keeps unit limits in line with the book's lists", () => {
    expect(coSpaById("zweihander")?.units).toEqual(["mech"]);
    expect(coSpaById("maneuvering-ace")?.units).not.toContain("infantry");
    for (const id of ["dust-off", "golden-goose", "ground-hugger", "ride-the-wash", "shaky-stick", "wind-walker"]) {
      for (const unit of coSpaById(id)?.units ?? []) expect(CO_AIRBORNE, id).toContain(unit);
    }
    expect(coSpaById("ride-the-wash")?.units).not.toContain("airship");
    expect(coSpaById("terrain-master-forest-ranger")?.units).not.toContain("vtol");
  });

  it("records the numbers an ability changes", () => {
    const blood = coSpaById("blood-stalker")?.effects;
    expect(blood).toContainEqual(expect.objectContaining({ stat: "to-hit", delta: -1 }));
    expect(blood).toContainEqual(expect.objectContaining({ stat: "to-hit", delta: 2 }));
    expect(coSpaById("sandblaster")?.effects.map((x) => x.delta)).toEqual([4, 3, 2]);
    expect(coSpaById("weapon-specialist")?.effects[0]).toMatchObject({ stat: "to-hit", delta: -2 });
    expect(coSpaById("speed-demon")?.effects.map((x) => x.delta)).toEqual([1, 2]);
  });

  it("limits a pilot by Skill Rating as the book does", () => {
    expect(CO_SPA_LIMITS.map((l) => [l.ratings.join("/"), l.count, l.points])).toEqual([
      ["Wet Behind the Ears/Very Green/Green", 0, 0],
      ["Regular", 1, 2],
      ["Veteran/Elite", 2, 4],
      ["Heroic/Legendary", 3, 6],
    ]);
  });

  it("prints no edges: the book has none", () => {
    expect(CO_EDGES).toHaveLength(0);
  });

  it("shares an id with an Alpha Strike ability only where it is the same ability by name, and keeps the games apart", () => {
    const as = new Map(AS_SPAS.map((s) => [s.id, s]));
    for (const spa of CO_SPAS) {
      const twin = as.get(spa.id);
      expect(Boolean(spa.alphaStrike), spa.id).toBe(twin !== undefined);
      if (twin) expect(twin.name.replace(/[^a-z]/gi, "").toLowerCase(), spa.id).toBe(spa.name.replace(/[^a-z]/gi, "").toLowerCase());
    }
    // The costs differ in places (Animal Mimicry 3 in Alpha Strike, 2 here); neither table is read from the other.
    expect(as.get("animal-mimicry")?.cost).toBe(3);
    expect(coSpaById("animal-mimicry")?.cost).toBe(2);
  });

  it("Urban Guerrilla makes the squad harder to hit: the book's –1 roll modifier is +1 to the attacker's target number (p. 82)", () => {
    const toHit = coSpaById("urban-guerrilla")?.effects?.filter((x) => x.stat === "to-hit") ?? [];
    expect(toHit.map((x) => x.delta)).toEqual([1]);
  });
});
