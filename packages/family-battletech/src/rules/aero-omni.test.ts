import { describe, expect, it } from "vitest";
import { FIGHTER_FIGURES, figureOf } from "../data/aero";
import { newAeroRecord, fighterArcs, fighterTally, withDefaults } from "./aero";
import type { AeroMount, AeroRecord } from "./aero";
import { aeroCost } from "./aero-bv";
import { checkAero } from "./aero-checks";
import { fighterChassisFindings, fighterChassisWithDefaults, fighterOmni, fighterPodSpace, fighterPodSpaceText, newFighterChassis } from "./aero-omni";
import type { FighterChassis } from "./aero-omni";
import { SABUTAI_FIXED, aeroMount, sabutaiChassis, sabutaiPrime } from "./aero-omni-fixtures";
import { loadCatalog } from "./catalog";
import { BASE, applyEditToDoc, brokenBy, copyChassisToEdition, omniLinkOf } from "./omni-core";

const catalog = await loadCatalog();
const AT2 = "aerotech2";
const AT2R = "aerotech2-revised";
const AT1 = "aerotech-1986";
const BS = "battlespace";

const ids = () => {
  let n = 0;
  return () => `c${String(++n)}`;
};
const sabutai = (editionId?: string): FighterChassis => sabutaiChassis(catalog, ids(), editionId);
const primeOf = (chassis: FighterChassis) => fighterOmni.resolve(chassis, chassis.primaryId)!;
const said = (record: AeroRecord, check: string) => checkAero(record, catalog).filter((f) => f.check === check);

describe("the book's Sabutai as an OmniFighter (TechManual pp. 183-196, 285)", () => {
  it("the base leaves 44.5 tons of pod space, with each wing one weapon slot short (p. 191, 196)", () => {
    expect(fighterPodSpace(sabutai(), catalog)).toEqual({ tons: 44.5, arcs: { NO: 5, LW: 4, RW: 4, AF: 5 } });
    const base = fighterOmni.resolve(sabutai(), BASE)!;
    expect(fighterTally(base, catalog).total).toBe(30.5);
    expect(fighterArcs(base, catalog).map((a) => [a.arc, a.limit])).toEqual([["NO", 5], ["LW", 4], ["RW", 4], ["AF", 5]]);
  });
  it("takes each fixed weapon off the open slots of its own arc and no other, and no fixed CASE or ammunition (p. 196)", () => {
    const chassis = sabutai();
    const withFixed = (...fixed: AeroMount[]): FighterChassis => ({ ...chassis, base: { ...chassis.base, mounts: fixed } });
    // The base leaves 5 nose, 4 wing, 4 wing and 5 aft slots. One fixed ER small laser (0.5 t) in the nose and two aft leave 4 and 3, the wings alone.
    expect(fighterPodSpace(withFixed(aeroMount("f1", "er-small-laser-clan", "NO"), aeroMount("f2", "er-small-laser-clan", "AF"), aeroMount("f3", "er-small-laser-clan", "AF")), catalog)).toEqual({ tons: 43, arcs: { NO: 4, LW: 4, RW: 4, AF: 3 } });
    // A fixed weapon on a wing takes that wing's slot alone.
    expect(fighterPodSpace(withFixed(aeroMount("f4", "er-small-laser-clan", "LW")), catalog).arcs).toEqual({ NO: 5, LW: 3, RW: 4, AF: 5 });
    // Fixed CASE and ammunition take tons (the ammunition) and no weapon slot.
    expect(fighterPodSpace(withFixed(aeroMount("c", "case-clan", "AF"), aeroMount("a", "ammo-gauss-rifle-clan", "NO", 1)), catalog)).toEqual({ tons: 43.5, arcs: { NO: 5, LW: 4, RW: 4, AF: 5 } });
  });
  it("splits with the 5 added double heat sinks, the fuel, armor and engine in the base and the weapons as the Prime's pods", () => {
    const chassis = sabutai();
    expect(chassis.base).toMatchObject({ unitType: "aerospace-fighter", thrust: { safe: 6 }, engine: { type: "xl-clan" }, fuelTons: 3, heatSinks: { type: "double", count: 5 }, mounts: [] });
    expect(chassis.base.armor).toMatchObject({ type: "ferro-aluminum-clan", tons: 10, points: { NO: 62, LW: 45, RW: 45, AF: 40 } });
    expect(chassis.configurations).toHaveLength(1);
    expect(chassis.configurations[0]).toMatchObject({ code: "Prime", heatSinks: 6 });
    expect(chassis.configurations[0]?.name).toBeUndefined();
    expect(chassis.configurations[0]?.mounts).toHaveLength(10);
  });
  it("the Prime weighs the full 75 tons with no weight finding, with 21 double heat sinks (11 added)", () => {
    const prime = primeOf(sabutai());
    expect(fighterTally(prime, catalog).total).toBe(75);
    expect(said(prime, "weight")).toEqual([]);
    expect(prime.heatSinks).toEqual({ type: "double", count: 11 });
    expect(prime.tons).toBe(75);
    expect(prime.mounts.filter((m) => m.pod === true)).toHaveLength(10);
  });
  it("its arcs are the book's and pass the arc limits", () => {
    const prime = primeOf(sabutai());
    // Every mount in the arc, the Gauss ammunition and the CASE too: they sit in the fuselage and take no weapon slot (TechManual p. 196).
    const inArc = (arc: string) => prime.mounts.filter((m) => m.arc === arc).map((m) => m.equipmentId);
    expect(inArc("NO")).toEqual(["gauss-rifle-clan", "er-small-laser-clan", "ammo-gauss-rifle-clan"]);
    expect(inArc("AF")).toEqual(["er-small-laser-clan", "er-small-laser-clan", "case-clan"]);
    expect(inArc("LW")).toEqual(["er-ppc-clan", "large-pulse-laser-clan"]);
    expect(inArc("RW")).toEqual(["er-ppc-clan", "large-pulse-laser-clan"]);
    expect(said(prime, "arcs")).toEqual([]);
    // The book's count: the nose holds 2 weapons, each wing 2 and the aft arc 2 of the slots the armor leaves (5, 4, 4 and 5).
    expect(fighterArcs(prime, catalog).map((a) => [a.arc, a.items, a.limit])).toEqual([["NO", 2, 5], ["LW", 2, 4], ["RW", 2, 4], ["AF", 2, 5]]);
  });
  it("leaves CASE out of the arc count in every fighter, Omni or not, and shows the open slots the book does", () => {
    // Five weapons and CASE in the aft arc: the sixth item is CASE, which is no weapon.
    for (const edition of ["tw-tm-so", AT2, AT2R]) {
      const five = { ...sabutaiPrime(edition), mounts: [...Array.from({ length: 5 }, (_, i) => aeroMount(`w${String(i)}`, "er-small-laser-clan", "AF")), aeroMount("case", "case-clan", "AF")] };
      expect(fighterArcs(five, catalog).find((a) => a.arc === "AF")?.items, edition).toBe(5);
      expect(said(five, "arcs"), edition).toEqual([]);
      // A sixth weapon is over the limit all the same.
      const six = { ...five, mounts: [...five.mounts, aeroMount("w6", "er-small-laser-clan", "AF")] };
      expect(said(six, "arcs").map((f) => f.level), edition).toEqual(["error"]);
    }
    // A fixed CASE in the base leaves the pod space as it was: the open slots of an arc do not shrink for it.
    const open = fighterPodSpace(sabutai(), catalog).arcs;
    const withCase = sabutai();
    withCase.base.mounts = [aeroMount("fixed-case", "case-clan", "AF")];
    expect(fighterPodSpace(withCase, catalog).arcs).toEqual(open);
  });
  it("our figures for the Primary and the base agree with the book's: 75 t, 44.5 t of pod space, 192 armor points", () => {
    const chassis = sabutai();
    expect(fighterPodSpace(chassis, catalog).tons).toBe(44.5);
    expect(said(primeOf(chassis), "armor")).toEqual([]);
  });
});

describe("cost and Battle Value", () => {
  for (const [name, edition] of [["the current rules", "tw-tm-so"], ["AeroTech 2", AT2], ["AeroTech 2: Revised Edition", AT2R]] as const) {
    it(`${name}: an OmniFighter costs 1.25 times the same record unmarked`, () => {
      const chassis = sabutai(edition);
      const prime = primeOf(chassis);
      const plain = { ...prime };
      delete plain.omni;
      const marked = aeroCost(prime, catalog);
      const unmarked = aeroCost(plain, catalog);
      expect(marked).not.toBeNull();
      expect(marked?.total).toBe(Math.round((unmarked?.subtotal ?? 0) * 1.25 * (1 + 75 / 200)));
      expect(marked?.multiplier).toBeCloseTo(1.25 * (1 + 75 / 200), 5);
      expect(unmarked?.multiplier).toBeCloseTo(1 + 75 / 200, 5);
    });
  }
  it("the base is priced with the Omni factor and is marked as the base, which is no unit", () => {
    const base = fighterOmni.resolve(sabutai(), BASE)!;
    expect(aeroCost(base, catalog)?.multiplier).toBeCloseTo(1.25 * (1 + 75 / 200), 5);
    expect(omniLinkOf(base.omni)).toMatchObject({ isBase: true, code: "Base" });
  });
  it("a conventional fighter marked Omni is priced without the 1.25", () => {
    const record: AeroRecord = { ...newAeroRecord({ id: "c", unitType: "conventional-fighter", tons: 20, safeThrust: 5, year: 3060 }, "tw-tm-so"), omni: {} };
    const plain: AeroRecord = { ...record };
    delete plain.omni;
    expect(aeroCost(record, catalog)?.total).toBe(aeroCost(plain, catalog)?.total);
  });
  it("a legacy aerospace fighter marked Omni keeps its 1.25", () => {
    const marked = { ...sabutaiPrime(), omni: {} };
    expect(aeroCost(marked, catalog)?.multiplier).toBeCloseTo(1.25 * (1 + 75 / 200), 5);
  });
});

describe("where OmniFighters are allowed (TechManual pp. 20, 181, 183; AeroTech 2 p. 46; AeroTech 2: Revised Edition p. 64)", () => {
  it("is allowed for an aerospace fighter in the current rules, AeroTech 2 and AeroTech 2: Revised", () => {
    for (const edition of ["tw-tm-so", AT2, AT2R]) expect(fighterOmni.allowed(sabutaiPrime(edition))).toEqual({ ok: true });
  });
  it("is refused under AeroTech (1986) and BattleSpace, which have no OmniFighter rules", () => {
    for (const edition of [AT1, BS]) expect(fighterOmni.allowed(sabutaiPrime(edition)).ok).toBe(false);
    expect(figureOf(FIGHTER_FIGURES.omni, AT1)).toBeUndefined();
    expect(figureOf(FIGHTER_FIGURES.omni, BS)).toBeUndefined();
  });
  it("is refused for a conventional fighter, with the book's page", () => {
    const conventional = newAeroRecord({ id: "c", unitType: "conventional-fighter", tons: 20, safeThrust: 5, year: 3060 }, "tw-tm-so");
    expect(fighterOmni.allowed(conventional)).toMatchObject({ ok: false, cite: { book: "TechManual", page: 181 } });
  });
  it("a conventional fighter marked Omni gives omni-unit-type", () => {
    const record = { ...newAeroRecord({ id: "c", unitType: "conventional-fighter", tons: 20, safeThrust: 5, year: 3060 }, "tw-tm-so"), omni: {} };
    expect(said(record, "omni-unit-type")).toMatchObject([{ level: "error", cite: "TechManual, p. 181" }]);
  });
  it("an aerospace fighter marked Omni under AeroTech (1986) gives omni-unit-type", () => {
    const record = { ...sabutaiPrime(AT1), omni: {} };
    expect(said(record, "omni-unit-type")).toHaveLength(1);
  });
  it("says only that for a fighter the books do not allow, and points at the action that clears it: no note that Make Omni keeps the factor", () => {
    const omniSaid = (record: AeroRecord) => checkAero(record, catalog).filter((f) => f.check.startsWith("omni"));
    const conventional = { ...newAeroRecord({ id: "c", unitType: "conventional-fighter", tons: 20, safeThrust: 5, year: 3060 }, "tw-tm-so"), omni: {} };
    for (const record of [conventional, { ...sabutaiPrime(AT1), omni: {} }]) {
      expect(omniSaid(record).map((f) => [f.check, f.level])).toEqual([["omni-unit-type", "error"]]);
      expect(omniSaid(record)[0]?.message).toContain('Use "Remove the Omni mark" to clear it.');
    }
  });
  it("reads each edition's own page, from its data", () => {
    expect(figureOf(FIGHTER_FIGURES.omni, AT2)).toMatchObject({ alternateRequired: false });
    expect(FIGHTER_FIGURES.omni.find((r) => r.editions.includes(AT2R))?.cite[AT2R]).toBe("AeroTech 2: Revised Edition, p. 64");
    expect(FIGHTER_FIGURES.omni.find((r) => r.editions.includes(AT2))?.cite[AT2]).toBe("AeroTech 2, p. 46");
    expect(FIGHTER_FIGURES.omni.find((r) => r.editions.includes("tw-tm-so"))?.cite["tw-tm-so"]).toBe("TechManual, p. 181");
  });
});

describe("heat sinks, fuel and pods", () => {
  const withConfiguration = (chassis: FighterChassis, change: Partial<FighterChassis["configurations"][number]>): FighterChassis => ({
    ...chassis,
    configurations: chassis.configurations.map((c, i) => (i === 0 ? { ...c, ...change } : c)),
  });
  it("a pod heat sink of the other type gives omni-heat-sink-type (TechManual p. 193)", () => {
    const prime = primeOf(sabutai());
    const wrong = { ...prime, heatSinks: { ...prime.heatSinks, type: "single" } };
    expect(said(wrong, "omni-heat-sink-type")).toMatchObject([{ level: "error", cite: "TechManual, p. 193" }]);
    expect(said(prime, "omni-heat-sink-type")).toEqual([]);
  });
  it("a configuration with fewer sinks than its base gives omni-heat-sinks", () => {
    const prime = primeOf(sabutai());
    expect(said({ ...prime, heatSinks: { ...prime.heatSinks, count: 4 } }, "omni-heat-sinks")).toHaveLength(1);
  });
  it("pod fuel of 1 t gives 4 t of fuel under the current rules, and no finding", () => {
    const prime = primeOf(withConfiguration(sabutai(), { fuelTons: 1 }));
    expect(prime.fuelTons).toBe(4);
    expect(said(prime, "omni-pod-fuel")).toEqual([]);
  });
  it("AeroTech 2 offers pod fuel, as its own Vandal carries a ton in its Primary (printed p. 85), and so do its Revised Edition (p. 55) and the current rules", () => {
    for (const edition of [AT2, AT2R, "tw-tm-so"]) {
      expect(figureOf(FIGHTER_FIGURES.podFuel, edition), edition).toBe(true);
      expect(said(primeOf(withConfiguration(sabutai(edition), { fuelTons: 1 })), "omni-pod-fuel"), edition).toEqual([]);
    }
    const at2 = FIGHTER_FIGURES.podFuel.find((row) => row.editions.includes(AT2));
    expect(at2?.cite[AT2]).toMatch(/p\. 85$/);
  });
  it("less fuel than the base gives omni-fuel", () => {
    const prime = primeOf(sabutai());
    expect(said({ ...prime, fuelTons: 2 }, "omni-fuel")).toMatchObject([{ level: "error", cite: "TechManual, p. 186" }]);
  });
  it("a pod the books bar from pods gives omni-pod-forbidden (TO:AUE p. 108, the Blue Shield)", () => {
    const chassis = withConfiguration(sabutai(), { mounts: [...sabutai().configurations[0]!.mounts, aeroMount("bs", "blue-shield-is", "NO")] });
    expect(said(primeOf(chassis), "omni-pod-forbidden")).toMatchObject([{ level: "error", where: { mountId: "bs" } }]);
  });
  it("the same item fixed in the base is not a pod, so it is allowed", () => {
    const chassis = sabutai();
    const fixed: FighterChassis = { ...chassis, base: { ...chassis.base, mounts: [aeroMount("bs", "blue-shield-is", "NO")] } };
    expect(said(primeOf(fixed), "omni-pod-forbidden")).toEqual([]);
  });
});

describe("a fighter marked Omni on no chassis (legacy)", () => {
  it("keeps its cost and gets omni-detached, a note", () => {
    const record = { ...sabutaiPrime(), omni: {} };
    expect(said(record, "omni-detached")).toMatchObject([{ level: "note" }]);
    expect(aeroCost(record, catalog)?.multiplier).toBeCloseTo(1.25 * (1 + 75 / 200), 5);
  });
  it("a plain fighter has no Omni finding at all", () => {
    expect(checkAero(sabutaiPrime(), catalog).filter((f) => f.check.startsWith("omni"))).toEqual([]);
  });
});

describe("the base", () => {
  it("reports its unused tons as pod space and not as waste", () => {
    const found = checkAero(fighterOmni.resolve(sabutai(), BASE)!, catalog);
    expect(found.filter((f) => f.check === "weight")).toEqual([]);
    expect(found.find((f) => f.check === "omni-pod-space")).toMatchObject({ level: "note", cite: "TechManual, p. 181" });
    expect(found.find((f) => f.check === "omni-pod-space")?.message).toBe("Pod space: 44.5 tons; open weapon slots: Nose 5, Left Wing 4, Right Wing 4, Aft 5.");
  });
  it("says the pod space in one sentence for the finding and the screen", () => {
    const text = fighterPodSpaceText(fighterPodSpace(sabutai(), catalog));
    expect(text).toBe("Pod space: 44.5 tons; open weapon slots: Nose 5, Left Wing 4, Right Wing 4, Aft 5");
    expect(checkAero(fighterOmni.resolve(sabutai(), BASE)!, catalog).find((f) => f.check === "omni-pod-space")?.message).toBe(`${text}.`);
    // One ton is a ton, not tons.
    expect(fighterPodSpaceText({ tons: 1, arcs: { NO: 1 } })).toBe("Pod space: 1 ton; open weapon slots: Nose 1");
  });
  it("an overweight configuration is told in pod tons", () => {
    const chassis = sabutai();
    const heavy: FighterChassis = { ...chassis, configurations: chassis.configurations.map((c) => ({ ...c, heatSinks: 7 })) };
    expect(said(primeOf(heavy), "weight")).toMatchObject([{ level: "error", message: "The pods weigh 45.5 tons, which is 1 ton over the pod space of 44.5 tons." }]);
  });
});

describe("the chassis", () => {
  it("one configuration is a note under the current rules and none under AeroTech 2 and Revised, whose books ask for no Alternate", () => {
    expect(fighterChassisFindings(sabutai()).find((f) => f.check === "omni-configurations")).toMatchObject({ level: "note", cite: "TechManual, p. 20" });
    expect(fighterChassisFindings(sabutai(AT2)).find((f) => f.check === "omni-configurations")).toBeUndefined();
    expect(fighterChassisFindings(sabutai(AT2R)).find((f) => f.check === "omni-configurations")).toBeUndefined();
  });
  it("a new chassis has an empty base and an empty Prime", () => {
    const chassis = newFighterChassis({ unitType: "aerospace-fighter", tons: 75, safeThrust: 6, techBase: "clan" }, "tw-tm-so", "n", ids());
    expect(chassis.configurations).toEqual([{ id: "c1", code: "Prime", mounts: [] }]);
    expect(chassis.base.mounts).toEqual([]);
    expect(chassis.tons).toBe(75);
    expect(chassis.techBase).toBe("clan");
  });
  it("edits route to the base or the configuration; a configuration cannot change the engine or the armor", () => {
    const chassis = sabutai();
    const edited = applyEditToDoc(fighterOmni, chassis, chassis.primaryId, (r) => ({ ...r, engine: { type: "standard" }, fuelTons: 5, heatSinks: { type: "double", count: 12 } }), catalog) as FighterChassis;
    expect(edited.base.engine).toEqual({ type: "xl-clan" });
    expect(edited.base.fuelTons).toBe(3);
    expect(edited.configurations[0]).toMatchObject({ fuelTons: 2, heatSinks: 7 });
    const onBase = applyEditToDoc(fighterOmni, chassis, BASE, (r) => ({ ...r, fuelTons: 4 }), catalog) as FighterChassis;
    expect(onBase.base.fuelTons).toBe(4);
    expect(onBase.configurations[0]).toEqual(chassis.configurations[0]);
  });
  it("copies a chassis through the shared core and says, once, each weapon the target's list leaves out (the fighter has no copy between editions on screen, so this is the part a chassis needs)", () => {
    const copy = copyChassisToEdition(fighterOmni, sabutai(), AT1, catalog, ids());
    expect(copy.chassis).toMatchObject({ editionId: AT1, name: { chassis: "Sabutai (copy)" } });
    expect(copy.lacks).toEqual(expect.arrayContaining(["Gauss Rifle", "ER PPC"]));
    expect(new Set(copy.lacks).size).toBe(copy.lacks.length);
    expect(copyChassisToEdition(fighterOmni, sabutai(), "tw-tm-so", catalog, ids()).lacks).toEqual([]);
  });
  it("a base edit that makes a configuration overweight names it", () => {
    const chassis = sabutai();
    const after: FighterChassis = { ...chassis, base: { ...chassis.base, fuelTons: 6 } };
    expect(brokenBy(fighterOmni, chassis, after, catalog).map((b) => b.code)).toEqual(["Prime"]);
  });
  it("a pod added to the base that a configuration already holds gets a fresh id", () => {
    const chassis = sabutai();
    const edited = applyEditToDoc(fighterOmni, chassis, BASE, (r) => ({ ...r, mounts: [...r.mounts, aeroMount("gauss", "case-clan", "AF")] }), catalog) as FighterChassis;
    expect(edited.base.mounts.map((m) => m.id)).toEqual(["gauss-base-1"]);
    expect(new Set(fighterOmni.resolve(edited, edited.primaryId)!.mounts.map((m) => m.id)).size).toBe(11);
  });
  it("Make Omni splits a plain fighter into a base and a Prime; the default fixed items are those barred from pods", () => {
    const plain = { ...sabutaiPrime(), mounts: [...sabutaiPrime().mounts, aeroMount("bs", "blue-shield-is", "NO")] };
    expect(fighterOmni.defaultFixed(plain, catalog)).toEqual(["bs"]);
    const chassis = fighterOmni.split(plain, ["bs"], ids(), catalog);
    expect(chassis.base.mounts.map((m) => m.id)).toEqual(["bs"]);
    expect(chassis.base.heatSinks).toEqual({ type: "double", count: 11 });
    expect(chassis.configurations[0]?.mounts).toHaveLength(10);
    expect(SABUTAI_FIXED).toEqual([]);
  });
});

describe("reading a chassis from storage", () => {
  it("keeps keys it does not know on the chassis, the base, a configuration and an item, and fills what is missing", () => {
    const raw = JSON.parse(JSON.stringify(sabutai())) as Record<string, unknown>;
    raw.x = 1;
    (raw.base as Record<string, unknown>).y = 2;
    ((raw.configurations as Record<string, unknown>[])[0] as Record<string, unknown>).z = 3;
    delete (raw.base as Record<string, unknown>).fuelTons;
    const read = fighterChassisWithDefaults(raw)!;
    expect(read).toMatchObject({ x: 1 });
    expect(read.base).toMatchObject({ y: 2, fuelTons: 0 });
    expect(read.configurations[0]).toMatchObject({ z: 3, heatSinks: 6 });
  });
  it("is undefined for what is not a chassis", () => {
    expect(fighterChassisWithDefaults({ schema: 1, id: "x" })).toBeUndefined();
    expect(fighterChassisWithDefaults(null)).toBeUndefined();
  });
  it("a mount's pod mark and a record's omni link survive reading a record", () => {
    const prime = primeOf(sabutai());
    const back = withDefaults(JSON.parse(JSON.stringify(prime)))!;
    expect(back.mounts.filter((m) => m.pod === true)).toHaveLength(10);
    expect(omniLinkOf(back.omni)).toMatchObject({ code: "Prime" });
  });
});

describe("design quirks of an OmniFighter chassis", () => {
  it("every resolved configuration and the base carry them, so a configuration written to a file keeps them", () => {
    const chassis: FighterChassis = { ...sabutai(), quirks: [{ id: "combat_computer" }] as NonNullable<FighterChassis["quirks"]> };
    for (const id of [BASE, chassis.primaryId]) expect(fighterOmni.resolve(chassis, id)?.quirks).toEqual(chassis.quirks);
    expect(primeOf(chassis).quirks).not.toBe(chassis.quirks);
    expect("quirks" in primeOf(sabutai())).toBe(false);
  });
});
