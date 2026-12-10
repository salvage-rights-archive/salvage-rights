// The Mjolnir WarShip of AeroTech 2: Revised Edition's worked examples (cost pp. 79-80, Battle Value pp. 83-84), as a record. The book's cost list and its Battle Value list
// round the autocannon ammunition differently (cost: rounds x tons a shot; Battle Value: whole tons), so the two are built apart. Both lists give the weapons of each side once for
// the pair of sides ("Both", "R/L"), so each side of the record carries one side's share.
import { newAeroRecord, vessel } from "./aero";
import type { AeroMount, AeroRecord } from "./aero";
import type { Catalog } from "./catalog";

type Spec = [id: string, count: number, ammoId?: string, ammoTons?: number, loadedAs?: string];

const mount = (n: number, arc: string, equipmentId: string, amount?: number, loadedAs?: string): AeroMount => ({
  id: `m${String(n)}`,
  equipmentId,
  name: equipmentId,
  arc,
  ...(amount === undefined ? {} : { amount }),
  // Artemis-capable rounds stand for the standard round of the launcher they feed (a file import records this).
  ...(loadedAs === undefined ? {} : { loadedAs }),
});

/** Per arc, the weapons and the tons of ammunition each group carries. `kind` picks the cost list's rounding or the Battle Value list's. */
function arcSpecs(arc: "nose" | "fore" | "broad" | "aft-side" | "aft", kind: "cost" | "bv"): Spec[] {
  const cost = kind === "cost";
  const lasers: Spec = ["er-large-laser-is", 4];
  const lrm: Spec = ["lrm-20-is+artemis", 2, "ammo-artemis-capable-is", 4, "ammo-lrm-20-is"];
  const srm: Spec = ["srm-6-is+artemis", 2, "ammo-artemis-capable-is", 2, "ammo-srm-6-is"];
  // AR10 launchers: Killer Whale (50 t a missile), White Shark (40 t), Barracuda (30 t); nine of each on the nose and aft, eight on each side arc.
  const ar10 = (each: number): Spec[] => [["ar-10-launcher-is", 2], ["", 0, "ammo-ar-10-killer-whale-is", each * 50], ["", 0, "ammo-ar-10-white-shark-is", each * 40], ["", 0, "ammo-ar-10-barracuda-is", each * 30]];
  if (arc === "nose" || arc === "aft") {
    const shared: Spec[] = [lasers, lrm, srm, ["nac-30-is", 2, "ammo-nac-30-is", 40], ["heavy-n-ppc-is", 2], ["heavy-n-gauss-is", 2, "ammo-heavy-n-gauss-is", 25], ...ar10(9)];
    // The nose also carries two NAC/40, each with its own bin: 12 rounds of 1.2 t in the cost list, 15 t in the Battle Value list.
    return arc === "aft" ? shared : [...shared, ["nac-40-is", 1, "ammo-nac-40-is", cost ? 14.4 : 15], ["nac-40-is", 1, "ammo-nac-40-is", cost ? 14.4 : 15]];
  }
  if (arc === "broad") {
    // One side's share of the "Both" lines: two NAC/30 with 40 t, two Heavy NPPC and three NAC/40 (13, 13 and 12 rounds; 16, 16 and 15 t in the Battle Value list).
    return [lasers, lrm, srm, ["nac-30-is", 2, "ammo-nac-30-is", 40], ["nac-40-is", 1, "ammo-nac-40-is", cost ? 15.6 : 16], ["nac-40-is", 1, "ammo-nac-40-is", cost ? 15.6 : 16], ["nac-40-is", 1, "ammo-nac-40-is", cost ? 14.4 : 15], ["heavy-n-ppc-is", 2]];
  }
  return [lasers, lrm, srm, ["nac-35-is", 2, "ammo-nac-35-is", 50], ["medium-n-ppc-is", 2], ...ar10(8)];
}

/** The ship, with the book's structure, equipment, heat sinks and (in the cost list) all of its weapons. */
export function mjolnir(catalog: Catalog, editionId: string, kind: "cost" | "bv"): AeroRecord {
  const base = newAeroRecord({ id: "mjolnir", unitType: "warship", tons: 1_350_000, safeThrust: 4, year: 3067, use: "military" }, editionId);
  const free = vessel({ ...base, si: 140, fuelTons: 2376 }, catalog)?.heat?.free ?? 0;
  const arcs: [string, Parameters<typeof arcSpecs>[0]][] = [["NO", "nose"], ["FL", "fore"], ["FR", "fore"], ["LB", "broad"], ["RB", "broad"], ["AL", "aft-side"], ["AR", "aft-side"], ["AF", "aft"]];
  const mounts: AeroMount[] = [];
  for (const [arc, which] of arcs) {
    // The fore, broadside and aft-side arcs of one printed line hold both sides; the record's side holds half.
    for (const [id, count, ammoId, tons, loadedAs] of arcSpecs(which, kind)) {
      for (let i = 0; i < count; i += 1) mounts.push(mount(mounts.length, arc, id));
      if (ammoId !== undefined && tons !== undefined) mounts.push(mount(mounts.length, arc, ammoId, tons, loadedAs));
    }
  }
  if (kind === "cost") {
    for (let i = 0; i < 10; i += 1) mounts.push(mount(mounts.length, "NO", "lifeboat-aerospace-is"));
    for (let i = 0; i < 35; i += 1) mounts.push(mount(mounts.length, "NO", "escape-pod-aerospace-is"));
  }
  return {
    ...base,
    si: 140,
    fuelTons: 2376,
    crew: 382,
    quarters: { steerage: 112 },
    armor: { type: "ferro-carbide", tons: 3500, points: { NO: 500, FL: 480, FR: 480, AL: 480, AR: 480, AF: 464 } },
    heatSinks: { type: "double", count: 1319 - free },
    systems: { "docking-hardpoint": 4, "grav-deck-medium": 1 },
    bays: [{ kind: "fighter", capacity: 36, doors: 0 }],
    mounts,
  };
}
