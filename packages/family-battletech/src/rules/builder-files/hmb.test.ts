// Heavy Metal Battle Armor's files (.hmb), read from made-up files.
import { describe, expect, it } from "vitest";
import { ARMOR_TYPES, MANIPULATORS } from "../../data/battlearmor";
import { build } from "../battlearmor/construct";
import { loadCatalog } from "../catalog";
import { builderKind, fromBaBuilderFile, fromBuilderFile } from ".";
import { hmbFile } from "./fixtures";
import { HMB_ARMOR, HMB_INFANTRY, HMB_ITEMS, HMB_MANIPULATORS } from "./hmb-codes";

const catalog = await loadCatalog();
const NOW = "2026-12-24T00:00:00.000Z";
let id = 0;
const read = (data: Uint8Array) => fromBaBuilderFile(data, catalog, "total-warfare", NOW, () => String((id += 1)));
const opened = (o?: Parameters<typeof hmbFile>[0]) => {
  const result = read(hmbFile(o));
  if (!result.ok) throw new Error(result.message);
  return result;
};
const one = (kg: number, items: [number, number, number, number][]) => ({ configs: [{ name: "A", kg, items }] });

describe("Heavy Metal Battle Armor files", () => {
  it("reads each configuration as a suit and leaves the bare one out", () => {
    expect(builderKind(hmbFile())).toBe("hmb");
    const { record, others, notes } = opened();
    expect(record).toMatchObject({
      name: { chassis: "Test Suit", model: "Laser" }, techBase: "inner-sphere", year: 3060, weightClass: "medium", body: "humanoid", ground: 1, motive: { kind: "jump", mp: 3 },
      manipulators: { la: "battle-claw", ra: "none" }, armor: { type: "standard", points: 9 }, notes: { overview: "A suit for tests.", source: "Imported from a Heavy Metal Battle Armor file (.hmb).\nMade up for a test." },
    });
    expect(record.mounts.map((m) => [m.equipmentId, m.location])).toEqual([[null, "ra"], ["ba-small-laser-is", "ra"]]);
    expect(others?.map((o) => [o.name.model, o.mounts.at(-1)?.equipmentId, o.mounts.at(-1)?.shots])).toEqual([["SRM", "ba-srm-1-is", 4]]);
    expect([record, ...(others ?? [])].map((r) => build(r, catalog).totalKg)).toEqual([1000, 900]);
    expect(notes).toHaveLength(2);
    expect(notes[1]).toContain("2 configurations");
  });

  it("knows a squad support weapon, a mount for an infantry weapon and a turret", () => {
    const { record } = opened(one(895, [[56, 0, 30, 4], [247, 1, 20, 3]]));
    expect(record.mounts).toMatchObject([{ equipmentId: "ba-small-laser-is", squadSupport: true }, { equipmentId: "ba-ap-mount-is" }, { equipmentId: "inf-gauss-rifle-thunderstroke-is", apm: true }]);
    expect(opened(one(900, [[267, 1, 0, 3]])).notes.join(" ")).toContain("an infantry weapon that the file gives only by a number (267)");
    const quad = opened({ ...one(905, [[56, 2, 30, 6]]), turret: [3, 6] });
    expect(quad.record).toMatchObject({ body: "quad", turret: { kind: "Modular", slots: 3 }, mounts: [{ location: "tu" }] });
    expect(quad.notes.join(" ")).not.toContain("Compare the items");
  });

  it("keeps a designer's own item with the file's figures", () => {
    const own = opened({ configs: [{ name: "A", kg: 850, items: [[431, 2, 0, 0]], own: { name: "Net Thrower", kg: 60, slots: 2 } }] });
    expect(own.record.mounts).toMatchObject([{ equipmentId: null, name: "Net Thrower", asDesigned: { kg: 60, slots: 2 } }]);
    expect(own.notes.join(" ")).toContain("60 kg, 2 slots, 2 damage, range 2/4/6");
    const space = opened({ configs: [{ name: "A", kg: 890, items: [[431, 2, 0, 0]], own: { name: "Space Operations Adaptation", kg: 100, slots: 1 } }] });
    expect(space.record.mounts[0]?.equipmentId).toBe("ba-space-operations-adaptation-is");
    // The file may name such an item without its record: the suit's weight tells what it weighs.
    expect(opened(one(830, [[431, 2, 0, 0]])).record.mounts[0]).toMatchObject({ asDesigned: { kg: 40 } });
  });

  it("checks what it read against the file's weight", () => {
    expect(opened(one(900, [])).notes.join(" ")).toContain("What we read comes to 790 kg; the file says 900.");
    const extra = opened(one(895, [[52, 1, 100, 0]]));
    expect(extra.record.mounts.at(-1)).toMatchObject({ name: "Extra ammunition", asDesigned: { kg: 5 } });
    const { record, notes } = opened(one(790, [[999, 0, 0, 0]]));
    expect(record.mounts).toHaveLength(1);
    expect(notes.join(" ")).toContain("the file does not hold its record");
    expect(opened(one(790, [[72, 0, 0, 0]])).notes.join(" ")).toContain("number 72");
    expect(opened(one(1000, [[76, 1, 0, 0]])).notes.join(" ")).toContain("place in the program's list");
  });

  it("puts the armor's slots where there is room", () => {
    expect(opened({ ...one(650, [[56, 2, 30, 0]]), armor: [8, 6] }).record.armor.slots).toEqual({ body: 3, la: 3, ra: 1 });
    expect(opened().record.armor.slots).toBeUndefined();
  });

  it("names only what our tables have", () => {
    for (const type of Object.values(HMB_ARMOR)) expect(ARMOR_TYPES.map((row) => row.id)).toContain(type);
    for (const type of Object.values(HMB_MANIPULATORS)) expect(MANIPULATORS.map((row) => row.id)).toContain(type);
    for (const row of Object.values(HMB_INFANTRY)) expect(catalog.rowFor(row, "total-warfare")).toBeDefined();
    for (const [code, item] of HMB_ITEMS) {
      if (item.guessed) continue;
      const bases = item.tech ? [item.tech === "clan" ? "clan" : "is"] : ["is", "clan"];
      expect(bases.some((base) => catalog.rowFor(`${item.stem}-${base}`, "total-warfare")), `${String(code)} ${item.stem}`).toBe(true);
    }
  });

  it("never throws on a cut file, and the 'Mech import says what it holds", () => {
    const whole = hmbFile();
    for (let n = 10; n < whole.length; n += 3) expect(read(whole.slice(0, n))).toMatchObject({ ok: false, message: expect.stringContaining("may be damaged") as string });
    expect(fromBuilderFile(whole, catalog, "total-warfare", NOW, () => "x")).toMatchObject({ ok: false, message: expect.stringContaining("It holds a battle suit, not a 'Mech") as string });
  });
});
