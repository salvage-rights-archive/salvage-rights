// The C-bill cost of a combat vehicle built under BattleTech Master Rules, Revised Edition (FanPro 35000): the Vehicle Costs Table and Cost Multipliers (printed p. 150) and the Weapon
// and Equipment Prices (p. 151). Every formula equals the current books' (audit C 1.2), so the totals are the same; what the edition changes is the page each line cites, the parts and
// items it prices (what the book lacks is unpriced, never borrowed from TechManual), and the OmniVehicle factor, which p. 150 does not print.
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { vehicleCost } from "./cost";
import { newVehicleRecord } from "./vehicle";
import type { VehicleRecord } from "./vehicle";

const MR = "master-rules-revised";
const TW = "total-warfare";
const BOOK = "BattleTech Master Rules, Revised Edition";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

type Fields = Partial<Omit<VehicleRecord, "mounts">> & { motive: VehicleRecord["motive"]; tons: number };
function build(editionId: string, fields: Fields, mounts: [string, string, number?][] = []): VehicleRecord {
  const base = newVehicleRecord({ id: "v", editionId, motive: fields.motive as "tracked", tons: fields.tons, year: editionId === MR ? null : 3060, rulesLevel: "standard" });
  const mounted = mounts.map(([location, equipmentId, amount], i) => ({ id: `m${String(i)}`, equipmentId, name: equipmentId, location, ...(amount === undefined ? {} : { amount }) }));
  return { ...base, ...fields, mounts: mounted };
}
const lines = (record: VehicleRecord): Record<string, number> => vehicleCost(record, catalog).lines.reduce<Record<string, number>>((all, l) => ({ ...all, [l.label]: (all[l.label] ?? 0) + l.cost }), {});

describe("a fusion tank priced from the book's table (p. 150) and price list (p. 151)", () => {
  // 40-ton tracked, Cruising 3: engine rating 40 x 3 = 120 (tracked has no suspension factor). Two large lasers in a turret; 16 heat sinks; 11 tons of standard armor.
  //   Structure       40 / 10 = 4.0 tons                       10,000 x 4.0                       =    40,000
  //   Controls        5% of 40 = 2.0 tons                      10,000 x 2.0                       =    20,000
  //   Engine          standard fusion                          (5,000 x 120 x 40) / 75            =   320,000
  //   Heat sinks      2,000 each over 10 with a fusion engine  (16 - 10) x 2,000                  =    12,000
  //   Armor           standard                                 10,000 x 11                        =   110,000
  //   Turret          a tenth of the weapons in it: 10 x 0.1 = 1.0 ton    5,000 x 1.0             =     5,000
  //   Weapons         large laser 100,000 x 2                                                     =   200,000
  //   Total of the lines                                                                          =   707,000
  //   Multiplier      tracked: 1 + (40 / 100) = 1.4                                               =   989,800
  const tank = (editionId: string, patch: Partial<VehicleRecord> = {}) =>
    build(editionId, { motive: "tracked", tons: 40, cruise: 3, turret: true, heatSinks: { count: 16 }, armor: { type: "standard", tons: 11, points: {} }, ...patch }, [["t", "large-laser-is"], ["t", "large-laser-is"]]);
  it("a fusion tank priced from the book's table (p. 150) and price list (p. 151)", () => {
    // adds the lines the page prints and multiplies by the type's multiplier
    {
      const cost = vehicleCost(tank(MR), catalog);
      expect(lines(tank(MR))).toEqual({ "Internal structure": 40_000, "Control systems": 20_000, Engine: 320_000, "Heat sinks": 12_000, Armor: 110_000, Turret: 5_000, "Large Laser": 200_000, "Final cost multiplier": 0 });
      expect(cost.multiplier).toBe(1.4);
      expect(cost.total).toBe(989_800);
      expect(cost.unpriced).toEqual([]);
    }
    // cites the book's vehicle table for the structure, engine, heat sinks, armor and turret, its price list for the weapons, and its multipliers
    {
      const cited = Object.fromEntries(vehicleCost(tank(MR), catalog).lines.map((l) => [l.label, l.cite]));
      for (const label of ["Internal structure", "Control systems", "Engine", "Heat sinks", "Armor", "Turret", "Final cost multiplier"]) expect(cited[label], label).toEqual({ book: BOOK, page: 150 });
      expect(cited["Large Laser"]).toEqual({ book: BOOK, page: 151 });
    }
    // gives the same total under Total Warfare, whose formulas are equal, and cites TechManual there
    {
      const current = vehicleCost(tank(TW), catalog);
      expect(current.total).toBe(989_800);
      expect(current.lines.find((l) => l.label === "Engine")?.cite).toEqual({ book: "TechManual", page: 279 });
      expect(current.lines.find((l) => l.label === "Final cost multiplier")?.cite).toEqual({ book: "TechManual", page: 285 });
    }
  });
});

describe("an ICE vehicle with power amplifiers and a VTOL with rotors", () => {
  it("an ICE vehicle with power amplifiers and a VTOL with rotors", () => {
    // prices the ICE engine at 1,250 a rating point and every heat sink, and the amplifiers at 20,000 a ton
    {
      // 20-ton tracked, Cruising 3: rating 60. A medium laser (heat 3) and a small laser (heat 1): 4 heat sinks, all paid for with an ICE engine. Amplifiers: 10% of 1.5 tons = 0.15 -> 0.2.
      //   Structure 2.0 t x 10,000 = 20,000; controls 1.0 t x 10,000 = 10,000; engine (1,250 x 60 x 20) / 75 = 20,000; heat sinks 4 x 2,000 = 8,000;
      //   armor 8 t x 10,000 = 80,000; amplifiers 0.2 x 20,000 = 4,000; medium laser 40,000 + small laser 11,250 = 51,250.
      //   Lines 193,250; tracked 1 + (20 / 100) = 1.2 -> 231,900.
      const ice = build(MR, { motive: "tracked", tons: 20, cruise: 3, engine: { type: "ice" }, heatSinks: { count: 4 }, armor: { type: "standard", tons: 8, points: {} } }, [["f", "medium-laser-is"], ["f", "small-laser-is"]]);
      expect(lines(ice)).toEqual({ "Internal structure": 20_000, "Control systems": 10_000, Engine: 20_000, "Heat sinks": 8_000, Armor: 80_000, "Power amplifiers": 4_000, "Medium Laser": 40_000, "Small Laser": 11_250, "Final cost multiplier": 0 });
      expect(vehicleCost(ice, catalog).total).toBe(231_900);
    }
    // prices a VTOL's rotors at 40,000 a ton and multiplies by 1 + tons / 30, rounding up to the cent
    {
      // 20-ton VTOL, Cruising 6: rating 20 x 6 - 95 = 25. Structure 2.0 t = 20,000; controls 1.0 t = 10,000; engine (5,000 x 25 x 20) / 75 = 33,333.33...; rotors 2.0 t x 40,000 = 80,000;
      // armor 3 t = 30,000; a machine gun 5,000. Lines 178,333.33...; x (1 + 20 / 30) = 5/3 -> 297,222.22... rounded up to 297,222.23.
      const vtol = build(MR, { motive: "vtol", tons: 20, cruise: 6, armor: { type: "standard", tons: 3, points: {} } }, [["f", "machine-gun-is"]]);
      expect(lines(vtol)["Rotors"]).toBe(80_000);
      expect(lines(vtol)["Engine"]).toBeCloseTo(33_333.333, 2);
      expect(vehicleCost(vtol, catalog).total).toBe(297_222.23);
    }
    // uses each type's own multiplier from the book (p. 150)
    {
      const multiplier = (motive: string) => vehicleCost(build(MR, { motive, tons: 30, cruise: 3 }), catalog).multiplier;
      // 30 tons: tracked 1 + 30/100, wheeled 1 + 30/200, hover 1 + 30/50, VTOL 1 + 30/30, displacement hull 1 + 30/200, hydrofoil 1 + 30/75, submarine 1 + 30/50.
      expect(["tracked", "wheeled", "hover", "vtol", "naval", "hydrofoil", "submarine"].map(multiplier)).toEqual([1.3, 1.15, 1.6, 2, 1.15, 1.4, 1.6]);
    }
    // prices lift and diving equipment at 20,000 a ton
    {
      // A 25-ton hovercraft: lift equipment 10% = 2.5 t x 20,000 = 50,000. A 100-ton submarine: diving equipment 10 t x 20,000 = 200,000.
      expect(lines(build(MR, { motive: "hover", tons: 25, cruise: 10 }))["Lift equipment"]).toBe(50_000);
      expect(lines(build(MR, { motive: "submarine", tons: 100, cruise: 3 }))["Dive equipment"]).toBe(200_000);
    }
  });
});

describe("what the book prices differently from a current book, or not at all", () => {
  it("what the book prices differently from a current book, or not at all", () => {
    // has no OmniVehicle factor: p. 150 prints none, where the current books multiply by 1.25
    {
      const record = (editionId: string) => ({ ...build(editionId, { motive: "tracked", tons: 40, cruise: 3, armor: { type: "standard", tons: 5, points: {} } }), omni: {} });
      // Lines: structure 40,000 + controls 20,000 + engine 320,000 + armor 50,000 = 430,000; x 1.4 = 602,000 under the book; x 1.25 x 1.4 = 752,500 under Total Warfare.
      expect(vehicleCost(record(MR), catalog).total).toBe(602_000);
      expect(vehicleCost(record(MR), catalog).multiplier).toBe(1.4);
      expect(vehicleCost(record(TW), catalog).total).toBe(752_500);
    }
    // prices the ammunition carried at the list's price a ton, since the list's weapon price is unloaded (p. 151)
    {
      // The list's "Cost (unloaded)" column is the weapon alone and its "Ammo Cost (per ton)" column the rounds: an AC/5 is 125,000 and a ton of its ammunition 4,500; a half-ton bin costs half.
      const armed = build(MR, { motive: "tracked", tons: 30, cruise: 3 }, [["f", "ac-5-is"], ["body", "ammo-ac-5-is", 1], ["f", "machine-gun-is"], ["body", "ammo-machine-gun-is", 0.5]]);
      const found = vehicleCost(armed, catalog);
      expect(found.unpriced).toEqual([]);
      expect([lines(armed)["Autocannon/5"], lines(armed)["Autocannon/5 Ammo"], lines(armed)["Machine Gun"], lines(armed)["Machine Gun Ammo"]]).toEqual([125_000, 4_500, 5_000, 500]);
      expect(found.lines.find((l) => l.label === "Autocannon/5 Ammo")).toMatchObject({ how: "4,500 x 1 t", cite: { book: BOOK, page: 151 } });
      // The current books price none of it for a unit's cost (TechManual p. 282): the same vehicle under Total Warfare names it unpriced, as it did.
      expect(vehicleCost({ ...armed, editionId: TW }, catalog).unpriced.map((u) => u.name)).toEqual(["Autocannon/5 Ammo", "Machine Gun Ammo"]);
    }
    // prices a special munition as the multiple of the standard round the list gives, of the weapon it is fired from
    {
      // Thunder LRM rounds are 2 x normal: a ton of LRM-10 rounds is 30,000, so a ton of Thunder is 60,000. With no LRM on the unit the round's weapon is not known.
      const thunder = (weapons: [string, string][]) => build(MR, { motive: "tracked", tons: 30, cruise: 3 }, [...weapons, ["body", "ammo-thunder-is", 1]]);
      expect(lines(thunder([["f", "lrm-10-is"]]))["Thunder LRM Ammo"]).toBe(60_000);
      const none = vehicleCost(thunder([["f", "srm-4-is"]]), catalog);
      expect(none.unpriced.map((u) => u.name)).toEqual(["Thunder LRM Ammo"]);
      expect(none.lines.map((l) => l.label)).not.toContain("Thunder LRM Ammo");
    }
    // works the Saladin Assault Hover Tank to the cost Maximum Tech, Revised prints, 911,625 (p. 97)
    {
      // 35-ton hover, Cruising 8: ICE rating 105 (35 x 8 - 175 = 105). Armor 32 points = 2 tons; an AC/20 in front with 3 tons of ammunition.
      //   Structure 3.5 t x 10,000 = 35,000; controls 2.0 t x 10,000 = 20,000; lift 3.5 t x 20,000 = 70,000; engine (1,250 x 105 x 35) / 75 = 61,250; armor 2 t x 10,000 = 20,000;
      //   AC/20 300,000; its ammunition 3 t x 10,000 = 30,000. Lines 536,250; hover 1 + (35 / 50) = 1.7 -> 911,625.
      const saladin = build(MR, { motive: "hover", tons: 35, cruise: 8, engine: { type: "ice" }, heatSinks: { count: 0 }, armor: { type: "standard", tons: 2, points: { f: 17, l: 5, r: 5, b: 5 } } }, [["f", "ac-20-is"], ["f", "ammo-ac-20-is", 3]]);
      expect(vehicleCost(saladin, catalog).total).toBe(911_625);
    }
    // prices the Long Tom at 450,000, a figure only this book prints (p. 151)
    {
      expect(lines(build(MR, { motive: "tracked", tons: 100, cruise: 3 }, [["f", "long-tom-artillery-is"]]))["Long Tom Artillery"]).toBe(450_000);
    }
    // leaves a part the book lacks unpriced and names it, never pricing it at a TechManual figure
    {
      const compact = vehicleCost(build(MR, { motive: "tracked", tons: 20, cruise: 3, engine: { type: "compact" } }), catalog);
      expect(compact.unpriced).toEqual([{ name: "the engine", why: `${BOOK} does not list it` }]);
      expect(compact.lines.map((l) => l.label)).not.toContain("Engine");
      const light = vehicleCost(build(MR, { motive: "tracked", tons: 20, cruise: 3, armor: { type: "light-ferro-fibrous", tons: 2, points: {} } }), catalog);
      expect(light.unpriced).toEqual([{ name: "light-ferro-fibrous armor", why: `${BOOK} does not list it` }]);
      // Under Total Warfare both are priced.
      expect(vehicleCost(build(TW, { motive: "tracked", tons: 20, cruise: 3, engine: { type: "compact" } }), catalog).unpriced).toEqual([]);
      expect(vehicleCost(build(TW, { motive: "tracked", tons: 20, cruise: 3, armor: { type: "light-ferro-fibrous", tons: 2, points: {} } }), catalog).unpriced).toEqual([]);
    }
    // leaves an item the book does not list unpriced, and cargo space, which its price list does not print
    {
      const later = vehicleCost(build(MR, { motive: "tracked", tons: 30, cruise: 3 }, [["f", "light-ppc-is"], ["body", "armored-motive-system-is"], ["body", "cargo-standard-is", 2]]), catalog);
      expect(later.unpriced.map((u) => [u.name, u.why])).toEqual([
        ["Light PPC", `${BOOK} does not list it`],
        ["Armored Motive System", `${BOOK} does not list it`],
        ["Cargo, Standard", `${BOOK} prints no price for it`],
      ]);
      // Total Warfare prices all three (cargo at nothing).
      expect(vehicleCost(build(TW, { motive: "tracked", tons: 30, cruise: 3, year: 3075 }, [["f", "light-ppc-is"], ["body", "cargo-standard-is", 2]]), catalog).unpriced).toEqual([]);
    }
    // prices a Clan vehicle's Clan engine and armor from the same rows as an Inner Sphere one (the book's single table)
    {
      // 20-ton Clan tracked, Cruising 5: rating 100, XL (Clan): (20,000 x 100 x 20) / 75 = 533,333.33...; ferro-fibrous (Clan) 2 t x 20,000 = 40,000.
      const clan = build(MR, { motive: "tracked", tons: 20, cruise: 5, techBase: "clan", engine: { type: "xl-clan" }, armor: { type: "ferro-fibrous-clan", tons: 2, points: {} } });
      expect(lines(clan)["Engine"]).toBeCloseTo(533_333.333, 2);
      expect(lines(clan)["Armor"]).toBe(40_000);
    }
  });
});
