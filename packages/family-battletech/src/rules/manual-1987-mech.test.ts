// The BattleTech Manual: The Rules of Warfare (FASA 1626, 1987): the 'Mechs its construction chapter builds, 10 to 100 tons (p. 78), and the
// checks its book keeps. Figures from `edition-manual-1987-audit.md` sections 4, 7 and 9, and design sections 2.2-2.4. Plan
// `manual-1987-plan.md`, task 2.
import { beforeAll, describe, expect } from "vitest";
import { HEAD_MAX_ARMOR, INTERNAL_STRUCTURE } from "../data/chassis";
import { rulesetOf } from "../data/rulesets";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { runChecks } from "./checks";
import { bipedRecord, mount } from "./fixtures";
import { armorPointsForTons, engineRatingOf, layout, maxArmor, maySplitRow, mountCanFireRear, walkMP } from "./mech";
import type { MechRecord, Mount } from "./mech";
import { eachRow } from "./each-row";

const EDITION = "manual-1987";
const BOOK = "The BattleTech Manual: The Rules of Warfare";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

/** A bare biped of the given tonnage: the parts a 'Mech needs, at their least, and nothing placed. */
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
const rules = () => rulesetOf(EDITION).rules;

describe("a 'Mech under The BattleTech Manual", () => {
  eachRow<[string, () => void | Promise<void>]>([
    ["weighs 10 to 100 tons in fives (p. 78), and cites the book's own page", () => {
      expect(rules()?.tonnage).toEqual({ min: 10, max: 100, step: 5, page: 78 });
      for (const tons of [10, 15, 30, 100]) expect(errors(shell(tons)).filter((f) => f.check === "weight"), String(tons)).toEqual([]);
      const refused = errors(shell(5)).filter((f) => f.check === "weight");
      expect(refused.map((f) => f.message)).toEqual(["A BattleMech weighs 10 to 100 tons in steps of 5; 5 is not allowed."]);
      expect(refused[0]?.cite).toEqual({ book: BOOK, page: 78 });
    }],

    ["sets no least weight at all: a 'Mech short of its tonnage gets no finding (audit s. 4)", () => {
      // The book prints no under-weight rule, so unused tonnage is neither an error nor a note.
      expect(rules()?.underweight).toBeUndefined();
      expect(findings(shell(30)).filter((finding) => finding.check === "weight")).toEqual([]);
    }],

    ["prints the Internal Structure Table's nineteen rows, the 10 and 15 ton ones included (p. 79)", () => {
      expect(Object.keys(INTERNAL_STRUCTURE.rows).map(Number).sort((a, b) => a - b)).toEqual(Array.from({ length: 19 }, (_, i) => (i + 2) * 5));
      expect(HEAD_MAX_ARMOR.points).toBe(9);
    }],

    ["holds a rating / 25 sinks in the engine, ten built in (p. 79), and takes the printed rule over its worked example", () => {
      // The text's rule is rating / 25 rounded down; the Merlin example (p. 80) says ten free yet counts nine hidden for a 240 engine.
      const record = shell(30, { chassis: { ...bipedRecord().chassis, engine: { type: "standard", rating: 240 }, heatSinks: { type: "single", count: 10 } } });
      const held = findings(record).find((finding) => finding.check === "heat-sinks" && finding.level === "error");
      expect(held?.message).toContain("the engine can hold 9");
      expect(walkMP(shell(30, { chassis: { ...bipedRecord().chassis, engine: { type: "standard", rating: 180 } } }))).toBe(6);
      expect(engineRatingOf(shell(30, { chassis: { ...bipedRecord().chassis, engine: { type: "standard", rating: 180 } } }))).toBe(180);
    }],

    ["buys armor sixteen points a ton, in half tons, at most twice a location's boxes (pp. 79-80)", () => {
      const total = (tons: number) => Object.values(maxArmor(shell(tons))).reduce<number>((sum, n) => sum + (n ?? 0), 0);
      expect([total(10), total(15)]).toEqual([41, 55]);
      expect(maxArmor(shell(10)).HD).toBe(9);
      expect([armorPointsForTons(shell(30), 5), armorPointsForTons(shell(30), 0.5)]).toEqual([80, 8]);
    }],

    ["weighs a jump jet half a ton from 10 to 55 tons, a ton from 60 to 85, and two from 90 (p. 79)", () => {
      const jet = (tons: number) => facts(shell(tons), "jump-jet-is", "LL")?.tons;
      expect([10, 55, 60, 85, 90, 100].map(jet)).toEqual([0.5, 0.5, 1, 1, 2, 2]);
    }],

    ["builds a standard fusion engine alone (pp. 78-79)", () => {
      const xl = shell(30, { chassis: { ...bipedRecord().chassis, engine: { type: "xl", rating: 180 } } });
      expect(errors(xl).length).toBeGreaterThan(0);
      expect(errors(xl).some((finding) => finding.message.includes("XL"))).toBe(true);
    }],

    ["gives the LRM 15 the two slots its table prints, and every other row the code's (p. 87)", () => {
      expect([facts(shell(30), "lrm-15-is")?.slots, facts(shell(30), "ppc-is")?.slots, facts(shell(30), "ac-20-is")?.slots]).toEqual([2, 3, 10]);
    }],

    ["splits no weapon between locations, and reports a split as a lack with no page (audit s. 4)", () => {
      expect(rules()?.splitOnly).toEqual([]);
      for (const id of ["ac-20-is", "lb-20-x-ac-is", "long-tom-artillery-is"]) expect([id, maySplitRow({ id, splittable: true }, rules())], id).toEqual([id, false]);
      const split: Mount = { ...mount("split", "ac-20-is", "LT", 0), split: { location: "CT", slot: 3, slots: 3 } };
      const found = findings(shell(90, { mounts: [split] })).filter((finding) => finding.check === "split");
      expect(found.map((finding) => [finding.level, finding.cite])).toEqual([["error", undefined]]);
    }],

    ["fires to the rear from a torso, head or leg only, and cites the arc's page (pp. 18-19)", () => {
      expect(mountCanFireRear({ ...mount("rear", "machine-gun-is", "LT", 1), rear: true }, rules())).toBe(true);
      expect(mountCanFireRear({ ...mount("rear", "machine-gun-is", "LA", 1), rear: true }, rules())).toBe(false);
      const arm: Mount = { ...mount("rear", "machine-gun-is", "LA", 1), rear: true };
      const refused = findings(shell(30, { mounts: [arm] })).filter((finding) => finding.message.includes("fire to the rear"));
      expect(refused.map((finding) => finding.cite)).toEqual([{ book: BOOK, page: 18 }]);
    }],

    ["lets the lower arm actuator go without the hand's, where a later book will not (p. 80)", () => {
      const labels = (editionId: string) => {
        const record = { ...bipedRecord({ editionId, techBase: "inner-sphere" as const, year: null, rulesLevel: "standard" as const, tons: 30 }), arms: { LA: { lowerArm: false, hand: true } } };
        return (layout(record, catalog.factsOf).slots.LA ?? []).map((cell) => cell.label);
      };
      expect(labels(EDITION)).toContain("Hand Actuator");
      expect(labels(EDITION)).not.toContain("Lower Arm Actuator");
      // The Compendium's rule: a hand cannot stay without its lower arm.
      expect(labels("compendium-1990")).not.toContain("Hand Actuator");
    }],

    ["cites each finding to the book's own page, and leaves off a rule it does not print (design 2.4)", () => {
      const pages = rules()?.checkPages ?? {};
      expect(pages).toMatchObject({
        weight: 78, engine: 78, "engine-rating": 78, "unit-type": 78, configuration: 78,
        "heat-sinks": 79, jump: 79, "placement-jump": 79, "minimum-ammo": 79, ammunition: 79, armor: 79, slots: 79,
        "placement-rear": 18,
      });
      // No split rule and no page for one: a split finding keeps no cite.
      expect(pages.split).toBeUndefined();
    }],

    ["switches off every check for a part or rule the book does not print (design 2.2)", () => {
      // The same list as the Third Edition, the other 'Mech-only book of this era, less the LAM: this book prints LAM rules of its own (p. 78),
      // so that check runs (task 5).
      const three = rulesetOf("third-edition").rules?.checksOff ?? [];
      expect(rules()?.checksOff).toEqual(three.filter((id) => id !== "lam"));
    }],
  ])("a 'Mech under The BattleTech Manual: %s", (_name, run) => run());
});
