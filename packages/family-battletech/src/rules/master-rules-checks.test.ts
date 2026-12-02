// The checks of a 'Mech built under Master Rules, Revised: what its book lists, no rules levels, no Star League lending.
import { beforeAll, describe, expect, it } from "vitest";
import { MASTER_RULES_REVISED_RULES } from "../data/master-rules";
import { equipmentAvailable, partChoices } from "./availability";
import { runChecks } from "./checks";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { bipedRecord, mount } from "./fixtures";
import type { MechRecord } from "./mech";

const EDITION = "master-rules-revised";
const BOOK = "BattleTech Master Rules, Revised Edition";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const under = (editionId: string, patch: Partial<MechRecord> = {}): MechRecord =>
  bipedRecord({ editionId, techBase: "inner-sphere", year: null, rulesLevel: "standard", ...patch });
const findings = (record: MechRecord) => runChecks(record, catalog);
const offered = (id: string, record: MechRecord) => equipmentAvailable(catalog.byId(id)!, record, catalog);
const notListed = (record: MechRecord) => findings(record).filter((f) => f.message.includes("Master Rules, Revised"));

describe("rules levels under the edition", () => {
  it("offers a row the book lists whatever its level, where Total Warfare hides it at Standard", () => {
    expect([offered("thumper-artillery-is", under(EDITION)), offered("thumper-artillery-is", under("total-warfare"))]).toEqual([true, false]);
  });
  it("asks nothing of the level for it", () => {
    const record = under(EDITION, { mounts: [mount("t", "thumper-artillery-is", "RT", null)] });
    expect(findings(record).filter((f) => f.check === "level")).toEqual([]);
    expect(findings({ ...record, editionId: "total-warfare" }).filter((f) => f.check === "level")).not.toEqual([]);
  });
});

describe("what the book does not list", () => {
  it("is an error for a mount, naming the book", () => {
    const record = under(EDITION, { mounts: [mount("m", "light-ppc-is", "RA", null)] });
    const found = findings(record).filter((f) => f.check === "availability" && f.level === "error");
    expect(found).toHaveLength(1);
    expect(found[0]?.message).toContain("Master Rules, Revised");
    expect(found[0]?.cite).toEqual({ book: BOOK, page: 115 });
    expect(found[0]?.where).toEqual({ mountId: "m" });
    expect(notListed({ ...record, editionId: "total-warfare" })).toEqual([]);
  });
  it("is an error for a part", () => {
    const record = under(EDITION, { chassis: { ...under(EDITION).chassis, engine: { type: "compact", rating: 200 } } });
    const found = findings(record).filter((f) => f.check === "parts" && f.level === "error");
    expect(found.map((f) => f.where)).toEqual([{ field: "chassis.engine" }]);
    expect(found[0]?.message).toContain("Master Rules, Revised");
    expect(found[0]?.cite).toEqual({ book: BOOK, page: 115 });
    expect(notListed({ ...record, editionId: "total-warfare" })).toEqual([]);
  });
  it("is an error for a body type", () => {
    const record = under(EDITION, { configuration: "tripod" });
    const found = findings(record).filter((f) => f.check === "configuration" && f.message.includes("Master Rules, Revised"));
    expect(found.map((f) => [f.level, f.where])).toEqual([["error", { field: "configuration" }]]);
    expect(notListed({ ...record, editionId: "total-warfare" })).toEqual([]);
  });
  it("is an error for an option, and for a unit type", () => {
    const patchwork = under(EDITION, { patchwork: { HD: "ferro-fibrous" } });
    expect(findings(patchwork).filter((f) => f.check === "parts" && f.message.includes("Master Rules, Revised"))).toHaveLength(1);
    const industrial = under(EDITION, { unitType: "industrialmech" });
    expect(findings(industrial).filter((f) => f.check === "unit-type" && f.level === "error" && f.message.includes("Master Rules, Revised"))).toHaveLength(1);
  });
});

describe("no Star League lending under the edition", () => {
  const clan = (editionId: string, patch: Partial<MechRecord> = {}) => under(editionId, { techBase: "clan", ...patch });
  it("errors on an Inner Sphere engine in a Clan 'Mech and offers it only its own", () => {
    const record = clan(EDITION, { chassis: { ...under(EDITION).chassis, engine: { type: "xl", rating: 200 } } });
    expect(findings(record).filter((f) => f.check === "parts" && f.level === "error")).toHaveLength(1);
    expect(partChoices("engine", record, "").map(([key]) => key)).toEqual(["standard", "xl-clan"]);
  });
  it("does not offer or accept an Inner Sphere row, where Total Warfare lends it from the Star League", () => {
    expect([offered("medium-laser-is", clan(EDITION)), offered("medium-laser-is", clan("total-warfare"))]).toEqual([false, true]);
    expect(catalog.offered(EDITION, { techBase: "clan", year: null, level: "standard" }).map((r) => r.id)).not.toContain("medium-laser-is");
    expect(catalog.offered("total-warfare", { techBase: "clan", year: null, level: "standard" }).map((r) => r.id)).toContain("medium-laser-is");
    const mounted = { mounts: [mount("m", "medium-laser-is", "RA", null)] };
    const says = (editionId: string) => findings(clan(editionId, mounted)).filter((f) => f.check === "availability" && f.message.includes("equipment, which"));
    expect(says(EDITION)).toHaveLength(1);
    expect(says("total-warfare")).toEqual([]);
  });
});

describe("the checks the book has no rules for", () => {
  it("return nothing under the edition, and something under Total Warfare", () => {
    const odd = { era: "no-such-era", tons: 105, rulesLevel: "introductory" as const, mounts: [mount("t", "thumper-artillery-is", "RT", null)] };
    const ids = (editionId: string) => new Set(findings(under(editionId, { ...odd, year: 3025 })).map((f) => (f.where?.field === "era" ? "era" : f.check))); // the era check reports under "availability"
    const old = ids(EDITION);
    expect(MASTER_RULES_REVISED_RULES.checksOff.filter((id) => old.has(id))).toEqual([]);
    const now = ids("total-warfare");
    expect(["era", "level", "superheavy"].filter((id) => !now.has(id))).toEqual([]);
  });
});
