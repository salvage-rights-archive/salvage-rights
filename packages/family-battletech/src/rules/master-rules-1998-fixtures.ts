// The units the Master Rules (1998) cost and Battle Value tests work: the Wyvern record sheet of the book's construction chapter (printed p. 114), the Goshawk of its
// Battle Value example (p. 145), the Wasp of its cost chapter (p. 136) and the Vedette of its vehicle chapter's record-sheet example (p. 120), each built under the
// edition unless a test says otherwise.
import { bipedRecord, mount } from "./fixtures";
import type { MechRecord } from "./mech";
import { newVehicleRecord } from "./vehicle/vehicle";
import type { VehicleMount, VehicleRecord } from "./vehicle/vehicle";

export const MASTER_RULES_1998 = "master-rules-1998";

/** The Vedette of the vehicle chapter's record sheet (printed p. 120): 50 tons, Cruising 5, an ICE 250 (25 t), control 2.5 t, structure 5.0 t, 6 tons of armor (96
 * points, 20/18/18/20/20), an AC/5 with a ton of its rounds in the turret and a machine gun with its 200-round ton in the front. The turret is 10 percent of the AC/5,
 * up to the half ton by the rule (1.0 t); the sheet's own 0.8 is a slip that leaves the design half a ton short, and is not followed here. */
export function vedette(patch: Partial<VehicleRecord> = {}): VehicleRecord {
  const mountOf = (id: string, equipmentId: string, location: string): VehicleMount => ({ id, equipmentId, name: equipmentId, location });
  const base = newVehicleRecord({ id: "vedette-1998", editionId: MASTER_RULES_1998, motive: "tracked", tons: 50, cruise: 5, year: null, rulesLevel: "standard" });
  return {
    ...base,
    name: { chassis: "Vedette", model: "Medium Tank" },
    engine: { type: "ice" },
    // An internal combustion engine gives no heat sinks, and the vehicle has none to feed (the sheet's Heat Sinks: 0).
    heatSinks: { count: 0 },
    turret: true,
    armor: { type: "standard", tons: 6, points: { f: 20, l: 18, r: 18, b: 20, t: 20 } },
    mounts: [
      mountOf("ac5", "ac-5-is", "t"),
      mountOf("ac5-ammo", "ammo-ac-5-is", "body"),
      mountOf("mg", "machine-gun-is", "f"),
      mountOf("mg-ammo", "ammo-machine-gun-is", "body"),
    ],
    ...patch,
  };
}

/** The Wyvern WVE-5N of p. 114: 45 tons, a 180 standard engine, endo steel, twelve single heat sinks, 9.5 tons of armor, the LRM 10, large laser, SRM 6 and two
 * small lasers with their ammunition and two CASE. Every structure slot is placed, so the slot check sees the sheet. */
export function wyvern(patch: Partial<MechRecord> = {}): MechRecord {
  const base = bipedRecord({ editionId: MASTER_RULES_1998, techBase: "inner-sphere", year: null, rulesLevel: "standard", tons: 45 });
  return {
    ...base,
    id: "wyvern-1998",
    name: { chassis: "Wyvern", model: "WVE-5N" },
    chassis: {
      engine: { type: "standard", rating: 180 },
      gyro: "standard",
      cockpit: "standard",
      structure: "endo-steel",
      armorType: "standard",
      myomer: "standard",
      heatSinks: { type: "single", count: 12 },
    },
    armor: {
      HD: { front: 9 },
      CT: { front: 20, rear: 7 },
      LT: { front: 16, rear: 6 },
      RT: { front: 16, rear: 6 },
      LA: { front: 14 },
      RA: { front: 14 },
      LL: { front: 22 },
      RL: { front: 22 },
    },
    mounts: [
      // Endo Steel: fourteen structure slots, five placed heat sinks (the 180 engine holds seven of the twelve), the weapons, ammunition and CASE.
      ...Array.from({ length: 5 }, (_, i) => ({ ...mount(`st-lt-${String(i)}`, null, "LT", i), part: "structure" as const })),
      ...Array.from({ length: 5 }, (_, i) => ({ ...mount(`st-rt-${String(i)}`, null, "RT", i), part: "structure" as const })),
      ...Array.from({ length: 2 }, (_, i) => ({ ...mount(`st-la-${String(i)}`, null, "LA", 8 + i), part: "structure" as const })),
      ...Array.from({ length: 2 }, (_, i) => ({ ...mount(`st-ra-${String(i)}`, null, "RA", 8 + i), part: "structure" as const })),
      mount("sink-1", "heat-sink-is", "LT", 5),
      mount("sink-2", "heat-sink-is", "LT", 6),
      mount("sink-3", "heat-sink-is", "RT", 5),
      mount("sink-4", "heat-sink-is", "RT", 6),
      mount("sink-5", "heat-sink-is", "RT", 7),
      mount("lrm", "lrm-10-is", "LT", 7),
      mount("lrm-ammo", "ammo-lrm-10-is", "LT", 9),
      mount("large", "large-laser-is", "RA", 4),
      mount("srm", "srm-6-is", "RT", 8),
      mount("srm-ammo", "ammo-srm-6-is", "RT", 10),
      mount("small-1", "small-laser-is", "RA", 6),
      mount("small-2", "small-laser-is", "RA", 7),
      mount("jj-1", "jump-jet-is", "LL", 4),
      mount("jj-2", "jump-jet-is", "LL", 5),
      mount("jj-3", "jump-jet-is", "RL", 4),
      mount("jj-4", "jump-jet-is", "RL", 5),
      mount("case-l", "case-is", "LT", 10),
      mount("case-r", "case-is", "RT", 11),
    ],
    ...patch,
  };
}

/** The Goshawk of the book's worked example (p. 145): 55 tons, a Clan XL engine (rating 330: walks 6, runs 9), 11 double heat sinks (22), six jump jets, armor factor
 * 173, one Large Pulse Laser, three Medium Pulse Lasers, a targeting computer, four Machine Guns with half a ton of ammunition, two Streak SRM-2 with a ton. */
export function goshawk(patch: Partial<MechRecord> = {}): MechRecord {
  const base = bipedRecord({ editionId: MASTER_RULES_1998, techBase: "clan", year: null, rulesLevel: "standard" });
  return {
    ...base,
    id: "goshawk-1998",
    name: { chassis: "Goshawk", model: "GSK-1" },
    tons: 55,
    chassis: { ...base.chassis, engine: { type: "xl-clan", rating: 330 }, heatSinks: { type: "double-clan", count: 11 } },
    // 9 + 32 + 24 + 24 + 18 + 18 + 24 + 24 = 173
    armor: { HD: { front: 9 }, CT: { front: 24, rear: 8 }, LT: { front: 18, rear: 6 }, RT: { front: 18, rear: 6 }, LA: { front: 18 }, RA: { front: 18 }, LL: { front: 24 }, RL: { front: 24 } },
    mounts: [
      mount("lpl", "large-pulse-laser-clan", "RA", null),
      mount("mpl-1", "medium-pulse-laser-clan", "LA", null),
      mount("mpl-2", "medium-pulse-laser-clan", "LT", null),
      mount("mpl-3", "medium-pulse-laser-clan", "RT", null),
      mount("tc", "targeting-computer-clan", "CT", null),
      mount("mg-1", "machine-gun-clan", "LA", null),
      mount("mg-2", "machine-gun-clan", "LA", null),
      mount("mg-3", "machine-gun-clan", "RA", null),
      mount("mg-4", "machine-gun-clan", "RA", null),
      mount("mg-ammo", "ammo-machine-gun-half-clan", "RT", null),
      mount("ss-1", "streak-srm-2-clan", "LT", null),
      mount("ss-2", "streak-srm-2-clan", "RT", null),
      mount("ss-ammo", "ammo-streak-srm-2-clan", "LT", null),
      ...[1, 2, 3, 4, 5, 6].map((n) => mount(`jj-${String(n)}`, "jump-jet-clan", n % 2 ? "LL" : "RL", null)),
    ],
    ...patch,
  };
}

/** The Wasp WSP-1A of the cost chapter: 20 tons, a 120 standard engine (walks 4, runs 6), six jump jets, ten single heat sinks, three tons of armor (48 points), a
 * medium laser, an SRM 2 and a ton of its ammunition. */
export function wasp(patch: Partial<MechRecord> = {}): MechRecord {
  const base = bipedRecord({ editionId: MASTER_RULES_1998, techBase: "inner-sphere", year: null, rulesLevel: "standard", tons: 20 });
  return {
    ...base,
    id: "wasp-1998",
    name: { chassis: "Wasp", model: "WSP-1A" },
    chassis: { ...base.chassis, engine: { type: "standard", rating: 120 }, heatSinks: { type: "single", count: 10 } },
    // 3 tons at 16 points a ton, the armor line the cost table bills.
    armor: { CT: { front: 48 } },
    mounts: [
      mount("ml", "medium-laser-is", "RT", null),
      mount("srm", "srm-2-is", "RT", null),
      mount("ammo", "ammo-srm-2-is", "LT", null),
      ...Array.from({ length: 6 }, (_, i) => mount(`jj-${String(i + 1)}`, "jump-jet-is", i % 2 ? "LL" : "RL", null)),
    ],
    ...patch,
  };
}
