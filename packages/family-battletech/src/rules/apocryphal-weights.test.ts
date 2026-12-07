// A weight an older edition allowed in a current one (plan 1998, task 6): Maximum Tech's very light 'Mechs (p. 64), offered at
// Licensed non-canon with the book's structure and armor limit, and copied to from a Master Rules, Revised Level Three build.
import { beforeAll, describe, expect, it } from "vitest";
import { apocryphalWalk } from "../data/apocryphal";
import type { WalkStep } from "../data/apocryphal";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { runChecks } from "./checks";
import { copyToEdition } from "./copy-edition";
import { bipedRecord } from "./fixtures";
import { levelItems } from "./levels";
import type { MechRecord } from "./mech";
import { maxArmor, structurePoints } from "./mech";

const MT = "Maximum Tech, Revised";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
const light = (tons: number, rulesLevel: MechRecord["rulesLevel"] = "licensed-noncanon"): MechRecord =>
  bipedRecord({ editionId: "total-warfare", year: null, rulesLevel, tons });
const errors = (record: MechRecord, check: string) => runChecks(record, catalog).filter((f) => f.check === check && f.level === "error");
const sum = (o: Partial<Record<string, number>>) => Object.values(o).reduce<number>((n, v) => n + (v ?? 0), 0);

describe("a weight an older edition allowed", () => {
  it("has no weight error at Licensed non-canon, and the current book's error at Experimental", () => {
    expect(errors(light(10), "weight")).toEqual([]);
    expect(errors(light(15), "weight")).toEqual([]);
    const refused = errors(light(10, "experimental"), "weight");
    expect(refused.map((f) => f.message)).toEqual(["A BattleMech weighs 20 to 100 tons in steps of 5, or 105 to 200 tons as a superheavy 'Mech; 10 is not allowed."]);
  });

  it("is a level item at Licensed non-canon, citing Maximum Tech p. 64", () => {
    const items = levelItems(light(10), catalog).filter((item) => item.what === "option" && /10-ton/.test(item.name));
    expect(items.map((item) => [item.what, item.name, item.level, item.cite])).toEqual([["option", "10-ton BattleMech", "licensed-noncanon", { book: MT, page: 64 }]]);
  });

  it("has the Internal Structure Table's boxes and the armor limit the book prints", () => {
    expect(structurePoints(light(10))).toEqual({ HD: 3, CT: 4, LT: 3, RT: 3, LA: 1, RA: 1, LL: 2, RL: 2 });
    expect(sum(maxArmor(light(10)))).toBe(41);
    expect(structurePoints(light(15))).toEqual({ HD: 3, CT: 5, LT: 4, RT: 4, LA: 2, RA: 2, LL: 3, RL: 3 });
    expect(sum(maxArmor(light(15)))).toBe(55);
  });

  it("is not a lack when a Revised Level Three 10 t 'Mech is copied to Total Warfare, which sets the copy at Licensed non-canon", () => {
    const revised = bipedRecord({ editionId: "master-rules-revised", year: null, rulesLevel: "experimental", tons: 10 });
    const copy = copyToEdition(revised, "total-warfare", catalog);
    expect(copy.lacks.map((lack) => lack.what)).not.toContain("10 tons");
    expect(copy.record.rulesLevel).toBe("licensed-noncanon");
  });

  it("is a weight a newer edition's walk gains from an older one that lists it", () => {
    // A fixture edition whose rules take 10 t at Standard stands in for the older book; the newer lists nothing.
    const older = { edition: "older-fixture", printed: "2000-01-01", listed: new Map([["weight:10", { level: "standard" as const, book: "Fixture Book", page: 40 }]]) as WalkStep["listed"] };
    const newer = { edition: "newer-fixture", printed: "2020-01-01", listed: new Map() };
    const walk = apocryphalWalk([older, newer], "newer-fixture", (book) => (book === "Fixture Book" ? "1998-01-01" : undefined));
    expect(walk.get("weight:10")?.from).toBe("older-fixture");
    expect(walk.get("weight:10")?.listed).toEqual({ level: "licensed-noncanon", book: "Fixture Book", page: 40 });
  });
});
