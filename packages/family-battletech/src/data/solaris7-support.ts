// The Support Vehicles posted in the threads of the Solaris7 forum: the row the lists show, and what each is made of, read by hand from its thread.
import type { Solaris7UnitRow } from "./solaris7-units";
import type { SupportVehicleRecord } from "../rules/support-vehicle/sv";

/** An item: its id, its location, how many, and the tons of a bin or a bay. */
export type SupportItem = readonly [id: string, location: string, qty?: number, amount?: number];
export interface Solaris7Support {
  readonly row: Solaris7UnitRow;
  /** The day it was posted. */
  readonly posted: string;
  readonly url: string;
  readonly build: Pick<SupportVehicleRecord, "motive" | "tons" | "structure" | "cruise" | "engine" | "fuelTons" | "turret" | "armor" | "fireControl"> & Partial<Pick<SupportVehicleRecord, "year" | "extraCrew">>;
  readonly items: readonly SupportItem[];
  /** What its thread leaves out, and where we differ from it. */
  readonly remarks: readonly string[];
}

export const SOLARIS7_SUPPORT: readonly Solaris7Support[] = [
  {
    row: ["solaris7-bay-support-scorpion-mgs", "Scorpion", "Mobile Gun System", 40, "Luxan", [], 0],
    posted: "2017-09-16",
    url: "http://solaris7.com/thread/scorpion-mobile-gun-system/",
    build: {
      motive: "wheeled", tons: 40, year: 2219, structure: { rating: "C", mods: ["off-road"] }, cruise: 5, engine: { type: "ice", rating: "C" }, fuelTons: 1, turret: true,
      armor: { bar: 6, rating: "C", points: { f: 10, l: 8, r: 8, b: 7, t: 8 } }, fireControl: "basic",
    },
    items: [["medium-rifle-is", "t"], ["machine-gun-is", "f"], ["ammo-medium-rifle-is", "body", 1, 2], ["ammo-machine-gun-is", "body", 1, 0.5]],
    remarks: [],
  },
  {
    row: ["solaris7-bay-support-scooter", "Self-balancing Scooter", "", 0.107, "Luxan", [], 0],
    posted: "2017-02-04",
    url: "http://solaris7.com/thread/self-balancing-scooter/",
    build: {
      motive: "wheeled", tons: 0.107, structure: { rating: "D", mods: ["monocycle", "ultra-light"] }, cruise: 1, engine: { type: "battery", rating: "D" }, fuelTons: 0.001, turret: false,
      armor: { bar: 2, rating: "D", points: { f: 0, l: 0, r: 0, b: 0 } }, fireControl: "none",
    },
    items: [["cargo-standard-is", "body", 1, 0.1]],
    remarks: ["Its cargo is its rider, who stands on it."],
  },
];
