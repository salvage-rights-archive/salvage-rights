// What the ninth review found of combat vehicles under Master Rules, Revised at Level Three (Maximum Tech, Revised, FanPro 35013): the supercharger and VTOL jet booster in the movement and the Battle Value (T3, pp. 66, 84, 91),
// the Cruising MP the dune buggy and snowmobile equipment take off (T12, pp. 68-69), the items a vehicle cannot carry (T42), and the Coolant Truck's printed 114 (T17, p. 6 and p. 92). Each test says its arithmetic.
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { vehicleBattleValue1, vehicleSpeedMP } from "./bv1";
import { checkVehicle } from "./checks";
import { armorLocations, armorSlots, armorTonsByType, armorTonsOf, armorTypeAt, armorTypesWorn, newVehicleRecord, patchworkActive, playMovement, sponsonTons, structureTons, vehicleTally, withDefaults } from "./vehicle";
import { vehicleCost } from "./cost";
import type { VehicleRecord } from "./vehicle";

const MR = "master-rules-revised";
const MAXIMUM = "Maximum Tech, Revised";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

type Spec = [location: string, id: string, amount?: number];
/** A vehicle of 20 tons with 10 armor points a side and no weapons unless the specs give some. */
function vehicle(motive: string, cruise: number, mounts: Spec[] = [], patch: Partial<VehicleRecord> = {}, level: VehicleRecord["rulesLevel"] = "experimental"): VehicleRecord {
  const base = newVehicleRecord({ id: "v", editionId: MR, motive: motive as "tracked", tons: 20, cruise, year: null, rulesLevel: level });
  const record = { ...base, ...patch, mounts: mounts.map(([location, equipmentId, amount], i) => ({ id: `m${String(i)}`, equipmentId, name: equipmentId, location, ...(amount === undefined ? {} : { amount }) })) };
  for (const loc of armorLocations(record)) record.armor.points[loc] = loc === "rot" ? 2 : 10;
  return record;
}
const bv = (record: VehicleRecord) => vehicleBattleValue1(record, catalog);

describe("a supercharger or VTOL jet booster on a vehicle works as MASC does (pp. 84, 66, 91)", () => {
  // A tracked vehicle of 20 tons at Cruising 4 flanks 6 (Target Movement Modifier +2, factor 1.2). The supercharger doubles the Cruising MP as MASC doubles the Walking MP: 8 (+3, factor 1.3).
  it("a supercharger or VTOL jet booster on a vehicle works as MASC does (pp. 84, 66, 91)", () => {
    // moves at twice its Cruising MP with it, and its Flank MP is the same 6 without
    {
      expect(playMovement(vehicle("tracked", 4)).flank).toBe(6);
      expect(playMovement(vehicle("tracked", 4, [["body", "supercharger-is"]])).boosted).toMatchObject({ flank: 8, cite: { book: MAXIMUM, page: 84 } });
      expect(playMovement(vehicle("vtol", 5, [["body", "vtol-jet-booster-is"]])).boosted).toMatchObject({ flank: 10, cite: { book: MAXIMUM, page: 66 } });
    }
    // takes the greatest possible movement for the defensive factor: (40 + 4) x 0.8 x 1.3 = 45.76, not x 1.2 = 42.24
    {
      expect(bv(vehicle("tracked", 4)).defensive).toBe(42.24);
      expect(bv(vehicle("tracked", 4, [["body", "supercharger-is"]])).defensive).toBe(45.76);
    }
    // adds 1 to the speed total, as MASC does: 6 flank + 1 = 7
    {
      expect([vehicleSpeedMP(vehicle("tracked", 4)), vehicleSpeedMP(vehicle("tracked", 4, [["body", "supercharger-is"]]))]).toEqual([6, 7]);
    }
    // does the same for a VTOL's jet booster, and says no longer that it has no significant effect
    {
      const plain = bv(vehicle("vtol", 5, [], { tons: 10 }));
      const boosted = bv(vehicle("vtol", 5, [["body", "vtol-jet-booster-is"]], { tons: 10 }));
      expect(boosted.defensive).toBeGreaterThan(plain.defensive);
      expect((boosted.noBv ?? []).join(" ")).not.toContain("no significant effect");
      expect((boosted.noBv ?? []).join(" ")).toMatch(/counted in the defensive and speed/);
    }
    // counts nothing of it below Level Three: the unit is valued as the book's tables value it
    {
      expect(bv(vehicle("tracked", 4, [["body", "supercharger-is"]], {}, "standard")).defensive).toBe(42.24);
    }
  });
});

describe("dune buggy and snowmobile equipment take 1 off the Cruising MP, and the Flank MP with it (pp. 68-69)", () => {
  it("dune buggy and snowmobile equipment take 1 off the Cruising MP, and the Flank MP with it (pp. 68-69)", () => {
    // makes a 4/6 wheeled vehicle 3/5: the Flank MP is 1.5 times the Cruising MP, rounded up
    {
      const plain = playMovement(vehicle("wheeled", 4));
      const buggy = playMovement(vehicle("wheeled", 4, [["motive", "dune-buggy-equipment-is"]]));
      expect([plain.cruise, plain.flank, buggy.cruise, buggy.flank]).toEqual([4, 6, 3, 5]);
      expect(buggy.notes.join(" ")).toContain("p. 68");
    }
    // does the same for a snowmobile, and says it may not move at Flank speed except in deep snow or ice (p. 69)
    {
      const snow = playMovement(vehicle("tracked", 4, [["motive", "snowmobile-equipment-is"]]));
      expect([snow.cruise, snow.flank]).toEqual([3, 5]);
      expect(snow.notes.join(" ")).toMatch(/deep snow or ice/);
      expect(snow.notes.join(" ")).toContain("p. 69");
    }
    // is the movement the Battle Value reads: the speed total is the lowered flank 5, and the Target Movement Modifier +2 either way for 5 or 6 hexes
    {
      expect(vehicleSpeedMP(vehicle("wheeled", 4, [["motive", "dune-buggy-equipment-is"]]))).toBe(5);
      expect(vehicleSpeedMP(vehicle("wheeled", 4))).toBe(6);
    }
    // leaves the engine rating as the design cruise gives it (the equipment lowers how the vehicle moves, not what the engine is)
    {
      expect(playMovement(vehicle("wheeled", 4, [["motive", "dune-buggy-equipment-is"]])).cruise).toBe(3);
    }
  });
});

describe("items a vehicle cannot carry stay off the vehicle list of items without a Battle Value (T42, pp. 77, 80)", () => {
  it("is told, by the rules check, that CASE II, a coolant pod, a compact heat sink and a laser heat sink are for 'Mechs", () => {
    for (const id of ["case-ii-is", "coolant-pod-is", "compact-heat-sink-is", "laser-heat-sink-clan"]) {
      const record = vehicle(id.endsWith("clan") ? "tracked" : "tracked", 3, [["body", id]], id.endsWith("clan") ? { techBase: "clan" } : {});
      const found = checkVehicle(record, catalog).filter((f) => f.level === "error" && f.where?.mountId === "m0");
      expect(found.length, id).toBeGreaterThan(0);
    }
  });
});

describe("the Coolant Truck 135-K (printed 114 in Maximum Tech's unit table, p. 6): the Level Two figure, with the Level Three coolant system counted for nothing below Level Three (T17)", () => {
  // 30 tons, wheeled, Cruising 4 (flank 6), a turret of two vehicle flamers, 2 tons of flamer ammunition, 7 tons of armor (112 points: the pip count of the 3025 and 3026 record sheet, read on its page image) and the coolant system in the rear.
  const truck = (level: VehicleRecord["rulesLevel"]): VehicleRecord => {
    const record = vehicle("wheeled", 4, [["t", "vehicle-flamer-is"], ["t", "vehicle-flamer-is"], ["body", "ammo-vehicle-flamer-is", 2], ["b", "coolant-system-is"]], { tons: 30, turret: true }, level);
    record.armor = { type: "standard", tons: 7, points: { f: 112, l: 0, r: 0, b: 0, t: 0 } };
    return record;
  };
  it("the Coolant Truck 135-K (printed 114 in Maximum Tech's unit table, p. 6): the Level Two figure, with the Level Three coolant system counted for nothing below Level Three (T17)", () => {
    // is 114 at Level Two, as the book's table prints, and 126 at Level Three with the coolant system's 15
    {
      expect([bv(truck("standard")).total, bv(truck("experimental")).total]).toEqual([114, 126]);
    }
    // says at Level Three that the book's unit tables print the Level Two figure, with p. 6 and the page of the rule, and nothing at Level Two
    {
      const note = bv(truck("experimental")).levelThreeNote ?? "";
      expect(note).toContain("114");
      expect(note).toContain(`${MAXIMUM}, p. 6`);
      expect(note).toContain("p. 92");
      expect(bv(truck("standard")).levelThreeNote).toBeUndefined();
      expect(bv(vehicle("tracked", 3)).levelThreeNote).toBeUndefined();
    }
    // does not mark the Level Two figure incomplete for an item only Level Three values
    {
      expect(bv(truck("standard")).unvalued).toEqual([]);
    }
  });
});

describe("a vehicle's armor slots under Maximum Tech's armors name Maximum Tech (p. 75, review 9 T31)", () => {
  const crowded = (armorType: string): VehicleRecord => {
    const r = vehicle("tracked", 3, Array.from({ length: 12 }, () => ["f", "machine-gun-is"] as Spec));
    r.armor = { type: armorType, tons: 3, points: { f: 10, l: 10, r: 10, b: 10 } };
    return r;
  };
  const slotFinding = (r: VehicleRecord) => checkVehicle(r, catalog).find((f) => f.check === "equipment" && /slots/.test(f.message));
  it("cites Maximum Tech p. 75 when the armor is one of the Combined Armor Table's, and the Master Rules book's own page when it is not", () => {
    expect(slotFinding(crowded("heavy-ferro-fibrous"))?.cite).toEqual({ book: MAXIMUM, page: 75 });
    expect(slotFinding(crowded("standard"))?.cite?.book).toContain("Master Rules");
  });
});

describe("a pair of sponsons weighs a tenth of the contents of both, weapons and other equipment (p. 66, review 9 T22)", () => {
  it("counts the equipment as well as the weapons, as the equal-weight check does: 11 t held makes 1.5 t, not the 1 t of 8 t of weapons", () => {
    const side = (location: string): Spec[] => [[location, "medium-laser-is"], [location, "medium-laser-is"], [location, "medium-laser-is"], [location, "medium-laser-is"], [location, "guardian-ecm-suite-is"]];
    const record = vehicle("tracked", 3, [...side("sl"), ...side("sr")], { levelThree: { turrets: { sponsons: true } } });
    expect(sponsonTons(record, catalog)).toBe(1.5);
    expect(checkVehicle(record, catalog).filter((f) => /same weight/.test(f.message))).toEqual([]);
  });
});

describe("the enhanced satellite uplink is carried by 'Mechs and vehicles (p. 59, review 9 T14)", () => {
  it("the enhanced satellite uplink is carried by 'Mechs and vehicles (p. 59, review 9 T14)", () => {
    // is one item slot of a vehicle, offered to it, and draws no error there
    {
      const record = vehicle("tracked", 3, [["body", "enhanced-satellite-uplink-is"]]);
      expect(catalog.rowFor("enhanced-satellite-uplink-is", MR)?.units).toEqual(expect.arrayContaining(["mech", "vehicle"]));
      expect(checkVehicle(record, catalog).filter((f) => f.level === "error" && f.where?.mountId === "m0")).toEqual([]);
    }
    // is counted by its side, not the vehicle, as the mobile HQ is: a note names the 200, and the figure is the bare vehicle's
    {
      const plain = bv(vehicle("tracked", 3));
      const linked = bv(vehicle("tracked", 3, [["body", "enhanced-satellite-uplink-is"]]));
      expect(linked.total).toBe(plain.total);
      expect((linked.noBv ?? []).join(" ")).toMatch(/its side adds 200.*p\. 91/);
    }
    // is a Mech's item still, and Clan technology may carry it as well
    {
      expect(catalog.rowFor("enhanced-satellite-uplink-clan", MR)?.units).toEqual(expect.arrayContaining(["mech", "vehicle"]));
      expect(catalog.rowFor("variable-range-targeting-is", MR)?.units).toEqual(["mech"]);
    }
  });
});

describe("a vehicle's reinforced structure and patchwork armor (Maximum Tech pp. 62, 75, 88; review 9 T11)", () => {
  const withThree = (levelThree: NonNullable<VehicleRecord["levelThree"]>, patch: Partial<VehicleRecord> = {}, level: VehicleRecord["rulesLevel"] = "experimental") => ({ ...vehicle("tracked", 3, [], { tons: 50, ...patch }, level), levelThree });
  it("a vehicle's reinforced structure and patchwork armor (Maximum Tech pp. 62, 75, 88; review 9 T11)", () => {
    // weighs a reinforced structure twice the standard (5 t becomes 10 t) and prices it by that weight, 10,000 a ton (p. 88)
    {
      expect(structureTons(withThree({}))).toBe(5);
      expect(structureTons(withThree({ reinforced: true }))).toBe(10);
      expect(vehicleCost(withThree({ reinforced: true }), catalog).lines.find((l) => l.label === "Internal structure")?.cost).toBe(100_000);
      expect(vehicleCost(withThree({}), catalog).lines.find((l) => l.label === "Internal structure")?.cost).toBe(50_000);
    }
    // is Level Three's: below it the structure weighs as standard and the level check names the option, citing p. 62
    {
      const low = withThree({ reinforced: true }, {}, "standard");
      expect(structureTons(low)).toBe(5);
      expect(checkVehicle(low, catalog).filter((f) => f.level === "error" && /needs Level Three/.test(f.message)).map((f) => f.cite)).toEqual([{ book: MAXIMUM, page: 62 }]);
    }
    // takes the most item slots of any armor it wears for the whole vehicle: laser-reflective (1) with reactive (2) loses 2 (p. 75)
    {
      const one = withThree({}, { armor: { type: "laser-reflective", tons: 3, points: { f: 10, l: 10, r: 10, b: 10 } } });
      const patchy = withThree({ patchwork: { f: "reactive" } }, { armor: { type: "laser-reflective", tons: 3, points: { f: 10, l: 10, r: 10, b: 10 } } });
      expect([armorSlots(one), armorSlots(patchy)]).toEqual([1, 2]);
    }
    // is Level Three's, lists each armor it uses, and asks Level Three of the option (p. 75)
    {
      const low = withThree({ patchwork: { f: "reactive" } }, { armor: { type: "laser-reflective", tons: 3, points: { f: 10, l: 10, r: 10, b: 10 } } }, "standard");
      expect(checkVehicle(low, catalog).filter((f) => f.level === "error" && /needs Level Three/.test(f.message)).length).toBeGreaterThanOrEqual(2);
      const bad = withThree({ patchwork: { f: "hardened" } });
      expect(checkVehicle(bad, catalog).some((f) => f.level === "error" && /hardened|Hardened/.test(f.message))).toBe(true);
    }
  });
});

describe("patchwork armor weighs and costs by location, as the Mech's does (Maximum Tech p. 75; review 9 T11 leftover)", () => {
  // A 50-ton tracked vehicle, standard armor of its own, ferro-fibrous on the front only. Points: front 8, the other three sides 10.
  const patchy = (at: Record<string, string> | undefined, level: VehicleRecord["rulesLevel"] = "experimental"): VehicleRecord => {
    const base = vehicle("tracked", 3, [], { tons: 50 }, level);
    base.armor = { type: "standard", tons: 0, points: { f: 8, l: 10, r: 10, b: 10 } };
    return at === undefined ? base : { ...base, levelThree: { patchwork: at } };
  };
  const armorLine = (record: VehicleRecord) => vehicleTally(record, catalog).lines.find((l) => l.label === "Armor")?.tons;
  it("patchwork armor weighs and costs by location, as the Mech's does (Maximum Tech p. 75; review 9 T11 leftover)", () => {
    // reads each location's own type, and the vehicle's own type where none is chosen
    {
      const record = patchy({ f: "ferro-fibrous" });
      expect(["f", "l", "r", "b"].map((loc) => armorTypeAt(record, loc))).toEqual(["ferro-fibrous", "standard", "standard", "standard"]);
      expect(armorTypesWorn(record)).toEqual(["ferro-fibrous", "standard"]);
      expect(patchworkActive(patchy(undefined))).toBe(false);
    }
    // weighs each location by its type, up to the half ton: ferro 8 points = 0.5 t, three sides of standard 10 points = 1 t each, 3.5 t whatever the record's own armor tons say
    {
      expect(armorTonsByType(patchy({ f: "ferro-fibrous" }))).toEqual({ "ferro-fibrous": 0.5, standard: 3 });
      expect(armorTonsOf(patchy({ f: "ferro-fibrous" }))).toBe(3.5);
      expect(armorLine(patchy({ f: "ferro-fibrous" }))).toBe(3.5);
      // Without patchwork the typed tons stand.
      const plain = { ...patchy(undefined), armor: { type: "standard", tons: 4, points: { f: 8, l: 10, r: 10, b: 10 } } };
      expect(armorLine(plain)).toBe(4);
    }
    // prices each type's tons at its own price (standard 10,000 x 3 t, ferro-fibrous 20,000 x 0.5 t) and has no single Armor line
    {
      const lines = vehicleCost(patchy({ f: "ferro-fibrous" }), catalog).lines;
      expect(lines.find((l) => l.label === "Armor (standard)")?.cost).toBe(30_000);
      expect(lines.find((l) => l.label === "Armor (ferro-fibrous)")?.cost).toBe(10_000);
      expect(lines.some((l) => l.label === "Armor")).toBe(false);
    }
    // takes the slots of the type that needs most (ferro-fibrous 2), but not of a type no location wears
    {
      expect(armorSlots(patchy({ f: "ferro-fibrous" }))).toBe(2);
      const every = patchy({ f: "ferro-fibrous", l: "ferro-fibrous", r: "ferro-fibrous", b: "ferro-fibrous" });
      expect(armorTypesWorn(every)).toEqual(["ferro-fibrous"]);
    }
    // is Level Three's: at Level Two a chosen type is ignored, so the typed tons and the vehicle's own type stand
    {
      const low = patchy({ f: "ferro-fibrous" }, "standard");
      expect(patchworkActive(low)).toBe(false);
      expect(armorTypeAt(low, "f")).toBe("standard");
    }
    // holds every type worn to the book and the location to the vehicle: stealth is barred on a location, and a location the vehicle lacks is said
    {
      const stealthy = checkVehicle(patchy({ f: "stealth" }), catalog);
      expect(stealthy.some((f) => f.level === "error" && /stealth/i.test(f.message))).toBe(true);
      const stray = checkVehicle(patchy({ t: "ferro-fibrous" }), catalog);
      expect(stray.some((f) => /no such location/.test(f.message))).toBe(true);
    }
    // is kept through a save: a record's patchwork is read back as a location-to-type map, and a list is dropped
    {
      const back = withDefaults(JSON.parse(JSON.stringify(patchy({ f: "ferro-fibrous" }))));
      expect(back?.levelThree?.patchwork).toEqual({ f: "ferro-fibrous" });
      const old = withDefaults({ ...JSON.parse(JSON.stringify(patchy(undefined))), levelThree: { patchwork: ["reactive"] } });
      expect(old?.levelThree?.patchwork).toBeUndefined();
    }
  });
});

describe("an Artemis V on a vehicle, and the rounds of inferno fuel and Artemis V it carries (Maximum Tech pp. 75, 78, 90; review 9 T4 leftovers)", () => {
  it("an Artemis V on a vehicle, and the rounds of inferno fuel and Artemis V it carries (Maximum Tech pp. 75, 78, 90; review 9 T4 leftovers)", () => {
    // adds 30 percent to the launcher it serves, 20 for an Artemis IV, and leaves nothing unvalued
    {
      const launcher = (artemis: string) => vehicle("tracked", 4, [["f", "lrm-10-clan"], ["f", artemis], ["body", "ammo-lrm-10-clan"]], { techBase: "clan" });
      const none = bv(vehicle("tracked", 4, [["f", "lrm-10-clan"], ["body", "ammo-lrm-10-clan"]], { techBase: "clan" }));
      const four = bv(launcher("artemis-iv-clan"));
      const five = bv(launcher("artemis-v-clan"));
      expect(five.unvalued).toEqual([]);
      // The launcher's table figure goes up by the share; the figure of an LRM 10 is the same in all three.
      expect(five.offensive).toBeGreaterThan(four.offensive);
      expect(four.offensive).toBeGreaterThan(none.offensive);
    }
    // values inferno fuel and an Artemis V round as the standard round (p. 90 prints no figure for either)
    {
      const flamer = (round: string) => bv(vehicle("tracked", 4, [["f", "vehicle-flamer-is"], ["body", round]]));
      expect(flamer("ammo-inferno-fuel-vehicle-flamer-is").unvalued).toEqual([]);
      expect(flamer("ammo-inferno-fuel-vehicle-flamer-is").total).toBe(flamer("ammo-vehicle-flamer-is").total);
      const missiles = (round: string) => bv(vehicle("tracked", 4, [["f", "lrm-10-clan"], ["f", "artemis-v-clan"], ["body", round]], { techBase: "clan" }));
      expect(missiles("ammo-artemis-v-capable-clan").unvalued).toEqual([]);
      expect(missiles("ammo-artemis-v-capable-clan").total).toBe(missiles("ammo-lrm-10-clan").total);
    }
  });
});
