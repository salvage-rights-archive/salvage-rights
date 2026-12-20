// Battle armor equipment added from the page images: anti-personnel mounts and the infantry weapons they carry, one-shot launchers, the cargo lifter,
// the modular equipment adaptor, mission equipment and the advanced point defense system. The suits here are made up.
import { beforeAll, describe, expect, it } from "vitest";
import { BATTLE_ARMOR_BV } from "../../data/bv";
import { loadCatalog } from "../catalog";
import { eachRow } from "../each-row";
import type { Catalog } from "../catalog";
import { priceOf } from "../cost";
import { fromBaBlk, toBaBlk } from "./blk";
import { battleValue, unitCost } from "./bv";
import { checkBa } from "./checks";
import { build } from "./construct";
import { newBaRecord, withDefaults } from "./record";
import type { BaMount, BaRecord } from "./record";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

let n = 0;
const mount = (equipmentId: string, location = "body", extra: Partial<BaMount> = {}): BaMount => ({ id: `m${String((n += 1))}`, equipmentId, name: equipmentId, location, ...extra });
const suit = (over: Partial<BaRecord> = {}): BaRecord => ({ ...newBaRecord({ chassis: "Made Up", weightClass: "medium", year: 3140, rulesLevel: "advanced" }, "tw"), ...over });
const errors = (record: BaRecord) => checkBa(record, catalog).filter((f) => f.level === "error").map((f) => f.message);
const RIFLE = "inf-rifle-imperator-ax-22-assault-is";

const bvOf = (id: string) => BATTLE_ARMOR_BV.flatMap((g) => g.rows).find((r) => r[0] === id)?.[1];

describe("new battle armor rows", () => {
  // id, tons, slots, price, first year, BV (undefined where no table prints one)
  eachRow([
    ["ba-ap-mount-is", 0.005, 1, 500, 3050, undefined],
    ["ba-ap-mount-clan", 0.005, 1, 500, 2868, undefined],
    ["ba-mission-equipment-is", 0, 1, 0, 1950, undefined],
    ["ba-mission-equipment-clan", 0, 1, 0, 1950, undefined],
    ["ba-apds-is", 0.35, 2, 50_000, 3134, 7],
    ["ba-srm-1-os-is", 0.05, 2, 2_500, 3050, 3],
    ["ba-srm-2-os-is", 0.075, 2, 5_000, 3050, 4],
    ["ba-srm-3-os-is", 0.125, 2, 7_500, 3050, 6],
    ["ba-srm-4-os-is", 0.15, 3, 10_000, 3050, 8],
    ["ba-srm-5-os-is", 0.175, 3, 12_500, 3050, 9],
    ["ba-srm-6-os-is", 0.2, 4, 15_000, 3050, 12],
    ["ba-lrm-2-os-is", 0.08, 3, 6_000, 3057, 4],
    ["ba-srm-1-os-clan", 0.02, 2, 2_500, 2868, 3],
    ["ba-srm-2-os-clan", 0.04, 2, 5_000, 2868, 4],
    ["ba-srm-3-os-clan", 0.06, 2, 7_500, 2868, 6],
    ["ba-srm-5-os-clan", 0.1, 3, 12_500, 2868, 9],
    ["ba-lrm-2-os-clan", 0.05, 2, 6_000, 3060, 5],
    ["ba-lrm-5-os-clan", 0.125, 4, 15_000, 3060, 11],
    ["ba-advanced-srm-2-os-clan", 0.06, 3, 15_000, 3056, 6],
    ["ba-advanced-srm-4-os-clan", 0.1, 4, 30_000, 3056, 12],
  ])("%s weighs, costs, dates and values as the tables print", (id, tons, slots, price, from, bv) => {
    const row = catalog.byId(id);
    expect(row).toMatchObject({ tons, slots, units: ["battlearmor"] });
    expect(row?.availability[0]?.from).toBe(from);
    expect(row && priceOf(row)?.price).toBe(price);
    expect(bvOf(id)).toBe(bv);
  });
});

describe("TechManual errata v8.0 equipment dates", () => {
  eachRow(["ba-cutting-torch-is", "ba-cutting-torch-clan"])("%s is introduced in early spaceflight (2200), not pre-spaceflight (errata p. 27, entry p. 254)", (id) => {
    expect(catalog.byId(id)?.availability[0]?.from).toBe(2200);
  });
});

describe("Total Warfare errata v11.01 p. 228", () => {
  eachRow(["ba-improved-sensors-is", "ba-improved-sensors-clan"])("%s has a 2-hex range for either tech base", (id) => {
    expect(catalog.byId(id)?.range).toEqual([0, 0, 0, 2]);
  });
});

describe("anti-personnel weapons", () => {
  const armed = () => suit({ mounts: [mount("ba-ap-mount-is", "la"), mount(RIFLE, "la", { apm: true })] });

  it("weigh nothing and take no slot; the mount weighs 5 kg and takes one", () => {
    const b = build(armed(), catalog);
    expect(b.totalKg).toBe(175 + 5);
    expect(b.slots.la?.used).toBe(1);
    expect(b.weapons.la ?? 0).toBe(0);
    expect(b.unknown).toEqual([]);
    expect(errors(armed())).toEqual([]);
  });

  it("add their infantry Battle Value and their price", () => {
    const bare = suit({ mounts: [mount("ba-ap-mount-is", "la")] });
    expect(battleValue(armed(), catalog).offensive).toBeGreaterThan(battleValue(bare, catalog).offensive);
    expect(battleValue(armed(), catalog).unvalued).toEqual([]);
    expect(unitCost(armed(), catalog).unpriced).toEqual([]);
    expect(unitCost(armed(), catalog).perSuit - unitCost(bare, catalog).perSuit).toBe(priceOf(catalog.byId(RIFLE) as never)?.price);
  });

  it("need a mount or an armored glove, and a mount takes only a Standard weapon", () => {
    expect(errors(suit({ mounts: [mount(RIFLE, "la", { apm: true })] })).join(" ")).toContain("anti-personnel mount");
    expect(errors(suit({ manipulators: { la: "armored-glove", ra: "none" }, mounts: [mount(RIFLE, "", { apm: true })] }))).toEqual([]);
    expect(errors(suit({ mounts: [mount("ba-ap-mount-is", "la"), mount("inf-support-laser-is", "la", { apm: true })] })).join(" ")).toContain("Standard");
  });

  it("are limited to two mounts in an arm, one beside an anti-'Mech weapon", () => {
    const two = suit({ mounts: [mount("ba-ap-mount-is", "la"), mount("ba-ap-mount-is", "la")] });
    expect(errors(two)).toEqual([]);
    expect(errors(suit({ mounts: [...two.mounts, mount("ba-small-laser-is", "la")] })).join(" ")).toContain("anti-personnel");
  });
});

describe("a player's old suit kept as designed (docs/house-rule-solaris7-suits.md)", () => {
  it("counts an item our table does not have at its designer's weight and slots, with a note", () => {
    const plain = suit();
    const own = suit({ mounts: [{ id: "own", equipmentId: null, name: "Own Rifle", location: "ra", asDesigned: { kg: 60, slots: 2 } }] });
    const [a, b] = [build(plain, catalog), build(own, catalog)];
    expect([b.totalKg - a.totalKg, b.unknown]).toEqual([60, []]);
    expect(checkBa(own, catalog).filter((f) => f.message.includes("Own Rifle")).map((f) => f.level)).toEqual(["note"]);
    expect(withDefaults(JSON.parse(JSON.stringify(own)))).toEqual(own);
    // More slots than an arm has are still an error.
    expect(errors(suit({ mounts: [{ id: "own", equipmentId: null, name: "Own Rifle", location: "ra", asDesigned: { kg: 60, slots: 9 } }] })).join(" ")).toContain("Right Arm holds");
  });

  it("may be over its class by what its record allows, and no more", () => {
    const heavy = (kg: number) => suit({ mounts: [{ id: "own", equipmentId: null, name: "Own Rifle", location: "ra", asDesigned: { kg, slots: 1 } }], asDesigned: { overKg: 35 } });
    const room = 1000 - build(suit(), catalog).totalKg;
    const weight = (record: BaRecord) => checkBa(record, catalog).filter((f) => f.check === "weight" && f.message.includes(" over the ")).map((f) => f.level);
    expect(weight(heavy(room + 35))).toEqual(["note"]);
    expect(weight(heavy(room + 40))).toEqual(["error"]);
  });
});

describe("cargo lifters and modular equipment adaptors", () => {
  const lifting = () => suit({ manipulators: { la: "cargo-lifter", ra: "cargo-lifter", laSize: 1, raSize: 1 } });

  it("weighs 30 kg a manipulator for each half ton, costs 500 for each, and comes in pairs", () => {
    expect(build(lifting(), catalog).totalKg).toBe(175 + 2 * 60);
    expect(unitCost(lifting(), catalog).lines[0]?.cost).toBe(100_000 + 2 * 1000);
    expect(errors(lifting())).toEqual([]);
    expect(errors(suit({ manipulators: { la: "cargo-lifter", ra: "none", laSize: 0.5 } })).join(" ")).toContain("pair");
    const made = lifting();
    expect(withDefaults(made)).toEqual(made);
  });

  it("counts an adaptor as 10 kg, two arm slots and 10,000, beside the manipulator it holds", () => {
    const record = suit({ manipulators: { la: "heavy-claw", ra: "none", laAdaptor: true } });
    const b = build(record, catalog);
    expect(b.totalKg).toBe(175 + 20 + 10);
    expect(b.slots.la?.used).toBe(2);
    expect(unitCost(record, catalog).lines[0]?.cost).toBe(100_000 + 25_000 + 10_000);
    expect(withDefaults(record)).toEqual(record);
  });
});

describe("mission equipment and the point defense system", () => {
  it("weighs mission equipment at the size chosen, one to a suit", () => {
    const one = suit({ mounts: [mount("ba-mission-equipment-is", "body", { size: 20 })] });
    expect(build(one, catalog).totalKg).toBe(195);
    expect(errors(suit({ mounts: [...one.mounts, mount("ba-mission-equipment-is")] })).join(" ")).toContain("one mission equipment");
  });

  it("adds extra APDS magazines of six shots at 15 kg with no slot, and 7 to the defensive rating", () => {
    const record = suit({ mounts: [mount("ba-apds-is", "ra", { shots: 12 })] });
    const b = build(record, catalog);
    expect(b.totalKg).toBe(175 + 350 + 30);
    expect(b.slots.ra?.used).toBe(2);
    expect(checkBa(record, catalog).filter((f) => f.check === "equipment")).toEqual([]);
    const bare = battleValue(suit(), catalog).defensive;
    expect(battleValue(record, catalog).defensive).toBeCloseTo(bare + 7 * 1.1);
  });
});

describe("mixed technology", () => {
  const clanWeapon = () => suit({ mounts: [mount("ba-er-small-laser-clan", "ra")] });
  it("lets a mixed suit carry the other base's equipment (TO:AUE p. 189)", () => {
    expect(errors(clanWeapon()).join(" ")).toContain("Clan equipment");
    expect(errors({ ...clanWeapon(), mixed: true }).join(" ")).not.toContain("Clan equipment");
  });
});

describe(".blk lines", () => {
  const block = (tag: string, ...lines: (string | number)[]) => `<${tag}>\n${lines.join("\n")}\n</${tag}>\n`;
  const file = (type: string, lines: string[]) =>
    [block("UnitType", "BattleArmor"), block("Name", "Made Up"), block("year", 3140), block("type", type), block("armor", 5), block("weightclass", 2), block("Trooper Count", 4), block("Squad Equipment", ...lines)].join("\n");
  const read = (text: string) => {
    let i = 0;
    const made = fromBaBlk(text, catalog, "tw", "", () => `id-${String((i += 1))}`);
    if (!made.ok) throw new Error(made.message);
    return made;
  };
  const bare = (record: BaRecord) => ({ ...record, id: "", mounts: record.mounts.map((m) => ({ ...m, id: "" })) });

  it("reads and writes mounts, lifters, adaptors, mission equipment, one-shots and the point defense system", () => {
    const lines = ["BAAPMount:LA", "InfantryAssaultRifle:APM:LA", "InfantryAssaultRifle:APM", "ISBASRM2OS:Body", "Mission Equipment Storage:Body:SIZE:20.0", "ISBAAPDS:RA", "BAMEA:LA", "BAHeavyBattleClaw:LA", "BACargoLifter:RA:SIZE:2.0"];
    const { record, notes } = read(file("IS Level 3", lines));
    expect(record.mounts.map((m) => m.equipmentId)).toEqual(["ba-ap-mount-is", expect.stringMatching(/^inf-/), expect.stringMatching(/^inf-/), "ba-srm-2-os-is", "ba-mission-equipment-is", "ba-apds-is"]);
    expect(record.manipulators).toEqual({ la: "heavy-claw", ra: "cargo-lifter", laAdaptor: true, raSize: 2 });
    expect(notes).toEqual([]);
    const { text, warnings } = toBaBlk(record, catalog);
    for (const line of lines) expect(text).toContain(`\n${line}\n`);
    expect(warnings).toEqual([]);
    expect(bare(read(text).record)).toEqual(bare(record));
  });

  it("reads the Clan one-shots under either spelling MegaMek uses", () => {
    const { record } = read(file("Clan Level 3", ["CLBASRM2 (OS):Body", "CLBASRM1OS:Body", "CLBALRM5 (OS):Body", "CLAdvancedSRM4OS:Body"]));
    expect(record.mounts.map((m) => m.equipmentId)).toEqual(["ba-srm-2-os-clan", "ba-srm-1-os-clan", "ba-lrm-5-os-clan", "ba-advanced-srm-4-os-clan"]);
    expect(toBaBlk(record, catalog).text).toContain("CLBASRM2 (OS):Body\nCLBASRM1OS:Body\nCLBALRM5 (OS):Body\nCLAdvancedSRM4OS:Body");
  });
});
