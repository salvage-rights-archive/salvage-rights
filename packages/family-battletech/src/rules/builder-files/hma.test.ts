import { describe, expect, it } from "vitest";
import { fighterTally } from "../aero";
import { loadCatalog } from "../catalog";
import { hmpFile } from "./fixtures";
import { HMA_EDITION, fromHmaFile } from "./hma";
import { hmaFile } from "./hma-fixture";
import type { HmaParts } from "./hma-fixture";
import { builderKind, fromBuilderFile } from "./index";

const catalog = await loadCatalog();
let id = 0;
const read = (data: Uint8Array) => fromHmaFile(data, catalog, "2026-12-23T00:00:00.000Z", () => `id-${String(++id)}`);
function opened(parts: HmaParts = {}) {
  const result = read(hmaFile(parts));
  if (!result.ok) throw new Error(result.message);
  return { ...result, said: result.notes.join(" ") };
}
/** What each arc holds, items counted and ammunition in tons. */
function arcs(parts: HmaParts) {
  const held: Record<string, Record<string, number>> = {};
  for (const m of opened(parts).record.mounts) {
    const arc = (held[`${m.arc}${m.aft ? " aft" : ""}`] ??= {});
    arc[m.name] = (arc[m.name] ?? 0) + (m.amount ?? 1);
  }
  return held;
}
const WARSHIP: HmaParts = {
  kind: 7, tons: 500000, doubleSinks: true, heatSinks: 1000, fuelTons: 5000, drive: 2, battery: true, si: 60, foodTons: 90, collars: 2, hpg: true, engine: 0, thrust: 3, armor: 3, sail: 1, artemis: 2,
  points: [100, 90, 0, 80, 70, 90, 0, 80],
  weapons: [[2, 249, 1], [1, 228, 2], [10, 319, 2], [1, 314, 3, 20], [4, 99, 4, 48], [2, 58, 5]], bays: [[1, 1], [2, 3], [4, 4], [5, 5], [6, 6]],
  crew: [[10, 0, 10, "Officers (9 minimum)"], [90, 0, 7, "Crew (80 minimum)"], [20, 0, 7, "Gunners (8 minimum)"], [30, 0, 5, "Marines"], [4, 0, 12, "Royal Compartments"]],
  decks: [[1, 80, 50, "Grav Deck #1 - 80m Dia"], [2, 0, 7, "Life Boats"], [1, 0, 7, "Escape Pods"], [1, 0, 500, "Lot Spare Parts (.10%)"]],
  cargo: [[12, 4, 150, "Fighters (6+2)"], [1, 2, 1000, "Cargo"]],
};

describe("Heavy Metal Aero's files", () => {
  it("reads a fighter whole", () => {
    expect(builderKind(hmaFile())).toBe("hma");
    const { record, notes } = opened();
    expect(record).toMatchObject({
      editionId: HMA_EDITION, name: { chassis: "Test Kestrel", model: "TK-1" }, unitType: "aerospace-fighter", techBase: "inner-sphere", year: 3055, tons: 50, thrust: { safe: 6 }, engine: { type: "standard" }, fuelTons: 5,
      armor: { type: "standard", points: { NO: 50, LW: 40, RW: 40, AF: 30 } }, heatSinks: { type: "single", count: 0 }, notes: { overview: "A made-up craft." },
    });
    expect(arcs({})).toEqual({ NO: { "Autocannon/10": 1, "Autocannon/10 Ammo": 1, PPC: 1 }, LW: { "Medium Laser": 1 }, RW: { "Medium Laser": 1 }, AF: { "Small Pulse Laser": 1, "Small Laser": 1 } });
    expect(fighterTally(record, catalog).remaining).toBe(0);
    expect(notes).toHaveLength(1);
  });

  it.each([
    [0, "conventional-fighter", undefined],
    [1, "aerospace-fighter", undefined],
    [2, "small-craft", "aerodyne"],
    [4, "dropship", "aerodyne"],
    [5, "dropship", "spheroid"],
    [6, "jumpship", undefined],
    [7, "warship", undefined],
    [8, "space-station", undefined],
    [9, "warship", undefined],
  ] as const)("reads craft number %i as a %s", (kind, unitType, shape) => {
    const { record } = opened({ kind, tons: kind > 5 ? 100000 : kind > 1 ? 200 : 20, weapons: [] });
    expect([record.unitType, record.shape, record.mounts]).toEqual([unitType, shape, []]);
  });

  it("reads a WarShip with its bays, crew, stores and ship systems", () => {
    const { record, said } = opened(WARSHIP);
    expect(record).toMatchObject({
      unitType: "warship", tons: 500000, si: 60, use: "military", crew: 120, fuelTons: 5000, armor: { type: "lamellor-ferro-carbide", points: { NO: 100, FL: 90, FR: 90, AL: 80, AR: 80, AF: 70 } }, heatSinks: { type: "double" },
      quarters: { officers: 10, crew: 110, steerage: 30 }, systems: { "grav-deck-small": 1, "docking-hardpoint": 2, "lithium-fusion-battery": 1, hpg: 1 },
      bays: [{ kind: "fighter", capacity: 12, doors: 4 }, { kind: "cargo", capacity: 1000, doors: 2 }, { kind: "cargo", capacity: 638, doors: 0 }],
    });
    expect(record.asDesigned).toBeUndefined();
    expect(said).toContain("food and water, 90 tons; quarters for 4 people (Royal Compartments), 48 tons; spare parts, 500 tons.");
    const [aft, front, side] = [{ "LRM 20": 4, "Artemis IV": 4, "LRM 20 Ammo": 8 }, { "AR-10 Launcher": 1, "AR10 White Shark Ammo": 400 }, { "NAC/40": 1, "NAC/40 Ammo": 24 }];
    expect(arcs(WARSHIP)).toEqual({ NO: { NL55: 2 }, FL: front, FR: front, LB: side, RB: side, AL: aft, AR: aft, AF: { PPC: 2 }, FU: { "Lifeboat (Aerospace)": 2, "Escape Pod (Aerospace)": 1 } });
    // Every item of a bay, its Artemis IV too, is in one bay.
    expect(new Set(record.mounts.filter((m) => m.arc === "AL").map((m) => m.bay)).size).toBe(1);
  });

  it("keeps a ship without a drive or a sail, or with a drive of its designer's own, as its designer made it", () => {
    expect(opened({ ...WARSHIP, kind: 9, drive: 0, sail: 0 }).record.asDesigned).toEqual({ kfTons: 0, sail: false });
    const own = opened({ ...WARSHIP, driveOfItsOwn: ["Test Drive", 20] });
    expect(own.record.asDesigned).toEqual({ kfTons: 100000 });
    expect(own.said).toContain("Its K-F drive is its designer's own (Test Drive), of 100,000 tons.");
  });

  it("puts a wing's aft weapons in the wing, facing aft, and a sphere's in its aft sides", () => {
    expect(arcs({ weapons: [[1, 56, 4]] })).toEqual({ "LW aft": { "Medium Laser": 1 }, "RW aft": { "Medium Laser": 1 } });
    const sphere: HmaParts = { kind: 5, tons: 3000, si: 12, points: [100, 90, 0, 0, 80, 90, 0, 0], weapons: [[1, 56, 4]], bays: [[1, 1]] };
    expect(Object.keys(arcs(sphere)).sort()).toEqual(["AL", "AR"]);
    expect(opened(sphere).record.armor.points).toEqual({ NO: 100, LS: 90, RS: 90, AF: 80 });
  });

  it("reads Clan and mixed craft with the right maker's weapons, armor and targeting computer", () => {
    const made = (parts: HmaParts) => opened(parts).record.mounts.map((m) => m.equipmentId);
    expect(made({ tech: 1, weapons: [[1, 54, 1]] })).toEqual(["er-ppc-clan"]);
    // 116 more than the Clan number, on an Inner Sphere craft with mixed tech.
    const mixed: HmaParts = { mixed: [0, 0, 1, 1], armor: 1, computer: 1, weapons: [[1, 170, 1]] };
    expect(made(mixed)).toEqual(["er-ppc-clan", "targeting-computer-clan"]);
    expect(opened(mixed).record).toMatchObject({ techBase: "mixed", armor: { type: "ferro-aluminum-clan" } });
    expect(opened({ mixed: [0, 1, 0, 1], armor: 1 })).toMatchObject({ record: { armor: { type: "ferro-aluminum" } }, said: expect.stringContaining("its engine or its heat sinks as Clan made") as string });
    expect(made({ ...mixed, weapons: [[1, 58, 1]] })).toEqual(["ppc-is", "targeting-computer-is"]);
  });

  it("links Artemis IV to the launchers the file marks", () => {
    const linked = (artemis: number) => arcs({ artemis, weapons: [[2, 99, 1, 12], [3, 105, 1, 15]] }).NO?.["Artemis IV"];
    expect([linked(0), linked(1), linked(2), linked(3)]).toEqual([undefined, 3, 2, 5]);
    expect(opened({ artemis: 8 }).said).toContain("linked to a fire control system, but not in a way we know");
  });

  it("marks an OmniFighter, and an empty base has no weapons", () => {
    const omni = opened({ omni: true });
    expect(omni.fixedIds).toEqual([]);
    expect(omni.said).toContain("not which items are fixed");
    expect(opened({ omni: true, weapons: [] }).record.mounts).toEqual([]);
  });

  it("knows the library's items by name and weight, and takes a weapon with a capacitor for both", () => {
    const { record, said } = opened({ weapons: [[1, 0x213, 1], [1, 0x214, 1], [1, 0x215, 1]], custom: [["PPC + Capacitor", 8], ["Heavy PPC", 10], ["Heavy PPC", 6]] });
    expect(record.mounts.map((m) => m.equipmentId)).toEqual(["ppc-is", "ppc-capacitor-is", "heavy-ppc-is", null]);
    expect(said).toContain("Heavy PPC is an item its designer made up, of 6 tons");
  });

  it("reports what it does not know instead of guessing", () => {
    const { record, said } = opened({ weapons: [[1, 285, 1], [2, 0x213, 1]], custom: [["Test Gadget", 2]], armor: 9, engine: 7, towing: true, bombs: 1, vstol: true });
    expect(record.mounts.map((m) => [m.name, m.equipmentId])).toEqual([["Unknown item 285", null], ["Test Gadget", null], ["Test Gadget", null]]);
    for (const note of ["an item we could not identify, number 285", "Test Gadget is an item its designer made up, of 2 tons", "armor type (number 9)", "engine type (number 7)", "a setting we do not know, which may be towing", "bomb loads", "take off and land vertically"]) expect(said).toContain(note);
    expect(said).not.toContain("Not in our equipment table");
    expect(opened({ points: [50, 40, 0, 0, 30, 41, 0, 0] }).said).toContain("The two sides have different armor");
    const twice = opened({ points: [50, 40, 12, 0, 30, 40, 12, 0] });
    expect(twice.record.armor.points).toEqual({ NO: 50, LW: 40, RW: 40, AF: 30 });
    expect(twice.said).toContain("also counts 24 armor points in places this kind of craft does not have");
  });

  it("never throws: a cut or changed file is damaged, and an early version is told apart", () => {
    const whole = hmaFile(WARSHIP);
    const damaged = { ok: false, message: expect.stringContaining("may be damaged") as string };
    for (let n = 5; n < whole.length; n += 7) expect(read(whole.slice(0, n))).toMatchObject(damaged);
    expect(read(new Uint8Array([...whole, 0]))).toMatchObject(damaged);
    expect(read(hmaFile({ kind: 12 }))).toMatchObject(damaged);
    for (let n = 5; n < whole.length; n += 3) {
      const changed = whole.slice();
      changed[n] = 255;
      expect(() => read(changed)).not.toThrow();
    }
    expect(builderKind(hmaFile({ version: "V0.80" }))).toBe("hma");
    expect(read(hmaFile({ version: "V0.80" }))).toMatchObject({ ok: false, message: expect.stringContaining("early version") as string });
  });
});

describe("The other Heavy Metal files with no 'Mech in them", () => {
  const message = (data: Uint8Array) => {
    const result = fromBuilderFile(data, catalog, "total-warfare", "2026-12-23T00:00:00.000Z", () => "x");
    return result && !result.ok ? result.message : undefined;
  };
  it("says what each one is", () => {
    const bytes = (text: string) => Uint8Array.from(text, (c) => c.charCodeAt(0));
    expect(message(hmaFile())).toContain("It holds an aerospace unit, not a 'Mech");
    expect(message(bytes("HMBAV1.00\x01\x00"))).toContain("Heavy Metal Battle Armor file (.hmb). It holds a battle suit");
    // A ProtoMech's file has the first words of a vehicle's, then its tons and the length of its name.
    const lite = bytes("V2.00\x01\x00\x05\x00\x0a\x00Test Proto\x04\x00TP-1");
    expect([builderKind(lite), message(lite)]).toEqual(["hml", expect.stringContaining("It holds a ProtoMech, not a 'Mech")]);
    expect(builderKind(bytes("V2.00\x01\x00\x08\x00\x00\x00\x00\x00\x00\x00"))).toBe("hmv");
    expect(builderKind(hmpFile())).toBe("hmp");
  });
});
