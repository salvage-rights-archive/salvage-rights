// BattleTech, Second Edition (FASA 1604, 1985): the 'Mechs its own design chapter builds, 10 to 100 tons (p. 37), its Internal Structure
// Table's 60 and 65 ton legs (p. 38), all ten engine sinks held (p. 39), a ton of ammunition for each launcher and a whole ton for a machine gun
// (p. 39), and no rule for a removable actuator, a split mount or a rear mount. Figures from
// `edition-2nd-1985-citytech-1986-audit.md` sections 1.3 and 1.5. Plan `second-edition-plan.md`, task 2.
import { beforeAll, describe, expect, it } from "vitest";
import { INTERNAL_STRUCTURE } from "../data/chassis";
import { rulesetOf } from "../data/rulesets";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { runChecks } from "./checks";
import { bipedRecord, mount } from "./fixtures";
import { maySplitRow, mountCanFireRear, newRecord, structurePoints } from "./mech";
import type { MechRecord } from "./mech";

const EDITION = "second-edition";
const MANUAL = "manual-1987";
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
const rules = () => rulesetOf(EDITION).rules;
const manualRules = () => rulesetOf(MANUAL).rules;

describe("a 'Mech under BattleTech, Second Edition", () => {
  it("weighs 10 to 100 tons in fives (p. 37), and a 10 or a 15 ton BattleMech is legal", () => {
    expect(rules()?.tonnage).toEqual({ min: 10, max: 100, step: 5, page: 37 });
    for (const tons of [10, 15]) expect(findings(shell(tons)).filter((finding) => finding.check === "weight"), String(tons)).toEqual([]);
    // The design chapter prints no under-weight rule, so unused tonnage is legal and no note asks for it.
    expect(rules()?.underweight).toBeUndefined();
    expect(findings(shell(30)).filter((finding) => finding.check === "weight")).toEqual([]);
  });

  it("reads the Internal Structure Table's 60 and 65 ton legs (p. 38, printed 15 and 14, swapped) as the shared 14 and 15", () => {
    expect(structurePoints(shell(60)).LL).toBe(14);
    expect(structurePoints(shell(65)).LL).toBe(15);
    // The 1987 Manual and the Second Edition now read the same, and every other row is shared.
    const manual = (tons: number) => structurePoints({ ...shell(tons), editionId: MANUAL });
    expect([manual(60).LL, manual(65).LL]).toEqual([14, 15]);
    expect([structurePoints(shell(55)).LL, manual(55).LL]).toEqual([INTERNAL_STRUCTURE.rows[55]?.leg, INTERNAL_STRUCTURE.rows[55]?.leg]);
    expect(rules()?.structure).toEqual({ page: 38, rows: {} });
  });

  it("holds all ten of the engine's sinks, where the Manual's 240-engine holds nine (p. 39)", () => {
    const made = (editionId: string) =>
      newRecord({ chassis: "Merlin", model: "", tons: 60, walk: 4, techBase: "inner-sphere", configuration: "biped", year: null }, editionId, "sinks");
    // A 240 engine: the Manual's rating / 25 leaves one free sink waiting for a slot; this book's engine holds all ten.
    expect([made(EDITION).mounts.length, made(MANUAL).mounts.length]).toEqual([0, 1]);
    // The ten free sinks need no slot, so ten of them pass the check unplaced.
    const sinks = { ...shell(60, { chassis: { ...bipedRecord().chassis, engine: { type: "standard", rating: 240 }, heatSinks: { type: "single", count: 10 } } }) };
    expect(findings(sinks).filter((finding) => finding.check === "heat-sinks")).toEqual([]);
  });

  it("asks a ton for each launcher and a whole ton for the machine gun (p. 39)", () => {
    expect(rules()?.minimumAmmo).toEqual({ tons: 1, machineGunTons: 1, perWeapon: true, page: 39 });
    const bin = (id: string, tons: number) => ({ ...mount("bin", id, "LT", 1), tons });
    const launcher = (id: string, slot: number) => ({ ...mount(`lrm-${String(slot)}`, id, "LT", slot) });
    // Two launchers need two tons: one ton fills only one of them.
    const two = shell(30, { mounts: [launcher("lrm-5-is", 2), launcher("lrm-5-is", 3), bin("ammo-lrm-5-is", 1)] });
    expect(findings(two).filter((finding) => finding.check === "minimum-ammo")).toHaveLength(1);
    const one = shell(30, { mounts: [launcher("lrm-5-is", 2), bin("ammo-lrm-5-is", 1)] });
    expect(findings(one).filter((finding) => finding.check === "minimum-ammo")).toEqual([]);
    // The machine gun's half ton is its weight; its ton of ammunition holds 200 shots, and no half ton is printed.
    expect(catalog.byId("machine-gun-is")?.tons).toBe(0.5);
    expect(catalog.byId("ammo-machine-gun-is")?.tons).toBe(1);
  });

  it("keeps the LRM 15 at the table's three slots, where the Manual prints two", () => {
    const facts = (record: MechRecord, equipmentId: string) => catalog.factsOf(mount(equipmentId, equipmentId, "LT", 0), record);
    expect([facts(shell(60), "lrm-15-is")?.slots, facts({ ...shell(60), editionId: MANUAL }, "lrm-15-is")?.slots]).toEqual([3, 2]);
  });

  it("takes no actuator off, splits no mount and puts nothing on the rear as a mount", () => {
    expect(rules()?.armActuatorsFree).toBeUndefined();
    expect(manualRules()?.armActuatorsFree).toBe(true);
    expect(maySplitRow({ id: "ppc-is", splittable: true }, rules())).toBe(false);
    expect(mountCanFireRear({ ...mount("rear", "machine-gun-is", "LT", 1), rear: true }, rules())).toBe(true);
    expect(mountCanFireRear({ ...mount("rear", "machine-gun-is", "LA", 1), rear: true }, rules())).toBe(false);
  });
});
