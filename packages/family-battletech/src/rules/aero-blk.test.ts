// The MegaMek aerospace .blk reader and writer, on made-up units.
import { beforeAll, describe, expect, it } from "vitest";
import { fighterTally, newAeroRecord, vessel, withDefaults } from "./aero";
import type { AeroRecord } from "./aero";
import { aeroOmniChassis, fromAeroBlk, isAeroBlk, toAeroBlk } from "./aero-blk";
import { fighterOmni } from "./aero-omni";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const file = (blocks: [string, ...(string | number)[]][]): string => blocks.map(([tag, ...lines]) => [`<${tag}>`, ...lines.map(String), `</${tag}>`].join("\n")).join("\n\n");

const ids = () => {
  let n = 0;
  return () => `id${String((n += 1))}`;
};
const read = (text: string) => {
  const made = fromAeroBlk(text, catalog, "tw-tm-so", "2026-12-08T00:00:00.000Z", ids());
  if (!made.ok) throw new Error(made.message);
  return made;
};
/** The record without its ids, which a second reading makes anew. */
const bare = (r: AeroRecord) => ({ ...r, id: "", mounts: r.mounts.map((m) => ({ ...m, id: "" })) });
const roundTrip = (text: string) => {
  const first = read(text).record;
  const written = toAeroBlk(first, catalog);
  const second = read(written.text).record;
  expect(bare(second)).toEqual(bare(first));
  return { first, ...written };
};
const find = (r: AeroRecord, equipmentId: string) => r.mounts.filter((m) => m.equipmentId === equipmentId);

const FIGHTER = file([
  ["UnitType", "AeroSpaceFighter"],
  ["Name", "Testhawk"],
  ["Model", "TH-1"],
  ["year", 3067],
  ["type", "IS Level 2"],
  ["quirks", "combat_computer"],
  ["weaponQuirks", "accurate:NOS:0:ISLargeLaser"],
  ["motion_type", "Aerodyne"],
  ["SafeThrust", 6],
  ["cockpit_type", 1],
  ["heatsinks", 14],
  ["sink_type", 1],
  ["fuel", 400],
  ["engine_type", 2],
  ["armor_type", 19],
  ["armor_tech_rating", 0],
  ["armor_tech_level", 1],
  ["armor", 50, 30, 31, 20],
  ["Nose Equipment", "ISLargeLaser"],
  ["Left Wing Equipment", "ISLRM15", "ISArtemisIV"],
  ["Right Wing Equipment", "ISLRM15", "ISArtemisIV"],
  ["Aft Equipment", "(R) ISMediumLaser"],
  ["Wings Equipment"],
  ["Fuselage Equipment", "IS Ammo LRM-15 Artemis-capable", "IS Ammo LRM-15 Artemis-capable", "Made Up Gadget"],
  ["tonnage", "50.0"],
]);

describe("aerospace .blk files", () => {
  it("knows its own files", () => {
    expect(isAeroBlk(FIGHTER)).toBe(true);
    for (const type of ["ConvFighter", "SmallCraft", "Dropship", "Jumpship", "Warship", "SpaceStation"]) expect(isAeroBlk(file([["UnitType", type]]))).toBe(true);
    for (const type of ["FixedWingSupport", "Tank", "Mek"]) expect(isAeroBlk(file([["UnitType", type]]))).toBe(false);
    expect(isAeroBlk("nonsense")).toBe(false);
  });

  it("refuses what it cannot read, and never throws", () => {
    const bad = fromAeroBlk(file([["UnitType", "Tank"]]), catalog, "tw-tm-so", "", ids());
    expect(bad).toEqual({ ok: false, message: "This file holds a Tank unit, not an aerospace unit." });
    expect(fromAeroBlk("", catalog, "tw-tm-so", "", ids()).ok).toBe(false);
    expect(fromAeroBlk(file([["UnitType", "Warship"]]), catalog, "tw-tm-so", "", ids()).ok).toBe(true);
  });

  it("reads a fighter", () => {
    const { record, notes } = read(FIGHTER);
    expect(record).toMatchObject({ unitType: "aerospace-fighter", editionId: "tw-tm-so", name: { chassis: "Testhawk", model: "TH-1" }, year: 3067, techBase: "inner-sphere", rulesLevel: "standard", tons: 50, thrust: { safe: 6 }, engine: { type: "xl" }, fuelTons: 5, heatSinks: { type: "double", count: 4 } });
    // Index 1 of <armor> is the right wing, as MegaMek's loader takes it.
    expect(record.armor.points).toEqual({ NO: 50, RW: 30, LW: 31, AF: 20 });
    expect(record.armor.type).toBe("ferro-aluminum");
    expect(record.armor.tons).toBeGreaterThan(0);
    expect(fighterTally(record, catalog).unknown).toEqual([record.mounts.find((m) => m.name === "Made Up Gadget")?.id]);
    expect(find(record, "medium-laser-is")[0]).toMatchObject({ arc: "AF", aft: true });
    const ammo = find(record, "ammo-artemis-capable-is");
    expect(ammo).toHaveLength(1);
    expect(ammo[0]).toMatchObject({ arc: "FU", amount: 2, loadedAs: "ammo-lrm-15-is" });
    expect(record.quirks).toEqual([{ id: "combat_computer" }]);
    expect(find(record, "large-laser-is")[0]?.quirks).toEqual(["accurate"]);
    expect(record.megamek?.cockpitType).toBe(1);
    expect(record.cockpit).toBe("small");
    expect(notes.join(" ")).toContain("Made Up Gadget");
    expect(notes.join(" ")).not.toContain("cockpit");
    expect(withDefaults(JSON.parse(JSON.stringify(record)))).toEqual(record);
  });

  it("reads the word an older MegaMek wrote for a fighter", () => {
    const old = FIGHTER.replace("AeroSpaceFighter", "Aero");
    expect(isAeroBlk(old)).toBe(true);
    expect(bare(read(old).record)).toEqual(bare(read(FIGHTER).record));
  });

  it("takes no item from the armor's own slot lines", () => {
    const { record, notes } = read(FIGHTER.replace("<Nose Equipment>", "<Nose Equipment>\nClan Ferro-Aluminum\nIS Heavy Ferro-Aluminum"));
    expect(record.mounts).toHaveLength(read(FIGHTER).record.mounts.length);
    expect(notes.join(" ")).not.toContain("Ferro-Aluminum");
  });

  it("writes a fighter that reads back the same", () => {
    const { text, fileName, warnings } = roundTrip(FIGHTER);
    expect(fileName).toBe("Testhawk TH-1.blk");
    expect(text).toContain("<UnitType>\nAeroSpaceFighter\n</UnitType>");
    expect(text).toContain("<armor>\n50\n30\n31\n20\n</armor>");
    expect(text).toContain("<fuel>\n400\n</fuel>");
    expect(text).toContain("<heatsinks>\n14\n</heatsinks>");
    expect(warnings.join(" ")).toContain("Made Up Gadget");
  });

  it("reads an OmniFighter with its pods and pod heat sinks", () => {
    const text = file([
      ["UnitType", "AeroSpaceFighter"], ["Name", "Omnitest"], ["Model", "Prime"], ["year", 3050], ["type", "Clan Level 2"], ["motion_type", "Aerodyne"], ["SafeThrust", 5],
      ["cockpit_type", 0], ["heatsinks", 15], ["sink_type", 1], ["omnipodheatsinks", 3], ["fuel", 240], ["engine_type", 0], ["armor_type", 19], ["armor_tech_rating", 0], ["armor_tech_level", 2], ["omni", 1],
      ["armor", 40, 30, 30, 20], ["Nose Equipment", "CLERLargeLaser:OMNI"], ["Left Wing Equipment"], ["Right Wing Equipment"], ["Aft Equipment"], ["Wings Equipment"], ["Fuselage Equipment", "CLCASE"], ["tonnage", "60.0"],
    ]);
    const made = read(text);
    expect(made.record.armor.type).toBe("ferro-aluminum-clan");
    expect(find(made.record, "er-large-laser-clan")[0]?.pod).toBe(true);
    expect(made.fixedIds).toEqual(find(made.record, "case-clan").map((m) => m.id));
    roundTrip(text);
    const chassis = aeroOmniChassis(made.record, made.fixedIds ?? [], catalog, ids());
    expect(chassis.base.heatSinks.count).toBe(2);
    expect(chassis.configurations[0]?.heatSinks).toBe(3);
    const held = fighterOmni.resolve(chassis, chassis.configurations[0]?.id ?? "");
    if (!held) throw new Error("no configuration");
    const again = read(toAeroBlk(held, catalog).text);
    expect(again.record.heatSinks).toEqual(made.record.heatSinks);
    expect(again.record.megamek?.podHeatSinks).toBe(3);
    expect(again.fixedIds).toHaveLength(1);
  });

  it("reads a conventional fighter, with its transporters", () => {
    const text = file([
      ["UnitType", "ConvFighter"], ["Name", "Duster"], ["Model", ""], ["year", 3025], ["type", "IS Level 1"], ["motion_type", "Aerodyne"],
      ["transporters", "cargobay:2.0:1:1::-1:0", "troopspace:1.0"], ["SafeThrust", 5], ["cockpit_type", 0], ["vstol", 1], ["heatsinks", 0], ["sink_type", 0], ["fuel", 371], ["engine_type", 1],
      ["armor_type", 0], ["armor_tech_rating", 0], ["armor_tech_level", 1], ["armor", 10, 8, 8, 6], ["Nose Equipment", "Machine Gun"], ["Left Wing Equipment"], ["Right Wing Equipment"], ["Aft Equipment"], ["Wings Equipment"], ["Fuselage Equipment", "IS Ammo MG - Half"], ["tonnage", "20.0"],
    ]);
    const { first, text: written } = roundTrip(text);
    expect(first).toMatchObject({ unitType: "conventional-fighter", engine: { type: "ice" }, heatSinks: { count: 0 } });
    expect(first.bays?.map((b) => [b.kind, b.capacity])).toEqual([["cargo", 2], ["troop-space", 1]]);
    expect(first.mounts.find((m) => m.arc === "FU")?.amount).toBe(0.5);
    expect(first.megamek?.vstol).toBe(true);
    expect(written).toContain("<vstol>\n1\n</vstol>");
    expect(written).toContain("<fuel>\n371\n</fuel>");
  });

  it("gives a weapon quirk only to the weapon it names", () => {
    const text = FIGHTER.replace(
      "accurate:NOS:0:ISLargeLaser",
      ["accurate:LWG:1:ISLRM15", "inaccurate:NOS:0:ISPPC", "stable_weapon:RWG:7:ISLRM15"].join("\n"),
    );
    const { record, notes } = read(text);
    const lrm = find(record, "lrm-15-is");
    // Slot 1 of the left wing is the Artemis, and slot 7 of the right wing is past its end: each goes to the first LRM 15 there, with a note.
    expect(lrm.find((m) => m.arc === "LW")?.quirks).toEqual(["accurate"]);
    expect(lrm.find((m) => m.arc === "RW")?.quirks).toEqual(["stable_weapon"]);
    expect(record.mounts.filter((m) => m.arc !== "LW" && m.arc !== "RW").some((m) => m.quirks)).toBe(false);
    expect(notes).toContain("A weapon quirk (accurate) names ISLRM15 in LWG slot 1, but that slot does not hold it; it went to the first ISLRM15 in LWG. Check it.");
    expect(notes).toContain("A weapon quirk (inaccurate) names ISPPC in NOS slot 0, where the file has no such weapon; it is left out.");
    expect(find(record, "artemis-iv-is").some((m) => m.quirks)).toBe(false);
  });

  it("counts a large craft's weapon bays among the slots, and keeps a quirk on a whole bay", () => {
    const { first, text } = roundTrip(
      file([
        ["UnitType", "Dropship"], ["Name", "Quirky"], ["Model", ""], ["year", 3057], ["type", "IS Level 2"],
        ["weaponQuirks", "mod_weapons:NOS:1:PPC Bay", "accurate:NOS:3:ISLargeLaser"],
        ["motion_type", "Aerodyne"], ["SafeThrust", 5], ["heatsinks", 100], ["sink_type", 0], ["fuel", 3000], ["engine_type", 1], ["armor_type", 41], ["armor", 100, 90, 80, 70],
        // The slots are: PPC, its bay, PPC, large laser, its bay.
        ["Nose Equipment", "(B) ISPPC", "ISPPC", "(B) ISLargeLaser"], ["structural_integrity", 12], ["crew", 8], ["tonnage", "1900.0"],
      ]),
    );
    expect(find(first, "large-laser-is")[0]?.quirks).toEqual(["accurate"]);
    expect(find(first, "ppc-is").some((m) => m.quirks)).toBe(false);
    expect(first.megamek?.bayQuirks).toEqual(["mod_weapons:NOS:1:PPC Bay"]);
    expect(text).toContain("mod_weapons:NOS:1:PPC Bay");
    expect(text).toMatch(/accurate:NOS:3:IS ?Large ?Laser/);
  });

  it("reads a spheroid DropShip with weapon bays, rear mounts, bays, quarters and boats", () => {
    const text = file([
      ["UnitType", "Dropship"], ["Name", "Egg"], ["Model", "(Test)"], ["year", 3057], ["originalBuildYear", 2800], ["type", "IS Level 2"], ["motion_type", "Spheroid"],
      ["transporters", "mekbay:12.0:2:1::-1:0", "battlearmorbay:2.0:1:2::-1:2", "infantrybay:3.0:1:3:Foot:-1:0", "liquidcargobay:91.0:1:4::-1:0", "1stclassquarters:20.0:0:-1::-1:0", "crewquarters:70.0:0:-1::-1:0", "2ndclassquarters:14.0:0:-1::-1:0"],
      ["SafeThrust", 3], ["heatsinks", 150], ["sink_type", 1], ["fuel", 9000], ["engine_type", 1], ["armor_type", 41], ["armor_tech_rating", 0], ["armor_tech_level", 1], ["armor", 300, 250, 240, 200],
      ["Nose Equipment", "(B) ISLRM20", "ISLRM20", "ISArtemisIV", "IS Ammo LRM-20:36", "(B) ISPPC"],
      ["Left Side Equipment", "(B) ISLargeLaser", "(R) (B) ISMediumLaser", "(R) ISMediumLaser"],
      ["Right Side Equipment"], ["Aft Equipment"], ["Hull Equipment", "ISNC3", "MASH Equipment:SIZE:1.0"],
      ["structural_integrity", 18], ["designtype", 1], ["crew", 30], ["officers", 4], ["gunners", 6], ["passengers", 0], ["marines", 0], ["battlearmor", 0], ["otherpassenger", 0], ["life_boat", 2], ["escape_pod", 3], ["tonnage", "3600.0"],
    ]);
    const { first, text: written } = roundTrip(text);
    expect(first).toMatchObject({ unitType: "dropship", shape: "spheroid", use: "military", si: 18, crew: 30, heatSinks: { type: "double" } });
    expect(first.fuelTons).toBeCloseTo(300, 6);
    expect(first.armor.points).toEqual({ NO: 300, RS: 250, LS: 240, AF: 200 });
    const lrm = find(first, "lrm-20-is");
    expect(lrm.map((m) => [m.arc, m.bay])).toEqual([["NO", "bay-1"], ["NO", "bay-1"]]);
    expect(find(first, "ammo-lrm-20-is")[0]).toMatchObject({ amount: 6, shots: 36, bay: "bay-1" });
    expect(find(first, "ppc-is")[0]?.bay).toBe("bay-2");
    expect(find(first, "medium-laser-is").map((m) => m.arc)).toEqual(["AL", "AL"]);
    expect(find(first, "large-laser-is")[0]?.arc).toBe("FL");
    expect(first.bays?.map((b) => [b.kind, b.capacity, b.doors])).toEqual([["mech", 12, 2], ["battle-armor-clan", 2, 1], ["infantry-foot", 3, 1], ["cargo", 100, 1]]);
    expect(first.quarters).toEqual({ "first-class": 2, "second-class": 12 });
    expect(find(first, "lifeboat-aerospace-is")).toHaveLength(2);
    expect(find(first, "escape-pod-aerospace-is")).toHaveLength(3);
    expect(first.systems).toEqual({ "naval-c3": 1 });
    expect(written).toContain("crewquarters:70.0:0:-1::-1:0");
    expect(written).toContain("liquidcargobay:91.0:1:4::-1:0");
    expect(written).toContain("(R) (B) IS Medium Laser\n(R) IS Medium Laser");
    expect(written).toContain("<life_boat>\n2\n</life_boat>");
    expect(vessel(first, catalog)?.tally.unknown).toEqual([]);
  });

  it("reads the word an older MegaMek wrote for a 'Mech bay", () => {
    const ship = (word: string) => file([["UnitType", "Dropship"], ["Name", "Egg"], ["year", 3057], ["type", "IS Level 2"], ["motion_type", "Spheroid"], ["transporters", `${word}:4.0:1:1`], ["SafeThrust", 3], ["heatsinks", 50], ["armor", 100, 90, 90, 80], ["tonnage", "3000.0"]]);
    const bays = read(ship("mechbay")).record.bays;
    expect(bays).toHaveLength(1);
    expect(bays).toEqual(read(ship("mekbay")).record.bays);
  });

  it("keeps an aerodyne DropShip's rear wing mounts as aft fire", () => {
    const { first } = roundTrip(
      file([
        ["UnitType", "Dropship"], ["Name", "Dart"], ["Model", ""], ["year", 3057], ["type", "IS Level 2"], ["motion_type", "Aerodyne"], ["SafeThrust", 5], ["heatsinks", 100], ["sink_type", 0], ["fuel", 3000], ["engine_type", 1], ["armor_type", 41], ["armor", 100, 90, 80, 70],
        ["Right Side Equipment", "(R) (B) ISMediumLaser"], ["structural_integrity", 12], ["designtype", 0], ["crew", 8], ["tonnage", "1900.0"],
      ]),
    );
    expect(first).toMatchObject({ shape: "aerodyne", use: "civilian" });
    expect(first.armor.points).toEqual({ NO: 100, RW: 90, LW: 80, AF: 70 });
    expect(first.mounts[0]).toMatchObject({ arc: "RW", aft: true });
  });

  it("reads a WarShip: six facings, broadsides, collars, grav decks, drive and capital ammunition", () => {
    const text = file([
      ["UnitType", "Warship"], ["Name", "Big"], ["Model", "One"], ["year", 2700], ["type", "IS Level 3"], ["motion_type", "Aerodyne"],
      ["transporters", "asfbay:20.0:4:1::-1:0", "dockingcollar", "dockingcollar", "navalrepairpressurized:5000.0:1:2:f0", "crewquarters:700.0:0:-1::-1:0"],
      ["SafeThrust", 3], ["heatsinks", 900], ["sink_type", 1], ["fuel", 5000], ["engine_type", 1], ["armor_type", 11], ["armor_tech_rating", 0], ["armor_tech_level", 5], ["armor", 90, 80, 81, 70, 60, 61],
      ["Nose Equipment", "(B) Naval Autocannon (NAC/35)", "Naval Autocannon (NAC/35)", "Ammo NAC/35:20"],
      ["Left Broadsides Equipment", "(B) Capital Missile Launcher (AR10 Launcher)", "Ammo AR10 Killer Whale:10"],
      ["Right Broadsides Equipment"], ["Hull Equipment", "ISMobileHPG"],
      ["structural_integrity", 75], ["kf_core", 1], ["lithium-fusion", 1], ["sail", 1], ["grav_decks", 65, 180], ["designtype", 1], ["crew", 300], ["officers", 40], ["gunners", 30], ["passengers", 0], ["marines", 24], ["battlearmor", 0], ["life_boat", 0], ["escape_pod", 0], ["tonnage", "680000.0"],
    ]);
    const { first, text: written } = roundTrip(text);
    expect(first).toMatchObject({ unitType: "warship", si: 75, rulesLevel: "advanced", armor: { type: "ferro-carbide" } });
    expect(first.armor.points).toEqual({ NO: 90, FL: 80, FR: 81, AF: 70, AL: 60, AR: 61 });
    expect(first.systems).toEqual({ "docking-hardpoint": 2, "repair-pressurized": 1, "lithium-fusion-battery": 1, "grav-deck-small": 1, "grav-deck-medium": 1 });
    expect(find(first, "ar-10-launcher-is")[0]?.arc).toBe("LB");
    // An older MegaMek lists the battery among the equipment.
    const older = read(text.replace(/<lithium-fusion>[^<]*<\/lithium-fusion>/, "").replace("ISMobileHPG", "ISMobileHPG\nLithumFusion")).record;
    expect(older.systems).toEqual(first.systems);
    expect(older.mounts).toHaveLength(first.mounts.length);
    const shells = first.mounts.find((m) => m.name === "Ammo NAC/35");
    expect(shells).toBeUndefined();
    expect(find(first, "ammo-nac-35-is")[0]).toMatchObject({ arc: "NO", bay: "bay-1" });
    expect(find(first, "ammo-ar-10-killer-whale-is")[0]).toMatchObject({ arc: "LB" });
    // Ammunition is not counted as a weapon of the arc.
    expect(vessel(first, catalog)?.arcs.find((a) => a.arc === "NO")?.weapons).toBe(2);
    expect(written).toContain("Ammo NAC/35:20");
    expect(written).toContain("navalrepairpressurized:5000.0:1:2:f0");
    expect(written).toContain("<grav_decks>\n65\n180\n</grav_decks>");
    expect(written).toContain("Capital Missile Launcher (AR10 Launcher)");
  });

  it("reads a space station and a JumpShip", () => {
    const station = roundTrip(
      file([
        ["UnitType", "SpaceStation"], ["Name", "Wheel"], ["Model", ""], ["year", 3000], ["type", "IS Level 3"], ["SafeThrust", 0], ["heatsinks", 100], ["sink_type", 0], ["fuel", 1000], ["engine_type", 1], ["armor_type", 41], ["armor", 20, 20, 20, 20, 20, 20],
        ["structural_integrity", 1], ["sail", 0], ["crew", 80], ["tonnage", "100000.0"],
      ]),
    );
    expect(station.first.unitType).toBe("space-station");
    const jumper = roundTrip(
      file([
        ["UnitType", "Jumpship"], ["Name", "Hop"], ["Model", ""], ["year", 3000], ["type", "IS Level 2"], ["transporters", "dockingcollar"], ["SafeThrust", 0], ["heatsinks", 100], ["sink_type", 0], ["fuel", 500], ["engine_type", 1], ["armor_type", 41], ["armor", 20, 20, 20, 20, 20, 20],
        ["structural_integrity", 1], ["sail", 1], ["crew", 30], ["tonnage", "100000.0"],
      ]),
    );
    expect(jumper.first).toMatchObject({ unitType: "jumpship", systems: { "docking-hardpoint": 1 } });
  });

  it("reads a small craft", () => {
    const { first, text } = roundTrip(
      file([
        ["UnitType", "SmallCraft"], ["Name", "Boat"], ["Model", ""], ["year", 3050], ["type", "Clan Level 2"], ["motion_type", "Aerodyne"], ["SafeThrust", 5], ["heatsinks", 0], ["sink_type", 0], ["fuel", 400], ["engine_type", 1], ["armor_type", 41], ["armor_tech_level", 2], ["armor", 50, 40, 40, 30],
        ["Left Side Equipment", "CLERMediumLaser"], ["structural_integrity", 8], ["crew", 3], ["tonnage", "200.0"],
      ]),
    );
    expect(first).toMatchObject({ unitType: "small-craft", techBase: "clan", heatSinks: { count: 0 } });
    expect(first.mounts[0]).toMatchObject({ arc: "LW", bay: "bay-1" });
    expect(text).toContain("<heatsinks>\n0\n</heatsinks>");
  });

  it("writes a unit made here, saying what the file cannot hold", () => {
    const record = read(FIGHTER).record;
    delete record.megamek;
    record.year = null;
    record.picture = { dataUrl: "data:," };
    record.mounts = record.mounts.filter((m) => m.equipmentId !== null);
    const { text, warnings } = toAeroBlk(record, catalog);
    expect(warnings.join(" ")).toContain("no year");
    expect(read(text).record.armor.points).toEqual(record.armor.points);
  });

  it("writes a WarShip made here that reads back with what the file can hold", () => {
    const made: AeroRecord = {
      ...newAeroRecord({ id: "w", chassis: "New", model: "Hull", unitType: "warship", year: 3060, tons: 500000, safeThrust: 3 }, "tw-tm-so"),
      si: 50,
      fuelTons: 2000,
      systems: { "docking-hardpoint": 2, "grav-deck-small": 1, "energy-storage-battery": 1 },
      quarters: { "first-class": 10, steerage: 4 },
      bays: [{ kind: "fighter", capacity: 6, doors: 2 }],
      crew: 200,
      use: "military",
      mounts: [
        { id: "a", equipmentId: "nac-10-is", name: "NAC/10", arc: "NO" },
        { id: "b", equipmentId: "medium-laser-is", name: "Medium Laser", arc: "LB" },
        { id: "c", equipmentId: "ammo-lrm-20-is", name: "LRM 20 Ammo", arc: "FL", amount: 2 },
      ],
    };
    const { text, warnings } = toAeroBlk(made, catalog);
    const back = read(text).record;
    expect(back).toMatchObject({ unitType: "warship", si: 50, fuelTons: 2000, crew: 200, use: "military", quarters: { "first-class": 10, steerage: 4 }, systems: { "docking-hardpoint": 2, "grav-deck-small": 1 } });
    expect(back.bays).toEqual([{ kind: "fighter", capacity: 6, doors: 2, number: 1 }]);
    expect(back.mounts.map((m) => `${String(m.equipmentId)} ${m.arc} ${String(m.amount)}`).sort()).toEqual(made.mounts.map((m) => `${String(m.equipmentId)} ${m.arc} ${String(m.amount)}`).sort());
    expect(find(back, "ammo-lrm-20-is")[0]?.shots).toBe(12);
    expect(warnings.join(" ")).toContain("energy-storage-battery");
    expect(warnings.join(" ")).toContain("grav deck");
  });
});
