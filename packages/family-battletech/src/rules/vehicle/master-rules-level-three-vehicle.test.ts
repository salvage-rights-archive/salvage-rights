// Maximum Tech, Revised (FanPro 35013) at Level Three, under Master Rules, Revised: the vehicle options of pp. 58, 65-71, 75, 84 and 88 (plan 9, task 8). Figures are audit A's, read against the page
// images (pp. 65-71 read again for this task). Everything is offered from Level Three on and to no current edition. Out of scope, listed in the notes: super-heavy tanks (p. 65), large naval vessels (pp. 65-66),
// trailers (pp. 69-70, a rig of several units) and structures (pp. 48-50).
import { beforeAll, describe, expect, it } from "vitest";
import { MAXIMUM_TECH_REVISED_LIST } from "../../data/equipment/maximum-tech";
import { listedLevel, MASTER_RULES_REVISED } from "../../data/rulesets";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import type { Finding } from "../checks";
import { armorChoices, engineChoices } from "./availability";
import { checkVehicle } from "./checks";
import { vehicleCost } from "./cost";
import { armorLocations, armorSlots, engineRating, engineSlots, engineWeight, itemFacts, mountLocations, newVehicleRecord, slotTally, vehicleTally, withDefaults } from "./vehicle";
import type { VehicleRecord } from "./vehicle";

const MR = "master-rules-revised";
const TW = "total-warfare";
const MAXIMUM = "Maximum Tech, Revised";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

type Fields = Partial<Omit<VehicleRecord, "mounts">> & { motive: VehicleRecord["motive"]; tons: number };
type Spec = [location: string, id: string, amount?: number];
function build(editionId: string, fields: Fields, mounts: Spec[] = [], level: VehicleRecord["rulesLevel"] = "experimental"): VehicleRecord {
  const base = newVehicleRecord({ id: "v", editionId, motive: fields.motive as "tracked", tons: fields.tons, year: editionId === MR ? null : 3060, rulesLevel: level });
  const mounted = mounts.map(([location, equipmentId, amount], i) => ({ id: `m${String(i)}`, equipmentId, name: equipmentId, location, ...(amount === undefined ? {} : { amount }) }));
  const record = { ...base, ...fields, mounts: mounted };
  for (const loc of armorLocations(record)) record.armor.points[loc] ??= 0;
  return record;
}
const three = (fields: Fields, mounts: Spec[] = [], level: VehicleRecord["rulesLevel"] = "experimental") => build(MR, fields, mounts, level);
const findings = (record: VehicleRecord): Finding[] => checkVehicle(record, catalog);
const errors = (record: VehicleRecord, check?: string) => findings(record).filter((f) => f.level === "error" && (check === undefined || f.check === check));
const line = (record: VehicleRecord, label: string) => vehicleTally(record, catalog).lines.find((l) => l.label === label)?.tons;
const cost = (record: VehicleRecord, label: string) => vehicleCost(record, catalog).lines.find((l) => l.label === label)?.cost;
const facts = (record: VehicleRecord, index = 0) => {
  const f = itemFacts(record.mounts[index]!, record, catalog);
  return { tons: f.tons, slots: f.slots };
};
const offered = (level: string, editionId = MR) => new Set(catalog.offered(editionId, { techBase: "inner-sphere", year: null, unit: "vehicle", level: level as "standard" }).map((r) => r.id));

describe("the vehicle options are Level Three rows of the edition's list, with the page that prints each", () => {
  const pages: [string, number][] = [
    ["additional-crew-is", 67], ["vtol-mast-mount-is", 67], ["bridgelayer-light-is", 67], ["bridgelayer-medium-is", 67], ["bridgelayer-heavy-is", 67], ["bulldozer-is", 67],
    ["minesweeper-is", 68], ["mash-core-unit-is", 68], ["mash-added-theater-is", 68], ["amphibious-equipment-is", 68], ["dune-buggy-equipment-is", 68],
    ["snowmobile-equipment-is", 69], ["coolant-system-is", 69], ["vehicle-jump-jets-is", 70], ["mobile-hq-is", 70], ["drone-carrier-package-is", 71],
    ["drone-remote-equipment-is", 71], ["drone-sensor-equipment-is", 71], ["vtol-jet-booster-is", 66],
  ];
  it("the vehicle options are Level Three rows of the edition's list, with the page that prints each", () => {
    // lists each at Level Three on its page
    {
      for (const [id, page] of pages) expect([id, listedLevel("equipment", id, MASTER_RULES_REVISED)]).toEqual([id, { level: "experimental", book: MAXIMUM, page }]);
    }
    // offers them to a vehicle at Level Three, not at Level Two, and to no current edition
    {
      const three3 = offered("experimental");
      const two = offered("standard");
      const current = offered("standard", TW);
      for (const [id] of pages) expect([id, three3.has(id), two.has(id)]).toEqual([id, true, false]);
      for (const [id] of pages.filter(([id]) => /equipment|crew|coolant-system|jump-jets|mobile-hq|drone|package/.test(id))) expect([id, current.has(id)]).toEqual([id, false]);
    }
    // keeps the bridgelayer off a 'Mech under the edition (it is a vehicle's here)
    {
      const mechs = new Set(catalog.offered(MR, { techBase: "inner-sphere", year: null, unit: "mech", level: "experimental" }).map((r) => r.id));
      expect(mechs.has("bridgelayer-light-is")).toBe(false);
    }
  });
});

describe("turrets (pp. 65-66)", () => {
  // Two medium lasers (1 t each) in the first turret: a tenth of 2 t is 0.2, up to the half ton: 0.5. The second turret holds an AC/5 (8 t): 0.8, up to the half ton: 1.
  const twin = () => three({ motive: "tracked", tons: 60, cruise: 3, turret: true, levelThree: { turrets: { second: true } } }, [["t", "medium-laser-is"], ["t", "medium-laser-is"], ["t2", "ac-5-is"]]);
  it("turrets (pp. 65-66)", () => {
    // weighs each turret a tenth of its own weapons, up to the half ton
    {
      expect(line(twin(), "Turret")).toBe(0.5);
      expect(line(twin(), "Second turret")).toBe(1);
    }
    // armors and structures the second turret as a location of its own, named
    {
      expect(armorLocations(twin())).toEqual(["f", "l", "r", "b", "t", "t2"]);
      expect(mountLocations(twin())).toContain("t2");
    }
    // prices each turret 5,000 a ton of the turret (p. 88)
    {
      // 5,000 x 0.5 = 2,500 for the first, 5,000 x 1 = 5,000 for the second.
      expect([cost(twin(), "Turret"), cost(twin(), "Second turret")]).toEqual([2_500, 5_000]);
    }
    // needs the first turret, and is for no VTOL
    {
      expect(errors(three({ motive: "tracked", tons: 60, cruise: 3, turret: false, levelThree: { turrets: { second: true } } }), "level-three").length).toBe(1);
      expect(errors(three({ motive: "vtol", tons: 20, cruise: 5, levelThree: { turrets: { second: true } } }), "level-three").length).toBe(1);
      expect(errors(twin(), "level-three")).toEqual([]);
    }
    // weighs a pair of sponsons a tenth of both contents, up to the half ton, at 4,000 a ton
    {
      expect(line(sponsons(), "Sponson turrets")).toBe(0.5);
      expect(cost(sponsons(), "Sponson turrets")).toBe(2_000);
    }
    // makes a sponson's weapons side weapons, not a location of their own: no armor or structure for them
    {
      expect(armorLocations(sponsons())).toEqual(["f", "l", "r", "b"]);
      expect(mountLocations(sponsons())).toEqual(expect.arrayContaining(["sl", "sr"]));
    }
    // allows sponsons to tracked, wheeled and VTOL vehicles alone, with equal contents each side
    {
      expect(errors(sponsons("tracked"), "level-three")).toEqual([]);
      expect(errors(sponsons("wheeled"), "level-three")).toEqual([]);
      expect(errors(sponsons("vtol"), "level-three")).toEqual([]);
      for (const motive of ["hover", "hydrofoil", "naval", "submarine"]) expect([motive, errors(sponsons(motive), "level-three").length]).toEqual([motive, 1]);
      // 3 t on the right against 2 t on the left: unequal.
      expect(errors(sponsons("tracked", [["sr", "medium-laser-is"], ["sr", "medium-laser-is"], ["sr", "machine-gun-is"]]), "level-three").length).toBe(1);
    }
    // gives a VTOL a chin turret of its own weight, armor and structure; no other vehicle has one
    {
      expect(armorLocations(chin())).toEqual(["f", "l", "r", "b", "rot", "ch"]);
      expect(line(chin(), "Chin turret")).toBe(0.5);
      expect(cost(chin(), "Chin turret")).toBe(2_500);
      expect(errors(chin(), "level-three")).toEqual([]);
      expect(errors(chin("tracked"), "level-three").length).toBe(1);
    }
    // changes nothing under a current edition: the same record has no extra locations there
    {
      const record = { ...build(TW, { motive: "tracked", tons: 60, cruise: 3, turret: true }), levelThree: { turrets: { second: true, sponsons: true } } } as VehicleRecord;
      expect(armorLocations(record)).toEqual(["f", "l", "r", "b", "t"]);
      expect(mountLocations(record)).toEqual(["f", "l", "r", "b", "t", "body"]);
    }
  });

  // Sponsons: one each side, tracked, wheeled and VTOL only. Two medium lasers each side: 4 t of contents, a tenth is 0.4, up to the half ton: 0.5, priced 4,000 a ton: 2,000.
  const sponsons = (motive = "tracked", right: Spec[] = [["sr", "medium-laser-is"], ["sr", "medium-laser-is"]]) =>
    three({ motive, tons: 40, cruise: 4, levelThree: { turrets: { sponsons: true } } }, [["sl", "medium-laser-is"], ["sl", "medium-laser-is"], ...right]);

  // The chin turret (p. 66): a VTOL's single turret under the cockpit, with the usual turret rules: its own armor and structure, a tenth of its weapons: 2 t is 0.2, up to 0.5.
  const chin = (motive = "vtol") => three({ motive, tons: 20, cruise: 5, levelThree: { turrets: { chin: true } } }, [["ch", "medium-laser-is"], ["ch", "medium-laser-is"]]);
});

describe("VTOL rotors and boosters (pp. 66-67)", () => {
  const rotor = (levelThree: VehicleRecord["levelThree"], motive = "vtol") => three({ motive, tons: 20, cruise: 5, levelThree }, [["body", "medium-laser-is"]]);
  it("VTOL rotors and boosters (pp. 66-67)", () => {
    // allows dual and co-axial rotors to a VTOL, without changing its weight
    {
      const plain = line(rotor(undefined), "Weapons and equipment");
      for (const rotors of ["dual", "co-axial"] as const) {
        expect(errors(rotor({ rotors }), "level-three")).toEqual([]);
        expect(vehicleTally(rotor({ rotors }), catalog).total).toBe(vehicleTally(rotor(undefined), catalog).total);
      }
      expect(plain).toBe(1);
      expect(errors(rotor({ rotors: "dual" }, "tracked"), "level-three").length).toBe(1);
    }
    // weighs the jet booster as a supercharger, a tenth of the engine up to the half ton, and prices it at the rating x 10,000
    {
      // A 20-ton VTOL at Cruising 10: rating 200 less the suspension factor 95 = 105, 3.5 t on the table, x 1.5 shielding = 5.25, up to the half ton: 5.5 t of engine; a tenth is 0.55, up to the half ton: 1. Price 105 x 10,000.
      const vtol = three({ motive: "vtol", tons: 20, cruise: 10 }, [["b", "vtol-jet-booster-is"]]);
      expect(engineRating(vtol)).toBe(105);
      expect(engineWeight(vtol)).toBe(5.5);
      expect(facts(vtol).tons).toBe(1);
      expect(cost(vtol, "VTOL Jet Booster")).toBe(1_050_000);
      expect(errors(three({ motive: "tracked", tons: 20, cruise: 5 }, [["b", "vtol-jet-booster-is"]]), "level-three").length).toBe(1);
    }
    // weighs a supercharger the same, and bars it from a VTOL and a naval vessel (p. 84)
    {
      const tank = three({ motive: "tracked", tons: 20, cruise: 5 }, [["b", "supercharger-is"]]);
      // 20 tons at Cruising 5: rating 100, 3.0 t on the table, x 1.5 = 4.5 t of engine; a tenth is 0.45, up to the half ton: 0.5.
      expect(facts(tank).tons).toBe(0.5);
      for (const motive of ["vtol", "hydrofoil", "naval", "submarine"]) expect([motive, errors(three({ motive, tons: 20, cruise: 5 }, [["b", "supercharger-is"]]), "level-three").length]).toEqual([motive, 1]);
      expect(errors(tank, "level-three")).toEqual([]);
    }
  });
});

describe("special vehicle additions (pp. 67-71): weight, items and price", () => {
  // A 60-ton tracked vehicle: structure 6 t. Each row is one item unless it says otherwise.
  const tank = (id: string, amount?: number, location = "body") => three({ motive: "tracked", tons: 60, cruise: 3 }, [(amount === undefined ? [location, id] : [location, id, amount]) as Spec]);
  const rows: [id: string, tons: number, slots: number, price: number, amount?: number][] = [
    ["additional-crew-is", 0.5, 1, 5_000],
    ["bridgelayer-light-is", 1, 1, 40_000],
    ["bridgelayer-medium-is", 2, 1, 75_000],
    ["bridgelayer-heavy-is", 6, 1, 100_000],
    ["bulldozer-is", 2, 1, 50_000],
    ["minesweeper-is", 3, 1, 40_000],
    ["mash-core-unit-is", 3.5, 1, 35_000],
    ["mash-added-theater-is", 1, 1, 10_000],
    // Amphibious: a tenth of the 6 t of structure is 0.6, up to the half ton: 1 t, at 10,000 a ton.
    ["amphibious-equipment-is", 1, 1, 10_000],
    // Dune buggy tons squared x 10 = 36,000; snowmobile x 1 = 3,600. The book prints no weight for either.
    ["dune-buggy-equipment-is", 0, 1, 36_000],
    ["snowmobile-equipment-is", 0, 1, 3_600],
    // Coolant system: 9 t, two items, 10,000 a ton.
    ["coolant-system-is", 9, 2, 90_000],
    // Mast mount (the catalog row of Tactical Operations, whose item count of none the book does not change): half a ton, 50,000 (p. 88).
    ["vtol-mast-mount-is", 0.5, 0, 50_000],
    // Mobile HQ of 4 t of gear at 10,000 a ton; the whole package is one item whatever its size.
    ["mobile-hq-is", 4, 1, 40_000, 4],
    // Drones: the carrier's sensor package is 2 t and half a ton for each of 3 drones = 3.5 t. A drone's remote equipment is a tenth of its 60 t, 6 t; its sensors 1 t chosen; each 10,000 a ton.
    ["drone-carrier-package-is", 3.5, 1, 35_000, 3],
    ["drone-remote-equipment-is", 6, 1, 60_000],
    ["drone-sensor-equipment-is", 1, 1, 10_000, 1],
    // Vehicle jump jets weigh as a 'Mech's: a 60-ton unit's jet is 1 t, so 2 jets are 2 t; the whole system is one item. The book prints no price for a vehicle's.
    ["vehicle-jump-jets-is", 2, 1, 0, 2],
  ];
  it("special vehicle additions (pp. 67-71): weight, items and price", () => {
    // weighs, counts and prices each as the book prints
    {
      for (const [id, tons, slots, price, amount] of rows) {
        const record = tank(id, amount);
        expect([id, facts(record)]).toEqual([id, { tons, slots }]);
        const row = catalog.rowFor(id, MR)!;
        const priced = vehicleCost(record, catalog);
        const found = priced.lines.find((l) => l.label === row.name);
        if (price === 0) expect([id, priced.unpriced.some((u) => u.name === row.name)]).toEqual([id, true]);
        else expect([id, found?.cost]).toEqual([id, price]);
      }
    }
    // counts a mobile HQ's Initiative: 3 to 6 tons is +1, 7 or more +2
    {
      const hq = (tons: number) => tank("mobile-hq-is", tons, "b");
      expect([2.5, 3, 6, 6.5, 7, 12].map((t) => [t, vehicleMobileHq(hq(t))])).toEqual([[2.5, 0], [3, 1], [6, 1], [6.5, 1], [7, 2], [12, 2]]);
    }
    // takes a vehicle's slots: the coolant system is two of the unit's items
    {
      const record = tank("coolant-system-is");
      expect(slotTally(record, catalog).used).toBe(2);
    }
  });
});

describe("where the additions go (p. 67): one item in a named location", () => {
  const vehicle = (motive: string, mounts: Spec[], extra: Partial<Fields> = {}) => three({ motive, tons: 60, cruise: 3, ...extra }, mounts);
  it("where the additions go (p. 67): one item in a named location", () => {
    // puts each where the book names, and nowhere else
    {
      expect(errors(vehicle("tracked", [["f", "bulldozer-is"]]), "level-three")).toEqual([]);
      expect(errors(vehicle("tracked", [["b", "bulldozer-is"]]), "level-three").length).toBe(1);
      expect(errors(vehicle("tracked", [["b", "mash-core-unit-is"]]), "level-three")).toEqual([]);
      expect(errors(vehicle("tracked", [["f", "mash-core-unit-is"]]), "level-three").length).toBe(1);
      expect(errors(vehicle("tracked", [["motive", "amphibious-equipment-is"]]), "level-three")).toEqual([]);
      expect(errors(vehicle("tracked", [["l", "vehicle-jump-jets-is", 2]]), "level-three")).toEqual([]);
      expect(errors(vehicle("tracked", [["b", "vehicle-jump-jets-is", 2]]), "level-three").length).toBe(1);
    }
    // lets a location hold one such item
    {
      expect(errors(vehicle("tracked", [["f", "bulldozer-is"], ["f", "minesweeper-is"]]), "level-three").length).toBe(1);
      expect(errors(vehicle("tracked", [["f", "bulldozer-is"], ["b", "mash-core-unit-is"]]), "level-three")).toEqual([]);
    }
    // treats the bridgelayer as top-mounted: no turret with it, sponsons allowed
    {
      expect(errors(vehicle("tracked", [["f", "bridgelayer-light-is"]]), "level-three")).toEqual([]);
      expect(errors(vehicle("tracked", [["f", "bridgelayer-light-is"]], { turret: true }), "level-three").length).toBe(1);
      expect(errors(vehicle("tracked", [["f", "bridgelayer-light-is"]], { levelThree: { turrets: { sponsons: true } } }), "level-three")).toEqual([]);
    }
    // keeps top-mounted and motive items from a VTOL, and each item to the vehicles it is for
    {
      expect(errors(vehicle("vtol", [["f", "bridgelayer-light-is"]], { cruise: 5, tons: 20 }), "level-three").length).toBe(1);
      expect(errors(vehicle("vtol", [["motive", "amphibious-equipment-is"]], { cruise: 5, tons: 20 }), "level-three").length).toBe(1);
      expect(errors(vehicle("hover", [["f", "bulldozer-is"]]), "level-three").length).toBe(1);
      expect(errors(vehicle("vtol", [["b", "mash-core-unit-is"]], { cruise: 5, tons: 20 }), "level-three").length).toBe(1);
      expect(errors(vehicle("tracked", [["motive", "dune-buggy-equipment-is"]]), "level-three").length).toBe(1);
      expect(errors(vehicle("wheeled", [["motive", "dune-buggy-equipment-is"]]), "level-three")).toEqual([]);
      expect(errors(vehicle("tracked", [["motive", "snowmobile-equipment-is"]]), "level-three")).toEqual([]);
      expect(errors(vehicle("vtol", [["body", "vtol-mast-mount-is"]], { cruise: 5, tons: 20 }), "level-three")).toEqual([]);
      expect(errors(vehicle("tracked", [["body", "vtol-mast-mount-is"]]), "level-three").length).toBe(1);
      // The mast carries sensors above the rotor, and never a weapon.
      const vtol = (id: string, mast: boolean) => errors(build("total-warfare", { motive: "vtol", tons: 20, cruise: 5 }, [["rot", id], ...(mast ? [["body", "vtol-mast-mount-is"] as [string, string]] : [])])).filter((f) => JSON.stringify(f).includes("rotor carries"));
      expect(vtol("tag-is", true)).toEqual([]);
      expect(vtol("tag-is", false).length).toBe(1);
      expect(vtol("machine-gun-is", true).length).toBe(1);
    }
    // bars vehicle jump jets from naval and VTOL vehicles, and from one with sponsons
    {
      expect(errors(vehicle("hover", [["l", "vehicle-jump-jets-is", 2]]), "level-three")).toEqual([]);
      expect(errors(vehicle("vtol", [["l", "vehicle-jump-jets-is", 2]], { cruise: 5, tons: 20 }), "level-three").length).toBe(1);
      expect(errors(vehicle("tracked", [["l", "vehicle-jump-jets-is", 2]], { levelThree: { turrets: { sponsons: true } } }), "level-three").length).toBeGreaterThan(0);
    }
    // asks a drone for its half ton of sensors
    {
      expect(errors(vehicle("tracked", [["body", "drone-remote-equipment-is"]]), "level-three").length).toBe(1);
      expect(errors(vehicle("tracked", [["body", "drone-remote-equipment-is"], ["body", "drone-sensor-equipment-is", 0.5]]), "level-three")).toEqual([]);
    }
    // says a Level Two vehicle needs Level Three for the item, citing Maximum Tech
    {
      const two = three({ motive: "tracked", tons: 60, cruise: 3 }, [["f", "bulldozer-is"]], "standard");
      const level = findings(two).filter((f) => f.check === "level-three" && /Level Three/.test(f.message));
      expect(level.length).toBe(1);
      expect(level[0]?.cite).toEqual({ book: MAXIMUM, page: 67 });
    }
  });
});

describe("engines and armor of the Combined Tables (pp. 58, 75)", () => {
  it("engines and armor of the Combined Tables (pp. 58, 75)", () => {
    // offers the Level Three engines at Level Three only, with the vehicle items the Combined Engines Table prints
    {
      const at = (level: VehicleRecord["rulesLevel"]) => new Set(engineChoices(three({ motive: "tracked", tons: 60, cruise: 3 }, [], level)).map(([id]) => id));
      for (const id of ["large", "large-xl", "large-xxl", "xxl", "large-ice"]) expect([id, at("experimental").has(id), at("standard").has(id)]).toEqual([id, true, false]);
      expect(at("experimental").has("compact")).toBe(false);
      const slots = (type: string) => engineSlots({ editionId: MR, engine: { type } } as VehicleRecord);
      expect(["large", "large-xl", "large-xxl", "xxl", "large-ice"].map(slots)).toEqual([1, 3, 5, 4, 1]);
      expect(["xl", "xl-clan", "xxl-clan", "large-xl-clan", "large-xxl-clan"].map(slots)).toEqual([2, 1, 2, 2, 3]);
    }
    // rates and weighs a large engine: 90 tons at Cruising 5 is 450, 133.5 t on the table, 200.5 t shielded; one item
    {
      const big = three({ motive: "tracked", tons: 90, cruise: 5, engine: { type: "large" } });
      expect(engineRating(big)).toBe(450);
      expect(engineWeight(big)).toBe(200.5);
      expect(errors(big, "engine")).toEqual([]);
      // The Large Large XL engine is half of it, 133.5 x 1.5 x 0.5 = 100.125, up to the half ton: 100.5.
      expect(engineWeight({ ...big, engine: { type: "large-xl" } })).toBe(100.5);
      // A standard engine goes no higher than 400.
      expect(errors({ ...big, engine: { type: "standard" } }, "engine").length).toBeGreaterThan(0);
      // A large engine is built at a rating above 400.
      expect(errors(three({ motive: "tracked", tons: 60, cruise: 3, engine: { type: "large" } }), "engine").length).toBe(1);
    }
    // offers the Combined Armor Table's types, none hardened, with their vehicle items
    {
      const at = (level: VehicleRecord["rulesLevel"]) => new Set(armorChoices(three({ motive: "tracked", tons: 60, cruise: 3 }, [], level)).map(([id]) => id));
      for (const id of ["light-ferro-fibrous", "heavy-ferro-fibrous", "laser-reflective", "reactive"]) expect([id, at("experimental").has(id), at("standard").has(id)]).toEqual([id, true, false]);
      expect(at("experimental").has("hardened")).toBe(false);
      const slots = (type: string) => armorSlots({ armor: { type } } as VehicleRecord);
      expect(["light-ferro-fibrous", "heavy-ferro-fibrous", "laser-reflective", "reactive", "reactive-clan", "laser-reflective-clan"].map(slots)).toEqual([1, 3, 1, 2, 1, 1]);
      // Heavy ferro-fibrous is 25,000 a ton: 2 t cost 50,000.
      const armored = three({ motive: "tracked", tons: 60, cruise: 3, armor: { type: "heavy-ferro-fibrous", tons: 2, points: { f: 10 } } });
      expect(cost(armored, "Armor")).toBe(50_000);
      expect(errors(armored, "armor")).toEqual([]);
      expect(errors({ ...armored, armor: { ...armored.armor, type: "hardened" } }, "armor").length).toBeGreaterThan(0);
    }
  });
});

describe("the weapons and equipment of the Level Three tables on a vehicle", () => {
  // Neither table prints a vehicle item count (audit A, open point 1), so each counts as one item, as the Master Rules book counts every weapon and piece of special equipment (p. 126): our reading.
  it("count one item each, whatever the 'Mech table's slots", () => {
    const base = three({ motive: "tracked", tons: 100, cruise: 3 });
    const exceptions = new Set(["coolant-system-is", "coolant-system-clan"]);
    const found = MAXIMUM_TECH_REVISED_LIST.map(([id]) => catalog.rowFor(id, MR)).filter((row) => row !== undefined && row.kind !== "ammunition" && !exceptions.has(row.id) && (row.units ?? ["mech"]).includes("vehicle"));
    expect(found.length).toBeGreaterThan(20);
    for (const row of found) {
      const f = itemFacts({ id: "x", equipmentId: row!.id, name: row!.name, location: "body" }, base, catalog);
      expect([row!.id, f.slots]).toEqual([row!.id, row!.id.startsWith("vtol-mast") ? 0 : 1]);
    }
  });
});

describe("the record keeps its Level Three choices", () => {
  it("reads and writes levelThree through withDefaults, keeping what it does not know", () => {
    const record = three({ motive: "vtol", tons: 20, cruise: 5, levelThree: { turrets: { chin: true }, rotors: "dual" } });
    const back = withDefaults(JSON.parse(JSON.stringify(record)));
    expect(back?.levelThree).toEqual({ turrets: { chin: true }, rotors: "dual" });
    expect(withDefaults({ ...record, levelThree: "junk" })?.levelThree).toBeUndefined();
  });
});

function vehicleMobileHq(record: VehicleRecord): number {
  const found = findings(record).find((f) => f.check === "level-three" && f.level === "note" && /Initiative/.test(f.message));
  const match = found === undefined ? null : /\+(\d) Initiative/.exec(found.message);
  return match === null ? 0 : Number(match[1]);
}
