// Copying a unit to another edition: a new unit under the target, nothing taken out, and a list of what the target does not have.
import { beforeAll, describe, expect, it } from "vitest";
import { copyChassisToEdition, copyName, copyTargets, copyToEdition, fitToEdition, importEdition } from "./copy-edition";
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
  it("keeps the light PPC and the superheavy gyro and lists both (the XL gyro is Maximum Tech's now, p. 62)", () => {
    const source = plain(TW);
    source.mounts.push(mount("lppc", "light-ppc-is", "LT", 2));
    source.chassis = { ...source.chassis, gyro: "superheavy" };
    const copy = copyToEdition(source, MR, catalog);
    expect(copy.record.editionId).toBe(MR);
    expect(copy.record.mounts.some((m) => m.equipmentId === "light-ppc-is")).toBe(true);
    expect(copy.record.chassis.gyro).toBe("superheavy");
    expect(whats(copy.lacks)).toEqual(expect.arrayContaining(["Light PPC", "Superheavy gyro"]));
    // A row shows only what is lacking: no reason where the dialog's heading already says it.
    expect(copy.lacks.filter((l) => l.what === "Light PPC" || l.what === "Superheavy gyro").map((l) => l.why)).toEqual([undefined, undefined]);
  });
  it("keeps the Mixed tech base, which Maximum Tech lists as Level Three (p. 57), so it is no lack and the copy is at Level Three", () => {
    const copy = copyToEdition(plain(TW, { techBase: "mixed" }), MR, catalog);
    expect(copy.record.techBase).toBe("mixed");
    expect(whats(copy.lacks)).not.toContain("Mixed technology");
    expect(copy.record.rulesLevel).toBe("experimental");
  });
  it("lists a unit type the target does not build", () => {
    const copy = copyToEdition(plain(TW, { unitType: "industrialmech" }), MR, catalog);
    expect(whats(copy.lacks)).toContain("IndustrialMech");
  });
  it("lists a body type and an option the target does not list, and keeps patchwork armor, which Maximum Tech lists (p. 75)", () => {
    const copy = copyToEdition(plain(TW, { configuration: "tripod", patchwork: { HD: "ferro-fibrous" }, frankenmech: { donors: {} } }), MR, catalog);
    expect(whats(copy.lacks)).toEqual(expect.arrayContaining(["Tripod body", "The FrankenMech option"]));
    expect(whats(copy.lacks)).not.toContain("Patchwork armor");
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
  it("copies a plain 'Mech with no year and no era with nothing lacking, and the copy has no errors", () => {
    const copy = copyToEdition(plain(TW, { year: null }), MR, catalog);
    expect(copy.lacks).toEqual([]);
    expect(runChecks(copy.record, catalog).filter((f) => f.level === "error").map((f) => f.message)).toEqual([]);
  });
  it("says the year and the era are left off when the source has them and the target names no eras", () => {
    expect(copyToEdition(plain(TW), MR, catalog).lacks.map((l) => l.what)).toEqual(["Year"]);
    expect(whats(copyToEdition(plain(TW, { year: null, era: "star-league" }), MR, catalog).lacks)).toEqual(["Era"]);
    expect(whats(copyToEdition(plain(TW, { era: "star-league" }), MR, catalog).lacks)).toEqual(["Year and era"]);
    expect(whats(copyToEdition(plain(TW, { year: null }), MR, catalog).lacks)).toEqual([]);
  });
  it("reads the level afresh under an edition that gives levels by list: nothing about a level is left off, and the copy is at the lowest level of its ladder that takes what it carries", () => {
    // Plan 9: Master Rules, Revised has levels of its own (Level Two and Level Three), so the source's Advanced is not carried and not a lack either.
    const above = copyToEdition(plain(TW, { year: null, rulesLevel: "advanced" }), MR, catalog);
    expect(whats(above.lacks)).toEqual([]);
    expect(above.record.rulesLevel).toBe("standard");
    expect(copyToEdition(plain(TW, { year: null, rulesLevel: "introductory" }), MR, catalog).lacks).toEqual([]);
    expect(copyToEdition(plain(TW, { year: null, rulesLevel: "standard" }), MR, catalog).lacks).toEqual([]);
  });
  it("lists a weight outside the target's, a superheavy 'Mech under the book that has none", () => {
    const heavy = copyToEdition(plain(TW, { year: null, tons: 105 }), MR, catalog);
    expect(whats(heavy.lacks)).toEqual(["105 tons"]);
    expect(heavy.lacks[0]?.why).toContain("20 to 100");
    expect(copyToEdition(plain(TW, { year: null, tons: 100 }), MR, catalog).lacks).toEqual([]);
    expect(copyToEdition(plain(MR, { tons: 100 }), TW, catalog).lacks.some((l) => l.what.includes("tons"))).toBe(false);
  });
  it("gives a reason only where it says more than the heading does", () => {
    const source = plain(TW, { year: null, techBase: "mixed" });
    source.mounts.push(mount("lppc", "light-ppc-is", "LT", 2));
    const lacks = copyToEdition(source, MR, catalog).lacks;
    expect(lacks.find((l) => l.what === "Light PPC")?.why).toBeUndefined();
    const tom = plain(MR);
    tom.mounts.push(mount("tom", "ammo-flare-lrm-is", "RT", 2));
    expect(copyToEdition(tom, TW, catalog).lacks.find((l) => l.what === "Flare LRM Ammo")?.why).toBe("Only Master Rules, Revised prints it.");
  });
  it("names an item the book lists when a Clan 'Mech carried Inner Sphere Star League equipment the book does not lend", () => {
    const clan = plain(TW, { techBase: "clan", year: 3060 });
    clan.mounts.push(mount("is-ml", "medium-laser-is", "CT", 2));
    const lacks = copyToEdition(clan, MR, catalog).lacks;
    expect(lacks.some((l) => l.what === "Medium Laser" || (l.why ?? "").includes("Inner Sphere"))).toBe(true);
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

describe("the OFFICIAL mark and the import baseline", () => {
  const mark = { status: "official" as const, book: "Total Warfare", page: 1, design: "x" };
  const baseline = (record: MechRecord) => ({ name: record.name, notes: record.notes, tons: record.tons, year: record.year, techBase: record.techBase, configuration: record.configuration, chassis: record.chassis, armor: record.armor, arms: record.arms, patchwork: record.patchwork, mounts: record.mounts });
  const marked = (editionId: string): MechRecord => {
    const record = plain(editionId, { official: mark });
    record.source = { kind: "mordel", unitType: "mech", id: 1, designer: "a", fetchedAt: "2026-01-01", original: {}, values: {}, baseline: baseline(record) };
    return record;
  };
  it("is not carried to the copy, in either direction; the source stays as it is", () => {
    for (const [from, to] of [[TW, MR], [MR, TW]] as const) {
      const source = marked(from);
      const before = structuredClone(source);
      const copy = copyToEdition(source, to, catalog);
      expect(copy.record.official).toBeUndefined();
      expect(source).toEqual(before);
    }
  });
  it("keeps the source's figures and drops its baseline, which compares the design as imported", () => {
    const copy = copyToEdition(marked(TW), MR, catalog);
    expect(copy.record.source).toMatchObject({ kind: "mordel", id: 1 });
    expect(copy.record.source?.baseline).toBeUndefined();
  });
  it("is not carried by an OmniMech copy: not on the chassis, nor on any configuration", () => {
    const chassis = splitRecord({ ...plain(TW), unitType: "omnimech", id: "omni-1" }, ["jj-1", "hs-1"], (() => { let n = 0; return () => `cfg-${++n}`; })());
    chassis.official = mark;
    chassis.source = marked(TW).source;
    for (const c of chassis.configurations) c.official = mark;
    const copy = copyChassisToEdition(chassis, MR, catalog).chassis;
    expect(copy.official).toBeUndefined();
    expect(copy.configurations.every((c) => c.official === undefined)).toBe(true);
    expect(copy.source?.baseline).toBeUndefined();
    expect(chassis.official).toEqual(mark);
  });
});

describe("copying a Master Rules, Revised 'Mech to Total Warfare", () => {
  it("lists a row only that book prints, and keeps it", () => {
    const source = plain(MR);
    source.mounts.push(mount("tom", "ammo-flare-lrm-is", "RT", 2));
    const copy = copyToEdition(source, TW, catalog);
    expect(copy.record.mounts.some((m) => m.equipmentId === "ammo-flare-lrm-is")).toBe(true);
    expect(whats(copy.lacks)).toContain("Flare LRM Ammo");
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
    // The Light PPC is on no list of the edition (the Master Rules book does not print it), so the chassis lands on the level its lists open at.
    expect([copy.chassis.rulesLevel, copy.chassis.year]).toEqual(["unlimited", null]);
    expect(whats(copy.lacks).filter((w) => w === "Light PPC")).toHaveLength(1);
    expect(chassis).toEqual(before);
  });
  it("lists the base's parts the target lacks", () => {
    const chassis = omni();
    chassis.base.chassis = { ...chassis.base.chassis, gyro: "superheavy" };
    expect(whats(copyChassisToEdition(chassis, MR, catalog).lacks)).toContain("Superheavy gyro");
  });
});

describe("fitting a unit to its own edition", () => {
  it("takes the year and the era off a unit whose edition names none, reads a level its ladder lacks as the next one up, and leaves a current edition's unit alone", () => {
    // Master Rules, Revised has Level Two and Level Three and no Advanced (plan 9), so an Advanced unit stored under it reads as Level Three.
    const fitted = fitToEdition(plain(MR, { year: 3025, era: "star-league", rulesLevel: "advanced" }));
    expect([fitted.year, fitted.era, fitted.rulesLevel]).toEqual([null, undefined, "experimental"]);
    const current = plain(TW, { year: 3060, era: "clan-invasion", rulesLevel: "advanced" });
    const before = structuredClone(current);
    expect(fitToEdition(current)).toEqual(before);
  });
  it("reads an OmniMech chassis and each of its configurations the same way", () => {
    const chassis = splitRecord({ ...plain(MR, { year: 3025, rulesLevel: "advanced" }), unitType: "omnimech", id: "o" }, ["jj-1"], () => "cfg-1");
    chassis.configurations[0]!.year = 3030;
    chassis.configurations[0]!.rulesLevel = "advanced";
    fitToEdition(chassis);
    expect([chassis.year, chassis.rulesLevel, chassis.configurations[0]?.year, chassis.configurations[0]?.rulesLevel]).toEqual([null, "experimental", null, "experimental"]);
  });
  it("puts a unit the stored edition does not build under the default edition, with a note that says so", () => {
    expect(importEdition(MR, "mech")).toEqual({ editionId: MR });
    expect(importEdition(MR, "omnimech")).toEqual({ editionId: MR });
    expect(importEdition(TW, "protomech")).toEqual({ editionId: TW });
    expect(importEdition(MR, "protomech")).toEqual({ editionId: MR });
    expect(importEdition(MR, "industrialmech").note).toContain("IndustrialMechs");
  });
  it("names the family in the note as a reader would, not by its id", () => {
    const words = (family: string) => /does not build (.*), so this one/.exec(importEdition("compendium-1990", family).note ?? importEdition("third-edition", family).note ?? "")?.[1];
    expect(["vehicle", "support-vehicle", "lam", "quadvee"].map(words)).toEqual(["combat vehicles", "Support Vehicles", "Land-Air 'Mechs", "QuadVees"]);
  });
});

describe("where a unit may be copied", () => {
  it("offers the offered editions other than the unit's own", () => {
    const ids = (id: string) => copyTargets(id, "mech").map((e) => e.id);
    expect(ids(TW)).toContain(MR);
    expect(ids(TW)).not.toContain(TW);
    expect(ids(MR)).toContain(TW);
    expect(ids(MR)).not.toContain(MR);
    // The 1998 book builds the 'Mech, so a 'Mech may be copied to and from it (plan 1998, task 10).
    expect(ids(TW)).toContain("master-rules-1998");
    expect(ids("master-rules-1998")).toContain(MR);
  });
});

describe("the name of a copy", () => {
  it("adds the suffix to a name, and stands alone when the name is empty, so no name has a doubled or trailing space", () => {
    expect([copyName("TW-1"), copyName(""), copyName("  "), copyName(" TW-1 ")]).toEqual(["TW-1 (copy)", "(copy)", "(copy)", "TW-1 (copy)"]);
  });
  it("is what a unit with no model, and an OmniMech with no chassis name, are copied under", () => {
    const source = plain(TW);
    source.name = { chassis: "Hammer", model: "" };
    expect(copyToEdition(source, MR, catalog).record.name).toEqual({ chassis: "Hammer", model: "(copy)" });
    const chassis = splitRecord({ ...plain(TW), unitType: "omnimech", id: "omni-1" }, ["jj-1", "hs-1"], (() => { let n = 0; return () => `cfg-${++n}`; })());
    chassis.name = { chassis: "" };
    expect(copyChassisToEdition(chassis, MR, catalog).chassis.name.chassis).toBe("(copy)");
  });
});
