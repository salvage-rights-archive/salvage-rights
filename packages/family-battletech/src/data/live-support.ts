// The Support Vehicles that the btbooks.ru workshop gives as text: built here with credit and a link, and none of their story kept.
import { BTBOOKS } from "./btbooks-mechs";
import type { LiveMechSite } from "./live-mechs";
import type { SupportItem } from "./solaris7-support";
import type { SupportVehicleRecord } from "../rules/support-vehicle/sv";

type Build = Pick<SupportVehicleRecord, "motive" | "cruise" | "engine" | "structure" | "fuelTons" | "turret" | "armor" | "fireControl"> & Partial<Pick<SupportVehicleRecord, "techBase" | "heatSinks" | "quirks">>;
export interface LiveSupport {
  readonly id: string;
  readonly chassis: string;
  readonly model: string;
  readonly tons: number;
  readonly year: number;
  readonly site: LiveMechSite;
  readonly page: string;
  /** Its designer, as the site names them. */
  readonly by: string;
  readonly build: Build;
  readonly items: readonly SupportItem[];
  /** The Battle Value and the price its page prints. */
  readonly printed: { readonly bv: number; readonly cost: number };
  /** The Battle Value we count. */
  readonly bv: number;
  /** Where we differ from its page. */
  readonly remark?: string;
}

const thread = (id: number) => ({ site: BTBOOKS, page: `http://forums.btbooks.ru/viewtopic.php?t=${String(id)}`, by: "acefalcon" });
type Points = Record<string, number>;
/** All but one of them have a chassis and an engine of Tech Rating D: with the page's armor and items that comes nearest to its weight and price. */
const engine = (type: "ice" | "fuel-cell", rating: "C" | "D" | "E" = "D") => ({ type, rating });
const armor = (bar: number, points: Points, rating = "D") => ({ bar, rating, points });
const chassis = (...mods: string[]) => ({ rating: "D", mods });

const MG = "machine-gun-is";
const HALF_TON: SupportItem = ["ammo-machine-gun-is", "body", 1, 0.5];
const GUESS = "Its page names no year, so ours is a guess.";

export const LIVE_SUPPORT: readonly LiveSupport[] = [
  {
    id: "btbooks-percheron-uac", chassis: "Percheron", model: "Ultra AC Carrier", tons: 26, year: 3060, ...thread(8360), remark: GUESS,
    build: { motive: "wheeled", cruise: 4, engine: engine("ice"), structure: chassis("off-road"), fuelTons: 1, turret: false, armor: armor(7, { f: 25, l: 10, r: 10, b: 10 }), fireControl: "basic" },
    items: [["ultra-ac-5-is", "f"], ["ammo-ultra-ac-5-is", "body", 1, 1]], printed: { bv: 245, cost: 336706 }, bv: 196,
  },
  {
    id: "btbooks-percheron-missile", chassis: "Percheron", model: "Missile Carrier", tons: 30, year: 3060, ...thread(8360), remark: GUESS,
    build: { motive: "wheeled", cruise: 4, engine: engine("ice"), structure: chassis("off-road"), fuelTons: 1, turret: false, armor: armor(7, { f: 16, l: 10, r: 10, b: 8 }), fireControl: "basic" },
    items: [["lrm-20-is", "f"], [MG, "f"], ["ammo-lrm-20-is", "body", 1, 1], HALF_TON], printed: { bv: 313, cost: 440559 }, bv: 275,
  },
  {
    id: "btbooks-guerilla", chassis: "Guerilla", model: "Support Tank", tons: 80, year: 3060, ...thread(8360), remark: GUESS,
    build: { motive: "tracked", cruise: 3, engine: engine("ice"), structure: chassis("armored"), fuelTons: 1.5, turret: true, armor: armor(10, { f: 31, l: 25, r: 25, b: 20, t: 25 }), fireControl: "advanced" },
    items: [["ac-5-is", "t", 3], ["ammo-ac-5-is", "body", 1, 3]], printed: { bv: 682, cost: 1399613 }, bv: 478,
  },
  {
    id: "btbooks-zebu-carrier", chassis: "Zebu", model: "Carrier", tons: 50, year: 3060, ...thread(8360), remark: `${GUESS} The page puts its lift hoist at the rear.`,
    build: { motive: "tracked", cruise: 4, engine: engine("ice"), structure: chassis("tractor"), fuelTons: 0.5, turret: false, armor: armor(2, { f: 10, l: 10, r: 10, b: 8 }, "B"), fireControl: "none" },
    items: [["lift-hoist-is", "b"], ["cargo-standard-is", "body", 1, 17]], printed: { bv: 81, cost: 310781 }, bv: 69,
  },
  {
    id: "btbooks-zebu-tank", chassis: "Zebu", model: "Medium Tank", tons: 50, year: 3060, ...thread(8360), remark: GUESS,
    build: { motive: "tracked", cruise: 4, engine: engine("ice"), structure: chassis("armored"), fuelTons: 1, turret: true, armor: armor(7, { f: 28, l: 20, r: 20, b: 16, t: 20 }), fireControl: "basic" },
    items: [["heavy-rifle-is", "t"], [MG, "t"], [MG, "f"], ["ammo-heavy-rifle-is", "body", 1, 2], HALF_TON], printed: { bv: 395, cost: 520688 }, bv: 272,
  },
  {
    id: "btbooks-protector-adv", chassis: "Protector", model: "Air Defense Vehicle", tons: 35, year: 3080, ...thread(8360), remark: GUESS,
    build: {
      motive: "wheeled", cruise: 4, engine: engine("fuel-cell"), structure: chassis("off-road"), fuelTons: 0.5, turret: false, armor: armor(7, { f: 18, l: 13, r: 13, b: 11 }), fireControl: "advanced",
      quirks: [{ id: "anti_air" }, { id: "poor_work" }],
    },
    items: [["arrow-iv-is", "f"], ["ammo-air-defense-arrow-is", "body", 1, 2]], printed: { bv: 471, cost: 718953 }, bv: 416,
  },
  {
    id: "btbooks-protector-tlv", chassis: "Protector", model: "Transport-Loading Vehicle", tons: 35, year: 3080, ...thread(8360), remark: GUESS,
    build: { motive: "wheeled", cruise: 4, engine: engine("fuel-cell"), structure: chassis("off-road"), fuelTons: 0.5, turret: true, armor: armor(7, { f: 17, l: 13, r: 13, b: 10, t: 13 }), fireControl: "none", quirks: [{ id: "poor_work" }] },
    items: [[MG, "t", 2], HALF_TON, ["lift-hoist-is", "l"], ["lift-hoist-is", "r"], ["cargo-standard-is", "body", 1, 10]], printed: { bv: 169, cost: 253800 }, bv: 102,
  },
  {
    id: "btbooks-slingshot", chassis: "Slingshot", model: "Littoral Fire Support Vehicle", tons: 300, year: 3080, ...thread(8360),
    remark: `Its page has a front and a rear turret. A vessel of 300 tons may have one, so here it has both guns and the armor of both. ${GUESS}`,
    build: { motive: "naval", cruise: 2, engine: engine("ice"), structure: chassis(), fuelTons: 15.5, turret: true, armor: armor(7, { f: 23, l: 17, r: 17, b: 13, t: 34 }, "E"), fireControl: "advanced" },
    items: [["cruise-missile-50-is", "f"], ["ac-5-is", "t", 2], ["ammo-cruise-missile-50-is", "body", 1, 125], ["ammo-ac-5-is", "body", 1, 4]], printed: { bv: 1301, cost: 1734062 }, bv: 1373,
  },
  {
    id: "btbooks-ml-carrier", chassis: "ML Carrier", model: "", tons: 8, year: 2290, ...thread(8353),
    build: { motive: "wheeled", cruise: 2, engine: engine("ice"), structure: { rating: "C", mods: [] }, fuelTons: 0.5, turret: false, armor: armor(7, { f: 8, l: 1, r: 1, b: 1 }), fireControl: "none", heatSinks: { count: 3 } },
    items: [["medium-laser-is", "f"]], printed: { bv: 54, cost: 69134 }, bv: 43,
  },
  {
    id: "btbooks-ll-carrier", chassis: "LL Carrier", model: "", tons: 19, year: 2306, ...thread(8353),
    build: { motive: "wheeled", cruise: 1, engine: engine("ice", "E"), structure: { rating: "C", mods: [] }, fuelTons: 0.5, turret: false, armor: armor(7, { f: 8, l: 1, r: 1, b: 1 }), fireControl: "none", heatSinks: { count: 8 } },
    items: [["large-laser-is", "f"]], printed: { bv: 95, cost: 157995 }, bv: 86,
  },
  {
    id: "btbooks-chml-carrier", chassis: "ChML Carrier", model: "", tons: 5, year: 3059, ...thread(8353),
    build: { motive: "wheeled", techBase: "clan", cruise: 3, engine: engine("ice"), structure: chassis(), fuelTons: 0.5, turret: false, armor: armor(7, { f: 8, l: 1, r: 1, b: 1 }), fireControl: "none" },
    items: [["chemical-laser-medium-clan", "f"], ["ammo-chemical-laser-medium-clan", "body", 1, 1]], printed: { bv: 66, cost: 121885 }, bv: 49,
  },
];
