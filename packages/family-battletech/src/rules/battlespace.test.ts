// BattleSpace (FASA 1680, 1993): the section a craft carries, the catalog as units, the rules check, the sheet's totals and copy into and out of the edition.
// Every figure pinned here was read on the page images (Sourcebook pages named in each test).
import { describe, expect, it } from "vitest";
import { BS_CATALOG, bsDesignId } from "../data/battlespace-catalog";
import { aeroEditionName } from "../data/aero";
import { newAeroRecord, withDefaults } from "./aero";
import { checkAero } from "./aero-checks";
import { aeroCopyTargets, aeroLacks, copyAeroToEdition } from "./aero-copy";
import { checkBattleSpace } from "./battlespace-checks";
import { bsReadyMadeList, bsReadyMadeOf, bsRecordOf } from "./battlespace-ready-made";
import { bsArcTotals, bsKindOfUnitType, bsSectionOf, bsTotalHeat } from "./battlespace-section";
import { loadCatalog } from "./catalog";

const design = (name: string) => {
  const found = BS_CATALOG.find((d) => d.name === name);
  if (found === undefined) throw new Error(`no design ${name}`);
  return found;
};

describe("the Sourcebook catalog as printed", () => {
  it("holds the 90 designs of printed pages 36 to 60, by kind, each with an id of its own and a printed page", () => {
    const count = (kind: string) => BS_CATALOG.filter((d) => d.kind === kind).length;
    expect(BS_CATALOG).toHaveLength(90);
    expect([count("fighter"), count("dropship"), count("jumpship"), count("warship"), count("station")]).toEqual([45, 24, 6, 12, 3]);
    expect(Math.min(...BS_CATALOG.map((d) => d.page))).toBe(36);
    expect(Math.max(...BS_CATALOG.map((d) => d.page))).toBe(60);
    const ids = BS_CATALOG.map(bsDesignId);
    expect(new Set(ids).size).toBe(ids.length);
    expect(BS_CATALOG.every((d) => Number.isInteger(d.page) && d.mass > 0)).toBe(true);
  });

  it("keeps the Fury as p. 42 prints it (classes by arc, three armor facings, 78 heat sinks), a fighter's mounts (the Sabre, p. 36), a WarShip's fighter column (the Sovetskii Soyuz, p. 57), and a station's table as the same in each of six arcs (the Bastion, p. 60)", () => {
    const fury = design("Fury");
    expect([fury.page, fury.mass, fury.safeThrust, fury.maxThrust, fury.fuelTons, fury.fuelPoints, fury.heatSinks, fury.crew, fury.troops, fury.cost]).toEqual([42, 1850, 4, 6, 140, 1400, 78, 8, 128, 30000000]);
    expect(fury.armor).toEqual({ Fore: 13, Side: 12, Aft: 12 });
    expect(fury.weapons.map((l) => `${l.arc} ${l.weaponClass} ${String(l.heat)} ${[l.s, l.m, l.l, l.e].map((d) => d ?? "-").join("/")}`)).toEqual([
      "Nose Laser 6 1/-/-/-",
      "Nose PPC 10 1/1/-/-",
      "LW LRM 6 1/1/1/-",
      "LW Laser 7 2/-/-/-",
      "RW LRM 6 1/1/1/-",
      "RW Laser 7 2/-/-/-",
      "Aft Laser 3 1/-/-/-",
      "Aft AC 3 1/1/-/-",
    ]);
    const sabre = design("SABRE");
    expect([sabre.mass, sabre.safeThrust, sabre.maxThrust, sabre.armorValue, sabre.heatSinks]).toEqual([25, 11, 17, 2, 10]);
    expect(sabre.weapons.map((l) => [l.arc, l.weaponClass, l.heat, l.s, l.mounts])).toEqual([["Nose", "Laser", 3, 1, 1], ["LW", "Laser", 3, 1, 1], ["RW", "Laser", 3, 1, 1]]);
    const soyuz = design("Sovetskii Soyuz");
    expect([soyuz.page, soyuz.designation, soyuz.mass, soyuz.heatSinks, soyuz.armor]).toEqual([57, "Heavy Cruiser", 823000, 2150, { Fore: 74, "Fore-Side": 88, "Aft-Side": 88, Aft: 68 }]);
    expect(soyuz.weapons[0]).toEqual({ arc: "Nose", weaponClass: "Whale", heat: 40, s: 8, m: 8, l: 8, e: 8, ftr: true });
    const bastion = design("Bastion");
    expect([bastion.armorEachSide, bastion.heatSinks, bastion.mass, bastion.weaponsEachArc]).toEqual([20, 1000, 150000, 6]);
  });

  it("corrects a misprint the rules settle, and says so in the list row", () => {
    const sparrowhawk = design("SPR-H5 SPARROWHAWK");
    expect([sparrowhawk.safeThrust, sparrowhawk.maxThrust]).toEqual([10, 15]);
    const row = bsReadyMadeList.find((r) => r.name === "SPR-H5 SPARROWHAWK");
    expect(row?.slips?.join(" ")).toMatch(/^Corrected from the original print: .*printed as 1/);
    expect(row?.sheet).toBe(37);
  });
});

describe("a printed design as a unit of the BattleSpace edition", () => {
  it("is OFFICIAL as printed with its Sourcebook page, under an id of its own, with the section holding the book's figures", () => {
    const record = bsReadyMadeOf(bsDesignId(design("Fury")));
    expect(record.editionId).toBe("battlespace");
    expect([record.unitType, record.shape, record.use, record.tons, record.thrust.safe, record.fuelTons, record.crew, record.year]).toEqual(["dropship", "aerodyne", "military", 1850, 4, 140, 8, 2638]);
    expect(record.official).toMatchObject({ status: "official", book: "BattleSpace Sourcebook", page: 42 });
    expect(record.bs?.weapons).toHaveLength(8);
    expect(record.bs?.armor).toEqual({ Fore: 13, Side: 12, Aft: 12 });
    expect(record.bs?.cargoBays?.[0]).toEqual({ number: 1, text: "Vehicles (8 Light)", doors: 1 });
    expect(record.mounts).toEqual([]);
  });

  it("reads each kind as the unit type the edition builds, and a Clan design as Clan", () => {
    expect(bsKindOfUnitType("space-station")).toBe("station");
    expect(bsRecordOf(design("Bastion")).unitType).toBe("space-station");
    expect(bsRecordOf(design("Essex")).unitType).toBe("warship");
    expect(bsRecordOf(design("SABRE")).unitType).toBe("aerospace-fighter");
    expect(bsRecordOf(design("Seeker")).shape).toBe("spheroid");
    expect(bsRecordOf(design("Carrier")).techBase).toBe("clan");
  });

  it("round-trips through a save (the section survives, and a BattleSpace unit written without one gets an empty one), starts a new craft with an empty section and no AeroTech armor locations, and cleans a section read from a file", () => {
    const record = bsRecordOf(design("Gazelle"));
    const read = withDefaults(JSON.parse(JSON.stringify(record)) as unknown);
    expect(read).toEqual(record);
    const bare = withDefaults({ schema: 1, id: "x", editionId: "battlespace", unitType: "warship", name: { chassis: "Z", model: "" } });
    expect(bare?.bs).toEqual({ kind: "warship", weapons: [] });
    const fresh = newAeroRecord({ unitType: "jumpship", tons: 100000, safeThrust: 0.2 }, "battlespace");
    expect(fresh.bs).toEqual({ kind: "jumpship", weapons: [] });
    expect(fresh.armor.points).toEqual({});
    // A missing figure on a weapons line is a dash, other keys stay.
    const section = bsSectionOf({ kind: "warship", weapons: [{ arc: "Nose", weaponClass: "NAC", heat: 120, s: 40 }], later: "kept" });
    expect(section.weapons).toEqual([{ arc: "Nose", weaponClass: "NAC", heat: 120, s: 40, m: null, l: null, e: null }]);
    expect((section as unknown as Record<string, unknown>)["later"]).toBe("kept");
  });
});

describe("the sheet's totals", () => {
  it("adds each arc's lines (the Fury's wings: LRM 6 and Laser 7 heat, 3 at Short)", () => {
    const totals = bsArcTotals(design("Fury").weapons);
    expect(totals.map((t) => t.arc)).toEqual(["Nose", "LW", "RW", "Aft"]);
    expect(totals[1]).toEqual({ arc: "LW", heat: 13, s: 3, m: 1, l: 1, e: 0, classes: ["LRM", "Laser"] });
    expect(bsTotalHeat(design("Fury").weapons)).toBe(6 + 10 + 13 + 13 + 6);
  });
});

describe("the rules check", () => {
  it("passes every large craft of the catalog on Maximum Thrust, mass and armor, and finds only what the page prints", async () => {
    const catalog = await loadCatalog();
    const errors = BS_CATALOG.flatMap((d) => checkAero(bsRecordOf(d), catalog).filter((f) => f.level === "error").map((f) => `${d.name}: ${f.message}`));
    expect(errors).toEqual([]);
    const thrust = BS_CATALOG.filter((d) => d.kind !== "fighter").flatMap((d) => checkBattleSpace(bsRecordOf(d)).filter((f) => f.check === "bs-thrust"));
    expect(thrust).toEqual([]);
  });

  it("says a large craft's Maximum Thrust is one and a half times Safe Thrust rounded up (p. 64), and not of a fighter's overthrust; holds an aerodyne DropShip to 35,000 tons and a spheroid to 100,000 (p. 64), a JumpShip to 500,000 (p. 72)", () => {
    const fury = bsRecordOf(design("Fury"));
    fury.bs = { ...(fury.bs ?? { kind: "dropship", weapons: [] }), maxThrust: 7 };
    expect(checkBattleSpace(fury).map((f) => [f.check, f.level, f.cite])).toEqual([["bs-thrust", "warning", "BattleSpace Rulebook, p. 64"]]);
    // A fighter's Maximum Thrust is its AeroTech Overthrust (p. 78). The Swift prints Safe 13 and Maximum 21, where 13 times 1.5 rounded up is 20: a note, never a warning, for a printed design.
    expect(checkBattleSpace(bsRecordOf(design("SW-606 SWIFT"))).map((f) => [f.check, f.level])).toEqual([["bs-thrust", "note"]]);
    const aero = bsRecordOf(design("Fury"));
    aero.tons = 36000;
    expect(checkBattleSpace(aero).map((f) => f.check)).toEqual(["bs-mass"]);
    aero.shape = "spheroid";
    expect(checkBattleSpace(aero)).toEqual([]);
    const jump = bsRecordOf(design("Scout"));
    jump.tons = 600000;
    expect(checkBattleSpace(jump).map((f) => f.cite)).toEqual(["BattleSpace Rulebook, p. 72"]);
  });

  it("flags a Maximum Thrust below Safe Thrust as an error and a negative damage figure, and points a finding at a weapons line by its place", () => {
    const fury = bsRecordOf(design("Fury"));
    fury.bs = { ...(fury.bs ?? { kind: "dropship", weapons: [] }), maxThrust: 3 };
    const first = fury.bs.weapons[0];
    if (first !== undefined) first.s = -1;
    const levels = checkBattleSpace(fury).map((f) => `${f.check}:${f.level}`);
    expect(levels).toContain("bs-thrust:error");
    expect(levels).toContain("bs-weapons:error");
    const placed = bsRecordOf(design("Fury"));
    const third = placed.bs?.weapons[2];
    if (third !== undefined) third.m = -2;
    expect(checkBattleSpace(placed).find((f) => f.check === "bs-weapons")?.where).toEqual({ field: "weapons.2", arc: "LW" });
  });
});

describe("copy into and out of BattleSpace", () => {
  it("offers BattleSpace a copy of any AeroTech DropShip, and the AeroTech editions a copy of a BattleSpace one", () => {
    expect(aeroCopyTargets("aerotech2", "dropship").map((t) => t.id)).toContain("battlespace");
    expect(aeroCopyTargets("battlespace", "dropship").map((t) => t.id)).toEqual(expect.arrayContaining(["aerotech2", "aerotech2-revised", "tw-tm-so"]));
  });

  it("gives a spheroid small craft a fighter's arcs, and brings its weapons back to its front sides and its aft", async () => {
    const catalog = await loadCatalog();
    const laser = (id: string, arc: string) => ({ id, equipmentId: "medium-laser-is", name: "Medium Laser", arc });
    const source = {
      ...newAeroRecord({ id: "ball", chassis: "Testball", unitType: "small-craft", shape: "spheroid", tons: 200, safeThrust: 4 }, "aerotech2"),
      mounts: [laser("a", "NO"), laser("b", "FL"), laser("c", "FR"), laser("d", "AL"), laser("e", "AR")],
    };
    const { record } = copyAeroToEdition(source, "battlespace", catalog);
    expect(record.bs?.weapons.map((line) => [line.arc, line.mounts]).sort()).toEqual([["Aft", 2], ["LW", 1], ["Nose", 1], ["RW", 1]]);
    const back = copyAeroToEdition(record, "tw-tm-so", catalog).record;
    expect(back.mounts.map((mount) => mount.arc).sort()).toEqual(["AF", "AF", "FL", "FR", "NO"]);
  });

  it("names every weapon class, armor value and ship figure a copy out of BattleSpace leaves behind, and drops the section and the OFFICIAL mark", async () => {
    const catalog = await loadCatalog();
    const fury = bsRecordOf(design("Fury"));
    const lacks = aeroLacks(fury, "aerotech2", catalog);
    const text = lacks.map((l) => `${l.what} ${l.why ?? ""}`).join("\n");
    expect(text).toContain("The weapon classes by arc");
    expect(text).toContain("Nose Laser (heat 6; 1/-/-/-)");
    expect(text).toContain("Fore 13, Side 12, Aft 12");
    expect(text).toContain("cargo bay lines");
    expect(text).toContain("The OFFICIAL mark");
    const copy = copyAeroToEdition(fury, "aerotech2", catalog);
    expect(copy.record.bs).toBeUndefined();
    expect(copy.record.official).toBeUndefined();
    expect([copy.record.editionId, copy.record.tons, copy.record.thrust.safe, copy.record.fuelTons, copy.record.crew]).toEqual(["aerotech2", 1850, 4, 140, 8]);
  });

  it("carries an AeroTech unit into BattleSpace with its mass, thrust, fuel and a Maximum Thrust, and names its weapons and armor as left behind", async () => {
    const catalog = await loadCatalog();
    const source = newAeroRecord({ id: "s", chassis: "Test", unitType: "dropship", shape: "spheroid", use: "military", tons: 3000, safeThrust: 3, year: 3010 }, "aerotech2");
    source.fuelTons = 100;
    source.mounts = [{ id: "m1", equipmentId: "medium-laser-is", name: "Medium Laser", arc: "NO" }];
    source.armor.points = { NO: 40, LS: 30, RS: 30, AF: 20 };
    const lacks = aeroLacks(source, "battlespace", catalog);
    expect(lacks.map((l) => l.what)).toEqual(
      expect.arrayContaining(["The single weapons", "The armor points"]),
    );
    expect(lacks.find((l) => l.what === "The single weapons")?.why).toContain(
      "builds 1 bay",
    );
    const copy = copyAeroToEdition(source, "battlespace", catalog).record;
    expect(copy.mounts).toEqual([]);
    expect(copy.bs).toMatchObject({
      kind: "dropship",
      maxThrust: 5,
      type: "Military Spheroid",
      introduced: 3010,
    });
    expect(
      copy.bs?.weapons.map(
        (w) => `${w.arc} ${w.weaponClass} ${String(w.heat)}`,
      ),
    ).toEqual(["Nose Laser 3"]);
    expect([copy.tons, copy.thrust.safe, copy.fuelTons]).toEqual([
      3000, 3, 100,
    ]);
    expect(aeroEditionName("battlespace")).toContain("BattleSpace");
  });
});
