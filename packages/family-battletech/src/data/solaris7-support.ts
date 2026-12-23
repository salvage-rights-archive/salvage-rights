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
  readonly build: Pick<SupportVehicleRecord, "motive" | "tons" | "structure" | "cruise" | "engine" | "fuelTons" | "turret" | "armor" | "fireControl"> & Partial<Pick<SupportVehicleRecord, "year" | "techBase" | "extraCrew" | "heatSinks" | "turrets">>;
  readonly items: readonly SupportItem[];
  /** What its thread leaves out, and where we differ from it. */
  readonly remarks: readonly string[];
  /** The rules errors its designer meant: the checks find these and no others. */
  readonly breaks?: readonly string[];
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
  {
    row: ["solaris7-bay-support-merkava", "Merkava Heavy Tank", "", 75, "Luxan", [], 0],
    posted: "2017-09-16",
    url: "http://solaris7.com/thread/merkava/",
    build: {
      motive: "tracked", tons: 75, year: 2294, structure: { rating: "C", mods: ["armored"] }, cruise: 3, engine: { type: "ice", rating: "C" }, fuelTons: 1.5, turret: true,
      armor: { bar: 7, rating: "C", points: { f: 32, l: 26, r: 26, b: 19, t: 30 } }, fireControl: "basic",
    },
    items: [
      ["heavy-rifle-is", "t"], ["primitive-prototype-lrm-5-is", "t", 2], ["machine-gun-is", "t"], ["machine-gun-is", "f"],
      ["ammo-heavy-rifle-is", "body", 1, 3], ["ammo-primitive-prototype-lrm-5-is", "body", 1, 2], ["ammo-machine-gun-is", "body", 1, 0.5],
    ],
    remarks: [],
  },
  {
    row: ["solaris7-bay-support-octopus", "Octopus Hovertank", "", 50, "Luxan", [], 0],
    posted: "2017-09-16",
    url: "http://solaris7.com/thread/octopus-hovertank/",
    build: {
      motive: "hover", tons: 50, year: 2317, structure: { rating: "D", mods: [] }, cruise: 9, engine: { type: "fusion", rating: "D" }, fuelTons: 0, heatSinks: { count: 8 }, turret: true,
      armor: { bar: 7, rating: "D", points: { f: 14, l: 10, r: 10, b: 8, t: 12 } }, fireControl: "advanced",
    },
    items: [["large-laser-is", "t"], ["machine-gun-is", "t", 2], ["prototype-rocket-launcher-10-is", "t", 3], ["ammo-machine-gun-is", "body", 1, 0.5]],
    remarks: ["Its thread gives its two machine guns 2 tons. They weigh one ton, and with that it weighs its 50 tons."],
  },
  {
    row: ["solaris7-bay-support-autobot-warden", "Autobot Warden", "", 293, "Thunder", [], 0],
    posted: "2019-07-17",
    url: "http://solaris7.com/thread/airships-what-could-possibly-go-wrong/",
    build: {
      motive: "airship", tons: 293, structure: { rating: "F", mods: [] }, cruise: 2, engine: { type: "fusion", rating: "F" }, fuelTons: 0, heatSinks: { count: 24 }, turret: false,
      armor: { bar: 9, rating: "F", points: { f: 20, l: 20, r: 20, b: 35 } }, fireControl: "advanced",
    },
    items: [
      ["scl-1-is", "f"], ["machine-gun-is", "b", 3], ["guardian-ecm-suite-is", "body"], ["drone-operating-system-is", "body"], ["compartment-infantry-is", "body", 1, 3],
      ["drone-carrier-control-system-is", "body", 1, 5], ["ammo-machine-gun-is", "body", 1, 0.5],
    ],
    remarks: ["The rules keep sub-capital weapons for large ground and naval vehicles: an airship with one is the designer's idea. The post prints a Battle Value of 388; ours is 298."],
    breaks: ["SCL/1 is for Large tracked, rail and naval Support Vehicles only."],
  },
  {
    row: ["solaris7-bay-support-airship-trap", "Booby Trap Airship", "", 135, "Thunder", [], 0],
    posted: "2019-07-19",
    url: "http://solaris7.com/thread/airships-what-could-possibly-go-wrong/",
    build: {
      motive: "airship", tons: 135, structure: { rating: "C", mods: [] }, cruise: 0.25, engine: { type: "solar", rating: "C" }, fuelTons: 0, turret: false,
      armor: { bar: 2, rating: "C", points: { f: 4, l: 4, r: 3, b: 3 } }, fireControl: "none",
    },
    items: [["booby-trap-is", "body"], ["compartment-infantry-is", "body", 1, 60]],
    remarks: ["The post gives it no name, and 14 points of armor with no places: both are ours."],
  },
  {
    row: ["solaris7-bay-support-airship-pulse", "Pulse Laser Airship", "", 300, "Thunder", [], 0],
    posted: "2019-07-24",
    url: "http://solaris7.com/thread/airships-what-could-possibly-go-wrong/",
    build: {
      motive: "airship", tons: 300, structure: { rating: "D", mods: [] }, cruise: 2, engine: { type: "steam", rating: "D" }, fuelTons: 23, heatSinks: { count: 66 }, turret: false,
      armor: { bar: 5, rating: "D", points: { f: 23, l: 23, r: 22, b: 22 } }, fireControl: "advanced",
    },
    items: [["small-pulse-laser-is", "f", 33], ["targeting-computer-is", "body"], ["cargo-standard-is", "body", 1, 30]],
    remarks: ["The post gives it no name, and no places for its armor and lasers: those are ours, with every laser in front."],
  },
  {
    row: ["solaris7-bay-support-airship-cargo", "Cargo Airship", "", 1000, "Thunder", [], 0],
    posted: "2019-07-23",
    url: "http://solaris7.com/thread/airships-what-could-possibly-go-wrong/",
    build: {
      motive: "airship", tons: 1000, structure: { rating: "F", mods: [] }, cruise: 0.25, engine: { type: "fusion", rating: "F" }, fuelTons: 0, turret: false,
      armor: { bar: 5, rating: "F", points: { f: 23, l: 23, r: 22, b: 22 } }, fireControl: "none",
    },
    items: [["bay-mech-is", "body", 5], ["bay-door-is", "f"], ["bay-door-is", "l", 2], ["bay-door-is", "r", 2], ["compartment-infantry-is", "body", 1, 25]],
    remarks: ["The post gives no places for its armor and its five doors: those are ours."],
  },
  {
    row: ["solaris7-bay-support-airship-laser", "Laser Airship", "", 1000, "Thunder", [], 0],
    posted: "2019-07-23",
    url: "http://solaris7.com/thread/airships-what-could-possibly-go-wrong/",
    build: {
      motive: "airship", tons: 1000, techBase: "clan", structure: { rating: "F", mods: [] }, cruise: 1.5, engine: { type: "fusion", rating: "F" }, fuelTons: 0, heatSinks: { count: 528 }, turret: false,
      armor: { bar: 6, rating: "C", points: { f: 34, l: 34, r: 34, b: 33 } }, fireControl: "advanced",
    },
    items: [["er-large-laser-clan", "f", 44], ["targeting-computer-clan", "body"]],
    remarks: ["The post gives it no name, and no places for its armor and lasers: those are ours, with every laser in front."],
  },
  {
    row: ["solaris7-bay-support-akula", "Akula", "Missile Submarine", 22_000, "Luxan", [], 0],
    posted: "2017-10-06",
    url: "http://solaris7.com/thread/akula-missile-submarine/",
    build: {
      motive: "naval", tons: 22_000, structure: { rating: "E", mods: ["submersible", "armored"] }, cruise: 6, engine: { type: "fusion", rating: "E" }, fuelTons: 0, turret: true, turrets: 2,
      armor: { bar: 10, rating: "E", points: { f: 170, fl: 160, fr: 160, bl: 160, br: 160, b: 137, t: 120, t2: 120 } }, fireControl: "advanced",
    },
    items: [
      ["piranha-is", "body", 12], ["ammo-piranha-is", "body", 1, 3600], ["lrt-15-is", "t", 4], ["lrt-15-is", "t2", 4], ["ammo-lrt-15-is", "body", 2, 12], ["remote-sensor-dispenser-is", "b", 2], ["guardian-ecm-suite-is", "body"],
      ["cargo-standard-is", "body", 1, 1980], ["field-kitchen-is", "body"], ["escape-pod-maritime-is", "body", 7], ["quarters-second-class-is", "body", 40], ["quarters-first-class-is", "body", 7], ["mash-core-unit-is", "body"],
      ["communications-equipment-is", "body", 1, 10],
    ],
    remarks: [
      "Its turrets are over the second and the fifth hex of its length, and its launchers fire straight up from the hull. Luxan counted 254 of its 255 item slots; by our count its items take 262 and its armor 2.",
      "The thread prints a Battle Value of 45,562. Ours leaves the torpedoes out: no Battle Value table has a line for them.",
    ],
    breaks: ["The items use 262 slots, but the unit has 253 (255 for its weight, less 2 slots to the armor).", "Piranha is a weapon in the body, which has no firing arc; put it in a side, the rear, the front or the turret."],
  },
];
