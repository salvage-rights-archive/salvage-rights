import { describe, expect, it } from "vitest";
import { loadCatalog } from "./catalog";
import { checkBa } from "./battlearmor/checks";
import { battleValue as baBattleValue, unitCost as baCost } from "./battlearmor/bv";
import { build as baBuild } from "./battlearmor/construct";
import { newBaRecord, withDefaults as baWithDefaults } from "./battlearmor/record";
import type { BaMount, BaRecord } from "./battlearmor/record";
import { asEquipment, bvWithMunition, chosenMunition, choicesFor, dispenserBv, grenadeExtraBv, offeredChoices, reloadCost } from "./munitions";
import { vehicleBv } from "./vehicle/bv";
import { checkVehicle } from "./vehicle/checks";
import { equipmentOffered } from "./vehicle/availability";
import { newVehicleRecord, withDefaults } from "./vehicle/vehicle";
import type { VehicleMount, VehicleRecord } from "./vehicle/vehicle";
import { eachRow } from "./each-row";

const catalog = await loadCatalog();
const row = (id: string) => {
  const found = catalog.byId(id);
  if (!found) throw new Error(`no row ${id}`);
  return found;
};

// Mines and vehicular grenade launcher munitions: TO:AUE pp. 137, 175-179 (entries), 195 and 197 (Battle Value), 198 (grenade modifier), 227 (dates and prices).
describe("mine types and grenade munitions chosen for a dispenser or launcher", () => {
  eachRow([
    ["mine-active-is", [{ from: 2200 }], "advanced"],
    ["mine-emp-command-detonated-clan", [{ from: 3074 }], "experimental"],
    ["mine-emp-vibrabomb-is", [{ from: 2680, to: 2825 }, { from: 3058 }], "experimental"],
    ["mine-inferno-clan", [{ from: 3065 }], "advanced"],
    ["mine-vibrabomb-is", [{ from: 2445 }], "advanced"],
    ["grenade-chaff-clan", [{ from: 3065 }], "advanced"],
  ])("%s has the table's dates and rules level, and is never offered as equipment", (id, availability, rulesLevel) => {
    expect(row(id)).toMatchObject({ availability, rulesLevel, tons: 0, slots: 0 });
    expect(catalog.offered("total-warfare", { techBase: "mixed", year: 3100, unit: "vehicle", level: "experimental" }).some((r) => r.id === id)).toBe(false);
  });

  it("a dispenser takes the seven land mine types of its tech base, a space dispenser only the space mine, a grenade launcher its four grenades (and 3 more checks, each labelled in the body)", () => {
    // a dispenser takes the seven land mine types of its tech base, a space dispenser only the space mine, a grenade launcher its four grenades
    {
      const ids = (host: string) => choicesFor(row(host), catalog, "total-warfare").map((r) => r.id);
      expect(ids("vehicular-mine-dispenser-is")).toEqual(["mine-active-is", "mine-command-detonated-is", "mine-emp-command-detonated-is", "mine-emp-vibrabomb-is", "mine-inferno-is", "mine-standard-is", "mine-vibrabomb-is"]);
      expect(ids("ba-mine-dispenser-clan")).toHaveLength(7);
      expect(ids("space-mine-dispenser-is")).toEqual(["mine-space-is"]);
      expect(ids("vehicular-grenade-launcher-clan")).toEqual(["grenade-chaff-clan", "grenade-fragmentation-clan", "grenade-incendiary-clan", "grenade-smoke-clan"]);
      expect(ids("medium-laser-is")).toEqual([]);
    }
    // the dispenser's BV is a 10-point minefield of the type, and its reload is two 10-point shots at the type's price for 5 points
    {
      const bv = (id: string) => dispenserBv(row(id));
      expect([bv("mine-standard-is"), bv("mine-active-is"), bv("mine-command-detonated-is"), bv("mine-inferno-is"), bv("mine-vibrabomb-is"), bv("mine-emp-vibrabomb-is")]).toEqual([8, 12, 12, 10, 10, 45]);
      expect([reloadCost(row("mine-standard-is")), reloadCost(row("mine-active-is")), reloadCost(row("mine-emp-vibrabomb-clan"))]).toEqual([5_000, 20_000, 100_000]);
    }
    // an incendiary grenade adds half the launcher's BV to the unit's base BV, not to the launcher; the other grenades add nothing
    expect(grenadeExtraBv(row("grenade-incendiary-is"), 15)).toBe(7.5);
    expect(grenadeExtraBv(row("grenade-smoke-is"), 15)).toBe(0);
    expect(bvWithMunition(row("grenade-incendiary-is"), 15)).toBe(15);
    // with no type named a dispenser is a standard-mine one and a launcher fires fragmentation; a type it does not take is kept but read as the default
    expect(chosenMunition(row("vehicular-mine-dispenser-clan"), undefined, catalog, "total-warfare")?.id).toBe("mine-standard-clan");
    expect(chosenMunition(row("vehicular-grenade-launcher-is"), "grenade-smoke-is", catalog, "total-warfare")?.id).toBe("grenade-smoke-is");
    expect(chosenMunition(row("vehicular-grenade-launcher-is"), "mine-active-is", catalog, "total-warfare")?.id).toBe("grenade-fragmentation-is");
  });
});

describe("a vehicle with a mine dispenser", () => {
  const vehicle = (munition?: string, year = 3060, rulesLevel: VehicleRecord["rulesLevel"] = "advanced"): VehicleRecord => {
    const mount: VehicleMount = { id: "d", equipmentId: "vehicular-mine-dispenser-is", name: "Mine Dispenser (Vehicular)", location: "b", ...(munition === undefined ? {} : { munition }) };
    return { ...newVehicleRecord({ id: "v", year, motive: "tracked", tons: 50, rulesLevel }), cruise: 4, mounts: [mount] };
  };

  it("is worth a minefield of its type, so the type changes the Battle Value, and none is left unvalued (and 2 more checks, each labelled in the body)", () => {
    // is worth a minefield of its type, so the type changes the Battle Value, and none is left unvalued
    {
      const standard = vehicleBv(vehicle("mine-standard-is"), catalog);
      const active = vehicleBv(vehicle("mine-active-is"), catalog);
      expect(standard.unvalued).toEqual([]);
      expect(active.total).toBeGreaterThan(standard.total);
      expect(vehicleBv(vehicle(), catalog).total).toBe(standard.total);
    }
    // an incendiary grenade launcher adds 7.5 to the base BV as its own line, so a fragmentation one differs by about that
    {
      const launcher = (munition: string): VehicleRecord => ({ ...vehicle(), mounts: [{ id: "g", equipmentId: "vehicular-grenade-launcher-is", name: "g", location: "f", munition }] });
      const incendiary = vehicleBv(launcher("grenade-incendiary-is"), catalog);
      const fragmentation = vehicleBv(launcher("grenade-fragmentation-is"), catalog);
      expect(incendiary.lines.find((l) => l.label === "Incendiary grenades")?.value).toBe(7.5);
      expect(incendiary.total - fragmentation.total).toBeGreaterThanOrEqual(7);
      expect(incendiary.total - fragmentation.total).toBeLessThanOrEqual(8);
    }
    // keeps the chosen type through a save and a load, and hides a type the rules level does not reach unless the unit holds it
    {
      const saved = JSON.parse(JSON.stringify(vehicle("mine-inferno-is"))) as unknown;
      expect(withDefaults(saved)?.mounts[0]?.munition).toBe("mine-inferno-is");
      const standardLevel = vehicle("mine-standard-is", 3100, "standard");
      const offered = (current?: string) => offeredChoices(row("vehicular-mine-dispenser-is"), catalog, "total-warfare", current, (c) => equipmentOffered({ ...c, units: ["vehicle"], choiceFor: undefined }, standardLevel, catalog)).map((c) => c.id);
      expect(offered()).not.toContain("mine-emp-command-detonated-is");
      expect(offered("mine-emp-command-detonated-is")).toContain("mine-emp-command-detonated-is");
    }
  });

  it("offers the mine types and grenades the unit's year and level reach under every current edition, not only the one in force (regression: an edition's row read over the choice)", () => {
    // A choice row is never mounted, so the picker asks about a copy of it that is (asEquipment); the edition's own row, which still names it a choice, must not be read in its place.
    for (const editionId of ["total-warfare", "bcr-tm"]) {
      const at = (year: number, rulesLevel: VehicleRecord["rulesLevel"]) => ({ ...vehicle(undefined, year, rulesLevel), editionId });
      const offered = (record: VehicleRecord, host: string) => offeredChoices(row(host), catalog, editionId, undefined, (c) => equipmentOffered(asEquipment(c, "vehicle"), record, catalog)).map((c) => c.id);
      // At 3060 Advanced the five land mine types printed for that year (the EMP types are Experimental); at Standard level the standard mine alone.
      expect(offered(at(3060, "advanced"), "vehicular-mine-dispenser-is"), editionId).toEqual(["mine-active-is", "mine-command-detonated-is", "mine-inferno-is", "mine-standard-is", "mine-vibrabomb-is"]);
      expect(offered(at(3060, "standard"), "vehicular-mine-dispenser-is"), editionId).toEqual(["mine-standard-is"]);
      expect(offered({ ...at(3070, "advanced"), techBase: "clan" }, "vehicular-grenade-launcher-clan"), editionId).toEqual(expect.arrayContaining(["grenade-fragmentation-clan", "grenade-chaff-clan"]));
      expect(equipmentOffered(asEquipment(row("mine-standard-is"), "vehicle"), at(3060, "advanced"), catalog), editionId).toBe(true);
      expect(equipmentOffered(asEquipment(row("mine-active-is"), "vehicle"), at(2100, "advanced"), catalog), editionId).toBe(false);
    }
  });

  it("is advised about a type the unit may not have and a type the dispenser does not take", () => {
    const messages = (r: VehicleRecord) => checkVehicle(r, catalog).filter((f) => f.check === "equipment").map((f) => f.message);
    expect(messages(vehicle("mine-emp-command-detonated-is", 3060))).toEqual([expect.stringContaining("EMP Mine (Command-Detonated)")]);
    expect(messages(vehicle("grenade-smoke-is"))).toEqual([expect.stringContaining("does not take")]);
  });
});

describe("a battle armor suit with a mine dispenser and the new battle armor items (TO:AUE pp. 96-99, 137, 161, 224-225)", () => {
  const mount = (id: string, extra: Partial<BaMount> = {}, location = "body"): BaMount => ({ id: `m-${id}`, equipmentId: id, name: id, location, ...extra });
  const suit = (mounts: BaMount[], patch: Partial<BaRecord> = {}): BaRecord => ({ ...newBaRecord({ id: "s", weightClass: "medium", year: 3075, rulesLevel: "experimental" }), ground: 2, armor: { type: "standard", points: 4 }, mounts, ...patch });

  it("is worth a minefield of its mine type and weighs 50 kg in 2 slots (and 4 more checks, each labelled in the body)", () => {
    // is worth a minefield of its mine type and weighs 50 kg in 2 slots
    {
      const standard = suit([mount("ba-mine-dispenser-is", { munition: "mine-standard-is" })]);
      const emp = suit([mount("ba-mine-dispenser-is", { munition: "mine-emp-vibrabomb-is" })]);
      expect(baBuild(standard, catalog).slots.body?.items).toBe(2);
      // It counts as one anti-'Mech weapon in its location (TO:AUE p. 136).
      expect(baBuild(standard, catalog).weapons.body).toBe(1);
      expect(baBattleValue(emp, catalog).offensive).toBeGreaterThan(baBattleValue(standard, catalog).offensive);
      expect(baWithDefaults(JSON.parse(JSON.stringify(emp)))?.mounts[0]?.munition).toBe("mine-emp-vibrabomb-is");
    }
    // weighs the mechanical jump booster as twice a jump jet of its class and prices it as one; the myomer booster is 75,000 for each Ground MP the class gets
    {
      const mechanical = suit([mount("ba-mechanical-jump-booster-is")]);
      expect(baBuild(mechanical, catalog).lines.find((l) => l.label.startsWith("Mechanical Jump Booster"))?.kg).toBe(100);
      expect(baBuild(mechanical, catalog).moves.jump).toBe(1);
      expect(baCost(mechanical, catalog).lines.find((l) => l.label === "Weapons and equipment")?.cost).toBe(75_000);
      const myomer = (weightClass: string) => baCost(suit([mount("ba-myomer-booster-clan")], { techBase: "clan", weightClass }), catalog).lines.find((l) => l.label === "Weapons and equipment")?.cost;
      expect([myomer("medium"), myomer("heavy")]).toEqual([150_000, 75_000]);
    }
    // is advised when the boosters clash, a myomer booster meets stealth armor, tube artillery is outside the body, and a myomer booster lifts the Ground MP limit
    {
      const messages = (r: BaRecord) => checkBa(r, catalog).map((f) => f.message);
      const both = suit([mount("ba-mechanical-jump-booster-is"), mount("ba-myomer-booster-clan")], { techBase: "clan" });
      expect(messages(both)).toContain("A mechanical jump booster and a myomer booster cannot be combined.");
      expect(messages(suit([mount("ba-myomer-booster-clan")], { techBase: "clan", armor: { type: "stealth-standard", points: 4 } }))).toContain("A suit with a myomer booster may not wear stealth or mimetic armor.");
      expect(messages(suit([mount("ba-tube-artillery-is", { shots: 4 }, "ra")]))).toContain("Tube artillery can only be mounted in the Body.");
      const fast = (booster: string | undefined, ground = 5) => messages(suit(booster ? [mount(booster)] : [], { techBase: booster === "ba-myomer-booster-clan" ? "clan" : "inner-sphere", ground })).some((m) => m.startsWith(`Ground MP is ${String(ground)}`));
      expect([fast(undefined), fast("ba-myomer-booster-clan")]).toEqual([true, false]);
      // A mechanical jump booster lifts the limit by 1 (3 to 4) and counts in the BV speed factor.
      expect([fast("ba-mechanical-jump-booster-is", 4), fast("ba-mechanical-jump-booster-is", 5)]).toEqual([false, true]);
      const bv = (booster: boolean) => baBattleValue(suit(booster ? [mount("ba-mechanical-jump-booster-is")] : [], { ground: 3 }), catalog).steps.find((s) => s.label === "Speed factor")?.value;
      expect(bv(true)).toBeGreaterThan(bv(false) ?? 0);
    }
    // a weapon in a detachable weapon pack weighs three quarters (to 5 kg) in one slot and costs 18,000 more; a light suit may not mount a pack, nor a missile launcher go in one
    {
      const packed = suit([mount("ba-heavy-flamer-is", { pack: true })]);
      expect(baBuild(packed, catalog).lines.find((l) => l.label === "Heavy Flamer")?.kg).toBe(265);
      expect(baBuild(packed, catalog).slots.body?.items).toBe(1);
      const cost = (r: BaRecord) => baCost(r, catalog).lines.find((l) => l.label === "Weapons and equipment")?.cost;
      expect([cost(packed), cost(suit([mount("ba-heavy-flamer-is")]))]).toEqual([29_250, 11_250]);
      const messages = (r: BaRecord) => checkBa(r, catalog).map((f) => f.message);
      expect(messages(suit([mount("ba-heavy-flamer-is", { pack: true })], { weightClass: "light" }))).toContain("Only medium, heavy and assault suits may mount a detachable weapon pack.");
      expect(messages(suit([mount("ba-srm-2-is", { pack: true, shots: 4 })]))).toContain("A detachable weapon pack may carry any battle armor weapon except a missile launcher or a Narc.");
      expect(messages(suit([mount("ba-parafoil-is", { pack: true })]))).toContain("A detachable weapon pack carries a weapon, and this item is not one.");
      expect(baWithDefaults(JSON.parse(JSON.stringify(packed)))?.mounts[0]?.pack).toBe(true);
    }
    // prices a reusable drop chute so the chute costs twice as much in all
    {
      const cost = (extra: string[]) => baCost(suit([mount("ba-drop-chute-stealth-is"), ...extra.map((id) => mount(id))]), catalog).lines.find((l) => l.label === "Weapons and equipment")?.cost;
      expect([cost([]), cost(["ba-drop-chute-reusable-is"])]).toEqual([5_000, 10_000]);
    }
  });
});
