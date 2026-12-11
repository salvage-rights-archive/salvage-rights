// Rail Support Vehicles (conventional rail and MagLev), built under Tactical Operations: Advanced Units and Equipment (pp. 55-69, costs p. 229,
// Battle Value p. 190). The worked figures are the book's own examples (the Adelante train, the p. 59 chassis, the p. 64 fuel); the rest are made-up units.
import { describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import { speedFactor } from "../bv";
import { checkSv } from "./checks";
import { svBv } from "./bv";
import { svCost } from "./cost";
import { engineChoices, modChoices, motiveChoices } from "./availability";
import {
  armorCell, armorLocations, armorSlots, armorTons, baseSlots, crewTally, engineTons, fuelTonsForRange, maxArmorPoints, newSvRecord, sizeOf, structurePoints, structureTons, svTally,
} from "./sv";
import type { SupportVehicleRecord } from "./sv";

const catalog = await loadCatalog();
const rail = (fields: Partial<SupportVehicleRecord> & { tons: number }): SupportVehicleRecord => ({ ...newSvRecord({ id: "r", year: 3060, motive: "rail", tons: fields.tons, rulesLevel: "advanced" }), ...fields });
const messages = (record: SupportVehicleRecord) => checkSv(record, catalog).map((f) => f.message);
const errors = (record: SupportVehicleRecord) => checkSv(record, catalog).filter((f) => f.level === "error").map((f) => f.message);

// The Adelante's tractor (TO:AUE pp. 57-69): 600 tons, Large, Tech D, the tractor modification, a Tech D fusion engine at 12 cruising MP, 200 points of BAR 7.
const adelante = () =>
  rail({ tons: 600, cruise: 12, structure: { rating: "D", mods: ["tractor"] }, engine: { type: "fusion", rating: "D" }, armor: { bar: 7, rating: "D", points: { f: 40, fr: 35, fl: 35, br: 35, bl: 35, b: 20 } } });
// Its Omni railcar: 120 tons, Medium, Tech F, tractor, trailer and Omni, no engine.
const railcar = () => rail({ tons: 120, cruise: 0, structure: { rating: "F", mods: ["tractor", "trailer", "omni"] }, engine: { type: "none", rating: "F" }, armor: { bar: 9, rating: "F", points: { f: 16, l: 16, r: 16, b: 15 } } });

describe("rail construction by the book's worked examples", () => {
  it("builds the book's rail examples", () => {
    {
      // the Adelante's tractor: chassis, engine, slots, structure, locations, armor and crew
      const t = adelante();
      expect([sizeOf(t), structureTons(t), engineTons(t), baseSlots(t), structurePoints(t), armorLocations(t)]).toEqual(["large", 216, 312, 41, 60, ["f", "fl", "fr", "bl", "br", "b"]]);
      expect([maxArmorPoints(t), armorTons(t), crewTally(t, catalog).base]).toEqual([304, 9, 3]);
    }
    {
      // the Adelante's railcar: chassis, slots, structure and no crew for a trailer with no engine
      const c = railcar();
      expect([sizeOf(c), structureTons(c), engineTons(c), baseSlots(c), structurePoints(c), armorLocations(c), crewTally(c, catalog).base]).toEqual(["medium", 15.5, 0, 17, 12, ["f", "l", "r", "b"], 0]);
    }
    {
      // a 50-ton Tech B unit with the external power pickup and tractor modifications (p. 59)
      expect(structureTons(rail({ tons: 50, structure: { rating: "B", mods: ["external-power-pickup", "tractor"] } }))).toBe(17.5);
    }
    {
      // fuel: a 32-ton fuel cell engine and 500 km of range (p. 64)
      const r = rail({ tons: 200, cruise: 8, engine: { type: "fuel-cell", rating: "D" } });
      expect(engineTons(r)).toBe(32);
      expect(fuelTonsForRange(r, 500)).toBe(2.5);
    }
  });
});

describe("rail engines (p. 62)", () => {
  it("rates rail engines", () => {
    {
      // the movement factor is 4 plus the square of the cruising MP less 2
      // 0.004 x (4 + 2 x 2) x 1.5 (ICE D) x 100 = 4.8, up to 5.
      expect(engineTons(rail({ tons: 100, cruise: 4, engine: { type: "ice", rating: "D" } }))).toBe(5);
    }
    {
      // MagLev and External engines, by Tech Rating, for rail units only
      // MagLev D 0.7, External B 1.4.
      expect(engineTons(rail({ tons: 100, cruise: 4, engine: { type: "maglev", rating: "D" } }))).toBe(2.5);
      expect(engineTons(rail({ tons: 50, cruise: 6, structure: { rating: "B", mods: ["external-power-pickup"] }, engine: { type: "external", rating: "B" } }))).toBe(6);
      expect(engineChoices(rail({ tons: 100 })).map(([id]) => id)).toEqual(expect.arrayContaining(["maglev", "external", "steam"]) as string[]);
      const truck = { ...newSvRecord({ id: "w", motive: "wheeled", tons: 20 }) };
      expect(engineChoices(truck).map(([id]) => id)).not.toContain("maglev");
      expect(engineChoices(truck).map(([id]) => id)).not.toContain("external");
      expect(errors({ ...truck, engine: { type: "maglev", rating: "D" } })).toContain("A wheeled Support Vehicle may not use a maglev engine.");
    }
    {
      // a MagLev trailer is powered with a movement factor of 4
      // 0.004 x 4 x 0.7 x 120 = 1.344, up to 1.5.
      const trailer = rail({ tons: 120, cruise: 0, structure: { rating: "D", mods: ["trailer"] }, engine: { type: "maglev", rating: "D" } });
      expect(engineTons(trailer)).toBe(1.5);
      expect(errors(trailer).filter((m) => /Cruising MP/.test(m))).toEqual([]);
    }
    {
      // Steam at Tech Rating E is 2.8 on a rail unit (the table on p. 62)
      // 0.004 x 4 x 2.8 x 100 = 4.48, up to 4.5.
      expect(engineTons(rail({ tons: 100, cruise: 2, structure: { rating: "E", mods: [] }, engine: { type: "steam", rating: "E" } }))).toBe(4.5);
    }
    {
      // the External engine needs the external power pickup, which may not go with a MagLev engine
      expect(errors(rail({ tons: 50, cruise: 4, engine: { type: "external", rating: "C" } }))).toContain("An External engine draws its power through the rails and needs the External power pickup chassis modification.");
      expect(errors(rail({ tons: 50, cruise: 4, structure: { rating: "D", mods: ["external-power-pickup"] }, engine: { type: "maglev", rating: "D" } }))).toContain("The External power pickup may not be used with a MagLev engine.");
    }
  });
});

describe("rail chassis modifications, armor and slots", () => {
  it("holds rail chassis modifications, armor and slots", () => {
    {
      // rail takes the tractor, trailer, armored, amphibious and external power pickup modifications; environmental sealing needs Tech C
      const ids = modChoices(rail({ tons: 50 })).map((m) => m.id);
      expect(ids).toEqual(expect.arrayContaining(["tractor", "trailer", "armored", "amphibious", "external-power-pickup", "environmental-sealing", "omni"]) as string[]);
      expect(ids).not.toContain("off-road");
      expect(modChoices(newSvRecord({ id: "w", motive: "wheeled", tons: 20 })).map((m) => m.id)).not.toContain("external-power-pickup");
      expect(errors(rail({ tons: 50, structure: { rating: "B", mods: ["environmental-sealing"] } }))).toContain("This weight and these modifications need a Structural Tech Rating of at least C; the unit has B.");
    }
    {
      // armor comes from the Advanced Support Vehicle table (p. 69)
      expect(armorCell(4, "A", "rail")).toEqual({ kg: 80 });
      expect(armorCell(4, "A", "wheeled")).toBeUndefined();
      expect(armorCell(3, "A", "rail")).toEqual({ kg: 60 });
      expect(armorCell(5, "B", "rail")).toEqual({ kg: 63 });
      expect(armorCell(6, "A", "rail")).toEqual({ kg: 130, armoredOnly: true });
      expect(armorCell(9, "A", "rail")).toBeUndefined();
    }
    {
      // no armor takes slots, and armor of a Tech Rating above the chassis's is an error
      const r = rail({ tons: 100, structure: { rating: "D", mods: ["armored"] }, armor: { bar: 10, rating: "E", points: { f: 1, l: 1, r: 1, b: 1 } } });
      expect(armorSlots(r)).toBe(0);
      expect(errors(r)).toContain("The armor's Tech Rating (E) may not be above the chassis's (D) on a rail unit.");
    }
    {
      // a unit over 300 tons has 35 slots plus 1 for every 100 tons
      expect([baseSlots(rail({ tons: 300 })), baseSlots(rail({ tons: 450.5 }))]).toEqual([35, 39]);
    }
  });
});

describe("rail weight, cost, Battle Value and level", () => {
  it("sums rail weight, cost, Battle Value and level", () => {
    {
      // the Adelante's tractor adds up to its 600 tons with its quarters and cargo
      const t = { ...adelante(), mounts: [{ id: "q", equipmentId: "quarters-second-class-is", name: "Quarters", location: "body", qty: 5 }, { id: "c", equipmentId: "cargo-standard-is", name: "Cargo", location: "body", amount: 28 }] };
      expect(svTally(t, catalog).total).toBe(600);
    }
    {
      // the vehicle type multiplier is 1 + tons / 250, MagLev engines cost x2.5 and the pickup x1.1
      // Chassis 2,500 x 20 t; engine 5,000 x 2.5 t x 2.5; x1.25 for structural Tech D; x (1 + 100 / 250).
      const r = rail({ tons: 100, cruise: 4, engine: { type: "maglev", rating: "D" } });
      expect(svCost(r, catalog).total).toBe(142_187.5);
      const pickup = rail({ tons: 100, cruise: 4, structure: { rating: "D", mods: ["external-power-pickup"] }, engine: { type: "external", rating: "D" } });
      // Chassis 2,500 x 22 t x 1.1 (0.2 x 1.1 x 100 tons); engine 5,000 x 3 t (0.004 x 8 x 0.8 x 100 = 2.56, up to 3) x 1.
      expect(svCost(pickup, catalog).total).toBe((2500 * 22 * 1.1 + 5000 * 3) * 1.25 * 1.4);
    }
    {
      // Battle Value: a unit type modifier of 0.6, and the cruising MP for the offensive speed factor
      const r = rail({ tons: 100, cruise: 6, engine: { type: "fusion", rating: "D" } });
      const bv = svBv(r, catalog);
      expect(bv.lines.find((l) => l.label === "Unit type modifier")?.value).toBe(0.6);
      expect(bv.lines.find((l) => l.label === "Speed factor")?.value).toBe(speedFactor(6));
    }
    {
      // rail units are Advanced rules
      expect(motiveChoices({ rulesLevel: "standard", motive: "wheeled" }).map(([id]) => id)).not.toContain("rail");
      expect(motiveChoices({ rulesLevel: "advanced", motive: "wheeled" }).map(([id]) => id)).toContain("rail");
      expect(messages({ ...adelante(), rulesLevel: "standard" })).toContain("A Rail Support Vehicle needs Advanced rules.");
      expect(messages(adelante())).not.toContain("A Rail Support Vehicle needs Advanced rules.");
    }
    {
      // the Adelante's tractor and railcar are legal
      const t = { ...adelante(), mounts: [{ id: "q", equipmentId: "quarters-second-class-is", name: "Quarters", location: "body", qty: 5 }, { id: "c", equipmentId: "cargo-standard-is", name: "Cargo", location: "body", amount: 28 }] };
      expect(errors(t)).toEqual([]);
      expect(errors(railcar())).toEqual([]);
    }
  });
});
