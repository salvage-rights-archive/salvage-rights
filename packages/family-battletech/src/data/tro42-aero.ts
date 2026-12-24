// The fighters and ships of the DropShipCommand Tech Readout (tro42.com), which gives them as text on its pages: with credit and a link, and none of their story kept.
// Its two boats are with its vehicles (data/tro42-vehicles.ts).
import type { AeroPlace } from "./aero-ready-made";
import type { BsDesign } from "./battlespace-types";
import type { LiveFighter } from "./live-aero";
import type { LiveShip } from "./live-ships";
import { TRO42 } from "./tro42-mechs";

const page = (name: string) => ({ site: TRO42, page: `http://www.tro42.com/${name}.html` });
const EDITION = "aerotech2";
const YEAR = "Its page names no year, so ours is a guess.";
const wings = (NO: number, wing: number, AF: number) => ({ NO, LW: wing, RW: wing, AF });
const ER_MEDIUM_WINGS: readonly AeroPlace[] = [["LW", "er-medium-laser-is"], ["RW", "er-medium-laser-is"]];

export const TRO42_FIGHTERS: readonly LiveFighter[] = [
  {
    id: "tro42-aerotech-bloodhawk1", chassis: "Bloodhawk", model: "BLH-1SW", ...page("TRO/aerotech/Bloodhawk1"), by: "WildWeasel", edition: EDITION, year: 3067, tons: 60, safe: 6, fuelTons: 6,
    armor: { type: "standard", tons: 11.5, points: wings(61, 46, 31) }, heatSinks: { type: "double", count: 0 },
    mounts: [["NO", "srm-2-is"], ["NO", "srm-2-is"], ["NO", "ammo-srm-2-is"], ["NO", "ammo-lb-2-x-is"], ["LW", "lb-2-x-ac-is"], ["RW", "lb-2-x-ac-is"], ["LW", "large-laser-is"], ["RW", "large-laser-is"], ["AF", "er-medium-laser-is"], ["AF", "er-medium-laser-is"]],
    bv: 1040, remark: "Its page prints a Battle Value of 1,046, and we count 1,040.",
  },
  {
    id: "tro42-aerotech-dragonfly1", chassis: "Dragonfly", model: "", ...page("TRO/aerotech/Dragonfly1"), by: "Momaw", edition: EDITION, year: 3067, tons: 40, safe: 8, fuelTons: 3,
    armor: { type: "ferro-aluminum", tons: 5, points: wings(31, 22, 15) }, heatSinks: { type: "single", count: 0 }, mounts: [["NO", "arrow-iv-is"], ["NO", "ammo-arrow-iv-is", 2], ["NO", "case-is"]], bv: 650,
  },
  {
    id: "tro42-aerotech-apophis1", chassis: "Apophis", model: "APH-1SW", ...page("TRO/aerotech/apophis1"), by: "Brian/Perrin42", edition: EDITION, year: 3062, tons: 60, safe: 7, fuelTons: 5,
    armor: { type: "standard", tons: 12, points: wings(57, 48, 39) }, heatSinks: { type: "double", count: 5 }, mounts: [["NO", "ppc-is"], ["NO", "ppc-is"], ...ER_MEDIUM_WINGS], bv: 1423, remark: YEAR,
  },
  {
    id: "tro42-aerotech-preta1", chassis: "Preta", model: "PRA-1SW", ...page("TRO/aerotech/preta1"), by: "Brian/Perrin42", edition: EDITION, year: 3062, tons: 30, safe: 10, fuelTons: 5,
    armor: { type: "standard", tons: 8.5, points: wings(40, 34, 28) }, heatSinks: { type: "double", count: 0 }, mounts: ER_MEDIUM_WINGS, bv: 705, remark: YEAR,
  },
];

const facings = (NO: number, fore: number, aftSide: number, AF: number) => ({ NO, FL: fore, FR: fore, AL: aftSide, AR: aftSide, AF });
const double = (count: number) => ({ type: "double", count });
const LFC = "lamellor-ferro-carbide";

// The Dreadnought: 75 rounds for each naval Gauss cannon and 50 for each autocannon.
const gauss = (count: number) => [["heavy-n-gauss-clan", count], ["ammo-heavy-n-gauss-clan", 1, count * 37.5]] as const;
const nac40 = (count: number) => [["nac-40-clan", count], ["ammo-nac-40-clan", 1, count * 60]] as const;
const ar10 = (count: number, barracudas: number) => [["ar-10-launcher-clan", count], ["ammo-killer-whale-clan", 1, count * 300], ["ammo-barracuda-clan", 1, barracudas * 30]] as const;
const lrms = (count: number, tons: number) => [["lrm-20-clan", count], ["artemis-iv-clan", count], ["ammo-lrm-20-clan", 1, tons]] as const;
const SMALL = "er-small-laser-clan";
const FEW = (says: number, book: number): string => `Its page gives it a crew of ${String(says)}; the book asks for ${String(book)}.`;
const SPLIT = "Its page gives its ammunition in one sum; how much of it each arc has is our choice.";

/** Under AeroTech 2, whose drives, sails and structure are those their pages print. */
export const TRO42_SHIPS: readonly LiveShip[] = [
  {
    id: "tro42-aerotech-dread1", chassis: "CW Dreadnought", model: "Battleship", techBase: "clan", from: { ...page("TRO/aerotech/dread1"), by: "Timberwolf" }, year: 3064, tons: 2_500_000, safe: 3, si: 132, fuelTons: 2050,
    armor: { type: LFC, tons: 6584, points: facings(1220, 1220, 1220, 1220) }, heatSinks: double(1173), crew: 655, systems: { "docking-hardpoint": 6, "grav-deck-medium": 6, "lithium-fusion-battery": 1, hpg: 1 }, quarters: {},
    bays: [{ kind: "fighter", capacity: 35, doors: 3 }, { kind: "fighter", capacity: 35, doors: 3 }, { kind: "small-craft", capacity: 10, doors: 2 }, { kind: "cargo", capacity: 30000, doors: 3 }],
    arms: [["NO", ...gauss(9), ...nac40(6), ...ar10(4, 26)], ["FL FR", ...gauss(6)], ["LB RB", ...gauss(15), ...nac40(3)], ["AL AR", ...nac40(3), ...ar10(2, 12)], ["AF", ...gauss(3), ...nac40(6)]],
    bv: 456433, remark: `Its page gives its two fighter bays seven doors each; the book allows a ship eight for all its craft, so they have three each. ${SPLIT}`,
  },
  {
    id: "tro42-aerotech-eiskatze1", chassis: "Eis Katze", model: "Corvette", from: { ...page("TRO/aerotech/eiskatze1"), by: "Snow Cheetah" }, year: 2735, tons: 120_000, safe: 3, si: 60, fuelTons: 4500,
    armor: { type: "ferro-carbide", tons: 144, points: facings(40, 35, 34, 31) }, heatSinks: double(302), crew: 86, systems: { "docking-hardpoint": 2, "grav-deck-medium": 2 }, quarters: {},
    bays: [{ kind: "fighter", capacity: 18, doors: 3 }, { kind: "small-craft", capacity: 12, doors: 2 }, { kind: "cargo", capacity: 13319, doors: 2 }],
    arms: [
      ["NO", ["medium-n-ppc-is", 4], ["er-ppc-is", 3], ["er-large-laser-is", 3], ["medium-pulse-laser-is", 5], ["ams-is", 3], ["ammo-ams-is", 1, 26]],
      ["FL FR LB RB AL AR", ["er-ppc-is", 2], ["er-large-laser-is", 2], ["medium-pulse-laser-is", 4], ["ams-is", 2], ["ammo-ams-is", 1, 18]],
      ["AF", ["er-ppc-is", 1], ["er-large-laser-is", 1], ["medium-pulse-laser-is", 1], ["ams-is", 1], ["ammo-ams-is", 1, 6]],
    ],
    bv: 23659, remark: SPLIT,
  },
  {
    id: "tro42-aerotech-sabre", chassis: "Sabre", model: "Assault DropShip", unitType: "dropship", shape: "aerodyne", techBase: "clan", from: page("TRO/aerotech/sabre"), year: 3062, tons: 1900, safe: 8, si: 16, fuelTons: 250,
    armor: { type: "standard", tons: 62, points: wings(450, 250, 350) }, heatSinks: double(50), crew: 12, systems: {}, quarters: {},
    bays: [{ kind: "cargo", capacity: 132, doors: 3 }],
    arms: [
      ["NO", ["er-ppc-clan", 4], ["gauss-rifle-clan", 3], ["er-medium-laser-clan", 3], ["streak-srm-6-clan", 1], ["ams-clan", 4], ["ammo-gauss-rifle-clan", 1, 12], ["ammo-streak-srm-6-clan", 1, 4], ["ammo-ams-clan", 1, 8]],
      ["LW RW", ["er-pulse-laser-large-clan", 4], ["streak-lrm-20-clan", 2], ["er-medium-laser-clan", 4], ["ammo-streak-lrm-20-clan", 1, 10]],
      ["AF", ["er-medium-laser-clan", 1], ["streak-srm-6-clan", 1], ["streak-lrm-20-clan", 1], ["laser-anti-missile-system-clan", 3], ["ammo-streak-srm-6-clan", 1, 2], ["ammo-streak-lrm-20-clan", 1, 6]],
    ],
    bv: 13368, remark: `Its page lists no ammunition. It has the tons for some, so its 52 tons are our choice. ${FEW(10, 12)}`,
  },
  {
    id: "tro42-aerotech-sklabos1", chassis: "Sklabos", model: "Corvette", techBase: "clan", from: { ...page("TRO/aerotech/sklabos1"), by: "Timberwolf" }, year: 3049, tons: 328_000, safe: 2, si: 30, fuelTons: 1000,
    armor: { type: LFC, tons: 195.5, points: facings(46, 38, 38, 35) }, heatSinks: double(1), crew: 140, systems: { "grav-deck-small": 1, "lithium-fusion-battery": 1 }, quarters: {},
    bays: [{ kind: "small-craft", capacity: 10, doors: 2 }, { kind: "cargo", capacity: 100000, doors: 10 }, { kind: "cargo", capacity: 2214, doors: 4 }],
    arms: [
      ["NO", ["heavy-n-gauss-clan", 1], ["ammo-heavy-n-gauss-clan", 1, 60], ["nl-55-clan", 2], ["large-pulse-laser-clan", 2], [SMALL, 15]],
      ["FL FR", ["medium-n-gauss-clan", 1], ["ammo-medium-n-gauss-clan", 1, 20], [SMALL, 16]],
      ["LB RB", ["large-pulse-laser-clan", 5], [SMALL, 15]],
      ["AL AR", [SMALL, 15]],
      ["AF", [SMALL, 20]],
    ],
    bv: 31428, remark: `Its page has 21 weapons in the nose. More than 20 in one arc need 922 tons of fire control, which it does not have, and no arc can take one more, so one of the 16 small lasers there is left out. Its page puts two lines of large pulse lasers on the left broadside and none on the right; one of them is on the right here. ${FEW(108, 140)}`,
  },
  {
    id: "tro42-aerotech-vincentmk43", chassis: "Vincent Mk 43", model: "Corvette 2", techBase: "clan", from: { ...page("TRO/aerotech/vincentmk43"), by: "Timberwolf" }, year: 3063, tons: 412_000, safe: 4, si: 40, fuelTons: 2070,
    armor: { type: LFC, tons: 300, points: facings(58, 60, 60, 56) }, heatSinks: double(1), crew: 146, systems: { "grav-deck-small": 1, "lithium-fusion-battery": 1 }, quarters: {},
    bays: [{ kind: "fighter", capacity: 10, doors: 2 }, { kind: "small-craft", capacity: 4, doors: 1 }, { kind: "cargo", capacity: 90000, doors: 1 }],
    arms: [
      ["NO", ["barracuda-clan", 4], ["ammo-barracuda-clan", 1, 1200], ...lrms(9, 36), ["er-large-laser-clan", 4]],
      ["FL FR", ["er-large-laser-clan", 4], ["medium-pulse-laser-clan", 12]],
      ["LB RB", ["nac-10-clan", 2], ["ammo-nac-10-clan", 1, 22], ...lrms(6, 26)],
      ["AF", ...lrms(3, 12)],
    ],
    bv: 37355, remark: `Another designer has a Vincent Mk 43 with other weapons, so ours has the next number. ${SPLIT} ${FEW(128, 146)}`,
  },
];

/** The one with the weapon lines of BattleSpace, which has no single weapons to build from: figure for figure as its page prints it. */
const ARCS = ["FL", "FR", "AL", "AR"] as const;
export const TRO42_BATTLESPACE_SHIPS: readonly { readonly id: string; readonly page: string; readonly by: string; readonly design: BsDesign }[] = [
  {
    id: "tro42-dsca-is-seeker2", page: page("DSCA/IS/Seeker2").page, by: "Dave",
    design: {
      page: 1, name: "Seeker", designation: "Mk II", kind: "dropship", type: "Military Spheroid", use: "Combined arms carrier", tech: "Star League", introduced: 3056, mass: 3980, dimensions: { length: 91, width: 90, height: 90 },
      fuelTons: 150, fuelPoints: 900, tonsPerBurnDay: 1.84, safeThrust: 5, maxThrust: 8, armor: { Fore: 15, Side: 16, Aft: 11 }, heatSinks: 63,
      weapons: [
        ...ARCS.map((arc) => ({ arc, weaponClass: "Laser", heat: 22, s: 2, m: 2, l: 1, e: null })),
        ...["Nose", ...ARCS].map((arc) => ({ arc, weaponClass: "Point", heat: 3, s: 1, m: null, l: null, e: null })),
      ],
      cargoTons: 6,
      cargoBays: [{ number: 1, text: "'Mechs (4) or vehicles", doors: 2 }, { number: 2, text: "'Mechs (4) or vehicles", doors: 2 }, { number: 3, text: "Cargo, infantry", doors: 3 }],
      crew: 23, cost: 77_949_400, revenuePerMission: 75_000, extras: { "Structural Integrity": "10", "Life Boats": "9" },
      notes: "Its two bays carry 'Mechs or vehicles, 800 tons at most: up to 8 'Mechs, 12 heavy vehicles or 24 light ones. One 'Mech takes the clamps of one and a half heavy vehicles or of three light ones.",
    },
  },
];
