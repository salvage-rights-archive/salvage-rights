// The book's Hephaestus, built for the OmniVehicle tests (TechManual pp. 99-108; Battle Value v4.1, worked example): a 30-ton Clan hover vehicle, Cruising 8 (rating 240 less the 130
// suspension factor = 110, a 6-ton engine), lift equipment 3 t, controls 1.5 t, structure 3 t, 5 tons of Clan ferro-fibrous armor (96 points) and a turret of 0.5 t (a tenth of the 5 t it
// may hold). 11 tons are left; Michael fixes a Clan active probe (1 t, 1 slot) and 4 tons of cargo (1 slot) in the body, leaving 6 tons and 8 of the 10 item slots (11 less the armor's 1) for
// pods. The Prime puts 2 Clan medium pulse lasers (4 t, 2 slots) and a Clan TAG (1 t, 1 slot) in the turret, which is at its 5 t, and a Clan ECM suite (1 t, 1 slot) in the body: 6 tons, 4 slots.
import { vehicleOmni } from "./omni";
import type { VehicleChassis } from "./omni";
import { newVehicleRecord } from "./vehicle";
import type { VehicleMount, VehicleRecord } from "./vehicle";
import type { Catalog } from "../catalog";

export const mountOf = (id: string, equipmentId: string, location: string, amount?: number): VehicleMount => ({ id, equipmentId, name: equipmentId, location, ...(amount === undefined ? {} : { amount }) });

/** The mounts Michael fixes in the base (p. 108): the active probe and the cargo space. */
export const HEPHAESTUS_FIXED = ["probe", "cargo"];

/** The Hephaestus Primary as a plain vehicle (the probe and the cargo among its mounts). */
export const hephaestusPrime = (): VehicleRecord => ({
  ...newVehicleRecord({ id: "heph", chassis: "Hephaestus", model: "Prime", year: 3060, motive: "hover", tons: 30, cruise: 8, techBase: "clan" }),
  turret: true,
  armor: { type: "ferro-fibrous-clan", tons: 5, points: { f: 20, l: 20, r: 20, b: 18, t: 18 } },
  mounts: [
    mountOf("probe", "active-probe-clan", "body"),
    mountOf("cargo", "cargo-standard-clan", "body", 4),
    mountOf("l1", "medium-pulse-laser-clan", "t"),
    mountOf("l2", "medium-pulse-laser-clan", "t"),
    mountOf("tag", "tag-clan", "t"),
    mountOf("ecm", "ecm-suite-clan", "body"),
  ],
});

/** The Hephaestus as a chassis: the probe and cargo in the base, the Primary holding the rest. */
export const hephaestusChassis = (catalog: Catalog, newId: () => string = () => "prime"): VehicleChassis => vehicleOmni.split(hephaestusPrime(), HEPHAESTUS_FIXED, newId, catalog);
