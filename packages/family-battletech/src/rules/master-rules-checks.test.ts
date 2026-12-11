// The checks of a 'Mech built under Master Rules, Revised: what its book lists, no rules levels, no Star League lending.
import { beforeAll, describe, expect, it } from "vitest";
import { MASTER_RULES_REVISED_LIST } from "../data/equipment/master-rules";
import { MASTER_RULES_REVISED_RULES } from "../data/master-rules";
import { editionName } from "../data/editions";
import { equipmentAvailable, partChoices } from "./availability";
import { runChecks } from "./checks";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { eachRow } from "./each-row";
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
/** The single-shot launchers the book lists (p. 140): the catalog's one-shot rows, by the "-os-" before the tech base ending. */
const ONE_SHOT_LISTED = MASTER_RULES_REVISED_LIST.filter(([id]) => /-os-(is|clan)$/.test(id));
const offered = (id: string, record: MechRecord) => equipmentAvailable(catalog.byId(id)!, record, catalog);
const notListed = (record: MechRecord) => findings(record).filter((f) => f.message.includes("Master Rules, Revised"));

describe("rules levels under the edition", () => {
  eachRow<[string, () => void | Promise<void>]>([
    ["offers a row the book lists whatever its level, where Total Warfare hides it at Standard", () => {
      expect([offered("thumper-artillery-is", under(EDITION)), offered("thumper-artillery-is", under("total-warfare"))]).toEqual([true, false]);
    }],
    ["asks nothing of the level for it", () => {
      const record = under(EDITION, { mounts: [mount("t", "thumper-artillery-is", "RT", null)] });
      expect(findings(record).filter((f) => f.check === "level")).toEqual([]);
      expect(findings({ ...record, editionId: "total-warfare" }).filter((f) => f.check === "level")).not.toEqual([]);
    }],
  ])("rules levels under the edition: %s", (_name, run) => run());
});

describe("what the book does not list", () => {
  eachRow<[string, () => void | Promise<void>]>([
    ["is an error for a mount, naming the book", () => {
      const record = under(EDITION, { mounts: [mount("m", "light-ppc-is", "RA", null)] });
      const found = findings(record).filter((f) => f.check === "availability" && f.level === "error");
      expect(found).toHaveLength(1);
      expect(found[0]?.message).toContain("Master Rules, Revised");
      expect(found[0]?.cite).toEqual({ book: BOOK, page: 115 });
      expect(found[0]?.where).toEqual({ mountId: "m" });
      expect(notListed({ ...record, editionId: "total-warfare" })).toEqual([]);
    }],
    ["is an error for a part", () => {
      const record = under(EDITION, { chassis: { ...under(EDITION).chassis, engine: { type: "prototype-xl", rating: 200 } } });
      const found = findings(record).filter((f) => f.check === "parts" && f.level === "error");
      expect(found.map((f) => f.where)).toEqual([{ field: "chassis.engine" }]);
      expect(found[0]?.message).toContain("Master Rules, Revised");
      expect(found[0]?.cite).toEqual({ book: BOOK, page: 115 });
      expect(notListed({ ...record, editionId: "total-warfare" })).toEqual([]);
    }],
    ["is an error for a body type", () => {
      const record = under(EDITION, { configuration: "tripod" });
      const found = findings(record).filter((f) => f.check === "configuration" && f.message.includes("Master Rules, Revised"));
      expect(found.map((f) => [f.level, f.where])).toEqual([["error", { field: "configuration" }]]);
      expect(notListed({ ...record, editionId: "total-warfare" })).toEqual([]);
    }],
    ["is an error for an option, and for a unit type", () => {
      // The FrankenMech option is on no list of the edition (patchwork armor is Maximum Tech's, p. 75).
      const frank = under(EDITION, { frankenmech: { donors: {} } });
      expect(findings(frank).filter((f) => f.check === "parts" && f.message.includes("Master Rules, Revised"))).toHaveLength(1);
      const industrial = under(EDITION, { unitType: "industrialmech" });
      const said = findings(industrial).filter((f) => f.check === "unit-type" && f.level === "error" && f.message.includes("Master Rules, Revised"));
      expect(said.map((f) => f.message)).toEqual(["Master Rules, Revised has no IndustrialMech rules; build this unit under a current edition."]);
    }],
    ["names the record's own edition for a row only this book prints, not the game", () => {
      const record = under("total-warfare", { mounts: [mount("l", "ammo-flare-lrm-is", "RT", null)] });
      const said = findings(record).filter((f) => f.check === "availability" && f.message.includes("printed only")).map((f) => f.message);
      expect(said).toEqual([`l is printed only in Master Rules, Revised; a 'Mech under ${editionName("total-warfare")} may not carry it.`]);
    }],
    ["does not say twice that an item of another game is unlisted", () => {
      const record = under(EDITION, { mounts: [mount("b", "light-blazer-gothic", "RA", null)] });
      const said = findings(record).filter((f) => f.check === "availability" && f.level === "error" && f.where?.mountId === "b");
      // Plan 9: the edition lifts its lists at Unlimited, as Gothic does, so an item of another game is reported once, as an item no list of the edition names (it was "equipment, which a Master Rules 'Mech may not use" while the edition never lifted them).
      expect(said.map((f) => f.message)).toEqual([expect.stringContaining("is not in Master Rules, Revised")]);
    }],
    ["asks Level Three of Mixed technology, which Maximum Tech lists (p. 57), and cites that page", () => {
      // The edition has no tech base left that no book of it names, so the unit-type error for a base is no longer reachable; the level check says it instead.
      const found = findings(under(EDITION, { techBase: "mixed" })).filter((f) => f.level === "error" && f.where?.field === "techBase");
      expect(found.map((f) => [f.check, f.cite])).toEqual([["level", { book: "Maximum Tech, Revised", page: 57 }]]);
      expect(found[0]?.message).toContain("Level Three");
      expect(findings(under("total-warfare", { techBase: "mixed" })).filter((f) => f.check === "unit-type" && f.level === "error")).toEqual([]);
    }],
    ["runs the patchwork check, which is Maximum Tech's option now (p. 75), and leaves FrankenMech to the one 'not listed' error", () => {
      const patchwork = under(EDITION, { patchwork: { LT: "ferro-fibrous" } });
      expect(findings(patchwork).filter((f) => f.check === "patchwork")).toEqual([]); // a legal patchwork 'Mech draws no finding of its own
      const nowhere = under(EDITION, { patchwork: { CL: "ferro-fibrous" } }); // a biped has no center leg: the check runs under the edition now, as it does under Total Warfare
      expect(findings(nowhere).filter((f) => f.check === "patchwork")).not.toEqual([]);
      expect(findings({ ...nowhere, editionId: "total-warfare" }).filter((f) => f.check === "patchwork")).not.toEqual([]);
      const franken = under(EDITION, { frankenmech: { donors: { LL: 20 } } });
      expect(findings(franken).filter((f) => f.check === "frankenmech")).toEqual([]);
      expect(findings(franken).filter((f) => f.check === "parts" && f.where?.field === "frankenmech")).toHaveLength(1);
      expect(findings({ ...franken, editionId: "total-warfare" }).filter((f) => f.check === "frankenmech")).not.toEqual([]);
    }],
  ])("what the book does not list: %s", (_name, run) => run());
});

describe("no Star League lending under the edition", () => {
  const clan = (editionId: string, patch: Partial<MechRecord> = {}) => under(editionId, { techBase: "clan", ...patch });
  eachRow<[string, () => void | Promise<void>]>([
    ["errors on an Inner Sphere engine in a Clan 'Mech and offers it only its own", () => {
      const record = clan(EDITION, { chassis: { ...under(EDITION).chassis, engine: { type: "xl", rating: 200 } } });
      expect(findings(record).filter((f) => f.check === "parts" && f.level === "error")).toHaveLength(1);
      expect(partChoices("engine", record, "").map(([key]) => key)).toEqual(["standard", "xl-clan"]);
    }],
    ["does not offer or accept an Inner Sphere row, where Total Warfare lends it from the Star League", () => {
      expect([offered("medium-laser-is", clan(EDITION)), offered("medium-laser-is", clan("total-warfare"))]).toEqual([false, true]);
      expect(catalog.offered(EDITION, { techBase: "clan", year: null, level: "standard" }).map((r) => r.id)).not.toContain("medium-laser-is");
      expect(catalog.offered("total-warfare", { techBase: "clan", year: null, level: "standard" }).map((r) => r.id)).toContain("medium-laser-is");
      const mounted = { mounts: [mount("m", "medium-laser-is", "RA", null)] };
      const says = (editionId: string) => findings(clan(editionId, mounted)).filter((f) => f.check === "availability" && f.message.includes("equipment, which"));
      expect(says(EDITION)).toHaveLength(1);
      expect(says("total-warfare")).toEqual([]);
    }],
  ])("no Star League lending: %s", (_name, run) => run());
});

describe("the checks the book has no rules for", () => {
  it("return nothing under the edition, and something under Total Warfare", () => {
    const odd = { era: "no-such-era", tons: 105, rulesLevel: "introductory" as const, mounts: [mount("t", "thumper-artillery-is", "RT", null)] };
    const ids = (editionId: string) => new Set(findings(under(editionId, { ...odd, year: 3025 })).map((f) => (f.where?.field === "era" ? "era" : f.check))); // the era check reports under "availability"
    const old = ids(EDITION);
    expect(MASTER_RULES_REVISED_RULES.checksOff.filter((id) => old.has(id))).toEqual([]);
    // The 105-ton 'Mech is no band of this book (pp. 115-116: 20 to 100 tons): the weight check says so, citing the book.
    const heavy = findings(under(EDITION, { ...odd, year: 3025 })).filter((f) => f.check === "weight" && f.level === "error" && f.message.includes("is not allowed"));
    expect(heavy.map((f) => f.cite)).toEqual([{ book: BOOK, page: 116 }]);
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
    eachRow<[string, () => void | Promise<void>]>([
      ["rounds points to the nearest, so 63 Inner Sphere ferro-fibrous points are 3.5 tons, not 4", () => {
        expect([armorTons(withArmor(EDITION, "ferro-fibrous", "inner-sphere", 63)), armorTons(withArmor("total-warfare", "ferro-fibrous", "inner-sphere", 63))]).toEqual([3.5, 4]);
      }],
      ["leaves standard armor as it was", () => {
        expect([17, 80, 169].map((p) => armorTons(withArmor(EDITION, "standard", "inner-sphere", p)))).toEqual([17, 80, 169].map((p) => armorTons(withArmor("total-warfare", "standard", "inner-sphere", p))));
      }],
      ["buys 58 points with 3 tons of Clan ferro-fibrous, where flooring gives 57, and 3 tons hold 58", () => {
        const clan = (editionId: string) => withArmor(editionId, "ferro-fibrous-clan", "clan", 58);
        expect([armorPointsForTons(clan(EDITION), 3), armorPointsForTons(clan("total-warfare"), 3)]).toEqual([58, 57]);
        expect([armorTons(clan(EDITION)), armorTons(clan("total-warfare"))]).toEqual([3, 3.5]);
      }],
      ["is no tons for no points, never minus zero", () => {
        for (const points of [0, -4]) expect(armorTons(withArmor(EDITION, "standard", "inner-sphere", points))).toBe(0);
        expect(armorTons(withArmor(EDITION, "ferro-fibrous", "inner-sphere", 0))).toBe(0);
      }],
      ["buys 67 points with 3.5 tons of Clan ferro-fibrous, and rounds the points of a ton to the nearest", () => {
        const clan = withArmor(EDITION, "ferro-fibrous-clan", "clan", 0);
        expect(armorPointsForTons(clan, 3.5)).toBe(67);
        expect(armorPointsForTons(withArmor(EDITION, "ferro-fibrous", "inner-sphere", 0), 3.5)).toBe(63);
        expect(armorPointsForTons(withArmor("total-warfare", "ferro-fibrous", "inner-sphere", 0), 3.5)).toBe(62);
      }],
    ])("armor weight (p. 119): %s", (_name, run) => run());
  });

  describe("tonnage (pp. 115-116)", () => {
    const light = (editionId: string, patch: Partial<MechRecord> = {}) => at(editionId, [], patch);
    const says = (tons: number, editionId = EDITION) => rated("weight", light(editionId, { tons })).filter((f) => f.level === "error" && f.message.includes("is not allowed"));
    it("is 20 to 100 tons in steps of 5: a superheavy .Mech is an error citing the book", () => {
      expect(says(105).map((f) => f.cite)).toEqual([{ book: BOOK, page: 116 }]);
      expect(says(15)).toEqual([]); // a very light weight is the level check's to name (Level Three, Maximum Tech p. 64), once: review 9, T37
      expect(says(105)[0]?.message).not.toContain("superheavy");
      expect(says(105, "total-warfare")).toEqual([]);
      expect(says(100)).toEqual([]);
    });
  });

  describe("unused tonnage (p. 115)", () => {
    const light = (editionId: string, patch: Partial<MechRecord> = {}) => at(editionId, [], patch);
    eachRow<[string, () => void | Promise<void>]>([
      ["is an error under the edition and a warning under Total Warfare", () => {
        const got = (editionId: string) => rated("weight", light(editionId)).filter((f) => f.message.includes("unused")).map((f) => [f.level, f.cite?.book]);
        expect(got(EDITION)).toEqual([["error", BOOK]]);
        expect(got("total-warfare")).toEqual([["warning", "TechManual"]]);
      }],
      ["is an error for an OmniMech configuration too, whose pods must fill the base's open tonnage", () => {
        const omni = { chassisId: "x", configurationId: "y", code: "A", baseHeatSinks: 10, baseMountIds: [] };
        expect(rated("weight", light(EDITION, { omni })).filter((f) => f.level === "error" && f.message.includes("unused")).map((f) => f.cite)).toEqual([{ book: BOOK, page: 116 }]);
      }],
      ["is not said of an OmniMech base, whose open tonnage is pod space", () => {
        const omni = { chassisId: "x", configurationId: "y", code: "Base", isBase: true as const, baseHeatSinks: 10, baseMountIds: [] };
        expect(rated("weight", light(EDITION, { omni })).filter((f) => f.level === "error")).toEqual([]);
      }],
    ])("unused tonnage (p. 115): %s", (_name, run) => run());
  });

  describe("minimum ammunition (p. 120)", () => {
    const need = (record: MechRecord) => rated("minimum-ammo", record);
    eachRow<[string, () => void | Promise<void>]>([
      ["errors for an AC/10 with no ammunition, naming the weapon and the book", () => {
        const found = need(at(EDITION, [mount("g", "ac-10-is", "RT", null)]));
        expect(found.map((f) => [f.level, f.where, f.cite])).toEqual([["error", { mountId: "g" }, { book: BOOK, page: 120 }]]);
        expect(found[0]?.message).toContain("Autocannon/10");
      }],
      ["passes with one ton of its ammunition, and fails with another weapon's", () => {
        expect(need(at(EDITION, [mount("g", "ac-10-is", "RT", null), mount("b", "ammo-ac-10-is", "LT", null)]))).toEqual([]);
        expect(need(at(EDITION, [mount("g", "ac-10-is", "RT", null), mount("b", "ammo-ac-5-is", "LT", null)]))).toHaveLength(1);
      }],
      ["counts a special munition of the same weapon", () => {
        expect(need(at(EDITION, [mount("g", "lb-10-x-ac-is", "RT", null), mount("b", "ammo-lb-10-x-cluster-is", "LT", null)]))).toEqual([]);
      }],
      ["takes a half-ton bin for a machine gun, and none for nothing", () => {
        expect(need(at(EDITION, [mount("g", "machine-gun-is", "RA", null), mount("b", "ammo-machine-gun-half-is", "LT", null)]))).toEqual([]);
        expect(need(at(EDITION, [mount("g", "machine-gun-is", "RA", null)]))).toHaveLength(1);
      }],
      ["asks one bin of a class, however many launchers of it", () => {
        const lrms = [mount("a", "lrm-10-is", "RT", null), mount("b", "lrm-10-is", "LT", null)];
        expect(need(at(EDITION, lrms))).toHaveLength(1);
        expect(need(at(EDITION, [...lrms, mount("x", "ammo-lrm-10-is", "CT", null)]))).toEqual([]);
      }],
      ["needs none for a rocket launcher, a laser, or the base of an OmniMech", () => {
        expect(need(at(EDITION, [mount("r", "rocket-launcher-10-is", "RT", null), mount("l", "medium-laser-is", "RA", null)]))).toEqual([]);
        const omni = { chassisId: "x", configurationId: "y", code: "Base", isBase: true as const, baseHeatSinks: 10, baseMountIds: ["g"] };
        expect(need(at(EDITION, [mount("g", "ac-10-is", "RT", null)], { omni }))).toEqual([]);
      }],
    ])("minimum ammunition (p. 120): %s", (_name, run) => run());
    describe("a special munition that is a weapon's only ammunition", () => {
      const only = (weapon: string, bin: string) => need(at(EDITION, [mount("g", weapon, "RT", null), mount("b", bin, "LT", null)]));
      eachRow<[string, () => void | Promise<void>]>([
        ["counts for a standard autocannon, and not for an Ultra, LB-X or Rotary", () => {
          for (const round of ["ammo-armor-piercing-is", "ammo-flechette-is", "ammo-precision-is", "ammo-incendiary-ac-is"]) expect([round, only("ac-10-is", round)]).toEqual([round, []]);
          for (const weapon of ["ultra-ac-10-is", "lb-10-x-ac-is", "rotary-ac-5-is"]) expect([weapon, only(weapon, "ammo-armor-piercing-is")]).toHaveLength(2);
          expect(only("ultra-ac-10-is", "ammo-armor-piercing-is")).toHaveLength(1);
        }],
        ["counts Narc explosive pods for the Narc beacon, the iNarc pods for the iNarc launcher, and the Arrow IV rounds for the Arrow IV", () => {
          expect(only("narc-missile-beacon-is", "ammo-narc-explosive-is")).toEqual([]);
          for (const pod of ["ecm", "explosive", "haywire", "nemesis"]) expect([pod, only("improved-narc-launcher-is", `ammo-improved-narc-${pod}-is`)]).toEqual([pod, []]);
          for (const round of ["ammo-arrow-iv-homing-is", "ammo-thunder-fascam-artillery-is", "ammo-inferno-iv-is", "ammo-thunder-vibrabomb-iv-is"]) expect([round, only("arrow-iv-is", round)]).toEqual([round, []]);
          expect(only("narc-missile-beacon-is", "ammo-improved-narc-ecm-is")).toHaveLength(1);
          expect(only("arrow-iv-is", "ammo-narc-explosive-is")).toHaveLength(1);
        }],
        ["serves the autocannon it is for, one ton to one class", () => {
          const guns = [mount("a", "ac-10-is", "RT", null), mount("c", "ac-5-is", "LT", null)];
          expect(need(at(EDITION, [...guns, mount("b", "ammo-armor-piercing-is", "CT", null)]))).toHaveLength(1);
          expect(need(at(EDITION, [...guns, mount("b", "ammo-armor-piercing-is", "CT", null), mount("d", "ammo-flechette-is", "CT", null)]))).toEqual([]);
        }],
      ])("a special munition that is a weapon's only ammunition: %s", (_name, run) => run());
    });
    describe("a special munition shared between classes", () => {
      const two = [mount("a", "lrm-5-is", "RT", null), mount("b", "lrm-20-is", "LT", null)];
      eachRow<[string, () => void | Promise<void>]>([
        ["serves one class a ton, so an LRM 5 and an LRM 20 with one ton of Swarm are one class short", () => {
          expect(need(at(EDITION, [...two, mount("s", "ammo-swarm-is", "CT", null)]))).toHaveLength(1);
          expect(need(at(EDITION, [...two, mount("s", "ammo-swarm-is", "CT", null), mount("t", "ammo-swarm-is", "CT", null)]))).toEqual([]);
        }],
        ["spends the standard bins of a class first", () => {
          expect(need(at(EDITION, [...two, mount("x", "ammo-lrm-5-is", "CT", null), mount("s", "ammo-swarm-is", "CT", null)]))).toEqual([]);
        }],
        ["covers one ATM launcher with an ER bin and not two", () => {
          const atm = (ids: string[]) => at(EDITION, [...ids.map((id, i) => mount(`w${i}`, id, "RT", null)), mount("e", "ammo-er-atm-clan", "LT", null)], { techBase: "clan" });
          expect(need(atm(["atm-3-clan"]))).toEqual([]);
          expect(need(atm(["atm-3-clan", "atm-6-clan"]))).toHaveLength(1);
        }],
      ])("a special munition shared between classes: %s", (_name, run) => run());
    });
    eachRow<[string, () => void | Promise<void>]>([
      ["needs none for a one-shot launcher, and a bin for a Thumper", () => {
        expect(need(at(EDITION, [mount("o", "lrm-10-os-is", "RT", null)]))).toEqual([]);
        expect(need(at(EDITION, [mount("t", "thumper-artillery-is", "RT", null)]))).toHaveLength(1);
        expect(need(at(EDITION, [mount("t", "thumper-artillery-is", "RT", null), mount("b", "ammo-thumper-artillery-is", "LT", null)]))).toEqual([]);
      }],
      ["asks no bin for any single-shot launcher the book lists (p. 140), and offers each", () => {
        expect(ONE_SHOT_LISTED.length).toBeGreaterThan(0);
        for (const [id] of ONE_SHOT_LISTED) {
          const row = catalog.byId(id)!;
          const record = at(EDITION, [mount("o", id, "RT", null)], { techBase: row.techBase });
          expect([id, equipmentAvailable(row, record, catalog), need(record)]).toEqual([id, true, []]);
          expect([id, findings(record).filter((f) => f.check === "availability")]).toEqual([id, []]);
        }
      }],
      ["counts the pod bins of an OmniMech configuration", () => {
        const omni = { chassisId: "x", configurationId: "y", code: "A", baseHeatSinks: 10, baseMountIds: ["g"] };
        const pod = { ...mount("b", "ammo-ac-10-is", "LT", null), pod: true as const };
        expect(need(at(EDITION, [mount("g", "ac-10-is", "RT", null), pod], { omni }))).toEqual([]);
        expect(need(at(EDITION, [mount("g", "ac-10-is", "RT", null)], { omni }))).toHaveLength(1);
      }],
      ["asks it of an anti-missile system, and of nothing under Total Warfare", () => {
        expect(need(at(EDITION, [mount("a", "ams-is", "RT", null)]))).toHaveLength(1);
        expect(need(at("total-warfare", [mount("g", "ac-10-is", "RT", null)]))).toEqual([]);
      }],
    ])("minimum ammunition: one-shots, listed launchers, OmniMech pods, AMS: %s", (_name, run) => run());
  });

  describe("Artemis IV (p. 131)", () => {
    const art = (id: string, host: string, loc: Mount["location"] = "RT") => ({ ...mount(id, "artemis-iv-is", loc, null), linkedTo: host });
    const lrmAndSrm = [mount("lrm", "lrm-10-is", "RT", null), art("a", "lrm"), mount("srm", "srm-4-is", "LT", null)];
    eachRow<[string, () => void | Promise<void>]>([
      ["holds per class: LRMs with Artemis and SRMs without pass", () => {
        expect(rated("artemis", at(EDITION, lrmAndSrm))).toEqual([]);
      }],
      ["is all launchers together under Total Warfare, where the SRM needs one too", () => {
        expect(rated("artemis", at("total-warfare", lrmAndSrm))).toHaveLength(1);
      }],
      ["holds per class on an OmniMech too: a fixed LRM with Artemis and a pod SRM without pass", () => {
        const omni = { chassisId: "x", configurationId: "y", code: "A", baseHeatSinks: 10, baseMountIds: ["lrm", "a"] };
        const mounts = [mount("lrm", "lrm-10-is", "RT", null), art("a", "lrm"), { ...mount("srm", "srm-4-is", "LT", null), pod: true as const }];
        const says = (editionId: string) => findings(under(editionId, { mounts, omni })).filter((f) => f.check === "artemis" || f.check === "omni-artemis");
        expect(says(EDITION)).toEqual([]);
        expect(says("total-warfare").map((f) => [f.check, f.cite?.book])).toEqual([["omni-artemis", "TechManual"]]);
      }],
      ["still wants every launcher of a class to have it", () => {
        const found = rated("artemis", at(EDITION, [...lrmAndSrm, mount("lrm2", "lrm-15-is", "LA", null)]));
        expect(found.map((f) => [f.level, f.where?.mountId, f.cite])).toEqual([["error", "lrm2", { book: BOOK, page: 131 }]]);
      }],
      ["lets one in the head serve a center torso launcher", () => {
        const record = at(EDITION, [mount("lrm", "lrm-10-is", "CT", null), art("a", "lrm", "HD")]);
        expect([rated("artemis", record), rated("placement", record)]).toEqual([[], []]);
        expect(rated("placement", { ...record, editionId: "total-warfare" })).toHaveLength(1);
      }],
      ["does not let the head serve a side torso launcher", () => {
        expect(rated("placement", at(EDITION, [mount("lrm", "lrm-10-is", "RT", null), art("a", "lrm", "HD")]))).toHaveLength(1);
      }],
    ])("Artemis IV (p. 131): %s", (_name, run) => run());
  });

  describe("hatchet and sword (pp. 138, 147)", () => {
    type Arm = { lowerArm: boolean; hand: boolean };
    const armsFindings = (editionId: string, id: string, arm: Arm) => rated("arms", at(editionId, [mount("b", id, "RA", null)], { arms: { RA: arm } } as Partial<MechRecord>));
    eachRow<[string, () => void | Promise<void>]>([
      ["want only the hand under the edition", () => {
        expect(armsFindings(EDITION, "hatchet-is", { lowerArm: false, hand: true })).toEqual([]);
        const lost = armsFindings(EDITION, "hatchet-is", { lowerArm: true, hand: false });
        expect(lost.map((f) => [f.level, f.cite])).toEqual([["error", { book: BOOK, page: 138 }]]);
        expect(lost[0]?.message).toContain("hand actuator");
        expect(armsFindings(EDITION, "sword-is", { lowerArm: true, hand: false }).map((f) => f.cite)).toEqual([{ book: BOOK, page: 147 }]);
      }],
      ["want the lower arm and the hand elsewhere", () => {
        const lost = armsFindings("total-warfare", "hatchet-is", { lowerArm: false, hand: true });
        expect(lost.map((f) => f.cite?.book)).toEqual(["TechManual"]);
        expect(lost[0]?.message).toContain("full set of arm actuators");
      }],
    ])("hatchet and sword (pp. 138, 147): %s", (_name, run) => run());
  });

  describe("one to a unit (pp. 136, 147, 148)", () => {
    const two = (id: string) => [mount("a", id, "RT", null), mount("b", id, "LT", null)];
    eachRow<[string, () => void | Promise<void>]>([
      ["errors on a second ECM suite, TAG or targeting computer, citing the page", () => {
        expect(rated("one-per-unit", at(EDITION, two("guardian-ecm-suite-is"))).map((f) => [f.level, f.where, f.cite])).toEqual([["error", { mountId: "b" }, { book: BOOK, page: 136 }]]);
        expect(rated("one-per-unit", at(EDITION, two("tag-is"))).map((f) => f.cite?.page)).toEqual([147]);
        expect(rated("one-per-unit", at(EDITION, two("targeting-computer-is"))).map((f) => f.cite?.page)).toEqual([148]);
      }],
      ["passes with one of each, and says nothing under Total Warfare", () => {
        expect(rated("one-per-unit", at(EDITION, [mount("a", "guardian-ecm-suite-is", "RT", null), mount("b", "tag-is", "LT", null)]))).toEqual([]);
        expect(rated("one-per-unit", at("total-warfare", two("guardian-ecm-suite-is")))).toEqual([]);
      }],
      ["counts a Light TAG as a TAG under the edition (p. 147), and applies no cap under the current editions (TechManual p. 238)", () => {
        const both = [mount("a", "tag-clan", "RT", null), mount("b", "light-tag-clan", "LT", null)];
        expect(rated("one-per-unit", at(EDITION, both, { techBase: "clan" })).map((f) => [f.level, f.where, f.cite?.page])).toEqual([["error", { mountId: "b" }, 147]]);
        for (const current of ["total-warfare", "bcr-tm"]) {
          expect(rated("one-per-unit", at(current, both, { techBase: "clan" }))).toEqual([]);
          expect(rated("one-per-unit", at(current, two("tag-is")))).toEqual([]);
        }
      }],
    ])("one to a unit (pp. 136, 147, 148): %s", (_name, run) => run());
  });
});

describe("the page a finding cites under the edition", () => {
  /** A 50-ton biped from the book's lists that passes its own checks, under the given edition. */
  const built = (editionId: string, patch: Partial<MechRecord> = {}): MechRecord => {
    const base = bipedRecord({ editionId, techBase: "inner-sphere", year: editionId === EDITION ? null : 3025, rulesLevel: "standard" });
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
  };
  const cites = (record: MechRecord, check: string, level = "error") => findings(record).filter((f) => f.check === check && f.level === level).map((f) => f.cite);
  const tmPage = (record: MechRecord, check: string) => findings(record).find((f) => f.check === check && f.level === "error")?.cite;

  eachRow<[string, () => void | Promise<void>]>([
    ["starts from a legal unit with no errors", () => {
      expect(findings(built(EDITION)).filter((f) => f.level === "error")).toEqual([]);
    }],
    ["cites the book's page for an over-weight 'Mech (p. 116)", () => {
      const heavy = (editionId: string) => built(editionId, { mounts: [...built(editionId).mounts, mount("g1", "gauss-rifle-is", "LA", 8), mount("g2", "gauss-rifle-is", "RA", 8)] });
      expect(cites(heavy(EDITION), "weight")).toEqual([{ book: BOOK, page: 116 }]);
      expect(tmPage(heavy("total-warfare"), "weight")?.book).toBe("TechManual");
    }],
    ["cites the book's page for a slot overflow (p. 115)", () => {
      const over = (editionId: string) => built(editionId, { mounts: [...built(editionId).mounts, mount("x", "ac-20-is", "LT", 9)] });
      expect(cites(over(EDITION), "slots")).toContainEqual({ book: BOOK, page: 115 });
      expect(new Set(cites(over(EDITION), "slots").map((c) => c?.book))).toEqual(new Set([BOOK]));
      expect(tmPage(over("total-warfare"), "slots")?.book).toBe("TechManual");
    }],
    ["cites the book's page for too much armor in a location (p. 119)", () => {
      const much = (editionId: string) => built(editionId, { armor: { ...built(editionId).armor, LA: { front: 30 } } });
      expect(cites(much(EDITION), "armor")).toEqual([{ book: BOOK, page: 119 }]);
      expect(tmPage(much("total-warfare"), "armor")?.book).toBe("TechManual");
    }],
    ["cites the book's page for a jump MP above the walking MP (p. 118)", () => {
      const jumps = (editionId: string) => built(editionId, { mounts: [...built(editionId).mounts, mount("jj-4", "jump-jet-is", "LT", 9), mount("jj-5", "jump-jet-is", "RT", 9)] });
      expect(cites(jumps(EDITION), "jump")).toEqual([{ book: BOOK, page: 118 }]);
      expect(tmPage(jumps("total-warfare"), "jump")?.book).toBe("TechManual");
    }],
    ["cites the book's page for rear fire from an arm (p. 120) and for an engine not in the table (p. 117)", () => {
      const rear = (editionId: string) => built(editionId, { mounts: built(editionId).mounts.map((m) => (m.id === "ml-1" ? { ...m, rear: true } : m)) });
      expect(cites(rear(EDITION), "placement")).toEqual([{ book: BOOK, page: 120 }]);
      const engine = (editionId: string) => built(editionId, { chassis: { ...built(editionId).chassis, engine: { type: "standard", rating: 203 } } });
      expect(new Set(cites(engine(EDITION), "engine").map((c) => c?.page))).toEqual(new Set([117]));
    }],
    ["cites the book's page for a jump jet outside the places it may go (p. 118), and p. 129 on an OmniMech", () => {
      const arm = (editionId: string, patch: Partial<MechRecord> = {}) => built(editionId, { ...patch, mounts: [...built(editionId).mounts, mount("jj-arm", "jump-jet-is", "LA", 0)] });
      const where = (record: MechRecord) => findings(record).filter((f) => f.check === "placement" && f.message.includes("cannot go in the"));
      expect(where(arm(EDITION)).map((f) => f.cite)).toEqual([{ book: BOOK, page: 118 }]);
      expect(where(arm("total-warfare"))[0]?.cite?.book).toBe("TechManual");
      const omni = arm(EDITION, { unitType: "omnimech", omni: { chassisId: "o", configurationId: "c", code: "Prime", baseMountIds: [], baseHeatSinks: 0 } });
      expect(where(omni).map((f) => f.cite)).toEqual([{ book: BOOK, page: 129 }]);
    }],
    ["cites the book's page for CASE outside the torso (p. 135)", () => {
      const case2 = (editionId: string) => built(editionId, { mounts: [...built(editionId).mounts, mount("case", "case-is", "LA", 0)] });
      const where = (record: MechRecord) => findings(record).filter((f) => f.check === "placement" && f.message.includes("cannot go in the"));
      expect(where(case2(EDITION)).map((f) => f.cite)).toEqual([{ book: BOOK, page: 135 }]);
      expect(where(case2("total-warfare"))[0]?.cite?.book).toBe("TechManual");
    }],
    ["cites the book's page for triple-strength myomer mounted the wrong number of times (p. 148)", () => {
      const tsm = (editionId: string) => built(editionId, { chassis: { ...built(editionId).chassis, myomer: "tsm" } });
      const wrong = findings(tsm(EDITION)).filter((f) => f.check === "placement" && f.level === "error" && /must be mounted/.test(f.message));
      expect(wrong.length).toBeGreaterThan(0);
      expect(wrong.map((f) => f.cite)).toEqual(wrong.map(() => ({ book: BOOK, page: 148 })));
    }],
    ["cites the book's page for stealth armor's slots in the wrong places (p. 147)", () => {
      const stealth = (editionId: string) => built(editionId, { chassis: { ...built(editionId).chassis, armorType: "stealth" } });
      const slots = findings(stealth(EDITION)).filter((f) => f.check === "slots" && f.where?.field === "chassis.armorType" && f.where.location !== undefined);
      expect(slots.length).toBeGreaterThan(0);
      expect(slots.map((f) => f.cite)).toEqual(slots.map(() => ({ book: BOOK, page: 147 })));
    }],
    ["leaves a finding whose rule the book has on no page with no cite, not a wrong one", () => {
      // An Artemis IV with no launcher in its location: the book has no page for what a linked item needs.
      const stray = (editionId: string) => built(editionId, { mounts: [...built(editionId).mounts, mount("art", "artemis-iv-is", "LA", 0)] });
      const where = (editionId: string) => findings(stray(editionId)).filter((f) => f.check === "placement" && /same location|attaches/.test(f.message));
      expect(where(EDITION)).toHaveLength(1);
      expect(where(EDITION)[0]?.cite).toBeUndefined();
      expect(where("total-warfare")[0]?.cite?.book).toBeDefined();
    }],
    ["keeps a cite that already names the book", () => {
      expect(cites(built(EDITION, { tons: 105 }), "weight").some((c) => c?.book === BOOK)).toBe(true);
    }],
  ])("the page a finding cites under the edition: %s", (_name, run) => run());
});

describe("a body or part the Master Rules book does not list, at Level Two", () => {
  it("is one error, from the list, and not also a level error in the words of another game's levels", () => {
    for (const configuration of ["tripod", "lam"] as const) {
      const record = under(EDITION, { configuration, rulesLevel: "standard" });
      const said = findings(record).filter((f) => f.level === "error" && f.where?.field === "configuration");
      // A Land-Air Mech is the Compendium's, apocryphal here: Licensed non-canon, so a Level Two unit also needs a higher level (the app's own words).
      expect(said.map((f) => f.check), configuration).toEqual(configuration === "lam" ? ["level", "configuration"] : ["configuration"]);
    }
  });
});

describe("another game's rows at Unlimited (review 9 T35: our reading, for the owner to confirm)", () => {
  // The plan lifts Master Rules, Revised's lists at Unlimited as Gothic's are (an item no list names is Unlimited), so a Gothic-only row is on offer there; Total Warfare's lists are not lifted and keep the games apart.
  it("offers a Gothic-only row to Master Rules, Revised at Unlimited and not below, and never to Total Warfare", () => {
    const offered = (edition: string, level: "standard" | "unlimited") => catalog.offered(edition, { techBase: "inner-sphere", year: null, level }).some((r) => r.id === "light-blazer-gothic");
    expect([offered(EDITION, "unlimited"), offered(EDITION, "standard"), offered("total-warfare", "unlimited")]).toEqual([true, false, false]);
  });
});
