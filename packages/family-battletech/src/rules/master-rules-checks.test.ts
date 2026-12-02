// The checks of a 'Mech built under Master Rules, Revised: what its book lists, no rules levels, no Star League lending.
import { beforeAll, describe, expect, it } from "vitest";
import { MASTER_RULES_REVISED_RULES } from "../data/master-rules";
import { equipmentAvailable, partChoices } from "./availability";
import { runChecks } from "./checks";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { bipedRecord, mount } from "./fixtures";
import { armorPointsForTons, weights } from "./mech";
import type { MechRecord, Mount } from "./mech";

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

describe("the construction rules that differ", () => {
  const armorTons = (record: MechRecord) => weights(record, catalog.factsOf).lines.find((l) => l.label === "Armor")?.tons;
  const withArmor = (editionId: string, armorType: string, techBase: "inner-sphere" | "clan", points: number) =>
    under(editionId, { techBase, chassis: { ...under(editionId).chassis, armorType }, armor: { CT: { front: points } } });
  const rated = (id: string, record: MechRecord) => findings(record).filter((f) => f.check === id);
  const at = (editionId: string, mounts: MechRecord["mounts"], patch: Partial<MechRecord> = {}) => under(editionId, { mounts, ...patch });

  describe("armor weight (p. 119)", () => {
    it("rounds points to the nearest, so 63 Inner Sphere ferro-fibrous points are 3.5 tons, not 4", () => {
      expect([armorTons(withArmor(EDITION, "ferro-fibrous", "inner-sphere", 63)), armorTons(withArmor("total-warfare", "ferro-fibrous", "inner-sphere", 63))]).toEqual([3.5, 4]);
    });
    it("leaves standard armor as it was", () => {
      expect([17, 80, 169].map((p) => armorTons(withArmor(EDITION, "standard", "inner-sphere", p)))).toEqual([17, 80, 169].map((p) => armorTons(withArmor("total-warfare", "standard", "inner-sphere", p))));
    });
    it("buys 67 points with 3.5 tons of Clan ferro-fibrous, and rounds the points of a ton to the nearest", () => {
      const clan = withArmor(EDITION, "ferro-fibrous-clan", "clan", 0);
      expect(armorPointsForTons(clan, 3.5)).toBe(67);
      expect(armorPointsForTons(withArmor(EDITION, "ferro-fibrous", "inner-sphere", 0), 3.5)).toBe(63);
      expect(armorPointsForTons(withArmor("total-warfare", "ferro-fibrous", "inner-sphere", 0), 3.5)).toBe(62);
    });
  });

  describe("unused tonnage (p. 115)", () => {
    const light = (editionId: string, patch: Partial<MechRecord> = {}) => at(editionId, [], patch);
    it("is an error under the edition and a warning under Total Warfare", () => {
      const got = (editionId: string) => rated("weight", light(editionId)).filter((f) => f.message.includes("unused")).map((f) => [f.level, f.cite?.book]);
      expect(got(EDITION)).toEqual([["error", BOOK]]);
      expect(got("total-warfare")).toEqual([["warning", "TechManual"]]);
    });
    it("is not said of an OmniMech base, whose open tonnage is pod space", () => {
      const omni = { chassisId: "x", configurationId: "y", code: "Base", isBase: true as const, baseHeatSinks: 10, baseMountIds: [] };
      expect(rated("weight", light(EDITION, { omni })).filter((f) => f.level === "error")).toEqual([]);
    });
  });

  describe("minimum ammunition (p. 120)", () => {
    const need = (record: MechRecord) => rated("minimum-ammo", record);
    it("errors for an AC/10 with no ammunition, naming the weapon and the book", () => {
      const found = need(at(EDITION, [mount("g", "ac-10-is", "RT", null)]));
      expect(found.map((f) => [f.level, f.where, f.cite])).toEqual([["error", { mountId: "g" }, { book: BOOK, page: 120 }]]);
      expect(found[0]?.message).toContain("Autocannon/10");
    });
    it("passes with one ton of its ammunition, and fails with another weapon's", () => {
      expect(need(at(EDITION, [mount("g", "ac-10-is", "RT", null), mount("b", "ammo-ac-10-is", "LT", null)]))).toEqual([]);
      expect(need(at(EDITION, [mount("g", "ac-10-is", "RT", null), mount("b", "ammo-ac-5-is", "LT", null)]))).toHaveLength(1);
    });
    it("counts a special munition of the same weapon", () => {
      expect(need(at(EDITION, [mount("g", "lb-10-x-ac-is", "RT", null), mount("b", "ammo-lb-10-x-cluster-is", "LT", null)]))).toEqual([]);
    });
    it("takes a half-ton bin for a machine gun, and none for nothing", () => {
      expect(need(at(EDITION, [mount("g", "machine-gun-is", "RA", null), mount("b", "ammo-machine-gun-half-is", "LT", null)]))).toEqual([]);
      expect(need(at(EDITION, [mount("g", "machine-gun-is", "RA", null)]))).toHaveLength(1);
    });
    it("asks one bin of a class, however many launchers of it", () => {
      const lrms = [mount("a", "lrm-10-is", "RT", null), mount("b", "lrm-10-is", "LT", null)];
      expect(need(at(EDITION, lrms))).toHaveLength(1);
      expect(need(at(EDITION, [...lrms, mount("x", "ammo-lrm-10-is", "CT", null)]))).toEqual([]);
    });
    it("needs none for a rocket launcher, a laser, or the base of an OmniMech", () => {
      expect(need(at(EDITION, [mount("r", "rocket-launcher-10-is", "RT", null), mount("l", "medium-laser-is", "RA", null)]))).toEqual([]);
      const omni = { chassisId: "x", configurationId: "y", code: "Base", isBase: true as const, baseHeatSinks: 10, baseMountIds: ["g"] };
      expect(need(at(EDITION, [mount("g", "ac-10-is", "RT", null)], { omni }))).toEqual([]);
    });
    it("asks it of an anti-missile system, and of nothing under Total Warfare", () => {
      expect(need(at(EDITION, [mount("a", "ams-is", "RT", null)]))).toHaveLength(1);
      expect(need(at("total-warfare", [mount("g", "ac-10-is", "RT", null)]))).toEqual([]);
    });
  });

  describe("Artemis IV (p. 131)", () => {
    const art = (id: string, host: string, loc: Mount["location"] = "RT") => ({ ...mount(id, "artemis-iv-is", loc, null), linkedTo: host });
    const lrmAndSrm = [mount("lrm", "lrm-10-is", "RT", null), art("a", "lrm"), mount("srm", "srm-4-is", "LT", null)];
    it("holds per class: LRMs with Artemis and SRMs without pass", () => {
      expect(rated("artemis", at(EDITION, lrmAndSrm))).toEqual([]);
    });
    it("is all launchers together under Total Warfare, where the SRM needs one too", () => {
      expect(rated("artemis", at("total-warfare", lrmAndSrm))).toHaveLength(1);
    });
    it("still wants every launcher of a class to have it", () => {
      const found = rated("artemis", at(EDITION, [...lrmAndSrm, mount("lrm2", "lrm-15-is", "LA", null)]));
      expect(found.map((f) => [f.level, f.where?.mountId, f.cite])).toEqual([["error", "lrm2", { book: BOOK, page: 131 }]]);
    });
    it("lets one in the head serve a center torso launcher", () => {
      const record = at(EDITION, [mount("lrm", "lrm-10-is", "CT", null), art("a", "lrm", "HD")]);
      expect([rated("artemis", record), rated("placement", record)]).toEqual([[], []]);
      expect(rated("placement", { ...record, editionId: "total-warfare" })).toHaveLength(1);
    });
    it("does not let the head serve a side torso launcher", () => {
      expect(rated("placement", at(EDITION, [mount("lrm", "lrm-10-is", "RT", null), art("a", "lrm", "HD")]))).toHaveLength(1);
    });
  });

  describe("hatchet and sword (pp. 138, 147)", () => {
    type Arm = { lowerArm: boolean; hand: boolean };
    const armsFindings = (editionId: string, id: string, arm: Arm) => rated("arms", at(editionId, [mount("b", id, "RA", null)], { arms: { RA: arm } } as Partial<MechRecord>));
    it("want only the hand under the edition", () => {
      expect(armsFindings(EDITION, "hatchet-is", { lowerArm: false, hand: true })).toEqual([]);
      const lost = armsFindings(EDITION, "hatchet-is", { lowerArm: true, hand: false });
      expect(lost.map((f) => [f.level, f.cite])).toEqual([["error", { book: BOOK, page: 138 }]]);
      expect(lost[0]?.message).toContain("hand actuator");
      expect(armsFindings(EDITION, "sword-is", { lowerArm: true, hand: false }).map((f) => f.cite)).toEqual([{ book: BOOK, page: 147 }]);
    });
    it("want the lower arm and the hand elsewhere", () => {
      const lost = armsFindings("total-warfare", "hatchet-is", { lowerArm: false, hand: true });
      expect(lost.map((f) => f.cite?.book)).toEqual(["TechManual"]);
      expect(lost[0]?.message).toContain("full set of arm actuators");
    });
  });

  describe("one to a unit (pp. 136, 147, 148)", () => {
    const two = (id: string) => [mount("a", id, "RT", null), mount("b", id, "LT", null)];
    it("errors on a second ECM suite, TAG or targeting computer, citing the page", () => {
      expect(rated("one-per-unit", at(EDITION, two("guardian-ecm-suite-is"))).map((f) => [f.level, f.where, f.cite])).toEqual([["error", { mountId: "b" }, { book: BOOK, page: 136 }]]);
      expect(rated("one-per-unit", at(EDITION, two("tag-is"))).map((f) => f.cite?.page)).toEqual([147]);
      expect(rated("one-per-unit", at(EDITION, two("targeting-computer-is"))).map((f) => f.cite?.page)).toEqual([148]);
    });
    it("passes with one of each, and says nothing under Total Warfare", () => {
      expect(rated("one-per-unit", at(EDITION, [mount("a", "guardian-ecm-suite-is", "RT", null), mount("b", "tag-is", "LT", null)]))).toEqual([]);
      expect(rated("one-per-unit", at("total-warfare", two("guardian-ecm-suite-is")))).toEqual([]);
    });
    it("does not count a Light TAG as a TAG", () => {
      expect(rated("one-per-unit", at(EDITION, [mount("a", "tag-clan", "RT", null), mount("b", "light-tag-clan", "LT", null)], { techBase: "clan" }))).toEqual([]);
    });
  });
});
