// Copying a unit to another edition: a new unit under the target, nothing taken out, and a list of what the target does not have.
import { beforeAll, describe, expect, it } from "vitest";
import { copyChassisToEdition, copyTargets, copyToEdition } from "./copy-edition";
import { runChecks } from "./checks";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { bipedRecord, mount } from "./fixtures";
import { splitRecord } from "./omni";
import type { MechRecord } from "./mech";

const MR = "master-rules-revised";
const TW = "total-warfare";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

/** A 50-ton biped from the Master Rules book's lists, under the given edition: legal there, and printed in Total Warfare too. */
function plain(editionId: string, patch: Partial<MechRecord> = {}): MechRecord {
  const base = bipedRecord({ editionId, techBase: "inner-sphere", year: editionId === MR ? null : 3025, rulesLevel: "standard" });
  return {
    ...base,
    chassis: { ...base.chassis, heatSinks: { type: "single", count: 15 } },
    mounts: [
      mount("ac", "ac-10-is", "RT", 0),
      mount("ammo", "ammo-ac-10-is", "LT", 0),
      mount("ml-1", "medium-laser-is", "LA", 4),
      mount("ml-2", "medium-laser-is", "RA", 4),
      mount("jj-1", "jump-jet-is", "CT", 10),
      mount("jj-2", "jump-jet-is", "LL", 4),
      mount("jj-3", "jump-jet-is", "RL", 4),
      mount("hs-1", "heat-sink-is", "LL", 5),
      mount("hs-2", "heat-sink-is", "RL", 5),
      mount("hs-3", "heat-sink-is", "LT", 1),
      mount("hs-4", "heat-sink-is", "RT", 7),
      mount("ll", "large-laser-is", "LT", 2),
      mount("hs-5", "heat-sink-is", "LT", 4),
      mount("hs-6", "heat-sink-is", "RT", 8),
      mount("hs-7", "heat-sink-is", "CT", 11),
    ],
    ...patch,
  };
}
const whats = (lacks: { what: string }[]) => lacks.map((l) => l.what);

describe("copying a Total Warfare 'Mech to Master Rules, Revised", () => {
  it("keeps the light PPC and the XL gyro and lists both", () => {
    const source = plain(TW);
    source.mounts.push(mount("lppc", "light-ppc-is", "LT", 2));
    source.chassis = { ...source.chassis, gyro: "xl" };
    const copy = copyToEdition(source, MR, catalog);
    expect(copy.record.editionId).toBe(MR);
    expect(copy.record.mounts.some((m) => m.equipmentId === "light-ppc-is")).toBe(true);
    expect(copy.record.chassis.gyro).toBe("xl");
    expect(whats(copy.lacks)).toEqual(expect.arrayContaining(["Light PPC", "XL gyro"]));
    expect(copy.lacks.every((l) => l.why.includes("Master Rules, Revised"))).toBe(true);
  });
  it("lists the Mixed tech base and keeps it", () => {
    const copy = copyToEdition(plain(TW, { techBase: "mixed" }), MR, catalog);
    expect(copy.record.techBase).toBe("mixed");
    expect(whats(copy.lacks)).toContain("Mixed technology");
  });
  it("lists a unit type the target does not build", () => {
    const copy = copyToEdition(plain(TW, { unitType: "industrialmech" }), MR, catalog);
    expect(whats(copy.lacks)).toContain("IndustrialMech");
  });
  it("lists a body type and an option the target does not list", () => {
    const copy = copyToEdition(plain(TW, { configuration: "tripod", patchwork: { HD: "ferro-fibrous" } }), MR, catalog);
    expect(whats(copy.lacks)).toEqual(expect.arrayContaining(["Tripod body", "Patchwork armor"]));
  });
  it("lists each item once, however many of it are mounted", () => {
    const source = plain(TW);
    source.mounts.push(mount("p1", "light-ppc-is", "LT", 2), mount("p2", "light-ppc-is", "RT", 2));
    expect(whats(copyToEdition(source, MR, catalog).lacks).filter((w) => w === "Light PPC")).toHaveLength(1);
  });
  it("sets the level the target asks (Standard, nothing above) and gives the copy no year or era", () => {
    const copy = copyToEdition(plain(TW, { rulesLevel: "advanced", year: 3060, era: "clan-invasion" }), MR, catalog);
    expect([copy.record.rulesLevel, copy.record.year, copy.record.era]).toEqual(["standard", null, undefined]);
  });
  it("copies a plain 3025 'Mech with nothing lacking, and the copy has no errors", () => {
    const copy = copyToEdition(plain(TW), MR, catalog);
    expect(copy.lacks).toEqual([]);
    expect(runChecks(copy.record, catalog).filter((f) => f.level === "error").map((f) => f.message)).toEqual([]);
  });
  it("names an item the book lists when a Clan 'Mech carried Inner Sphere Star League equipment the book does not lend", () => {
    const clan = plain(TW, { techBase: "clan", year: 3060 });
    clan.mounts.push(mount("is-ml", "medium-laser-is", "CT", 2));
    const lacks = copyToEdition(clan, MR, catalog).lacks;
    expect(lacks.some((l) => l.what === "Medium Laser" || l.why.includes("Inner Sphere"))).toBe(true);
  });
});

describe("what a copy is", () => {
  it("is a new unit: a new id, a suffix on the model, and the source untouched", () => {
    const source = plain(TW);
    const before = structuredClone(source);
    const copy = copyToEdition(source, MR, catalog);
    expect(copy.record.id).not.toBe(source.id);
    expect(copy.record.name).toEqual({ chassis: source.name.chassis, model: `${source.name.model} (copy)` });
    expect(source).toEqual(before);
    copy.record.mounts[0]!.name = "changed";
    expect(source).toEqual(before);
  });
});

describe("copying a Master Rules, Revised 'Mech to Total Warfare", () => {
  it("lists a row only that book prints, and keeps it", () => {
    const source = plain(MR);
    source.mounts.push(mount("tom", "long-tom-artillery-is", "RT", 2));
    const copy = copyToEdition(source, TW, catalog);
    expect(copy.record.mounts.some((m) => m.equipmentId === "long-tom-artillery-is")).toBe(true);
    expect(whats(copy.lacks)).toContain("Long Tom Artillery");
  });
  it("asks the level the unit needs, and says the unit has no year where that level needs one", () => {
    const plainCopy = copyToEdition(plain(MR), TW, catalog);
    expect(plainCopy.record.editionId).toBe(TW);
    expect(plainCopy.record.rulesLevel).toBe("introductory");
    expect(whats(plainCopy.lacks)).not.toContain("A year");
    const source = plain(MR);
    source.mounts.push(mount("thumper", "thumper-artillery-is", "RT", 2));
    const copy = copyToEdition(source, TW, catalog);
    expect(copy.record.rulesLevel).not.toBe("introductory");
    expect(whats(copy.lacks)).toContain("A year");
  });
  it("a unit with a year already keeps it and lacks nothing", () => {
    expect(copyToEdition(plain(MR, { year: 3025 }), TW, catalog).lacks).toEqual([]);
  });
});

describe("copying an OmniMech", () => {
  const omni = () => splitRecord({ ...plain(TW), unitType: "omnimech", id: "omni-1" }, ["jj-1", "hs-1"], (() => { let n = 0; return () => `cfg-${++n}`; })());
  it("copies the chassis with every configuration, under a new id, and lists what any of them lacks once", () => {
    const chassis = omni();
    chassis.configurations[0]!.mounts.push({ ...mount("lppc", "light-ppc-is", "LT", 2), pod: true });
    chassis.configurations.push({ id: "cfg-9", code: "A", mounts: [{ ...mount("lppc2", "light-ppc-is", "RT", 2), pod: true }] });
    const before = structuredClone(chassis);
    const copy = copyChassisToEdition(chassis, MR, catalog);
    expect(copy.chassis.id).not.toBe(chassis.id);
    expect(copy.chassis.editionId).toBe(MR);
    expect(copy.chassis.configurations.map((c) => c.id)).toEqual(chassis.configurations.map((c) => c.id));
    expect(copy.chassis.primaryId).toBe(chassis.primaryId);
    expect(copy.chassis.name.chassis).toBe(`${chassis.name.chassis} (copy)`);
    expect([copy.chassis.rulesLevel, copy.chassis.year]).toEqual(["standard", null]);
    expect(whats(copy.lacks).filter((w) => w === "Light PPC")).toHaveLength(1);
    expect(chassis).toEqual(before);
  });
  it("lists the base's parts the target lacks", () => {
    const chassis = omni();
    chassis.base.chassis = { ...chassis.base.chassis, gyro: "xl" };
    expect(whats(copyChassisToEdition(chassis, MR, catalog).lacks)).toContain("XL gyro");
  });
});

describe("where a unit may be copied", () => {
  it("offers the offered editions other than the unit's own", () => {
    const ids = (id: string) => copyTargets(id).map((e) => e.id);
    expect(ids(TW)).toContain(MR);
    expect(ids(TW)).not.toContain(TW);
    expect(ids(MR)).toContain(TW);
    expect(ids(MR)).not.toContain(MR);
  });
});
