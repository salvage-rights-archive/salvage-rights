// Writing a vehicle record as a MegaMek/MegaMekLab file (.blk): what the blocks hold, and that the file read back is the same vehicle. The units are
// made up (no canon unit's data).
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { TANK_BLK } from "../mordel-files.fixtures";
import { fromBlk, toBlk } from "./blk";
import { importVehicleOmniSingle } from "./mordel";
import { vehicleOmni } from "./omni";
import { newVehicleRecord } from "./vehicle";
import type { VehicleMount, VehicleRecord } from "./vehicle";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

let n = 0;
const newId = () => `id-${String((n += 1))}`;
const read = (text: string) => {
  const made = fromBlk(text, catalog, "total-warfare", "2026-12-07T00:00:00.000Z", newId);
  if (!made.ok) throw new Error(made.message);
  return made;
};

const mount = (equipmentId: string, location: string, extra: Partial<VehicleMount> = {}): VehicleMount => ({ id: newId(), equipmentId, name: catalog.byId(equipmentId)?.name ?? equipmentId, location, ...extra });

const tank = (changes: Partial<VehicleRecord> = {}): VehicleRecord => ({
  ...newVehicleRecord({ id: "t", chassis: "Test Roller", model: "TR-3", motive: "tracked", tons: 50, cruise: 4, year: 3070 }),
  turret: true,
  armor: { type: "standard", tons: 6, points: { f: 20, r: 18, l: 17, b: 12, t: 22 } },
  ...changes,
});

/** The lines of a block, or undefined where the file has none. */
const block = (text: string, tag: string): string[] | undefined => {
  const found = new RegExp(`<${tag}>\\n([\\s\\S]*?)</${tag}>`).exec(text);
  return found ? (found[1] ?? "").split("\n").filter((line) => line !== "") : undefined;
};

/** What a file keeps of a vehicle: identity, chassis parts, armor, and each mount by row, place, size, munition and pod. */
const shape = (r: VehicleRecord) => ({
  name: r.name,
  basics: [r.motive, r.techBase, r.year, r.tons, r.cruise, r.engine.type, r.turret, r.turretTons, r.turret2Tons],
  armor: [r.armor.type, Object.entries(r.armor.points).sort()],
  mounts: r.mounts.map((m) => `${m.equipmentId ?? `?${m.name}`}@${m.location} ${String(m.amount ?? "")} ${m.loadedAs ?? ""} ${m.pod ? "pod" : ""}`).sort(),
});

const written = (record: VehicleRecord) => toBlk(record, catalog).text;
const again = (record: VehicleRecord) => read(written(record)).record;

describe("toBlk", () => {
  it("writes the identity, motive type, cruising MP, engine and armor codes, armor and tonnage as MegaMek's blocks, and names the file", () => {
    const record = tank({ engine: { type: "xl" }, armor: { type: "ferro-fibrous", tons: 5, points: { f: 20, r: 18, l: 17, b: 12, t: 22 } } });
    const { fileName, text } = toBlk(record, catalog);
    expect(fileName).toBe("Test Roller TR-3.blk");
    expect(block(text, "UnitType")).toEqual(["Tank"]);
    expect(block(text, "Name")).toEqual(["Test Roller"]);
    expect(block(text, "Model")).toEqual(["TR-3"]);
    expect(block(text, "year")).toEqual(["3070"]);
    expect(block(text, "type")).toEqual(["IS Level 2"]);
    expect(block(text, "motion_type")).toEqual(["Tracked"]);
    expect(block(text, "cruiseMP")).toEqual(["4"]);
    expect(block(text, "engine_type")).toEqual(["2"]);
    expect(block(text, "clan_engine")).toEqual(["false"]);
    expect(block(text, "armor_type")).toEqual(["1"]);
    expect(block(text, "armor_tech_level")).toEqual(["1"]);
    // Front, right, left, rear, turret.
    expect(block(text, "armor")).toEqual(["20", "18", "17", "12", "22"]);
    expect(block(text, "tonnage")).toEqual(["50.0"]);
  });

  it("toBlk", () => {
    // writes each item in its location's block, ammunition as a line a ton and a half-ton line, and reads back the same
    {
      const record = tank({
        mounts: [mount("medium-laser-is", "f"), mount("srm-2-is", "r"), mount("machine-gun-is", "t"), mount("ammo-srm-2-is", "body", { amount: 2 }), mount("ammo-machine-gun-is", "body", { amount: 1.5 }), mount("communications-equipment-is", "body", { amount: 3 })],
      });
      const text = written(record);
      expect(block(text, "Front Equipment")).toEqual(["IS Medium Laser"]);
      expect(block(text, "Turret Equipment")).toEqual(["IS Machine Gun"]);
      expect(block(text, "Body Equipment")).toEqual(["IS Ammo SRM-2", "IS Ammo SRM-2", "IS Ammo MG - Full", "IS Machine Gun Ammo - Half", "Communications Equipment:SIZE:3.0"]);
      // The heat sinks are not in the file: the reader works them out.
      expect(shape(again(record))).toEqual(shape(record));
    }
    // writes the vehicle's own items as MegaMek names them, with no tech prefix, a line for each jump jet
    {
      const record = tank({
        mounts: [mount("vehicular-jump-jets-is", "body", { amount: 2 }), mount("trailer-hitch-is", "b"), mount("smart-robotic-control-system-is", "body"), mount("armored-chassis-is", "body"), mount("advanced-fire-control-is", "body")],
      });
      const text = written(record);
      expect(block(text, "Rear Equipment")).toEqual(["Hitch"]);
      expect(block(text, "Body Equipment")).toEqual(["VehicleJumpJet", "VehicleJumpJet", "SmartRoboticControlSystem", "Armored Chassis", "Advanced Fire Control"]);
      expect(shape(again(record))).toEqual(shape(record));
    }
    // writes infantry compartments and cargo bays as transporters, a bay at the cargo it holds
    {
      const record = tank({ mounts: [mount("compartment-infantry-is", "body", { amount: 3 }), mount("cargo-standard-is", "body", { amount: 2 }), mount("cargo-insulated-is", "body", { amount: 5 })] });
      const text = written(record);
      expect(block(text, "transporters")).toEqual(["troopspace:3.0", "cargobay:2.0:1:1::-1:0", "insulatedcargobay:4.35:1:2::-1:0"]);
      expect(block(text, "Body Equipment")).toEqual([]);
      expect(shape(again(record))).toEqual(shape(record));
    }
    // writes a dual turret's rear turret first, a sponson's items on their side marked (ST), and leaves the dual turret to the blocks
    {
      const record = tank({
        armor: { type: "standard", tons: 8, points: { f: 20, r: 18, l: 17, b: 12, t: 22, t2: 15 } },
        mounts: [mount("dual-turret-is", "body"), mount("sponson-turret-is", "body"), mount("medium-laser-is", "t"), mount("srm-2-is", "t2"), mount("machine-gun-is", "sl")],
      });
      const text = written(record);
      expect(block(text, "armor")).toEqual(["20", "18", "17", "12", "15", "22"]);
      expect(block(text, "Front Turret Equipment")).toEqual(["IS Medium Laser"]);
      expect(block(text, "Rear Turret Equipment")).toEqual(["IS SRM-2"]);
      expect(block(text, "Left Equipment")).toEqual(["IS Machine Gun(ST)"]);
      expect(block(text, "Body Equipment")).toEqual(["SponsonTurret"]);
      expect(shape(again(record))).toEqual(shape(record));
    }
    // writes a VTOL with its rotor armor and a chin turret's after it
    {
      const record = tank({ motive: "vtol", turret: false, tons: 20, cruise: 8, armor: { type: "standard", tons: 3, points: { f: 10, r: 9, l: 8, b: 7, rot: 2, ch: 6 } }, mounts: [mount("vtol-chin-turret-is", "body"), mount("medium-laser-is", "ch")] });
      const text = written(record);
      expect(block(text, "UnitType")).toEqual(["VTOL"]);
      expect(block(text, "armor")).toEqual(["10", "9", "8", "7", "2", "6"]);
      expect(block(text, "Turret Equipment")).toEqual(["IS Medium Laser"]);
      expect(shape(again(record))).toEqual(shape(record));
    }
    // writes a Clan vehicle with its Clan engine and armor
    {
      const record = tank({ techBase: "clan", engine: { type: "xl-clan" }, armor: { type: "ferro-fibrous-clan", tons: 5, points: { f: 20, r: 18, l: 17, b: 12, t: 22 } }, mounts: [mount("er-small-laser-clan", "t")] });
      const text = written(record);
      expect(block(text, "type")).toEqual(["Clan Level 2"]);
      expect(block(text, "clan_engine")).toEqual(["true"]);
      expect(block(text, "armor_tech_level")).toEqual(["2"]);
      expect(shape(again(record))).toEqual(shape(record));
    }
    // writes a year for a vehicle that has none, since MegaMek opens no file without one
    {
      expect(block(written(tank({ year: null })), "year")).toEqual(["3150"]);
    }
    // writes a vehicle of ordinary weight with four sides, whatever corner armor its record still holds
    {
      const record = tank({ armor: { type: "standard", tons: 6, points: { f: 20, r: 18, l: 17, b: 12, t: 22, fl: 9, fr: 9, bl: 9, br: 9 } } });
      const text = written(record);
      expect(block(text, "armor")).toEqual(["20", "18", "17", "12", "22"]);
      expect(block(text, "Front Left Equipment")).toBeUndefined();
    }
    // writes an item that is not in our table under its own words
    {
      const record = tank({ mounts: [{ id: "x", equipmentId: null, name: "Frobnicator 9000", location: "t" }] });
      expect(block(written(record), "Turret Equipment")).toEqual(["Frobnicator 9000"]);
      expect(shape(again(record))).toEqual(shape(record));
    }
  });

  it("writes an OmniVehicle configuration's pods as :OMNI, its turret's fixed weight and the battle armor handles", () => {
    const text = TANK_BLK.replace("Medium Laser\n", "Medium Laser:OMNI\n").replace("troopspace:1.0\n", "troopspace:2.0:omni\n").replace("<source>", "<omni>\n1\n</omni>\n\n<baseChassisTurretWeight>\n1.5\n</baseChassisTurretWeight>\n\n<source>").replace("Frobnicator 9000\n", "");
    const resolve = (made: ReturnType<typeof read>) => {
      const { chassis } = importVehicleOmniSingle(made.record, catalog, newId, "test", made.fixedIds);
      const config = chassis.configurations[0];
      const record = config && vehicleOmni.resolve(chassis, config.id);
      if (!record) throw new Error("no configuration");
      return record;
    };
    const record = resolve(read(text));
    const out = written(record);
    expect(block(out, "omni")).toEqual(["1"]);
    expect(block(out, "Front Equipment")).toEqual(["IS SRM-2", "IS Medium Laser:OMNI"]);
    expect(block(out, "transporters")).toEqual(["troopspace:2.0:omni", "BattleArmorHandles - troopers:-1"]);
    expect(block(out, "baseChassisTurretWeight")).toEqual(["1.5"]);
    expect(shape(resolve(read(out)))).toEqual(shape(record));
  });
});

describe("what MegaMekLab read differently from the file it came from", () => {
  it("what MegaMekLab read differently from the file it came from", () => {
    // writes a vehicle's environmental sealing as the chassis modification
    {
      const record = tank({ mounts: [mount("environmental-sealing-is", "body")] });
      expect(block(written(record), "Body Equipment")).toEqual(["Environmental Sealed Chassis"]);
      expect(again(record).mounts.map((m) => m.equipmentId)).toEqual(["environmental-sealing-is"]);
    }
    // names two arrays in one turret each by its own size of gun
    {
      const guns = (id: string) => [mount(id, "t"), mount(id, "t")];
      const record = tank({ mounts: [...guns("light-machine-gun-is"), mount("machine-gun-array-is", "t"), ...guns("machine-gun-is"), mount("machine-gun-array-is", "t")] });
      expect(block(written(record), "Turret Equipment")?.filter((line) => line.endsWith("MGA"))).toEqual(["ISLMGA", "ISMGA"]);
    }
    // names a machine gun array by the machine guns it fires
    {
      for (const [gun, array] of [["light-machine-gun-clan", "CLLMGA"], ["machine-gun-clan", "CLMGA"], ["heavy-machine-gun-clan", "CLHMGA"]] as const) {
        const record = tank({ techBase: "clan", mounts: [mount(gun, "f"), mount(gun, "f"), mount("machine-gun-array-clan", "f")] });
        expect(block(written(record), "Front Equipment")?.at(-1)).toBe(array);
      }
    }
  });
});

describe("design quirks in a .blk file", () => {
  const quirked = () =>
    tank({
      quirks: [{ id: "easy_maintain" }, { id: "obsolete", detail: "2950" }, { id: "not_a_real_quirk" }],
      mounts: [mount("medium-laser-is", "t"), mount("medium-laser-is", "t", { quirks: ["accurate", "mod_weapons"] }), mount("ac-5-is", "f", { quirks: ["static_feed"] })],
    });
  const weaponsOf = (r: VehicleRecord) => r.mounts.map((m) => `${String(m.equipmentId)}@${m.location}:${(m.quirks ?? []).join("+")}`).sort();

  it("design quirks in a .blk file", () => {
    // writes both blocks, naming the location, the place in it and the weapon
    {
      const text = written(quirked());
      expect(block(text, "quirks")).toEqual(["easy_maintain", "obsolete:2950", "not_a_real_quirk"]);
      const lines = block(text, "weaponQuirks") ?? [];
      expect(lines).toHaveLength(3);
      expect(lines.some((l) => l.startsWith("accurate:TU:1:"))).toBe(true);
      expect(lines.some((l) => l.startsWith("static_feed:FR:0:"))).toBe(true);
    }
    // reads them back onto the same weapons
    {
      const back = again(quirked());
      expect(back.quirks).toEqual(quirked().quirks);
      expect(weaponsOf(back)).toEqual(["ac-5-is@f:static_feed", "medium-laser-is@t:", "medium-laser-is@t:accurate+mod_weapons"]);
    }
    // names a dual turret's turrets as MegaMek does
    {
      const record = tank({ levelThree: { turrets: { second: true } }, editionId: "master-rules-revised", mounts: [mount("medium-laser-is", "t", { quirks: ["accurate"] }), mount("medium-laser-is", "t2", { quirks: ["inaccurate"] })] });
      const lines = block(toBlk(record, catalog).text, "weaponQuirks") ?? [];
      expect(lines.map((l) => l.split(":").slice(0, 2).join(":")).sort()).toEqual(["accurate:FT", "inaccurate:RT"]);
      expect(weaponsOf(read(toBlk(record, catalog).text).record).filter((w) => !w.startsWith("dual-turret"))).toEqual(["medium-laser-is@t2:inaccurate", "medium-laser-is@t:accurate"]);
    }
    // leaves out, and says so, a weapon quirk that names no weapon of the file
    {
      const text = `${written(tank({ mounts: [mount("ac-5-is", "f")] }))}\n<weaponQuirks>\naccurate:RR:0:PPC\n</weaponQuirks>\n`;
      const made = read(text);
      expect(made.record.mounts.some((m) => m.quirks)).toBe(false);
      expect(made.notes).toContain("A weapon quirk (accurate) names PPC in RR slot 0, where the file has no such weapon; it is left out.");
    }
    // says so where a weapon quirk's slot does not hold the weapon it names, and gives it to the first one there
    {
      const base = written(tank({ mounts: [mount("medium-laser-is", "t"), mount("ac-5-is", "t")] }));
      const lines = block(base, "Turret Equipment") ?? [];
      const laser = lines[0] ?? "";
      const made = read(`${base}\n<weaponQuirks>\naccurate:TU:1:${laser}\ninaccurate:TU:7:${laser}\n</weaponQuirks>\n`);
      expect(made.record.mounts.find((m) => m.equipmentId === "medium-laser-is")?.quirks).toEqual(["accurate", "inaccurate"]);
      for (const slot of ["1", "7"]) {
        const id = slot === "1" ? "accurate" : "inaccurate";
        expect(made.notes).toContain(`A weapon quirk (${id}) names ${laser} in TU slot ${slot}, but that slot does not hold it; it went to the first ${laser} in TU. Check it.`);
      }
    }
    // says nothing of the slot where it holds the weapon
    {
      expect(read(written(quirked())).notes.filter((note) => note.includes("weapon quirk"))).toEqual([]);
    }
    // writes nothing for a quirk MegaMek has no code for, and warns
    {
      const { text, warnings } = toBlk(tank({ quirks: [{ id: "slow_traverse" }] }), catalog);
      expect(text).not.toContain("slow_traverse");
      expect(warnings).toContain("Slow Traverse has no MegaMek code, so it is not in the file.");
    }
  });
});

describe("a hand-held searchlight", () => {
  it("is not the mounted one, and goes back into the file as it was", () => {
    const record = tank({ mounts: [mount("searchlight-handheld-is", "f"), mount("searchlight-is", "b")] });
    expect(block(written(record), "Front Equipment")).toEqual(["HHSearchlight"]);
    expect(again(record).mounts.map((m) => `${String(m.equipmentId)}@${m.location}`).sort()).toEqual(["searchlight-handheld-is@f", "searchlight-is@b"]);
  });
});
