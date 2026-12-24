// The numbers of Heavy Metal Vehicle (.hmv, "V2.00"), with our own name for each. It numbers the weapons as its sister Heavy Metal Pro does (./codes.ts), so this file adds only what a
// vehicle was seen to carry. A number that is missing is reported to the player as unknown and is never guessed.
import { HMP_CLAN, HMP_IS } from "./codes";
import type { Codes } from "./codes";
import type { Coded, Tech } from "./mech";

const codes = (tech: Tech, table: Record<number, string>): [number, Coded][] => Object.entries(table).map(([code, name]) => [Number(code), { name, tech }]);

/** Where the two programs part: here 297 and 298 are a drone carrier's control and links and the rocket launchers start at 299; the others were seen on a 'Mech only. */
const MECH_ONLY = new Set([36, 247, 286, 296, 297, 298, 299, 300, 301, 302, 303]);
const shared = (table: Codes): [number, Coded][] => [...table].filter(([code]) => !MECH_ONLY.has(code));

export const HMV_IS: Codes = new Map([
  ...shared(HMP_IS),
  ...codes("inner-sphere", {
    51: "ER Large Laser",
    52: "ER PPC",
    53: "Flamer",
    55: "Large Laser",
    56: "Medium Laser",
    57: "Small Laser",
    58: "PPC",
    59: "Large Pulse Laser",
    60: "Medium Pulse Laser",
    61: "Small Pulse Laser",
    62: "Autocannon/2",
    63: "Autocannon/5",
    64: "Autocannon/10",
    65: "Autocannon/20",
    66: "Anti-Missile System",
    70: "Light Gauss Rifle",
    71: "Gauss Rifle",
    75: "LB 2-X AC",
    76: "LB 5-X AC",
    77: "LB 10-X AC",
    78: "LB 20-X AC",
    79: "Machine Gun",
    84: "Ultra AC/2",
    85: "Ultra AC/5",
    86: "Ultra AC/10",
    87: "Ultra AC/20",
    90: "ER Medium Laser",
    91: "ER Small Laser",
    96: "LRM 5",
    97: "LRM 10",
    98: "LRM 15",
    99: "LRM 20",
    103: "SRM 2",
    104: "SRM 4",
    105: "SRM 6",
    106: "Streak SRM 2",
    107: "Streak SRM 4",
    108: "Streak SRM 6",
    111: "Thunderbolt 15",
    112: "Thunderbolt 20",
    113: "Arrow IV",
    114: "Angel ECM",
    115: "Beagle Active Probe",
    116: "Bloodhound Active Probe",
    117: "C3 Computer (Master)",
    118: "C3 Computer (Slave)",
    119: "Improved C3 Computer",
    120: "Guardian ECM Suite",
    121: "Narc Missile Beacon",
    122: "TAG",
    128: "SRM 4 (OS)",
    133: "Flamer (Vehicle)",
    134: "Long Tom Artillery",
    135: "Sniper Artillery",
    136: "Thumper Artillery",
    137: "MRM 10",
    138: "MRM 20",
    139: "MRM 30",
    140: "MRM 40",
    146: "LRT 5",
    149: "LRT 20",
    151: "SRT 4",
    152: "SRT 6",
    249: "Lift Hoist",
    // The Tactical Handbook's own version, 12 tons and 15 shots a ton; we have no such gun, only caseless ammunition.
    259: "Caseless AC/10 (Tactical Handbook)",
    263: "Hyper-Velocity AC/10",
    273: "Extended LRM 20",
    // The Tactical Handbook's Thunderbolts weigh 3, 6, 8 and 11 tons, not what ours do.
    281: "Thunderbolt 5 (Tactical Handbook)",
    282: "Thunderbolt 10 (Tactical Handbook)",
    283: "Thunderbolt 15 (Tactical Handbook)",
    284: "Thunderbolt 20 (Tactical Handbook)",
    289: "Rotary AC/2",
    290: "Rotary AC/5",
    291: "Heavy Gauss Rifle",
    299: "Rocket Launcher 10",
    300: "Rocket Launcher 15",
    301: "Rocket Launcher 20",
  }),
]);
export const HMV_CLAN: Codes = new Map([
  ...shared(HMP_CLAN),
  ...codes("clan", {
    51: "ER Large Laser",
    52: "ER Medium Laser",
    53: "ER Small Laser",
    54: "ER PPC",
    60: "Large Pulse Laser",
    61: "Medium Pulse Laser",
    62: "Small Pulse Laser",
    64: "Anti-Missile System",
    65: "Gauss Rifle",
    67: "LB 5-X AC",
    68: "LB 10-X AC",
    69: "LB 20-X AC",
    70: "Machine Gun",
    71: "Ultra AC/2",
    72: "Ultra AC/5",
    73: "Ultra AC/10",
    74: "Ultra AC/20",
    75: "LRM 5",
    76: "LRM 10",
    77: "LRM 15",
    78: "LRM 20",
    79: "SRM 2",
    81: "SRM 6",
    82: "Streak SRM 2",
    83: "Streak SRM 4",
    84: "Streak SRM 6",
    85: "Arrow IV",
    87: "Active Probe",
    88: "ECM Suite",
    90: "TAG",
    91: "ER Micro Laser",
    103: "Long Tom Artillery",
    128: "Heavy Large Laser",
    129: "Heavy Medium Laser",
    173: "Light Machine Gun",
    252: "ATM 3",
    253: "ATM 6",
    254: "ATM 9",
    255: "ATM 12",
    292: "Rotary AC/2",
    294: "Rotary AC/10",
  }),
]);
/** On a mixed-tech vehicle the Inner Sphere items keep their numbers and a Clan item has its own with this added, but for the few below. */
export const HMV_MIXED_CLAN = 116;
export const HMV_MIXED: Codes = new Map(codes("clan", { 94: "Light Machine Gun" }));
/** The first number of the items the designer defined for himself, whose names the file gives at its end. */
export const HMV_CUSTOM = 431;

/** The motive type's bit, in Mordel's words. */
export const HMV_MOTIVES: Record<number, string> = { 8: "Tracked", 16: "Wheeled", 32: "Hover", 64: "VTOL", 128: "Hydrofoil", 256: "Submarine", 512: "Naval" };
export const HMV_ENGINES: Record<number, string> = { 0: "Internal Combustion", 1: "Fusion", 2: "XL", 3: "XXL", 4: "Light" };
export const HMV_ARMORS: Record<number, string> = { 0: "Standard", 1: "Ferro-Fibrous", 2: "Reactive", 3: "Laser-Reflective", 5: "Heavy Ferro-Fibrous" };
