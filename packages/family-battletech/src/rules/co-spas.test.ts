import { describe, expect, it } from "vitest";
import type { PilotSpa } from "../data/co-spas";
import { checkPilotSpas, isPilotSpas, readPilotSpas, skillRatingOf, spaLabel, spaLimitOf, spaPointsOf, spasFor } from "./co-spas";

const check = (spas: PilotSpa[], gunnery = 3, piloting = 4, unit: Parameters<typeof checkPilotSpas>[0]["unit"] = "mech") => checkPilotSpas({ spas, gunnery, piloting, unit });
const messages = (spas: PilotSpa[], gunnery?: number, piloting?: number, unit?: Parameters<typeof checkPilotSpas>[0]["unit"]) => check(spas, gunnery, piloting, unit).map((f) => f.message);

describe("Skill Rating of a pilot", () => {
  it("averages Gunnery and Piloting and rounds half-down (CO p. 34)", () => {
    expect(skillRatingOf(4, 5)).toBe("Regular"); // 4.5 -> 4
    expect(skillRatingOf(3, 4)).toBe("Veteran"); // 3.5 -> 3
    expect(skillRatingOf(5, 6)).toBe("Green"); // 5.5 -> 5
    expect(skillRatingOf(2, 2)).toBe("Elite");
    expect(skillRatingOf(1, 1)).toBe("Heroic");
    expect(skillRatingOf(0, 0)).toBe("Legendary");
    expect(skillRatingOf(8, 8)).toBe("Wet Behind the Ears");
    expect(skillRatingOf(6, 6)).toBe("Very Green");
  });

  it("allows what p. 71 allows", () => {
    expect(spaLimitOf("Green")).toEqual({ count: 0, points: 0 });
    expect(spaLimitOf("Regular")).toEqual({ count: 1, points: 2 });
    expect(spaLimitOf("Elite")).toEqual({ count: 2, points: 4 });
    expect(spaLimitOf("Legendary")).toEqual({ count: 3, points: 6 });
  });
});

describe("checkPilotSpas", () => {
  it("is quiet for none, and for a Veteran with two abilities within 4 points", () => {
    expect(check([])).toEqual([]);
    expect(check([{ id: "dodge" }, { id: "melee-master" }])).toEqual([]);
  });

  it("warns, with the ability's page, when a unit type cannot take it", () => {
    const found = check([{ id: "zweihander" }], 3, 4, "vehicle");
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({ level: "warning", cite: { book: "Campaign Operations", page: 82 } });
    expect(messages([{ id: "ground-hugger" }], 3, 4, "mech")[0]).toMatch(/not for this type of unit/);
  });

  it("warns when a Regular pilot has two, or more than 2 points", () => {
    expect(messages([{ id: "dodge" }, { id: "iron-will" }], 4, 5).join(" ")).toMatch(/up to 1 different ability; this one has 2/);
    expect(messages([{ id: "sniper" }], 4, 5).join(" ")).toMatch(/up to 2 points of abilities; this one has 3 points/);
  });

  it("says a Green pilot should have none", () => {
    expect(messages([{ id: "iron-will" }], 5, 6)[0]).toMatch(/should have no special pilot abilities/);
  });

  it("counts Lucky by the point, and a Terrain Master specialty as its own ability", () => {
    expect(spaPointsOf([{ id: "lucky", points: 3 }, { id: "hopper" }])).toBe(4);
    expect(spaPointsOf([{ id: "terrain-master-frogman" }, { id: "terrain-master-drag-racer" }])).toBe(4);
    expect(check([{ id: "lucky", points: 3 }, { id: "hopper" }])).toEqual([]);
    expect(messages([{ id: "lucky", points: 4 }, { id: "sniper" }])[0]).toMatch(/up to 4 points of abilities; this one has 7/);
    expect(messages([{ id: "lucky" }])[0]).toMatch(/set how many/);
  });

  it("reports an exclusive pair once", () => {
    const found = messages([{ id: "slugger" }, { id: "zweihander" }]);
    expect(found).toHaveLength(1);
    expect(found[0]).toBe("Slugger cannot be combined with Zweihander.");
    expect(messages([{ id: "cluster-hitter" }, { id: "sandblaster", choice: "LRM" }])[0]).toMatch(/Cluster Hitter cannot be combined with Sandblaster/);
    expect(messages([{ id: "oblique-attacker" }, { id: "cluster-hitter" }])[0]).toMatch(/Cluster Hitter cannot be combined with Oblique Attacker/);
  });

  it("asks for the choice an ability needs", () => {
    expect(messages([{ id: "weapon-specialist" }], 3, 3, "mech").join(" ")).toMatch(/needs a choice/);
    expect(check([{ id: "weapon-specialist", choice: "Medium laser" }], 3, 3)).toEqual([]);
  });

  it("flags a repeat, and keeps what it does not know as a note, never an error", () => {
    expect(messages([{ id: "dodge" }, { id: "dodge" }]).join(" ")).toMatch(/listed more than once/);
    const found = check([{ id: "from-a-later-version" }]);
    expect(found).toHaveLength(1);
    expect(found[0]?.level).toBe("note");
  });
});

describe("pilot ability helpers", () => {
  it("labels with the choice or the points", () => {
    expect(spaLabel({ id: "weapon-specialist", choice: "ER Large Laser" })).toBe("Weapon Specialist (ER Large Laser)");
    expect(spaLabel({ id: "lucky", points: 2 })).toBe("Lucky (2)");
    expect(spaLabel({ id: "dodge" })).toBe("Dodge");
    expect(spaLabel({ id: "mystery" })).toBe("mystery");
  });

  it("offers a 'Mech the abilities the book gives its type", () => {
    const ids = spasFor("mech").map((s) => s.id);
    expect(ids).toContain("zweihander");
    expect(ids).toContain("terrain-master-frogman");
    expect(ids).not.toContain("cross-country");
    expect(ids).not.toContain("foot-cavalry");
  });

  it("reads a stored list leniently", () => {
    expect(isPilotSpas(undefined)).toBe(true);
    expect(isPilotSpas([{ id: "dodge" }, { id: "lucky", points: 2 }])).toBe(true);
    expect(isPilotSpas([{ id: 3 }])).toBe(false);
    expect(readPilotSpas([{ id: "dodge" }, { id: 3 }, "x", null, { id: "lucky", points: "2" }, { id: "hot-dog", choice: "x" }])).toEqual([{ id: "dodge" }, { id: "hot-dog", choice: "x" }]);
    expect(readPilotSpas("nope")).toEqual([]);
  });
});
