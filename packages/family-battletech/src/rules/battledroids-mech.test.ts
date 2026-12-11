// Battledroids, A Game of Armored Combat (FASA 1604, 1984): the Battledroid its own design chapter builds (pp. 23-25). 5, 10 and 15 ton droids
// (its Internal Structure Table prints a 5-ton row, p. 24); jump jets at half a ton for every tonnage, with no cap on the jets (p. 24); every heat
// sink in a critical slot, the ten free ones too (pp. 24-25); the Weapons Table's lower missile heat (p. 20); the 13 makers of its Engine Table and
// its 6.5-ton 170 engine (p. 23); a ton for each kind of launcher, not each launcher (p. 25); no split, no rear mount outside the torso and no
// actuator taken off. Figures from `edition-battledroids-1984-audit.md` sections 3, 5 and 7.5. Plan `battledroids-plan.md`, task 2.
import { beforeAll, describe, expect, it } from "vitest";
import { INTERNAL_STRUCTURE } from "../data/chassis";
import { rulesetOf } from "../data/rulesets";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { runChecks } from "./checks";
import { mount } from "./fixtures";
import { engineTons, maySplitRow, mountCanFireRear, newRecord, structurePoints, structureTons } from "./mech";
import type { MechRecord } from "./mech";

const EDITION = "battledroids";
const SECOND = "second-edition";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const rules = () => rulesetOf(EDITION).rules;
const findings = (record: MechRecord) => runChecks(record, catalog);
const checks = (record: MechRecord, check: string) => findings(record).filter((finding) => finding.check === check);

/** A bare droid of the given tonnage and walking speed, every one of its ten heat sinks placed in the left torso (12 slots). */
const droid = (tons: number, walk: number, patch: Partial<MechRecord> = {}): MechRecord => {
  const base = newRecord({ chassis: "Test droid", model: "", tons, walk, techBase: "inner-sphere", configuration: "biped", year: null, rulesLevel: "standard" }, EDITION, `droid-${String(tons)}`);
  const sinks = base.mounts.map((sink, index) => ({ ...sink, location: "LT" as const, slot: index }));
  return { ...base, mounts: sinks, ...patch, chassis: { ...base.chassis, ...(patch.chassis ?? {}) } };
};

describe("a Battledroid under Battledroids", () => {
  it("weighs 5, 10 or 15 tons, its Internal Structure Table's 5-ton row being new (p. 24)", () => {
    for (const tons of [5, 10, 15]) expect(checks(droid(tons, 4), "weight"), String(tons)).toEqual([]);
    // The 5-ton row is the book's alone: three boxes in the center torso, two in each side torso, one in each arm and leg.
    expect(structurePoints(droid(5, 4))).toMatchObject({ HD: 3, CT: 3, LT: 2, RT: 2, LA: 1, RA: 1, LL: 1, RL: 1 });
    expect(rules()?.structure?.rows[5]).toEqual({ ct: 3, side: 2, arm: 1, leg: 1 });
    expect(structureTons("standard", 5, "biped", undefined, false, EDITION)).toBe(0.5);
    expect(structureTons("standard", 5)).toBeNull();
    // The shared table still starts at 10 tons, and a 5-ton 'Mech of a later book has no structure.
    expect(INTERNAL_STRUCTURE.rows[5]).toBeUndefined();
    expect(structurePoints({ ...droid(5, 4), editionId: SECOND })).toEqual({});
    // The table's 60 and 65 ton legs print 15 and 14 (p. 24), the two rows swapped (the book's Merlin text reads 14 for 60 tons): the shared 14 and 15 stand.
    expect([structurePoints(droid(60, 4)).LL, structurePoints(droid(65, 4)).LL]).toEqual([14, 15]);
    expect(rules()?.structure?.rows[60]).toBeUndefined();
    expect(rules()?.structure?.rows[65]).toBeUndefined();
  });

  it("pays half a ton a jet at every tonnage, and puts no cap on the jets (p. 24)", () => {
    const jets = (record: MechRecord, count: number): MechRecord => ({
      ...record,
      mounts: [...record.mounts, ...Array.from({ length: count }, (_, index) => mount(`jj-${String(index + 1)}`, "jump-jet-is", "RT", index))],
    });
    const tons = (record: MechRecord) => catalog.factsOf(mount("jet", "jump-jet-is", "RT", 0), record)?.tons;
    expect([tons(droid(5, 4)), tons(droid(60, 4)), tons(droid(100, 4))]).toEqual([0.5, 0.5, 0.5]);
    expect(rules()?.jumpJet).toEqual({ tonsPerMp: 0.5, cap: "none", page: 24 });
    // A 20-ton droid that walks 4 carries 6 jets without a finding; the Second Edition caps them at the walking speed.
    const six = jets(droid(20, 4), 6);
    expect(checks(six, "jump")).toEqual([]);
    expect(checks({ ...six, editionId: SECOND }, "jump").length).toBeGreaterThan(0);
  });

  it("puts every heat sink in a slot, the ten free ones too (pp. 24-25)", () => {
    expect(rules()?.sinksInEngine).toBe(0);
    const fresh = newRecord({ chassis: "Test droid", model: "", tons: 60, walk: 4, techBase: "inner-sphere", configuration: "biped", year: null }, EDITION, "fresh");
    // The engine holds none of the ten, so each waits for a slot; the Second Edition's engine holds them all.
    expect(fresh.mounts.filter((m) => (m.equipmentId === null ? false : catalog.byId(m.equipmentId)?.kind === "heat-sink"))).toHaveLength(10);
    expect(newRecord({ chassis: "Test droid", model: "", tons: 60, walk: 4, techBase: "inner-sphere", configuration: "biped", year: null }, SECOND, "fresh").mounts).toHaveLength(0);
    expect(checks(droid(60, 4), "heat-sinks")).toEqual([]);
    // A droid that leaves one of the ten unplaced is one sink short.
    expect(checks(droid(60, 4, { mounts: droid(60, 4).mounts.slice(0, 9) }), "heat-sinks").length).toBeGreaterThan(0);
  });

  it("prints the lower heat of its Weapons Table's missiles (p. 20)", () => {
    const heat = (id: string) => catalog.rowFor(id, EDITION)?.heat;
    expect([heat("lrm-5-is"), heat("lrm-10-is"), heat("lrm-15-is"), heat("lrm-20-is")]).toEqual([1, 2, 4, 6]);
    expect([heat("srm-2-is"), heat("srm-4-is"), heat("srm-6-is")]).toEqual([0, 1, 2]);
    // The later books keep their own figures.
    expect([catalog.rowFor("lrm-5-is", SECOND)?.heat, catalog.rowFor("srm-6-is", SECOND)?.heat]).toEqual([2, 4]);
  });

  it("prints the 13 makers of its Engine Table, every rating (p. 23)", () => {
    const makers = rules()?.engineMakers ?? {};
    expect(Object.keys(makers)).toHaveLength(79);
    // Its 13 names, the book's own spelling of 195 ("Nisson") read as Nissan.
    expect(new Set(Object.values(makers).map((name) => (name === "Nisson" ? "Nissan" : name)))).toEqual(
      new Set(["Omni", "GM", "Pitban", "Nissan", "VOX", "DAV", "Leenex", "Hermes", "Vlar", "Magna", "LTV", "CoreTek", "Strand"]),
    );
    // As the page prints them: "Magna" at 135 (the shared table prints Hermes), "Nisson" at 195, "Nissan" at 200, "CoreTek" at 215 and 275, "VOX" at 280.
    expect([makers[10], makers[135], makers[195], makers[200], makers[215], makers[275], makers[280], makers[400]]).toEqual(["Omni", "Magna", "Nisson", "Nissan", "CoreTek", "CoreTek", "VOX", "LTV"]);
    // Its 170 engine weighs 6.5 tons where the shared table prints 6.
    expect([engineTons("standard", 170, false, EDITION), engineTons("standard", 170, false, SECOND)]).toEqual([6.5, 6]);
  });

  it("asks a ton for each kind of launcher, not a ton for each launcher (p. 25)", () => {
    expect(rules()?.minimumAmmo).toEqual({ tons: 1, machineGunTons: 1, perWeapon: false, page: 25 });
    // Two SRM 6 racks share one ton of ammunition, as the book's Crusader listing prints.
    const shared = droid(30, 4, {
      mounts: [...droid(30, 4).mounts, mount("srm-a", "srm-6-is", "RT", 0), mount("srm-b", "srm-6-is", "RT", 2), mount("srm-ammo", "ammo-srm-6-is", "LT", 10)],
    });
    expect(checks(shared, "minimum-ammo")).toEqual([]);
    // The Second Edition asks a ton for each launcher, so the same droid is one ton short there.
    expect(checks({ ...shared, editionId: SECOND }, "minimum-ammo").length).toBeGreaterThan(0);
  });

  it("splits no mount, puts no rear mount outside the torso, and takes no actuator off", () => {
    expect(rules()?.splitOnly).toEqual([]);
    expect(rules()?.armActuatorsFree).toBeUndefined();
    expect(maySplitRow({ id: "ppc-is", splittable: true }, rules())).toBe(false);
    expect(mountCanFireRear({ ...mount("rear", "machine-gun-is", "LT", 1), rear: true }, rules())).toBe(true);
    expect(mountCanFireRear({ ...mount("rear", "machine-gun-is", "LA", 1), rear: true }, rules())).toBe(false);
  });
});
