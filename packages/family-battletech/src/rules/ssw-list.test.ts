// The weapons of the Skunk Werks list (data/ssw-gear-rows.ts), against the list and the program's own names for them.
import { describe, expect, it } from "vitest";
import { FAN_WEAPON_ROW_OF } from "../data/as-convert-fan";
import { SSW_AMMUNITION, SSW_INVENTIONS, SSW_NAMES } from "../data/ssw-gear-rows";
import { battleValue, bvEntryOf } from "./bv";
import { battleValue1 } from "./bv1";
import { SSW } from "./builder-files/fixtures";
import { spelled } from "./builder-files/skunkworks";
import { readSsw } from "./builder-files/ssw";
import { groupOf, loadCatalog } from "./catalog";
import { priceOf } from "./cost";
import { bipedRecord, mount } from "./fixtures";

const catalog = await loadCatalog();
const mech = (id: string) => bipedRecord({ rulesLevel: "unlimited", year: null, mounts: [mount("w", id, "RT", 0)] });
const lineOf = (id: string) => battleValue(mech(id), catalog)?.offensive.weapons.find((w) => w.mountId === "w");
const withItems = (...items: [name: string, loc: string, at: number][]) =>
  SSW.replace("  </baseloadout>", `${items.map(([name, loc, at]) => `<equipment><name manufacturer="">${name}</name><location index="${String(at)}">${loc}</location></equipment>`).join("")}\n  </baseloadout>`);
const itemsOf = (text: string) => {
  const read = readSsw(text, catalog);
  return { names: [...new Set(Object.values(read.slots).flatMap((cells) => cells.flatMap((cell) => (cell?.kind === "item" ? [cell.name] : []))))], notes: read.notes.map(String).join(" ") };
};

describe("the Skunk Werks weapons list", () => {
  // Tons, slots, heat, damage, range, shots, price and Battle Value as the list gives them.
  it.each([
    ["ssw-railgun-clan", 28, 18, 10, "52", [4, 7, 14, 21], 2, 2_500_000, 675],
    ["ssw-assault-laser-is", 7, 4, 20, "22/19/16", [0, 2, 4, 6], undefined, 254_000, 331],
    ["ssw-streak-mrm-40-clan", 12, 7, 12, "1/Msl", [0, 5, 10, 15], 6, 525_000, 448],
    ["ssw-atac-20-clan", 15, 10, 7, "20/Shot", [0, 4, 8, 12], 5, 675_000, 385],
    ["ssw-micro-machine-gun-is", 0.25, 1, 0, "1", [0, 1, 2, 3], 200, 5_000, 3],
  ] as const)("%s has the list's figures", (id, tons, slots, heat, damage, range, shots, price, bv) => {
    const row = catalog.byId(id);
    expect([row?.tons, row?.slots, row?.heat, row?.damage, row?.range, catalog.byId(`ammo-${id}`)?.shotsPerTon, row && priceOf(row)?.price]).toEqual([tons, slots, heat, damage, range, shots, price]);
    expect(lineOf(id)?.unmodifiedBv).toBe(bv);
  });

  it("every weapon is Fan-made, credits the list, and has a Battle Value, a price, a group and a card row", () => {
    const wrong = SSW_INVENTIONS.flatMap(({ id, by }) => {
      const row = catalog.byId(id);
      if (!row) return [`${id}: no row`];
      return [
        ...(row.rulesLevel === "fan-made" ? [] : [`${id}: ${row.rulesLevel ?? ""}`]),
        ...(row.credit?.includes(by ?? "does not say who put it together") ? [] : [`${id}: credit`]),
        ...(bvEntryOf(id) === undefined ? [`${id}: no Battle Value`] : []),
        ...(priceOf(row) === undefined ? [`${id}: no price`] : []),
        ...(groupOf(row).id === "other" ? [`${id}: in no group`] : []),
        ...(FAN_WEAPON_ROW_OF.some((r) => r.id === id) ? [] : [`${id}: no card row`]),
      ];
    });
    expect([SSW_INVENTIONS.length, wrong]).toEqual([65, []]);
  });

  it("no two items of the catalog share a name and a tech base with one of these", () => {
    const twins = SSW_INVENTIONS.filter((one) => catalog.all().filter((row) => row.name === one.name && row.techBase === one.tech).length !== 1);
    expect(twins.map((one) => one.id)).toEqual([]);
  });

  it("counts the heat of an ATAC as an Ultra's and of a Streak as half, in both systems", () => {
    expect(["ssw-atac-10-clan", "ssw-ultra-ac-15-is", "ssw-streak-srm-10-clan"].map((id) => lineOf(id)?.heat)).toEqual([6, 12, 3]);
    expect(battleValue1(mech("ssw-atac-20-clan"), catalog).total).toBeGreaterThan(battleValue1(mech("ssw-ultra-ac-15-clan"), catalog).total);
  });

  it("knows every name the program gives a weapon of the list and its ammunition", () => {
    const lost = [
      ...[...SSW_NAMES].filter(([, [name, tech]]) => catalog.match(name, tech, "total-warfare")?.name !== name).map(([raw]) => raw),
      ...[...SSW_AMMUNITION].filter(([, [names]]) => !names.some((name) => (["clan", "inner-sphere"] as const).some((tech) => catalog.match(name, tech, "total-warfare")?.name === name))).map(([raw]) => raw),
    ];
    expect(lost).toEqual([]);
    expect(spelled("(R) (IS) Light Blazer")).toMatchObject({ names: ["Light Binary Laser Cannon"], tech: "inner-sphere", rear: true, ammo: false });
  });

  it("a .ssw design opens with them in place, and says when a load is one we do not have", () => {
    const read = itemsOf(withItems(["(IS) SRM-8", "RA", 6], ["@ SRM-8 (Inferno)", "RA", 9]));
    expect(read.names).toEqual(expect.arrayContaining(["SRM 8", "SRM 8 Ammo"]));
    expect(read.notes).toMatch(/SRM 8 Ammo is a special load \(Inferno\)/);
  });

  it("an Improved Autocannon gets the ammunition of its own that it has here, unless a plain one of its size is aboard", () => {
    const guns: [string, string, number][] = [["(IS) Improved AC/2", "RA", 6], ["(IS) @ AC/2", "RA", 8]];
    expect(itemsOf(withItems(...guns)).names).toContain("Improved AC/2 (6 tons) Ammo");
    expect(itemsOf(withItems(...guns, ["(IS) Autocannon/2", "RA", 9])).names).toContain("Autocannon/2 Ammo");
  });
});
