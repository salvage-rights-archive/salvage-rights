// The four fighters of the Dragon's Teeth Mercenary Division (data/dragons-teeth-ships.ts). Two weigh more than they may, so each is here twice: legal with less fuel, and as printed at Unlimited.
// Its "Advanced Ferro Aluminum" gives 17.9 points a ton, which is ferro-aluminum.
import { DEFAULT_AERO_EDITION } from "./aero";
import { dragonsTeethPage } from "./dragons-teeth-ships";
import type { LiveFighter } from "./live-aero";

const ER_MEDIUM = "er-medium-laser-is";

export const DRAGONS_TEETH_FIGHTERS: readonly LiveFighter[] = [
  {
    id: "dragons-teeth-blackbird", chassis: "Blackbird", model: "SF-27", ...dragonsTeethPage("SF27_Blackbird.html"), edition: "aerotech2", year: 3063, tons: 40, safe: 10, engine: "xl", fuelTons: 3,
    armor: { type: "ferro-aluminum", tons: 12, points: { NO: 71, LW: 51, RW: 51, AF: 42 } }, heatSinks: { type: "double", count: 0 },
    mounts: [["NO", "large-pulse-laser-is"], ["NO", "guardian-ecm-suite-is"], ["NO", "targeting-computer-is"]], bv: 1031,
  },
  {
    id: "dragons-teeth-tempest", chassis: "Tempest", model: "SF-107", ...dragonsTeethPage("SF107_Tempest.html"), edition: "aerotech2", year: 3063, tons: 50, safe: 9, engine: "xl", fuelTons: 4,
    armor: { type: "ferro-aluminum", tons: 13.5, points: { NO: 74, LW: 58, RW: 58, AF: 52 } }, heatSinks: { type: "double", count: 0 },
    mounts: [["NO", "medium-pulse-laser-is"], ["NO", "medium-pulse-laser-is"], ["LW", ER_MEDIUM], ["LW", ER_MEDIUM], ["RW", ER_MEDIUM], ["RW", ER_MEDIUM], ["AF", ER_MEDIUM], ["AF", ER_MEDIUM], ["NO", "guardian-ecm-suite-is"], ["NO", "targeting-computer-is"]], bv: 1601,
    remark: "Its page prints 242 points of armor, which is what its tons buy, but places only 240. We gave the other two to the wings.",
  },
  {
    id: "dragons-teeth-starfire", chassis: "StarFire", model: "SAF-106", ...dragonsTeethPage("SAF_Starfire.html"), edition: DEFAULT_AERO_EDITION, year: 3081, tons: 40, safe: 8, engine: "xl", fuelTons: 1.5,
    armor: { type: "ferro-aluminum", tons: 8, points: { NO: 45, LW: 34, RW: 34, AF: 30 } }, heatSinks: { type: "double", count: 2 },
    mounts: [["NO", "large-pulse-laser-is"], ["NO", "streak-srm-4-is"], ["NO", "ammo-streak-srm-4-is"], ["LW", ER_MEDIUM], ["RW", ER_MEDIUM], ["AF", "medium-pulse-laser-is"], ["NO", "guardian-ecm-suite-is"], ["NO", "targeting-computer-is"]], bv: 1259,
    remark: "What its page lists weighs 2.5 tons more than the fighter may. This is the legal version: it carries 1.5 tons of fuel in place of the page's 4, and all the rest is as printed. The version with all its fuel is here too, at Unlimited.",
  },
  {
    id: "dragons-teeth-starfire-printed", chassis: "StarFire", model: "SAF-106 (as printed)", ...dragonsTeethPage("SAF_Starfire.html"), edition: DEFAULT_AERO_EDITION, unlimited: true, year: 3081, tons: 40, safe: 8, engine: "xl", fuelTons: 4,
    armor: { type: "ferro-aluminum", tons: 8, points: { NO: 45, LW: 34, RW: 34, AF: 30 } }, heatSinks: { type: "double", count: 2 },
    mounts: [["NO", "large-pulse-laser-is"], ["NO", "streak-srm-4-is"], ["NO", "ammo-streak-srm-4-is"], ["LW", ER_MEDIUM], ["RW", ER_MEDIUM], ["AF", "medium-pulse-laser-is"], ["NO", "guardian-ecm-suite-is"], ["NO", "targeting-computer-is"]], bv: 1259,
    remark: "This is the fighter just as its page lists it, with 4 tons of fuel. It weighs 2.5 tons more than the 40 it may, which no book allows, so it is at Unlimited. The version with less fuel is the legal one.",
  },
  {
    id: "dragons-teeth-tigershark", chassis: "Tigershark", model: "SRF-21", ...dragonsTeethPage("SRF_Tigershark.html"), edition: "aerotech2", year: 3075, tons: 25, safe: 13, engine: "xl", fuelTons: 2,
    armor: { type: "ferro-aluminum", tons: 7, points: { NO: 35, LW: 30, RW: 30, AF: 30 } }, heatSinks: { type: "double", count: 0 },
    mounts: [["NO", ER_MEDIUM], ["NO", ER_MEDIUM], ["LW", ER_MEDIUM], ["RW", ER_MEDIUM], ["NO", "targeting-computer-is"]], bv: 1294,
    remark: "What its page lists weighs 3 tons more than the fighter may. This is the legal version: it carries 2 tons of fuel in place of the page's 5, and all the rest is as printed. The version with all its fuel is here too, at Unlimited.",
  },
  {
    id: "dragons-teeth-tigershark-printed", chassis: "Tigershark", model: "SRF-21 (as printed)", ...dragonsTeethPage("SRF_Tigershark.html"), edition: DEFAULT_AERO_EDITION, unlimited: true, year: 3075, tons: 25, safe: 13, engine: "xl", fuelTons: 5,
    armor: { type: "ferro-aluminum", tons: 7, points: { NO: 35, LW: 30, RW: 30, AF: 30 } }, heatSinks: { type: "double", count: 0 },
    mounts: [["NO", ER_MEDIUM], ["NO", ER_MEDIUM], ["LW", ER_MEDIUM], ["RW", ER_MEDIUM], ["NO", "targeting-computer-is"]], bv: 1336,
    remark: "This is the fighter just as its page lists it, with 5 tons of fuel. It weighs 3 tons more than the 25 it may, which no book allows, so it is at Unlimited. The version with less fuel is the legal one.",
  },
];
