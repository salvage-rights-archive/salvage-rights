// A BattleSpace (FASA 1680) fighter built as a new unit: Maximum Thrust from Safe Thrust (Rulebook p. 78: the AeroTech Overthrust becomes the Maximum Thrust), the Armor Value (p. 79),
// bays built from the Master Weapons Table (pp. 69-71), and the copies to and from the current edition with what each loses.
import { describe, expect, it } from "vitest";
import { BS_CATALOG } from "../data/battlespace-catalog";
import { newAeroRecord } from "./aero";
import { aeroCopyTargets, aeroLacks, copyAeroToEdition } from "./aero-copy";
import { bsBuiltBay } from "./battlespace-bays";
import { checkBattleSpace } from "./battlespace-checks";
import { BS_FIGHTER_FUEL_POINTS_PER_TON, bsArmorValueOfPoints, bsFighterFuelPoints, bsFighterMaxThrust, bsFighterMpv, bsFighterWeaponsCost } from "./battlespace-fighter";
import { bsRecordOf } from "./battlespace-ready-made";
import { loadCatalog } from "./catalog";

const design = (name: string) => {
  const found = BS_CATALOG.find((d) => d.name === name);
  if (found === undefined) throw new Error(`no design ${name}`);
  return found;
};

describe("BattleSpace offers the fighter as a new unit", () => {
  it("starts a fighter with an empty section and a Maximum Thrust from its Safe Thrust", () => {
    const record = newAeroRecord({ unitType: "aerospace-fighter", tons: 25, safeThrust: 11 }, "battlespace");
    expect(record.bs).toEqual({ kind: "fighter", weapons: [], maxThrust: 17 });
    expect(record.armor.points).toEqual({});
  });
});

describe("Maximum Thrust (p. 78) and the figures that follow from it", () => {
  it("is Safe Thrust times 1.5 rounded up, as the Sourcebook prints for its fighters, with 15 fuel points a ton and one Armor Value", () => {
    expect([11, 12, 10, 7, 6, 5].map(bsFighterMaxThrust)).toEqual([17, 18, 15, 11, 9, 8]);
    for (const name of ["SABRE", "TRIDENT", "CENTURION", "SPD-502 SPAD", "EAGLE", "THUNDERBIRD"]) {
      const d = design(name === "TRIDENT" ? "TRN-3T TRIDENT" : name);
      expect(bsFighterMaxThrust(d.safeThrust ?? 0), name).toBe(d.maxThrust);
    }
    // 15 fuel points a ton, as every fighter of the Sourcebook prints.
    expect(BS_FIGHTER_FUEL_POINTS_PER_TON).toBe(15);
    for (const d of BS_CATALOG.filter((x) => x.kind === "fighter")) expect(d.fuelPoints, d.name).toBe(bsFighterFuelPoints(d.fuelTons ?? 0));
    // AeroTech armor points but the cockpit's turn into the one Armor Value (p. 79: divided by 4 and by ten).
    expect([bsArmorValueOfPoints(80), bsArmorValueOfPoints(160), bsArmorValueOfPoints(20), bsArmorValueOfPoints(0)]).toEqual([2, 4, 1, 0]);
  });
});

describe("the rules check of a built fighter", () => {
  const built = () => {
    const record = newAeroRecord({ unitType: "aerospace-fighter", tons: 25, safeThrust: 11 }, "battlespace");
    record.fuelTons = 5;
    const bs = record.bs;
    if (bs === undefined) throw new Error("no section");
    bs.fuelPoints = 75;
    bs.armorValue = 2;
    bs.heatSinks = 10;
    bs.weapons = [bsBuiltBay("Nose", [{ weapon: "is-medium-laser", count: 2 }], true)];
    return record;
  };

  it("is clean when its Maximum Thrust is its Safe Thrust times 1.5 and its fuel is 15 points a ton", () => {
    expect(checkBattleSpace(built())).toEqual([]);
  });

  it("warns, as a rule, of a Maximum Thrust that does not follow from Safe Thrust, but not for the Sparrowhawk", () => {
    const record = built();
    if (record.bs !== undefined) record.bs.maxThrust = 15;
    const finding = checkBattleSpace(record).find((f) => f.check === "bs-thrust");
    expect([finding?.level, finding?.cite]).toEqual(["warning", "BattleSpace Rulebook, p. 78"]);
    expect(finding?.message).toContain("Maximum Thrust of 17");
    // No thrust finding for the Sparrowhawk, corrected to Safe 10 against its printed Maximum 15 (p. 37).
    const sparrowhawk = bsRecordOf(design("SPR-H5 SPARROWHAWK"));
    const findings = checkBattleSpace(sparrowhawk).filter((f) => f.check === "bs-thrust");
    expect(findings).toHaveLength(0);
    expect(sparrowhawk.thrust.safe).toBe(10);
    expect(sparrowhawk.bs?.maxThrust).toBe(15);
  });

  it("notes a mass outside the Sourcebook's range, a fuel figure off the 15 a ton, and missing heat sinks", () => {
    const record = built();
    record.tons = 110;
    if (record.bs !== undefined) {
      record.bs.fuelPoints = 70;
      delete record.bs.heatSinks;
    }
    const text = checkBattleSpace(record).map((f) => `${f.check}:${f.level}`);
    expect(text).toEqual(expect.arrayContaining(["bs-mass:note", "bs-fuel:note", "bs-heat:note"]));
  });

  it("prices only the weapons the table prices, and counts a printed class line as unpriced", () => {
    const record = built();
    expect(bsFighterWeaponsCost(record.bs ?? { weapons: [] })).toEqual({ cost: 2 * 40000, unpricedLines: 0 });
    const sabre = bsRecordOf(design("SABRE"));
    expect(bsFighterWeaponsCost(sabre.bs ?? { weapons: [] })).toEqual({ cost: 0, unpricedLines: 3 });
  });
});

describe("copying a fighter to and from the current edition", () => {
  it("offers the current edition a copy of a BattleSpace fighter, and carries a fighter into BattleSpace with its Maximum Thrust, fuel points, heat sinks and Armor Value, and names the parts it has no place for", async () => {
    expect(aeroCopyTargets("battlespace", "aerospace-fighter").map((t) => t.id)).toContain("tw-tm-so");
    expect(aeroCopyTargets("tw-tm-so", "aerospace-fighter").map((t) => t.id)).toContain("battlespace");
    const catalog = await loadCatalog();
    const source = newAeroRecord({ unitType: "aerospace-fighter", tons: 50, safeThrust: 6, techBase: "inner-sphere", year: 3060 }, "tw-tm-so");
    source.fuelTons = 5;
    source.heatSinks = { type: "double", count: 4 };
    source.mounts = [{ id: "m1", equipmentId: "medium-laser-is", name: "Medium Laser", arc: "NO" }];
    source.armor.points = { NO: 40, LW: 30, RW: 30, AF: 20, CP: 10 };
    const copy = copyAeroToEdition(source, "battlespace", catalog);
    expect(copy.record.bs).toMatchObject({ kind: "fighter", maxThrust: 9, armorValue: 3 });
    expect(copy.record.bs?.heatSinks).toBeGreaterThan(4);
    expect(copy.record.bs?.fuelPoints).toBeGreaterThan(0);
    const text = copy.lacks.map((l) => `${l.what} ${l.why ?? ""}`).join("\n");
    expect(text).toContain("The AeroTech fighter's parts");
    expect(text).toContain("double heat sinks");
    expect(text).toContain("The armor by location");
  });

  it("carries a built BattleSpace fighter out with its weapons and heat sinks as a count, and names the Maximum Thrust and the armor it cannot turn back", async () => {
    const catalog = await loadCatalog();
    const record = newAeroRecord({ unitType: "aerospace-fighter", tons: 25, safeThrust: 11, techBase: "inner-sphere", year: 3060 }, "battlespace");
    record.fuelTons = 5;
    if (record.bs !== undefined) {
      record.bs.armorValue = 2;
      record.bs.heatSinks = 12;
      record.bs.weapons = [bsBuiltBay("Nose", [{ weapon: "is-medium-laser", count: 2 }], true)];
    }
    const lacks = aeroLacks(record, "tw-tm-so", catalog).map((l) => l.what);
    expect(lacks).toEqual(expect.arrayContaining(["The Maximum Thrust", "The armor values", "The fighter's engine, structure and cockpit"]));
    const copy = copyAeroToEdition(record, "tw-tm-so", catalog).record;
    expect(copy.bs).toBeUndefined();
    expect(copy.mounts.map((m) => m.equipmentId)).toEqual(["medium-laser-is", "medium-laser-is"]);
    expect([copy.tons, copy.thrust.safe, copy.fuelTons]).toEqual([25, 11, 5]);
    expect(copy.heatSinks.count).toBe(2);
  });
});

describe("the Maintenance Point Value of p. 57", () => {
  it("is tons x heat sinks + tons x Maximum Thrust + Fire Factors x 90 + Armor Value x 15, and waits for every figure", () => {
    const record = newAeroRecord({ unitType: "aerospace-fighter", tons: 50, safeThrust: 8 }, "battlespace");
    const bs = { maxThrust: 12, heatSinks: 10, armorValue: 4, weapons: [bsBuiltBay("Nose", [{ weapon: "is-medium-laser", count: 2 }])] };
    const fireFactors = bs.weapons.reduce((sum, line) => sum + (typeof line.s === "number" ? line.s : 0), 0);
    expect(bsFighterMpv(record, bs)).toMatchObject({ mpv: 50 * 10 + 50 * 12 + fireFactors * 90 + 4 * 15, thrust: 12, fireFactors });
    expect(bsFighterMpv(record, { ...bs, maxThrust: undefined }).thrust).toBe(8);
    expect(bsFighterMpv(record, { ...bs, armorValue: undefined }).mpv).toBeNull();
  });
});
