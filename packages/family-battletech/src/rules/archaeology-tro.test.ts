// Archaeology-TRO: the fan-made equipment recovered from dead sites, at Fan-made (custom) or Unlimited (highest level),
// with the site provenance kept for the Fan TRO page.
import { beforeAll, describe, expect, it } from "vitest";
import { ARMOR } from "../data/chassis";
import { ARCHAEOLOGY_EQUIPMENT, ARCHAEOLOGY_SAMPSON_CREDIT, ARCHAEOLOGY_SITES } from "../data/archaeology-tro";
import { SAMPSON_DATES, SAMPSON_DIGEST, SAMPSON_INDEX } from "../data/archaeology-sampson";
import type { SampsonDigest } from "../data/archaeology-sampson";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { readDigest } from "./testdata/read-digest";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

describe("Archaeology-TRO equipment", () => {
  it("has the 22 catalog rows from the page's 19 terms and the 3 ammunition bins, all Fan-made except the Ultra PPC at Unlimited", () => {
    const rows = ARCHAEOLOGY_EQUIPMENT.flatMap((group) => group.items.map((item) => ({ ...group.defaults, ...item })));
    expect(rows).toHaveLength(22);
    const byLevel = rows.filter((row) => row.rulesLevel === "unlimited").map((row) => row.id);
    expect(byLevel).toEqual(["ultra-ppc-is"]);
    expect(rows.filter((row) => row.rulesLevel === "fan-made")).toHaveLength(21);
    const ultra = catalog.byId("ultra-ppc-is");
    expect(ultra).toMatchObject({ rulesLevel: "unlimited", damage: "50/20", heat: 25, range: [0, 10, 30, 75], tons: 12, slots: 12 });
  });

  it("carries Sampson's own Heavy Flamer as printed, apart from the canon Heavy Flamer it shares a name with", () => {
    expect(catalog.byId("sampson-heavy-flamer-is")).toMatchObject({ name: "Sampson Heavy Flamer", tons: 9, slots: 4, heat: 16, damage: "10", range: [0, 4, 8, 12], rulesLevel: "fan-made" });
    expect(catalog.byId("sampson-heavy-flamer-is")?.printedNote).toContain("10 damage and gains 7 heat");
    expect(catalog.byId("heavy-flamer-is")).toMatchObject({ name: "Heavy Flamer", tons: 1.5, slots: 1 });
  });

  it("gives each grenade its damage by distance and the page's whole rules: fuses, carrying inside or outside, and the scatter", () => {
    const notes = ["mini-grenade-is", "mech-grenade-is", "demolition-charge-is"].map((id) => catalog.byId(id)?.printedNote ?? "");
    expect(notes[0]).toContain("10 damage in the hex where it lands, 5 one hex away");
    expect(notes[1]).toContain("20 damage in the hex where it lands, 10 one hex away");
    expect(notes[2]).toContain("40 damage in the hex where it lands, 20 one hex away, 10 two hexes away");
    for (const note of notes) {
      expect(note).toContain("timer");
      expect(note).toContain("proximity");
      expect(note).toContain("the first ton is free");
      // CASE fails only for grenades carried outside: the sentence about CASE is the outside one.
      expect(note).toMatch(/Carried outside[^.]*CASE does not protect/);
      expect(note).toContain("one slot a ton is ours");
    }
    expect(catalog.byId("mini-grenade-is")?.type).toBe("DB, AE");
  });

  it("uses the archived table's weights for the EMP cannons and splits the Mech Buster into its two models", () => {
    expect(["small-emp-cannon-is", "medium-emp-cannon-is", "large-emp-cannon-is"].map((id) => catalog.byId(id)?.tons)).toEqual([2, 6, 8]);
    expect(["mech-buster-light-is", "mech-buster-heavy-is"].map((id) => [catalog.byId(id)?.tons, catalog.byId(id)?.damage, catalog.byId(id)?.range])).toEqual([
      [9, "15", [1, 2, 6, 18]],
      [15, "30", [2, 3, 8, 22]],
    ]);
    expect([catalog.byId("ammo-mech-buster-light-is")?.shotsPerTon, catalog.byId("ammo-mech-buster-heavy-is")?.shotsPerTon]).toEqual([5, 3]);
  });

  it("keeps each site's provenance and maps the Human Sphere armor names to existing armor types", () => {
    expect(ARCHAEOLOGY_SITES.map((site) => [site.id, site.originalUrl.length > 0, site.archiveUrl.length > 0, site.postedBy.length > 0, site.rights.length > 0])).toEqual([
      ["sampson", true, true, true, true],
      ["pryderock", true, true, true, true],
    ]);
    const sampson = ARCHAEOLOGY_SITES.find((site) => site.id === "sampson");
    expect(sampson?.itemIds).toHaveLength(22);
    for (const id of sampson?.itemIds ?? []) expect(catalog.byId(id), id).toBeDefined();
    expect(sampson?.rights).toContain("The owner rules that sharing is clearly intended");
    expect(sampson?.rights).not.toContain("not granted");
    const pryde = ARCHAEOLOGY_SITES.find((site) => site.id === "pryderock");
    expect(pryde?.armor?.map((armor) => [armor.sourceName, armor.catalogId, ARMOR.types[armor.catalogId]?.name])).toEqual([
      ["Blazer Armor", "reactive", "Reactive"],
      ["Glazed Armor", "laser-reflective", "Laser-Reflective"],
    ]);
  });
});

describe("Sampson Mechanized Industries, the whole site", async () => {
  const { pages: SAMPSON_PAGES, designs: SAMPSON_DESIGNS, history: SAMPSON_HISTORY, philosophy: SAMPSON_PHILOSOPHY } = await readDigest<SampsonDigest>(SAMPSON_DIGEST);

  it("has the same designs and dates in the app's index as in the digest", () => {
    expect(SAMPSON_INDEX).toEqual(SAMPSON_DESIGNS.map(({ id, page, by }) => ({ id, page, by })));
    expect(SAMPSON_DATES).toEqual(Object.fromEntries(SAMPSON_PAGES.map((page) => [page.file, page.printedWhen === undefined ? [page.archivedWhen] : [page.archivedWhen, page.printedWhen]])));
  });

  it("links the original and an archive capture of every page", () => {
    expect(SAMPSON_PAGES).toHaveLength(36);
    for (const page of SAMPSON_PAGES) {
      expect(page.originalUrl, page.file).toBe(`http://infoweb.magi.com/~chopla/nicholas/${page.file}`);
      expect(page.archiveUrl, page.file).toMatch(/^https:\/\/web\.archive\.org\/web\/(19|20)\d{12}\/http:\/\/infoweb\.magi\.com\/~chopla\/nicholas\//);
      expect(page.archiveUrl.endsWith(page.file), page.file).toBe(true);
    }
    expect(new Set(SAMPSON_PAGES.map((page) => page.file)).size).toBe(36);
  });

  it("holds all 28 catalogue links, the Black Widow and the Conqueror included, each design on a recovered page", () => {
    const files = new Set(SAMPSON_PAGES.map((page) => page.file));
    for (const design of SAMPSON_DESIGNS) expect(files.has(design.page), design.id).toBe(true);
    expect(new Set(SAMPSON_DESIGNS.map((design) => design.page)).size).toBe(28);
    expect(SAMPSON_DESIGNS).toHaveLength(31);
    expect(SAMPSON_DESIGNS.find((design) => design.id === "blwd-03")?.fluff[0]).toContain("quadruped mech concept");
    expect(SAMPSON_DESIGNS.find((design) => design.id === "conqueror")?.fluff[0]).toContain("one-dropship answer");
  });

  it("brings in the history and design philosophies, credits the authors and prints no e-mail address", () => {
    expect(SAMPSON_HISTORY).toHaveLength(5);
    expect(SAMPSON_PHILOSOPHY).toHaveLength(4);
    expect(ARCHAEOLOGY_SAMPSON_CREDIT).not.toContain("no reuse permission");
    const all = JSON.stringify([SAMPSON_PAGES, SAMPSON_DESIGNS, SAMPSON_HISTORY, SAMPSON_PHILOSOPHY, ARCHAEOLOGY_SITES]);
    expect(all).not.toMatch(/[\w.-]+@[\w-]+\.[\w.]+/);
  });
});
