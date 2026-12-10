import { describe, expect, it } from "vitest";
import { CATEGORY_LABELS, LORE, loreById, loreIn } from "./lore";

describe("the codex", () => {
  it("gives every entry a unique id, a summary and its chapters", () => {
    const ids = LORE.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const entry of LORE) {
      expect(entry.summary.length).toBeGreaterThan(40);
      expect(entry.chapters.length).toBeGreaterThan(0);
      expect(CATEGORY_LABELS[entry.category]).toBeDefined();
    }
  });

  it("covers the categories a table asks for", () => {
    const categories = new Set(LORE.map((entry) => entry.category));
    expect(categories.has("polity")).toBe(true);
    expect(categories.has("world")).toBe(true);
    expect(categories.has("house")).toBe(true);
    expect(categories.has("honour")).toBe(true);
    expect(categories.has("ship")).toBe(true);
  });

  it("keeps the facts the capture gives", () => {
    expect(loreById("senate")?.summary).toContain("elects the emperor");
    expect(loreById("fjellner")?.summary).toContain("Kirske");
    expect(loreById("vidako")?.summary).toContain("Snarl");
    expect(loreById("black-queens-revenge")?.summary).toContain("15,000");
    expect(loreById("shamballa")?.summary).toContain("Singularity");
    expect(loreById("naxir-swarm")?.summary).toContain("Four systems");
    expect(loreById("sabran-solaris")?.summary).toContain("Altair Janus Solaris");
    expect(loreById("luna-yards")?.summary).toContain("three space elevators");
    expect(loreById("star-kite")?.summary).toContain("graphene muscles");
    expect(loreById("jendai")?.summary).toContain("2301");
    expect(loreById("ithax")?.summary).toContain("forty-five tons");
    expect(loreById("ithax")?.chapters).toContain(147);
    expect(loreById("beck-bioscience")?.summary).toContain("Elysium City");
    expect(loreById("erinyes-tournament")?.summary).toContain("sixty-four");
    expect(loreById("erinyes-tournament")?.chapters).toContain(147);
  });

  it("filters by category without dropping the rest", () => {
    const worlds = loreIn("world");
    expect(worlds.length).toBeGreaterThan(2);
    expect(worlds.every((entry) => entry.category === "world")).toBe(true);
  });
});
