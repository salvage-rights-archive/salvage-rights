// BattleTech, Third Edition (FASA 1604, 1992): the 'Mechs its construction chapter builds, 10 to 100 tons (p. 42), and the checks its book
// keeps. Figures from `edition-3rd-1992-audit.md` sections 3, 5 and 9 and design sections 2.2-2.4. Plan `third-edition-plan.md`, task 2.
import { beforeAll, describe, expect, it } from "vitest";
import { ENGINE_WEIGHTS, INTERNAL_STRUCTURE } from "../data/chassis";
import { rulesetOf } from "../data/rulesets";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { runChecks } from "./checks";
import { bipedRecord, mount } from "./fixtures";
import { armorPointsForTons, maxArmor, mountCanFireRear, totalHeatSinks, walkMP } from "./mech";
import type { MechRecord, Mount } from "./mech";

const EDITION = "third-edition";
const BOOK = "BattleTech (Third Edition)";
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

describe("a 'Mech under the Third Edition", () => {
  it("holds the weight, parts and findings of a 'Mech", () => {
    {
      // weighs 10 to 100 tons in fives (p. 42), and cites the book's own page
      expect(rulesetOf(EDITION).rules?.tonnage).toEqual({ min: 10, max: 100, step: 5, page: 42 });
      for (const tons of [10, 15, 30, 100]) expect(errors(shell(tons)).filter((f) => f.check === "weight"), String(tons)).toEqual([]);
      const refused = errors(shell(5)).filter((f) => f.check === "weight");
      expect(refused.map((f) => f.message)).toEqual(["A BattleMech weighs 10 to 100 tons in steps of 5; 5 is not allowed."]);
      expect(refused[0]?.cite).toEqual({ book: BOOK, page: 42 });
      expect(errors(shell(105)).filter((f) => f.check === "weight")).toHaveLength(1);
    }
    {
      // sets no least weight for the parts, so a light 'Mech gets a note and not an error (p. 42)
      const found = findings(shell(30)).filter((finding) => finding.check === "weight");
      expect(found.map((finding) => finding.level)).toEqual(["note"]);
      expect(found[0]?.cite).toEqual({ book: BOOK, page: 42 });
    }
    {
      // cites each finding to the book's own page, and leaves off a rule it does not print
      const pages = rulesetOf(EDITION).rules?.checkPages ?? {};
      expect(pages).toMatchObject({
        weight: 42, engine: 42, "engine-rating": 42, armor: 43, "heat-sinks": 43, jump: 43,
        slots: 43, split: 43, "minimum-ammo": 43, ammunition: 43, configuration: 42, "unit-type": 42,
      });
      // The firing arcs of p. 13; the book prints no tech base, myomer or Artemis rule to cite.
      expect(pages["placement-rear"]).toBe(13);
      for (const key of ["tech-base", "myomer", "artemis", "one-per-unit"]) expect([key, pages[key]], key).toEqual([key, undefined]);
    }
  });

  it("prints the structure, armor, engine and jump jet tables", () => {
    {
      // prints the Internal Structure Table's nineteen rows, the 10 and 15 ton ones included
      expect(Object.keys(INTERNAL_STRUCTURE.rows).map(Number).sort((a, b) => a - b)).toEqual(
        Array.from({ length: 19 }, (_, i) => (i + 2) * 5),
      );
    }
    {
      // caps armor at twice a location's boxes: 41 points at 10 tons and 55 at 15
      const total = (tons: number) => Object.values(maxArmor(shell(tons))).reduce<number>((sum, n) => sum + (n ?? 0), 0);
      expect([total(10), total(15)]).toEqual([41, 55]);
      expect(maxArmor(shell(10)).HD).toBe(9);
      // Sixteen points a ton, bought in half-ton lots (p. 43).
      expect([armorPointsForTons(shell(30), 5), armorPointsForTons(shell(30), 0.5)]).toEqual([80, 8]);
    }
    {
      // prints the Fusion Engine Table's 79 weights and holds eight sinks in a 210 engine (p. 44)
      expect(Object.keys(ENGINE_WEIGHTS.rows)).toHaveLength(79);
      const record = shell(30, { chassis: { ...bipedRecord().chassis, engine: { type: "standard", rating: 210 }, heatSinks: { type: "single", count: 15 } } });
      expect(walkMP(record)).toBe(7);
      const held = findings(record).find((finding) => finding.check === "heat-sinks" && finding.level === "error");
      expect(held?.message).toContain("the engine can hold 8");
      expect(totalHeatSinks(record.chassis.heatSinks) - 8).toBe(7);
    }
    {
      // weighs a jump jet half a ton from 10 to 55 tons, and limits the jump to the walking speed (p. 43)
      const jet = (tons: number) => facts(shell(tons), "jump-jet-is", "LL")?.tons;
      expect([10, 55, 60, 85, 90, 100].map(jet)).toEqual([0.5, 0.5, 1, 1, 2, 2]);
      // Jump MP at most the Walking MP (p. 43): a 30-ton 'Mech walking 6 with 7 jets is refused.
      const record = shell(30, { mounts: Array.from({ length: 7 }, (_, i) => mount(`jj-${String(i)}`, "jump-jet-is", "LL", i)) });
      const jump = findings(record).filter((finding) => finding.check === "jump");
      expect(jump.map((finding) => finding.level)).toEqual(["error"]);
      expect(jump[0]?.cite).toEqual({ book: BOOK, page: 43 });
    }
  });

  it("splits the AC/20, keeps arcs and asks ammunition", () => {
    {
      // splits only the AC/20 between locations (p. 43)
      expect(rulesetOf(EDITION).rules?.splitOnly).toEqual(["ac-20"]);
      // A split names a second place and the slots that go there, always fewer than the whole item takes.
      const splitMount = (id: string) => ({ ...mount(id, id, "LT", 0), split: { location: "CT" as const, slot: 3, slots: 3 } });
      const split = (id: string) => findings(shell(90, { mounts: [splitMount(id)] })).filter((finding) => finding.check === "split");
      expect(split("ac-20-is")).toEqual([]);
      for (const id of ["arrow-iv-is", "long-tom-artillery-is", "thumper-artillery-is", "sniper-artillery-is", "gauss-rifle-is", "heavy-gauss-rifle-is"]) {
        const found = split(id);
        expect([id, found.map((finding) => [finding.level, finding.cite])], id).toEqual([id, [["error", { book: BOOK, page: 43 }]]]);
      }
    }
    {
      // keeps the firing arcs: an arm weapon cannot fire rearward, and a torso, leg or head one can (p. 13)
      const rear: Mount = { ...mount("rear", "machine-gun-is", "LA", 1), rear: true };
      expect(mountCanFireRear(rear)).toBe(false);
      const refused = findings(shell(30, { mounts: [rear] })).filter((finding) => finding.message.includes("fire to the rear"));
      expect(refused.map((finding) => finding.cite)).toEqual([{ book: BOOK, page: 13 }]);
      for (const location of ["LT", "RT", "LL", "HD"] as const) {
        const torso: Mount = { ...mount("rear", "machine-gun-is", location, 1), rear: true };
        expect([location, findings(shell(30, { mounts: [torso] })).filter((f) => f.message.includes("fire to the rear"))]).toEqual([location, []]);
      }
    }
    {
      // asks a ton of ammunition for each launcher or ballistic class, half a ton for a machine gun (p. 43)
      const noAmmo = findings(shell(30, { mounts: [mount("lrm", "lrm-10-is", "LT", 0)] })).filter((finding) => finding.check === "minimum-ammo");
      expect(noAmmo.map((finding) => [finding.level, finding.cite])).toEqual([["error", { book: BOOK, page: 43 }]]);
      const withAmmo = findings(shell(30, { mounts: [mount("lrm", "lrm-10-is", "LT", 0), mount("bin", "ammo-lrm-10-is", "LT", 2)] })).filter(
        (finding) => finding.check === "minimum-ammo",
      );
      expect(withAmmo).toEqual([]);
      // The machine gun's half-ton bin still takes a whole slot (p. 43).
      expect(facts(shell(30), "ammo-machine-gun-half-is")?.slots).toBe(1);
      expect(facts(shell(30), "ammo-machine-gun-half-is")?.tons).toBe(0.5);
    }
  });

  it("switches off unprinted checks and has no Clan rules", () => {
    {
      // switches off every check for a part or rule the book does not print (design 2.2)
      // The same list as the Fourth Edition, the other Level One-era book: no level, Omni, Artemis, myomer, stealth, AES, UMU or Clan CASE.
      expect(rulesetOf(EDITION).rules?.checksOff).toEqual(rulesetOf("fourth-edition").rules?.checksOff);
    }
    {
      // has no rules for a Clan 'Mech: one kind of technology, Inner Sphere (audit s. 9)
      const clan = shell(30, { techBase: "clan" });
      const refused = errors(clan).find((finding) => finding.message.includes("has no rules for a clan technology 'Mech"));
      expect(refused?.cite).toEqual({ book: BOOK, page: 42 });
    }
  });

});
