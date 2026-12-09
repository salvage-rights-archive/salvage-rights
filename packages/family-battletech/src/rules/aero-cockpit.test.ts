// The Small Aerospace Cockpit (Tactical Operations: AUE pp. 112-113, 198, 219; dates IO:AE p. 33, which gives the Clans one from 3080). The units are made up.
import { beforeAll, describe, expect, it } from "vitest";
import { controlTons, fighterPartsNotOffered, fighterTally, newAeroRecord, withDefaults } from "./aero";
import type { AeroRecord } from "./aero";
import { fromAeroBlk, toAeroBlk } from "./aero-blk";
import { aeroBattleValue, aeroCost } from "./aero-bv";
import { aeroLevelItems, checkAero, fighterCockpitOffered } from "./aero-checks";
import { fighterChassisWithDefaults, fighterOmni } from "./aero-omni";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const fighter = (over: Partial<AeroRecord> = {}): AeroRecord => ({
  ...newAeroRecord({ id: "f", chassis: "Test Dart", model: "TD-1", unitType: "aerospace-fighter", tons: 50, safeThrust: 6, year: 3075 }, "tw-tm-so"),
  armor: { type: "standard", tons: 8, points: { NO: 40, LW: 30, RW: 30, AF: 28 } },
  mounts: [{ id: "m", equipmentId: "medium-laser-is", name: "Medium Laser", arc: "NO" }],
  ...over,
});
const small = (over: Partial<AeroRecord> = {}) => fighter({ cockpit: "small", ...over });
const messages = (record: AeroRecord) => checkAero(record, catalog).filter((f) => f.where?.field === "cockpit");

describe("the small aerospace cockpit", () => {
  it("weighs 2 tons where the standard one weighs 3", () => {
    expect(controlTons(fighter())).toBe(3);
    expect(controlTons(small())).toBe(2);
    expect(fighterTally(small(), catalog).total).toBe(fighterTally(fighter(), catalog).total - 1);
  });

  it("is for aerospace fighters in the current rules; elsewhere it is kept, reported and not counted", () => {
    const conventional = small({ unitType: "conventional-fighter", engine: { type: "ice" } });
    expect(controlTons(conventional)).toBe(controlTons({ ...conventional, cockpit: undefined }));
    expect(fighterPartsNotOffered(conventional)).toContain("cockpit");
    const older = small({ editionId: "aerotech2r" });
    expect(fighterPartsNotOffered(older)).toContain("cockpit");
    expect(messages(older)).toHaveLength(1);
    expect(fighterPartsNotOffered(small())).not.toContain("cockpit");
  });

  it("costs 175,000 C-bills", () => {
    const line = (record: AeroRecord) => aeroCost(record, catalog)?.lines.find((l) => l.label.startsWith("Cockpit"))?.cost;
    expect(line(fighter())).toBe(200_000);
    expect(line(small())).toBe(175_000);
  });

  it("takes 5 percent off the whole Battle Value", () => {
    const plain = aeroBattleValue(fighter(), catalog)!;
    const cut = aeroBattleValue(small(), catalog)!;
    expect(cut.total).toBe(Math.round((plain.defensive.rating + plain.offensive.rating) * 0.95));
    expect(cut.notes.join(" ")).toMatch(/small cockpit/i);
  });

  it("is, for the Inner Sphere, from 3065 as a prototype and 3070 in production, Advanced", () => {
    expect(messages(small())).toEqual([]);
    expect(messages(small({ year: 3050 })).map((f) => f.check)).toContain("dates");
    // A Clan unit has it from 3080, with no prototype years before.
    expect(messages(small({ techBase: "clan", year: 3080 }))).toEqual([]);
    expect(messages(small({ techBase: "clan", year: 3075 })).map((f) => f.check)).toContain("dates");
    const level = (year: number) => aeroLevelItems(small({ year }), catalog).find((i) => i.name === "Small cockpit")?.level;
    expect(level(3075)).toBe("advanced");
    expect(level(3067)).toBe("experimental");
    expect(messages(small({ rulesLevel: "standard" })).map((f) => f.check)).toContain("level");
  });

  it("is offered only where it can be built, and stays shown on a record that has it", () => {
    expect(fighterCockpitOffered(fighter({ rulesLevel: "advanced" }))).toBe(true);
    expect(fighterCockpitOffered(fighter({ rulesLevel: "standard" }))).toBe(false);
    expect(fighterCockpitOffered(fighter({ rulesLevel: "advanced", year: 3050 }))).toBe(false);
    expect(fighterCockpitOffered(fighter({ rulesLevel: "advanced", techBase: "clan", year: 3075 }))).toBe(false);
    expect(fighterCockpitOffered(fighter({ rulesLevel: "advanced", techBase: "clan", year: 3080 }))).toBe(true);
    expect(fighterCockpitOffered(fighter({ rulesLevel: "advanced", editionId: "aerotech2r" }))).toBe(false);
    expect(fighterCockpitOffered(small({ rulesLevel: "standard", year: 3050 }))).toBe(true);
  });

  it("survives storage", () => {
    expect(withDefaults(JSON.parse(JSON.stringify(small())))?.cockpit).toBe("small");
  });

  it("is carried by an OmniFighter chassis into its configurations", () => {
    const chassis = fighterOmni.split(small(), [], () => "c", catalog);
    expect(fighterOmni.resolve(chassis, chassis.primaryId)?.cockpit).toBe("small");
    expect(fighterChassisWithDefaults(JSON.parse(JSON.stringify(chassis)))?.base.cockpit).toBe("small");
    const edited = { ...fighterOmni.resolve(chassis, "base")!, cockpit: undefined };
    expect(fighterOmni.applyBaseEdit(chassis, edited).base.cockpit).toBeUndefined();
  });

  it("is cockpit type 1 in a MegaMek file, both ways", () => {
    const written = toAeroBlk(small(), catalog).text;
    expect(written).toMatch(/<cockpit_type>\r?\n1\r?\n/);
    let n = 0;
    const read = fromAeroBlk(written, catalog, "tw-tm-so", "", () => String((n += 1)));
    if (!read.ok) throw new Error(read.message);
    expect(read.record.cockpit).toBe("small");
    expect(read.notes.join(" ")).not.toMatch(/cockpit/i);
    // Taken out again in our editor, the file says standard.
    const back = { ...read.record };
    delete back.cockpit;
    expect(toAeroBlk(back, catalog).text).toMatch(/<cockpit_type>\r?\n0\r?\n/);
  });
});
