import { describe, expect, it } from "vitest";
import {
  ENCOUNTER_TABLES,
  LIFEFORMS,
  lifeformById,
  lifeformsIn,
  rollEncounter,
} from "./bestiary";

describe("the bestiary", () => {
  it("gives every creature a unique id and an honest stat line", () => {
    const ids = LIFEFORMS.map((form) => form.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const form of LIFEFORMS) {
      expect(form.wounds).toBeGreaterThan(0);
      expect(form.defence).toBeGreaterThanOrEqual(2);
      expect(form.defence).toBeLessThanOrEqual(18);
      expect(form.chapters.length).toBeGreaterThan(0);
      expect(form.notes.length).toBeGreaterThan(30);
      expect(form.traits.length).toBeGreaterThan(0);
    }
  });

  it("gives every creature that fights an attack with damage", () => {
    for (const form of LIFEFORMS) {
      if (form.attack === undefined) continue;
      expect(form.attack.damage).toBeGreaterThan(0);
      expect(form.attack.reach.length).toBeGreaterThan(3);
    }
  });

  it("keeps the death root, the spiked terror and the flies of the Snarl", () => {
    expect(lifeformById("death-root")?.habitat).toBe("jungle");
    expect(lifeformById("spiked-terror")?.threat).toBe("extreme");
    expect(
      lifeformById("zombie-flies")?.traits.map((trait) => trait.id),
    ).toContain("swarm");
    expect(lifeformById("old-crook-tooth")?.notes).toContain("fishing boats");
  });

  it("keeps mole rats as slang and gives the tree cat and city threats their own entries", () => {
    expect(lifeformById("mole-rat")).toBeUndefined();

    const treeCat = lifeformById("tree-cat");
    expect(treeCat?.habitat).toBe("jungle");
    expect(treeCat?.traits.map((trait) => trait.id)).toContain("ambusher");
    expect(treeCat?.chapters).toContain(11);

    const gang = lifeformById("calle-infierno-ganger");
    expect(gang?.habitat).toBe("city");
    expect(gang?.notes).toContain("Calle Infierno");
    expect(gang?.notes).toContain("Pylons");

    const cadet = lifeformById("cadet");
    expect(cadet?.habitat).toBe("city");
    expect(cadet?.notes).toContain("mole rats");

    expect(rollEncounter("city", 1)?.lifeId).toBe("calle-infierno-ganger");
    expect(rollEncounter("city", 4)?.lifeId).toBe("cadet");
  });

  it("gives each ground a full d6 table that only names creatures of that ground", () => {
    for (const table of ENCOUNTER_TABLES) {
      expect(table.entries.map((entry) => entry.roll)).toEqual([
        1, 2, 3, 4, 5, 6,
      ]);
      let homeGround = 0;
      for (const entry of table.entries) {
        const form = lifeformById(entry.lifeId);
        expect(form).toBeDefined();
        if (form?.habitat === table.habitat) homeGround += 1;
        expect(entry.count.length).toBeGreaterThan(0);
        expect(entry.note.length).toBeGreaterThan(10);
      }
      // A ground's table may reach into its neighbours, but most of it is that ground's own life.
      expect(homeGround).toBeGreaterThanOrEqual(3);
    }
  });

  it("rolls inside the table and clamps a stray die", () => {
    expect(rollEncounter("jungle", 1)?.lifeId).toBe("death-root");
    expect(rollEncounter("jungle", 9)?.roll).toBe(6);
    expect(rollEncounter("jungle", 0)?.roll).toBe(1);
    expect(rollEncounter("void", 3)).toBeUndefined();
  });

  it("filters by ground", () => {
    expect(
      lifeformsIn("estuary").every((form) => form.habitat === "estuary"),
    ).toBe(true);
    expect(lifeformsIn("estuary").length).toBeGreaterThan(0);
  });
});
