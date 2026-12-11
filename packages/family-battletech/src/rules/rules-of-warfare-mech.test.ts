// BattleTech Compendium: The Rules of Warfare (FASA 1691, third printing September 1995): the 'Mechs its construction chapter builds, 10 to 100
// tons (p. 99), and the checks its book keeps. Figures from `rules-of-warfare-audit-A.md` sections 5-7 and the design's sections 2.1-2.5; the
// Axman's from `rules-of-warfare-audit-C.md` section 3.6. Plan `rules-of-warfare-plan.md`, task 2.
import { beforeAll, describe, expect, it } from "vitest";
import { ENGINE_WEIGHTS, INTERNAL_STRUCTURE } from "../data/chassis";
import { listedLevel, rowOffered, rulesetOf } from "../data/rulesets";
import { armorPointsForTons, maxArmor, mountCanFireRear, totalHeatSinks, walkMP } from "./mech";
import type { MechRecord, Mount } from "./mech";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { runChecks } from "./checks";
import { bipedRecord, mount } from "./fixtures";

const EDITION = "rules-of-warfare";
const BOOK = "BattleTech Compendium: The Rules of Warfare";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const shell = (tons: number, patch: Partial<MechRecord> = {}): MechRecord => ({
  ...bipedRecord({ editionId: EDITION, techBase: "inner-sphere", year: null, rulesLevel: "standard", tons }),
  armor: {
    HD: { front: 3 },
    CT: { front: 4, rear: 2 },
    LT: { front: 3, rear: 2 },
    RT: { front: 3, rear: 2 },
    LA: { front: 2 },
    RA: { front: 2 },
    LL: { front: 2 },
    RL: { front: 2 },
  },
  ...patch,
  chassis: { ...bipedRecord().chassis, engine: { type: "standard", rating: tons * 4 }, ...patch.chassis },
  mounts: patch.mounts ?? [],
});
const findings = (record: MechRecord) => runChecks(record, catalog);
const errors = (record: MechRecord) => findings(record).filter((finding) => finding.level === "error");
const facts = (record: MechRecord, equipmentId: string, location: Mount["location"] = "LT", extra: Partial<Mount> = {}) =>
  catalog.factsOf({ ...mount(equipmentId, equipmentId, location, 0), ...extra }, record);

describe("a 'Mech under the Rules of Warfare", () => {
  it("holds the weight, parts and findings of a 'Mech", () => {
    {
      // weighs 10 to 100 tons in fives (p. 99), and cites the book's own page
      expect(rulesetOf(EDITION).rules?.tonnage).toEqual({ min: 10, max: 100, step: 5, page: 99 });
      for (const tons of [10, 15, 30, 100]) expect(errors(shell(tons)).filter((f) => f.check === "weight"), String(tons)).toEqual([]);
      const refused = errors(shell(5)).filter((f) => f.check === "weight");
      expect(refused.map((f) => f.message)).toEqual(["A BattleMech weighs 10 to 100 tons in steps of 5; 5 is not allowed."]);
      expect(refused[0]?.cite).toEqual({ book: BOOK, page: 99 });
      expect(errors(shell(105)).filter((f) => f.check === "weight")).toHaveLength(1);
    }
    {
      // sets no least weight for the parts, so a light 'Mech gets a note and not an error (p. 100, rulings 30 and 32)
      const found = findings(shell(30)).filter((finding) => finding.check === "weight");
      expect(found.map((finding) => finding.level)).toEqual(["note"]);
      expect(found[0]?.cite).toEqual({ book: BOOK, page: 100 });
      expect(found[0]?.message).not.toContain("does not let a 'Mech weigh less than its tonnage");
    }
    {
      // cites each finding to the book's own page (design 2.5), and leaves off a rule the book does not print
      const pages = rulesetOf(EDITION).rules?.checkPages ?? {};
      expect(pages).toMatchObject({
        weight: 99, engine: 99, "engine-rating": 99, armor: 102, "heat-sinks": 101, jump: 101,
        slots: 102, split: 102, "minimum-ammo": 101, configuration: 99, "unit-type": 99, "tech-base": 99,
        myomer: 119, artemis: 113, "one-per-unit": 120, "placement-jump": 101, ammunition: 101,
      });
      // The book prints the firing arcs, rear mounts among them, in its Combat chapter (p. 33).
      expect(pages["placement-rear"]).toBe(33);
    }
  });

  it("prints the structure, armor, engine and jump jet tables", () => {
    {
      // prints the Internal Structure Table's nineteen rows, the 10 and 15 ton ones on p. 100
      expect(Object.keys(INTERNAL_STRUCTURE.rows).map(Number).sort((a, b) => a - b)).toEqual(
        Array.from({ length: 19 }, (_, i) => (i + 2) * 5),
      );
    }
    {
      // caps armor at twice a location's boxes, so 41 points at 10 tons and 55 at 15 (p. 102)
      const total = (tons: number) => Object.values(maxArmor(shell(tons))).reduce<number>((sum, n) => sum + (n ?? 0), 0);
      expect([total(10), total(15)]).toEqual([41, 55]);
      expect(maxArmor(shell(10)).HD).toBe(9);
    }
    {
      // prints the Fusion Engine Table's 79 weights and holds eight sinks in a 210 engine (pp. 102-103)
      expect(Object.keys(ENGINE_WEIGHTS.rows)).toHaveLength(79);
      const record = shell(30, { chassis: { ...bipedRecord().chassis, engine: { type: "standard", rating: 210 }, heatSinks: { type: "single", count: 15 } } });
      const held = findings(record).find((finding) => finding.check === "heat-sinks" && finding.level === "error");
      expect(held?.message).toContain("the engine can hold 8");
      expect(totalHeatSinks(record.chassis.heatSinks) - 8).toBe(7);
    }
    {
      // weighs a jump jet half a ton from 10 to 55 tons (p. 101)
      const jet = (tons: number) => facts(shell(tons), "jump-jet-is", "LL")?.tons;
      expect([10, 55, 60, 85, 90, 100].map(jet)).toEqual([0.5, 0.5, 1, 1, 2, 2]);
    }
  });

  it("reads the Axman, the Mauler, the hatchet and MASC", () => {
    {
      // reads the Axman's sheet: 65 tons, a 260 XL engine, four jump jets, ten double sinks, 179 ferro points and a 5-ton hatchet (C 3.6)
      const record = shell(65, { chassis: { ...bipedRecord().chassis, engine: { type: "xl", rating: 260 }, armorType: "ferro-fibrous", heatSinks: { type: "double", count: 10 } } });
      expect(walkMP(record)).toBe(4);
      expect(armorPointsForTons(record, 10)).toBe(179);
      expect(facts(record, "hatchet-is", "RA")?.tons).toBe(5);
      expect(facts(record, "case-is", "LT")?.tons).toBe(0.5);
      expect(facts(record, "jump-jet-is", "LL")?.tons).toBe(1);
      expect(totalHeatSinks(record.chassis.heatSinks)).toBe(10);
    }
    {
      // reads the Mauler's sheet as a 90-tonner with a 270 engine walking 3 and ferro-fibrous armor (p. 102)
      const record = shell(90, { chassis: { ...bipedRecord().chassis, engine: { type: "standard", rating: 270 }, armorType: "ferro-fibrous", heatSinks: { type: "double", count: 10 } } });
      expect(walkMP(record)).toBe(3);
      expect(armorPointsForTons(record, 10)).toBe(Math.floor(10 * 16 * 1.12 + 1e-9));
    }
    {
      // weighs a hatchet 1 ton at 10 and 15 tons, and lists no sword (p. 117)
      for (const tons of [10, 15]) expect([tons, facts(shell(tons), "hatchet-is", "RA")?.tons]).toEqual([tons, 1]);
      expect(rowOffered({ id: "sword-is" }, EDITION)).toBe(false);
      expect(rulesetOf(EDITION).rules?.bladePages).toEqual({ hatchet: 117 });
      expect(rulesetOf(EDITION).rules?.bladeNeeds).toBe("hand");
    }
    {
      // gives a 10-ton Clan 'Mech 0 tons of MASC and a 15-ton one 1 ton: this book sets no 1-ton floor (B D12, p. 119)
      const clan = (tons: number) => shell(tons, { techBase: "clan", chassis: { ...bipedRecord().chassis, myomer: "masc-clan" } });
      expect([10, 15].map((tons) => facts(clan(tons), "masc-clan")?.tons)).toEqual([0, 1]);
      expect(facts(clan(15), "masc-clan")).toMatchObject({ tons: 1, slots: 1 });
    }
  });

  it("runs the myomer, arc, weapon and equipment rules", () => {
    {
      // runs the myomer check: TSM is Inner Sphere only and 6 slots, and MASC never goes with it (p. 119)
      // Six TSM slots (six one-slot mounts) on a chassis whose myomer is MASC: the book prints no MASC with TSM (p. 119).
      const tsm = [0, 1, 2, 3, 4, 5].map((n) => mount(`tsm-${String(n)}`, "tsm-is", "LT", n));
      const record = shell(30, { chassis: { ...bipedRecord().chassis, myomer: "masc" }, mounts: tsm });
      // Six one-slot mounts make the six slots; the book gives TSM no weight (audit B D11).
      expect(facts(record, "tsm-is")).toMatchObject({ tons: 0, slots: 1 });
      expect(catalog.rowFor("tsm-is", EDITION)?.perMech).toBe(6);
      expect(listedLevel("part", "myomer:tsm", rulesetOf(EDITION))).toMatchObject({ level: "standard", page: 121 });
      expect(listedLevel("part", "myomer:tsm-clan", rulesetOf(EDITION))).toBeUndefined();
      expect(errors(record).filter((finding) => finding.check === "myomer").map((finding) => finding.message)).toContain(
        "MASC and Triple-Strength Myomer cannot be on the same 'Mech; remove one of them.",
      );
    }
    {
      // keeps the firing arcs: an arm weapon cannot fire rearward, and a torso or leg one can (p. 33)
      const rear: Mount = { ...mount("rear", "machine-gun-is", "LA", 1), rear: true };
      const record = shell(30, { mounts: [rear] });
      expect(mountCanFireRear(rear)).toBe(false);
      const refused = findings(record).filter((finding) => finding.message.includes("fire to the rear"));
      expect(refused.map((finding) => finding.cite)).toEqual([{ book: BOOK, page: 33 }]);
      // The book lets a rear torso, a leg and the head fire into the rear arc (p. 33).
      for (const location of ["LT", "RT", "LL", "HD"] as const) {
        const torso: Mount = { ...mount("rear", "machine-gun-is", location, 1), rear: true };
        expect([location, findings(shell(30, { mounts: [torso] })).filter((f) => f.message.includes("fire to the rear"))]).toEqual([location, []]);
      }
    }
    {
      // lets an AC/20-type, Arrow IV and the artillery split, and no Gauss rifle (p. 102)
      // A split names a second place and the slots that go there, always fewer than the whole item takes.
      const splitMount = (id: string) => ({ ...mount(id, id, "LT", 0), split: { location: "CT" as const, slot: 3, slots: 3 } });
      const split = (id: string) => findings(shell(90, { mounts: [splitMount(id)] })).filter((finding) => finding.check === "split");
      for (const id of ["ac-20-is", "arrow-iv-is", "long-tom-artillery-is", "thumper-artillery-is", "sniper-artillery-is"]) {
        expect([id, split(id)]).toEqual([id, []]);
      }
      expect(split("gauss-rifle-is").map((finding) => finding.level)).toEqual(["error"]);
      expect(split("ac-20-is")).toEqual([]);
    }
    {
      // keeps Artemis to one class of launcher, and lets a head Artemis serve a centre torso launcher (pp. 113-114)
      expect(rulesetOf(EDITION).rules?.artemis).toEqual({ perClass: true, headServesCenterTorso: true, page: 113 });
      const artemis = { ...mount("art", "artemis-iv-is", "HD", 0), linkedTo: "lrm-a" };
      const lrms = [mount("lrm-a", "lrm-15-is", "CT", 0), mount("lrm-b", "lrm-15-is", "RT", 0)];
      const head = findings(shell(65, { mounts: [artemis, ...lrms] })).filter((finding) => finding.check === "placement");
      expect(head).toEqual([]);
      // One launcher of the class without Artemis is an error: the class is all or nothing.
      const mixed = findings(shell(65, { mounts: [{ ...artemis, linkedTo: "lrm-a" }, mount("lrm-a", "lrm-15-is", "RT", 0), mount("lrm-b", "lrm-15-is", "LT", 0)] }))
        .filter((finding) => finding.check === "artemis");
      expect(mixed.map((finding) => finding.level)).toEqual(["error"]);
    }
    {
      // counts one TAG a unit and says nothing of ECM suites or targeting computers (p. 120; B D6, D13)
      expect(rulesetOf(EDITION).rules?.onePerUnit).toEqual([{ what: "TAG", stems: ["tag"], page: 120 }]);
      const twoTags = findings(shell(30, { mounts: [mount("t1", "tag-is", "LT", 0), mount("t2", "tag-is", "RT", 0)] })).filter((f) => f.check === "one-per-unit");
      expect(twoTags.map((finding) => [finding.level, finding.cite])).toEqual([["error", { book: BOOK, page: 120 }]]);
      const twoEcms = findings(shell(30, { mounts: [mount("e1", "guardian-ecm-suite", "LT", 0), mount("e2", "guardian-ecm-suite", "RT", 0)] })).filter((f) => f.check === "one-per-unit");
      expect(twoEcms).toEqual([]);
      const twoComputers = findings(shell(30, { mounts: [mount("c1", "targeting-computer-is", "LT", 0), mount("c2", "targeting-computer-is", "RT", 0)] })).filter((f) => f.check === "one-per-unit");
      expect(twoComputers).toEqual([]);
    }
  });

  it("keeps the switched-off checks and the ferro-fibrous rounding", () => {
    {
      // keeps the 1998 book's switched-off checks and adds none (design 2.2)
      expect(rulesetOf(EDITION).rules?.checksOff).toEqual(rulesetOf("master-rules-1998").rules?.checksOff);
    }
    {
      // never lands a ferro-fibrous lot on half a point, so its round-half-down reading never differs (design 2.1, p. 116)
      const record = shell(50, { chassis: { ...bipedRecord().chassis, armorType: "ferro-fibrous" } });
      const lots = Array.from({ length: 40 }, (_, i) => (i + 1) / 2);
      const exact = lots.map((tons) => tons * 16 * 1.12);
      expect(exact.filter((points) => Math.abs(points % 1 - 0.5) < 1e-9)).toEqual([]);
      expect(lots.map((tons) => armorPointsForTons(record, tons))).toEqual(exact.map((points) => Math.round(points)));
      expect(rulesetOf(EDITION).rules?.armorRounding).toBe("nearest");
    }
  });

});
