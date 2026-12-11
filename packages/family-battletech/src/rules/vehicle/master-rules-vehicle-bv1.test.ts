// Battle Value 1 of a combat vehicle under Master Rules, Revised (BattleTech Master Rules, Revised Edition, FanPro 35000): "Calculating Conventional Vehicle BV" (printed pp. 154-155), the Defensive
// Movement Factor and Speed Factor tables (p. 153), the Vehicle Type Modifiers Table (p. 154), the weapon and equipment tables (pp. 156-158) and the skill multipliers (p. 158). Every figure is worked by hand
// in a comment. The vehicles are stat blocks of the Technical Readout 3039 (Catalyst 35121, in the library's technical-readouts folder), and each is held to the Battle Value Maximum Tech, Revised prints for
// it in its Vehicle Table (printed pp. 95-98); the comparison of 46 such vehicles is in .superpowers/master-rules-bv1-vehicle-sweep.md.
import { beforeAll, describe, expect, it } from "vitest";
import { bvLabel } from "../../data/editions";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { speedFactor1 } from "../bv1";
import { vehicleBv } from "./bv";
import { vehicleBattleValue } from "./battle-value";
import { vehicleBattleValue1, vehicleSpeedMP } from "./bv1";
import { newVehicleRecord } from "./vehicle";
import type { VehicleRecord } from "./vehicle";

const MR = "master-rules-revised";
const TW = "total-warfare";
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
const under = (fields: Fields, mounts: [string, string, number?][] = []) => build(MR, fields, mounts);
const line = (record: VehicleRecord, label: string) => vehicleBattleValue1(record, catalog).lines.find((l) => l.label === label)?.value;

// The Von Luckner Heavy Tank VNL-K65N (Technical Readout 3039 p. 85 of the PDF's index 86): 75 tons, tracked, Cruising 3 (flank 5), armor 176 (front 41, sides 30 and 30, rear 30, turret 45), a turret with an
// AC/20 (3 tons of ammunition), two SRM 6 (1 ton) and an SRM 4 (1 ton) and a machine gun (half a ton of ammunition); an LRM 10 (1 ton of ammunition) in the rear; a flamer in the front. Maximum Tech, Revised: 663.
//   Defensive: armor factor 176; structure 75 / 10 = 7.5 -> 8 in each of 5 locations (4 and the turret) = 40, / 2 = 20; defensive equipment 0.  (176 + 20) x 0.8 (tracked) = 156.8.
//             Flank 5 hexes is Target Movement Modifier +2 (p. 33), Defensive Movement Factor 1.2 (p. 153): 156.8 x 1.2 = 188.16.
//   Offensive: AC/20 178; SRM 6 59 x 2 = 118; SRM 4 39; machine gun 5; flamer 6; LRM 10 90, in the rear so half = 45. Weapons 391. The rear weapon is worth 90, less than the 346 of the other arcs, so no swap.
//             Ammunition: AC/20 3 t x 20 = 60; SRM 6 1 t x 7 = 7; SRM 4 1 t x 5 = 5; LRM 10 1 t x 11 = 11; machine gun 0.5 t x 1 = 0.5: 83.5. Base weapon rating 474.5; no heat step.
//             Speed Factor for 5 MP is 1.00: 474.5.
//   Total 188.16 + 474.5 = 662.66 -> 663.
const luckner: [string, string, number?][] = [
  ["t", "ac-20-is"], ["body", "ammo-ac-20-is", 3], ["t", "srm-6-is"], ["t", "srm-6-is"], ["body", "ammo-srm-6-is", 1], ["t", "srm-4-is"], ["body", "ammo-srm-4-is", 1],
  ["b", "lrm-10-is"], ["body", "ammo-lrm-10-is", 1], ["t", "machine-gun-is"], ["body", "ammo-machine-gun-is", 0.5], ["f", "flamer-is"],
];
const vonLuckner = (extra: [string, string, number?][] = []) =>
  under({ motive: "tracked", tons: 75, cruise: 3, turret: true, engine: { type: "standard" }, heatSinks: { count: 10 }, armor: { type: "standard", tons: 11, points: { f: 41, l: 30, r: 30, b: 30, t: 45 } } }, [...luckner, ...extra]);

describe("a tank with a turret and a rear weapon, by hand (the Von Luckner, p. 154)", () => {
  it("a tank with a turret and a rear weapon, by hand (the Von Luckner, p. 154)", () => {
    // works the Defensive Battle Rating: armor once, half the structure, the type modifier and the movement factor
    {
      const tank = vonLuckner();
      expect(line(tank, "Armor factor")).toBe(176);
      expect(line(tank, "Half the structure points")).toBe(20);
      expect(line(tank, "Vehicle type modifier")).toBe(0.8);
      expect(line(tank, "Defensive movement factor")).toBe(1.2);
      expect(vehicleBattleValue1(tank, catalog).defensive).toBe(188.16);
    }
    // words its steps plainly: half the structure points, and a speed in MP with its kind
    {
      const lines = vehicleBattleValue1(vonLuckner(), catalog).lines;
      const step = (label: string) => lines.find((l) => l.label === label);
      expect([step("Half the structure points")?.note, step("Speed factor")?.note]).toEqual(["40 / 2", "5 MP, flanking"]);
      const vtol = vehicleBattleValue1(under({ motive: "vtol", tons: 10, cruise: 8 }), catalog).lines.find((l) => l.label === "Speed factor");
      expect(vtol?.note).toBe("24 MP, flanking and VTOL");
    }
    // works the Offensive Battle Rating: rear weapons half, ammunition full, no heat step, the Speed Factor of the flank MP
    {
      const tank = vonLuckner();
      expect(line(tank, "Weapons, ammunition and equipment")).toBe(474.5);
      expect(line(tank, "Speed factor")).toBe(1);
      expect(vehicleBattleValue1(tank, catalog).offensive).toBe(474.5);
    }
    // totals 663, the figure Maximum Tech, Revised prints
    {
      const bv = vehicleBattleValue1(vonLuckner(), catalog);
      expect([bv.total, bv.baseBv, bv.skillMultiplier, bv.complete, bv.unvalued]).toEqual([663, 663, 1, true, []]);
    }
    // adds an anti-missile system and its ammunition to the Defensive Battle Rating, before the type modifier and the movement factor
    {
      // AMS 32 and a ton of its ammunition at 11 a ton: 43. (176 + 20 + 43) x 0.8 x 1.2 = 229.44; 229.44 + 474.5 = 703.94 -> 704.
      const bv = vehicleBattleValue1(vonLuckner([["body", "ams-is"], ["body", "ammo-ams-is", 1]]), catalog);
      expect(line(vonLuckner([["body", "ams-is"], ["body", "ammo-ams-is", 1]]), "Defensive equipment")).toBe(43);
      expect([bv.defensive, bv.total]).toEqual([229.44, 704]);
      // The system is defensive equipment, so it is not a weapon in the offensive rating.
      expect(line(vonLuckner([["body", "ams-is"], ["body", "ammo-ams-is", 1]]), "Weapons, ammunition and equipment")).toBe(474.5);
    }
    // applies the skill multiplier last, to the rounded Battle Value (Gunnery 3, Piloting 4: 1.25)
    {
      // 663 x 1.25 = 828.75 -> 829. A vehicle crew has the Gunnery and Piloting skills the table is indexed by (p. 154).
      expect(vehicleBattleValue1(vonLuckner(), catalog, { gunnery: 3, piloting: 4 }).total).toBe(829);
      expect(vehicleBattleValue1(vonLuckner(), catalog, { gunnery: 5, piloting: 6 }).total).toBe(Math.round(663 * 0.85));
    }
  });
});

describe("the Hunter Light Support Tank: a rear weapon counted half, with no swap (p. 154)", () => {
  // 35-ton tracked, Cruising 5 (flank 8), armor 96 (front 32, sides 24 and 24, rear 16), an LRM 20 in front with 2 tons of ammunition, a flamer in the rear. Maximum Tech, Revised: 423.
  //   Structure 35 / 10 = 3.5 -> 4 in 4 locations = 16, / 2 = 8. (96 + 8) x 0.8 = 83.2; 8 hexes is +3, factor 1.3: 108.16.
  //   LRM 20 181; flamer 6 in the rear, half = 3; LRM ammunition 2 t x 23 = 46: 230. 8 MP is 1.37: 315.1. 108.16 + 315.1 = 423.26 -> 423.
  const hunter = under({ motive: "tracked", tons: 35, cruise: 5, engine: { type: "standard" }, heatSinks: { count: 10 }, armor: { type: "standard", tons: 6, points: { f: 32, l: 24, r: 24, b: 16 } } }, [["f", "lrm-20-is"], ["body", "ammo-lrm-20-is", 2], ["b", "flamer-is"]]);
  it("the Hunter Light Support Tank: a rear weapon counted half, with no swap (p. 154)", () => {
    // is 423
    {
      expect([line(hunter, "Half the structure points"), line(hunter, "Weapons, ammunition and equipment"), line(hunter, "Speed factor"), vehicleBattleValue1(hunter, catalog).total]).toEqual([8, 230, 1.37, 423]);
    }
    // swaps the arcs when the rear weapons are worth more than all the others: the others count half
    {
      // A 20-ton tracked vehicle with a medium laser (46) in front and a large laser (124) in the rear: the rear is higher, so it counts full and the front half: 124 + 23 = 147.
      const swapped = under({ motive: "tracked", tons: 20, cruise: 3 }, [["f", "medium-laser-is"], ["b", "large-laser-is"]]);
      expect(line(swapped, "Weapons, ammunition and equipment")).toBe(147);
      const plain = under({ motive: "tracked", tons: 20, cruise: 3 }, [["f", "large-laser-is"], ["b", "medium-laser-is"]]);
      expect(line(plain, "Weapons, ammunition and equipment")).toBe(124 + 23);
      // Equal totals do not swap (the book says higher): 46 in front and 46 in the rear is 46 + 23.
      expect(line(under({ motive: "tracked", tons: 20, cruise: 3 }, [["f", "medium-laser-is"], ["b", "medium-laser-is"]]), "Weapons, ammunition and equipment")).toBe(69);
    }
    // takes a weapon in a side or the turret for a forward weapon, not a rear one (our reading of p. 154: only the rear location is the rear arc)
    {
      // The Sea Skimmer Hydrofoil carries a machine gun in each side and one in the rear: the sides count full, the rear half.
      const mgs = under({ motive: "hydrofoil", tons: 25, cruise: 12 }, [["l", "machine-gun-is"], ["r", "machine-gun-is"], ["b", "machine-gun-is"]]);
      expect(line(mgs, "Weapons, ammunition and equipment")).toBe(5 + 5 + 2.5);
      expect(line(under({ motive: "tracked", tons: 20, cruise: 3, turret: true }, [["t", "machine-gun-is"]]), "Weapons, ammunition and equipment")).toBe(5);
    }
  });
});

describe("a VTOL and a hovercraft, by hand (pp. 59, 153, 154)", () => {
  // The Ferret Light Scout VTOL (Technical Readout 3039 index 10): 5 tons, Cruising 15 (flank 23), armor 8 (front 2, sides 1 and 1, rear 2, rotor 2), a machine gun with half a ton of ammunition. Maximum Tech, Revised: 45.
  //   Structure 5 / 10 = 0.5 -> 1 in each of 5 locations (front, sides, rear, rotor) = 5, / 2 = 2.5. (8 + 2.5) x 0.4 (VTOL) = 4.2.
  //   23 hexes is +4 (10 or more); a VTOL is hit as a jumping unit, 1 more (p. 59): +5, factor 1.5: 6.3.
  //   Machine gun 5 + ammunition 0.5 t x 1 = 5.5. Speed total: flanking 23 + VTOL 23 = 46 (our reading of p. 154: see below), past the table: ((46 - 5) / 10 + 1)^1.2 = 5.1^1.2 = 7.06.
  //   5.5 x 7.06 = 38.83; 6.3 + 38.83 = 45.13 -> 45.
  const ferret = under({ motive: "vtol", tons: 5, cruise: 15, engine: { type: "ice" }, heatSinks: { count: 0 }, armor: { type: "standard", tons: 0.5, points: { f: 2, l: 1, r: 1, b: 2, rot: 2 } } }, [["f", "machine-gun-is"], ["body", "ammo-machine-gun-is", 0.5]]);
  it("a VTOL and a hovercraft, by hand (pp. 59, 153, 154)", () => {
    // works the Ferret to 45
    {
      const bv = vehicleBattleValue1(ferret, catalog);
      expect([line(ferret, "Half the structure points"), line(ferret, "Vehicle type modifier"), line(ferret, "Defensive movement factor"), bv.defensive]).toEqual([2.5, 0.4, 1.5, 6.3]);
      expect([line(ferret, "Weapons, ammunition and equipment"), line(ferret, "Speed factor"), bv.total]).toEqual([5.5, 7.06, 45]);
    }
    // reads "Flanking MP + VTOL MP" for a VTOL as its flank MP twice (our reading of p. 154: the page names no other VTOL MP; Maximum Tech, Revised's Ferret, 45, and Ripper, 517, are reached only so)
    {
      expect(vehicleSpeedMP({ motive: "vtol", cruise: 15 })).toBe(46);
      expect(vehicleSpeedMP({ motive: "hover", cruise: 15 })).toBe(23);
      expect(speedFactor1(46)).toBe(7.06);
      // The Ripper, 10 tons, Cruising 12 (flank 18), armor 26 (front 9, sides 5 and 5, rear 5, rotor 2), two medium lasers: structure 5, (26 + 5 / 2) x 0.4 x 1.5 = 17.1; 2 x 46 = 92; 36 MP is 5.44:
      // 17.1 + 92 x 5.44 = 517.58 -> 518, a point over the printed 517 (the printed figure is reached with the factor unrounded, 5.436).
      const ripper = under({ motive: "vtol", tons: 10, cruise: 12, armor: { type: "standard", tons: 1.625, points: { f: 9, l: 5, r: 5, b: 5, rot: 2 } } }, [["f", "medium-laser-is"], ["f", "medium-laser-is"]]);
      expect(vehicleBattleValue1(ripper, catalog).total).toBe(518);
    }
    // The Savannah Master Hovercraft (index 12): 5 tons, Cruising 13 (flank 20), armor 24 (front 10, sides 6 and 6, rear 2), a medium laser. Maximum Tech, Revised: 160.
    //   Structure 1 in each of 4 locations = 4, / 2 = 2. (24 + 2) x 0.6 (hover) = 15.6; 20 hexes is +4, factor 1.4: 21.84. Medium laser 46 x 3.00 (20 MP) = 138. 159.84 -> 160.
    // works the Savannah Master to 160
    {
      const savannah = under({ motive: "hover", tons: 5, cruise: 13, armor: { type: "standard", tons: 1.5, points: { f: 10, l: 6, r: 6, b: 2 } } }, [["f", "medium-laser-is"]]);
      const bv = vehicleBattleValue1(savannah, catalog);
      expect([bv.defensive, bv.offensive, bv.total]).toEqual([21.84, 138, 160]);
    }
    // gives the defensive movement factor no more than +5 (the table's last row, 1.5)
    {
      expect(line(under({ motive: "hover", tons: 5, cruise: 30 }), "Defensive movement factor")).toBe(1.4);
      expect(line(under({ motive: "vtol", tons: 5, cruise: 30 }), "Defensive movement factor")).toBe(1.5);
    }
  });
});

describe("the Vehicle Type Modifiers Table (p. 154)", () => {
  it("the Vehicle Type Modifiers Table (p. 154)", () => {
    // is 0.8 tracked, 0.7 wheeled, 0.6 hover, 0.5 for surface vessels, hydrofoils and submarines, and 0.4 VTOL
    {
      const modifier = (motive: string) => line(under({ motive, tons: 30, cruise: 3 }), "Vehicle type modifier");
      expect(["tracked", "wheeled", "hover", "naval", "hydrofoil", "submarine", "vtol"].map(modifier)).toEqual([0.8, 0.7, 0.6, 0.5, 0.5, 0.5, 0.4]);
    }
    // names a motive type the table lacks and counts it 1, leaving the total incomplete
    {
      const bv = vehicleBattleValue1(under({ motive: "wige", tons: 30, cruise: 5 }), catalog);
      expect(bv.complete).toBe(false);
      expect(bv.unvalued.some((u) => u.startsWith("the wige motive type"))).toBe(true);
    }
  });
});

describe("what has no BV1 figure is unvalued and named, and nothing is borrowed from BV2", () => {
  it("what has no BV1 figure is unvalued and named, and nothing is borrowed from BV2", () => {
    // names an item the tables print no figure for, and leaves it out
    {
      // A light PPC is not in this book's tables (or its Vehicle Table's lists); the BV2 figure of the same weapon is never used.
      const bv = vehicleBattleValue1(under({ motive: "tracked", tons: 20, cruise: 3 }, [["f", "light-ppc-is"], ["f", "medium-laser-is"]]), catalog);
      expect(bv.complete).toBe(false);
      expect(bv.unvalued).toEqual([expect.stringContaining("light-ppc-is (the tables of BattleTech Master Rules, Revised Edition (pp. 156-158) print no BV1 figure for it)")]);
      expect(line(under({ motive: "tracked", tons: 20, cruise: 3 }, [["f", "light-ppc-is"], ["f", "medium-laser-is"]]), "Weapons, ammunition and equipment")).toBe(46);
    }
    // names an item the catalog does not know
    {
      const record = under({ motive: "tracked", tons: 20, cruise: 3 }, [["f", "medium-laser-is"]]);
      const bv = vehicleBattleValue1({ ...record, mounts: [...record.mounts, { id: "x", equipmentId: null, name: "Mystery box", location: "f" }] }, catalog);
      expect(bv.unvalued).toEqual(["Mystery box (not in our equipment table)"]);
    }
    // gives cargo space no BV of its own, noted and not unvalued (p. 152: only what changes damage dealt or survival counts)
    {
      const bv = vehicleBattleValue1(under({ motive: "tracked", tons: 20, cruise: 3 }, [["f", "medium-laser-is"], ["body", "cargo-standard-is", 2]]), catalog);
      expect([bv.complete, bv.noBv?.length]).toEqual([true, 1]);
    }
  });
});

describe("the figures of equipment that serve a weapon (note B, note D, p. 158)", () => {
  it("the figures of equipment that serve a weapon (note B, note D, p. 158)", () => {
    // raises a launcher by 20 percent with Artemis IV, one system to a launcher of its place, and not its ammunition
    {
      // LRM 10 90 x 1.2 = 108 and a ton of ammunition 11; a second LRM 10 beside it has no Artemis of its own: 90.
      const two = under({ motive: "tracked", tons: 30, cruise: 3 }, [["f", "lrm-10-is"], ["f", "lrm-10-is"], ["f", "artemis-iv-is"], ["body", "ammo-lrm-10-is", 1]]);
      expect(line(two, "Weapons, ammunition and equipment")).toBe(108 + 90 + 11);
    }
    // values a targeting computer at 20 percent of the lasers, PPCs, Gauss rifles and autocannon it links, ammunition not counted
    {
      // A medium laser 46 and an AC/5 70 and an SRM 4 39: the computer is 20% of 46 + 70 = 23.2. Weapons 155, ammunition 1 t x 9, the computer 23.2: 187.2.
      const armed = under({ motive: "tracked", tons: 30, cruise: 3 }, [["f", "medium-laser-is"], ["f", "ac-5-is"], ["body", "ammo-ac-5-is", 1], ["f", "srm-4-is"], ["f", "targeting-computer-is"]]);
      expect(line(armed, "Weapons, ammunition and equipment")).toBeCloseTo(46 + 70 + 39 + 9 + 23.2, 5);
    }
    // values an ECM suite as defensive equipment (p. 154)
    {
      expect(line(under({ motive: "tracked", tons: 30, cruise: 3 }, [["f", "guardian-ecm-suite-is"]]), "Defensive equipment")).toBe(61);
    }
  });
});

describe("the chooser: BV1 under the edition, BV2 unchanged under every other (Edition.battleValue)", () => {
  const tank = (editionId: string) => build(editionId, { motive: "tracked", tons: 40, cruise: 3, armor: { type: "standard", tons: 5, points: { f: 30, l: 20, r: 20, b: 10 } } }, [["f", "ac-10-is"], ["body", "ammo-ac-10-is", 2]]);
  it("the chooser: BV1 under the edition, BV2 unchanged under every other (Edition.battleValue)", () => {
    // labels a vehicle BV1 under Master Rules, Revised and BV2 under the current editions
    {
      expect([bvLabel(MR, "vehicle"), bvLabel(TW, "vehicle"), bvLabel("bcr-tm", "vehicle")]).toEqual(["BV1", "BV2", "BV2"]);
    }
    // gives the BV1 figure under the edition and the BV2 figure, as before, under Total Warfare
    {
      expect(vehicleBattleValue(tank(MR), catalog)).toEqual(vehicleBattleValue1(tank(MR), catalog));
      expect(vehicleBattleValue(tank(TW), catalog)).toEqual(vehicleBv(tank(TW), catalog));
      expect(vehicleBattleValue(tank(MR), catalog).total).not.toBe(vehicleBattleValue(tank(TW), catalog).total);
    }
    // keeps the skill pair going through to either system
    {
      expect(vehicleBattleValue(tank(MR), catalog, { gunnery: 2, piloting: 3 }).total).toBe(vehicleBattleValue1(tank(MR), catalog, { gunnery: 2, piloting: 3 }).total);
      expect(vehicleBattleValue(tank(TW), catalog, { gunnery: 2, piloting: 3 }).total).toBe(vehicleBv(tank(TW), catalog, { gunnery: 2, piloting: 3 }).total);
    }
  });
});
