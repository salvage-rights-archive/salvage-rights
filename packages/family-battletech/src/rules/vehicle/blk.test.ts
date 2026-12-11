// Reading a mordel.net vehicle file (.blk) into our vehicle record. The files are made up in the shape Mordel gives (no canon unit's data).
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { BLK, STRIDER, TANK_BLK } from "../mordel-files.fixtures";
import { fromBlk } from "./blk";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

let n = 0;
const read = (text: string, editionId = "total-warfare") => fromBlk(text, catalog, editionId, "2026-12-06T00:00:00.000Z", () => `id-${String((n += 1))}`);
const ok = (text: string) => {
  const made = read(text);
  if (!made.ok) throw new Error(made.message);
  return made;
};
const where = (made: ReturnType<typeof ok>) => made.record.mounts.map((m) => `${m.equipmentId ?? `?${m.name}`}@${m.location}${m.amount === undefined ? "" : ` ${String(m.amount)}`}`);

describe("fromBlk", () => {
  it("fromBlk", () => {
    // reads the name, motive type, cruising MP, engine code, tonnage, year and armor by location
    {
      const { record } = ok(TANK_BLK);
      expect(record.name).toEqual({ chassis: "Test Roller", model: "TR-2" });
      expect(record).toMatchObject({ motive: "wheeled", cruise: 5, tons: 30, year: 3025, techBase: "inner-sphere", turret: true, engine: { type: "ice" } });
      expect(record.armor.points).toMatchObject({ f: 20, r: 14, l: 14, b: 10, t: 12 });
    }
    // reads MegaMek's names for items and ammunition, a half-ton bin as half a ton of its row, and troop space as an infantry compartment
    {
      const made = ok(TANK_BLK);
      expect(where(made)).toEqual(expect.arrayContaining(["srm-2-is@f", "medium-laser-is@f", "machine-gun-is@t", "ammo-srm-2-is@body 1", "ammo-machine-gun-is@body 0.5", "compartment-infantry-is@body 1"]));
      expect(made.notes).toContain("Frobnicator 9000 is not in our equipment table.");
      expect(made.notes.join(" ")).not.toMatch(/heat sink count|bins of so many shots/);
    }
    // gives the vehicle the heat sinks its energy weapons need, and a fusion engine's free ones at the least
    {
      expect(ok(TANK_BLK).record.heatSinks.count).toBe(3);
      expect(ok(TANK_BLK.replace("<engine_type>\n1", "<engine_type>\n0")).record.heatSinks.count).toBe(10);
    }
    // reads a VTOL's fifth armor value as its rotor, and the codes of XL engines and ferro-fibrous armor
    {
      const vtol = TANK_BLK.replace("Wheeled", "VTOL").replace("<Turret Equipment>\nISMG\nFrobnicator 9000\n</Turret Equipment>\n", "").replace("<armor>\n20\n14\n14\n10\n12", "<armor>\n20\n14\n14\n10\n2");
      const { record } = ok(vtol.replace("<engine_type>\n1", "<engine_type>\n2").replace("<clan_engine>", "<armor_type>\n1\n</armor_type>\n\n<clan_engine>"));
      expect(record).toMatchObject({ motive: "vtol", turret: false, engine: { type: "xl" }, armor: { type: "ferro-fibrous" } });
      expect(record.armor.points["rot"]).toBe(2);
    }
    // reads a Clan vehicle's engine as a Clan one where the file has no clan_engine block, as MegaMek does
    {
      const clan = TANK_BLK.replace("IS Level 1", "Clan Level 2").replace("<engine_type>\n1", "<engine_type>\n2");
      expect(ok(clan.replace("<clan_engine>\nfalse\n</clan_engine>\n", "")).record.engine.type).toBe("xl-clan");
      expect(ok(clan).record.engine.type).toBe("xl");
    }
    // reads an OmniVehicle file's pods: every item not marked :OMNI is the base's
    {
      const omni = TANK_BLK.replace("Medium Laser\n", "Medium Laser:OMNI\n").replace("<source>", "<omni>\n1\n</omni>\n\n<source>");
      const made = ok(omni);
      const laser = made.record.mounts.find((m) => m.equipmentId === "medium-laser-is");
      expect(made.fixedIds).toBeDefined();
      expect(made.fixedIds).not.toContain(laser?.id);
      expect(made.fixedIds).toHaveLength(made.record.mounts.length - 1);
    }
    // reads cargo bays at the weight that holds their cargo, a pod mark on a transporter, and an OmniVehicle's battle armor handles as no item
    {
      const bays = TANK_BLK.replace("troopspace:1.0\n", "cargobay:3.0:1:1::-1:0\ninsulatedcargobay:4.35:1:2::-1:0\n");
      const made = ok(bays);
      expect(where(made)).toEqual(expect.arrayContaining(["cargo-standard-is@body 3", "cargo-insulated-is@body 5"])); // 4.35 / 0.87 (TM p. 239)
      const omni = TANK_BLK.replace("<source>", "<omni>\n1\n</omni>\n\n<source>").replace("troopspace:1.0\n", "troopspace:2.0:omni\nBattleArmorHandles - troopers:-1\n");
      const pods = ok(omni);
      const compartment = pods.record.mounts.find((m) => m.equipmentId === "compartment-infantry-is");
      expect(compartment?.amount).toBe(2);
      expect(pods.fixedIds).not.toContain(compartment?.id);
      expect(pods.notes.join(" ")).not.toMatch(/BattleArmorHandles/);
      expect(ok(TANK_BLK.replace("troopspace:1.0\n", "BattleArmorHandles - troopers:-1\n")).notes.join(" ")).toMatch(/BattleArmorHandles/);
    }
    // refuses a file that is not a combat vehicle, and throws nothing for a damaged one
    {
      const mech = read(TANK_BLK.replace("<UnitType>\nTank", "<UnitType>\nMech"));
      expect(mech.ok).toBe(false);
      if (!mech.ok) expect(mech.message).toMatch(/Mech unit\. We cannot open that kind of file/);
      const support = read(TANK_BLK.replace("<UnitType>\nTank", "<UnitType>\nSupportTank"));
      expect(support.ok).toBe(false);
      expect(read(STRIDER).ok).toBe(false);
      expect(read("").ok).toBe(false);
      // The short file names a tank and nothing else: it is read, and the notes say what is missing.
      const bare = read(BLK);
      expect(bare.ok).toBe(true);
      if (bare.ok) expect(bare.notes.join(" ")).toMatch(/no tonnage/);
    }
  });
});
