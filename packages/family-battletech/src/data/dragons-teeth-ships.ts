// The ships of the Dragon's Teeth Mercenary Division, a site of about 2001 that is gone: its own mercenary command, up to 3095, with the yards of Iron Wings Naval Assets.
// Under AeroTech 2, the rules its sheets name. The figures are the site's own pages'; what we had to work out is in each remark, and the stories are a Dig Digest (ui/fan-tro/UnitPage.tsx).
import type { LiveMechSite } from "./live-mechs";
import type { LiveShip } from "./live-ships";

export const DRAGONS_TEETH: LiveMechSite = { id: "dragons-teeth", maker: "Dragon's Teeth Mercenary Division", gone: true };
/** The site names no author; this is the name in its address. */
export const DRAGONS_TEETH_BY = "ketsuen_ryu";
/** The stories its pages tell of them, by unit id. */
export const DRAGONS_TEETH_DIGEST = "site/dragons-teeth";
export const dragonsTeethPage = (file: string) => ({ site: DRAGONS_TEETH, page: `https://web.archive.org/web/2001/http://www.geocities.com/ketsuen_ryu/${file}`, by: DRAGONS_TEETH_BY });

export const DRAGONS_TEETH_SHIPS: readonly LiveShip[] = [
  {
    id: "dragons-teeth-istari", from: dragonsTeethPage("SLCC_Istari.html"), chassis: "Istari", model: "Command Ship", year: 3083, tons: 2400000, safe: 4, si: 75, fuelTons: 8000,
    armor: { type: "lamellor-ferro-carbide", tons: 3600, points: { NO: 667, FL: 607, FR: 607, AL: 607, AR: 607, AF: 553 } }, heatSinks: { type: "double", count: 5600 }, crew: 880, systems: { "docking-hardpoint": 8, "grav-deck-small": 2, "grav-deck-medium": 1, "lithium-fusion-battery": 1, hpg: 1 }, quarters: {},
    bays: [{ kind: "fighter", capacity: 54, doors: 2 }, { kind: "mech", capacity: 48, doors: 2 }, { kind: "small-craft", capacity: 1, doors: 1 }, { kind: "cargo", capacity: 37240, doors: 1 }, { kind: "fighter", capacity: 54, doors: 2 }],
    arms: [
      ["NO", ["medium-n-gauss-is", 8], ["ammo-medium-n-gauss-is", 1, 96], ["heavy-n-ppc-is", 8], ["nac-30-is", 6], ["ammo-nac-30-is", 1, 135], ["killer-whale-is", 4], ["ammo-killer-whale-is", 1, 2000]],
      ["FL FR", ["er-ppc-is", 20], ["large-pulse-laser-is", 20], ["lrm-15-is", 20], ["artemis-iv-is", 20], ["ammo-lrm-15-is", 1, 125], ["gauss-rifle-is", 20], ["ammo-gauss-rifle-is", 1, 125]],
      ["LB RB", ["heavy-n-ppc-is", 8], ["nac-30-is", 11], ["ammo-nac-30-is", 1, 248], ["medium-n-gauss-is", 8], ["ammo-medium-n-gauss-is", 1, 96]],
      ["AL AR", ["er-ppc-is", 20], ["large-pulse-laser-is", 20], ["lrm-15-is", 20], ["artemis-iv-is", 20], ["ammo-lrm-15-is", 1, 125], ["gauss-rifle-is", 20], ["ammo-gauss-rifle-is", 1, 125]],
      ["AF", ["medium-n-gauss-is", 8], ["ammo-medium-n-gauss-is", 1, 96], ["heavy-n-ppc-is", 6], ["nac-30-is", 5], ["ammo-nac-30-is", 1, 113], ["killer-whale-is", 2], ["ammo-killer-whale-is", 1, 1000]],
    ],
    printedBv: 465118, bv: 464569, remark: "The story on its page has the first one leave the dock in 3083. Its 7,440 tons of spare parts are in the cargo bay.",
  },
  {
    id: "dragons-teeth-yamato", from: dragonsTeethPage("SDRD_Yamato.html"), chassis: "Yamato", model: "Dreadnought", year: 3067, tons: 2400000, safe: 3, si: 97, fuelTons: 18000,
    armor: { type: "lamellor-ferro-carbide", tons: 4656, points: { NO: 860, FL: 786, FR: 786, AL: 786, AR: 786, AF: 712 } }, heatSinks: { type: "double", count: 9526 }, crew: 835, systems: { "docking-hardpoint": 16, "grav-deck-medium": 2, "grav-deck-small": 4 }, quarters: {},
    bays: [{ kind: "fighter", capacity: 168, doors: 6 }, { kind: "vehicle-light", capacity: 108, doors: 1 }, { kind: "cargo", capacity: 75700, doors: 1 }, { kind: "small-craft", capacity: 12, doors: 1 }, { kind: "infantry-motorized", capacity: 12, doors: 1 }, { kind: "mech", capacity: 72, doors: 1 }],
    arms: [
      ["NO", ["nac-40-is", 5], ["ammo-nac-40-is", 1, 108], ["nac-30-is", 6], ["ammo-nac-30-is", 1, 88], ["medium-n-gauss-is", 2], ["ammo-medium-n-gauss-is", 1, 12], ["heavy-n-ppc-is", 6], ["screen-launcher-is", 3], ["ammo-screen-launcher-is", 1, 330], ["heavy-n-gauss-is", 1], ["ammo-heavy-n-gauss-is", 1, 8]],
      ["FL FR", ["heavy-n-ppc-is", 8], ["nac-30-is", 2], ["ammo-nac-30-is", 1, 32], ["ams-is", 4], ["ammo-ams-is", 1, 40], ["gauss-rifle-is", 6], ["ammo-gauss-rifle-is", 1, 30], ["screen-launcher-is", 2], ["ammo-screen-launcher-is", 1, 320]],
      ["LB RB", ["heavy-n-ppc-is", 12], ["nac-40-is", 3], ["ammo-nac-40-is", 1, 54], ["nac-30-is", 3], ["ammo-nac-30-is", 1, 36], ["heavy-n-gauss-is", 2], ["ammo-heavy-n-gauss-is", 1, 20], ["screen-launcher-is", 2], ["ammo-screen-launcher-is", 1, 320]],
      ["AL AR", ["heavy-n-ppc-is", 8], ["nac-40-is", 1], ["ammo-nac-40-is", 1, 18], ["nac-30-is", 1], ["ammo-nac-30-is", 1, 12], ["ams-is", 4], ["ammo-ams-is", 1, 40], ["gauss-rifle-is", 6], ["ammo-gauss-rifle-is", 1, 30], ["screen-launcher-is", 2], ["ammo-screen-launcher-is", 1, 320]],
      ["AF", ["heavy-n-ppc-is", 8], ["nac-20-is", 6], ["ammo-nac-20-is", 1, 48], ["nac-30-is", 4], ["ammo-nac-30-is", 1, 64], ["heavy-n-gauss-is", 2], ["ammo-heavy-n-gauss-is", 1, 18], ["screen-launcher-is", 2], ["ammo-screen-launcher-is", 1, 320]],
    ],
    printedBv: 425552, bv: 426759, remark: "Its page leaves out the extra fire control that the book asks for with more than 20 weapons in an arc, 42,154.8 tons here. Its cargo bay pays for that: it holds 75,700 tons, where the page has 48,000 of cargo and 61,244 of spare parts. Its small craft lost one of their two doors, for AeroTech 2 allows eight that launch. Where its page gives a bay no doors, we count one.",
  },
  {
    id: "dragons-teeth-greywolf", from: dragonsTeethPage("WDBC_Greywolf.htm"), chassis: "Greywolf", model: "Battlecruiser", year: 3060, tons: 950000, safe: 4, si: 61, fuelTons: 4550,
    armor: { type: "lamellor-ferro-carbide", tons: 1159, points: { NO: 220, FL: 199, FR: 199, AL: 199, AR: 199, AF: 179 } }, heatSinks: { type: "double", count: 3413 }, crew: 319, systems: { "docking-hardpoint": 4, "grav-deck-small": 2 }, quarters: {},
    bays: [{ kind: "fighter", capacity: 20, doors: 3 }, { kind: "fighter", capacity: 20, doors: 3 }, { kind: "small-craft", capacity: 2, doors: 2 }, { kind: "cargo", capacity: 8115, doors: 1 }],
    arms: [
      ["NO", ["heavy-n-ppc-is", 5], ["er-ppc-is", 2], ["large-pulse-laser-is", 2], ["nac-30-is", 5], ["ammo-nac-30-is", 1, 58], ["medium-n-gauss-is", 2], ["ammo-medium-n-gauss-is", 1, 12], ["ams-is", 4], ["ammo-ams-is", 1, 8]],
      ["FL FR", ["er-ppc-is", 5], ["large-pulse-laser-is", 5], ["nac-30-is", 2], ["ammo-nac-30-is", 1, 23], ["ams-is", 4], ["ammo-ams-is", 1, 8], ["gauss-rifle-is", 5], ["ammo-gauss-rifle-is", 1, 30], ["lb-10-x-ac-is", 5], ["ammo-lb-10-x-is", 1, 24]],
      ["LB RB", ["heavy-n-ppc-is", 6], ["nac-30-is", 6], ["ammo-nac-30-is", 1, 69], ["medium-n-gauss-is", 3], ["ammo-medium-n-gauss-is", 1, 24], ["gauss-rifle-is", 2], ["ammo-gauss-rifle-is", 1, 12], ["lb-10-x-ac-is", 2], ["ammo-lb-10-x-is", 1, 10]],
      ["AL AR", ["er-ppc-is", 5], ["large-pulse-laser-is", 5], ["ams-is", 4], ["ammo-ams-is", 1, 8], ["gauss-rifle-is", 5], ["ammo-gauss-rifle-is", 1, 30], ["lb-10-x-ac-is", 5], ["ammo-lb-10-x-is", 1, 24]],
      ["AF", ["heavy-n-ppc-is", 5], ["er-ppc-is", 2], ["large-pulse-laser-is", 2], ["nac-30-is", 4], ["ammo-nac-30-is", 1, 46], ["ams-is", 4], ["ammo-ams-is", 1, 8]],
    ],
    printedBv: 303891, bv: 305932, remark: "An older page of the same site has it with 1,150 tons of armor and 25,000 tons of cargo; this is the newer one. Its 8,115 tons of spare parts are in the cargo bay.",
  },
  {
    id: "dragons-teeth-norfolk", from: dragonsTeethPage("SFC_Norfolk.html"), chassis: "Norfolk", model: "Fleet Carrier", year: 3067, tons: 810000, safe: 4, si: 54, fuelTons: 9200,
    armor: { type: "lamellor-ferro-carbide", tons: 874.5, points: { NO: 170, FL: 150, FR: 150, AL: 150, AR: 150, AF: 135 } }, heatSinks: { type: "double", count: 1737 }, crew: 338, systems: { "grav-deck-small": 2, "grav-deck-medium": 1, "lithium-fusion-battery": 1 }, quarters: {},
    bays: [{ kind: "small-craft", capacity: 12, doors: 1 }, { kind: "fighter", capacity: 98, doors: 1 }, { kind: "fighter", capacity: 98, doors: 1 }, { kind: "cargo", capacity: 25005.5, doors: 1 }],
    arms: [
      ["NO", ["heavy-n-ppc-is", 4], ["medium-n-gauss-is", 4], ["ammo-medium-n-gauss-is", 1, 64], ["barracuda-t-is", 4], ["ammo-barracuda-t-is", 1, 1240], ["ams-is", 4], ["ammo-ams-is", 1, 20], ["screen-launcher-is", 1], ["ammo-screen-launcher-is", 1, 110]],
      ["FL FR", ["gauss-rifle-is", 20], ["ammo-gauss-rifle-is", 1, 100], ["lb-10-x-ac-is", 20], ["ammo-lb-10-x-is", 1, 100], ["large-pulse-laser-is", 20], ["ams-is", 21], ["ammo-ams-is", 1, 105]],
      ["LB RB", ["heavy-n-ppc-is", 3], ["light-n-ppc-is", 1], ["medium-n-gauss-is", 4], ["ammo-medium-n-gauss-is", 1, 64], ["barracuda-t-is", 4], ["ammo-barracuda-t-is", 1, 1240]],
      ["AL AR", ["gauss-rifle-is", 20], ["ammo-gauss-rifle-is", 1, 100], ["lb-10-x-ac-is", 20], ["ammo-lb-10-x-is", 1, 100], ["large-pulse-laser-is", 20], ["ams-is", 20], ["ammo-ams-is", 1, 100]],
      ["AF", ["heavy-n-ppc-is", 4], ["barracuda-t-is", 2], ["ammo-barracuda-t-is", 1, 620], ["ams-is", 4], ["ammo-ams-is", 1, 20]],
    ],
    printedBv: 203242, bv: 204853, remark: "Its page rounds the armor up to 875 tons, where its structure allows 874.8; the points are the same. Its 25,005.5 tons of spare parts are in the cargo bay. Where its page gives a bay no doors, we count one.",
  },
  {
    id: "dragons-teeth-hannibal", from: dragonsTeethPage("SHC_Hannibal.html"), chassis: "Hannibal", model: "Heavy Carrier/Cruiser", year: 3067, tons: 730000, safe: 2, si: 86, fuelTons: 8400,
    armor: { type: "lamellor-ferro-carbide", tons: 1253, points: { NO: 244, FL: 217, FR: 217, AL: 217, AR: 217, AF: 195 } }, heatSinks: { type: "double", count: 3458 }, crew: 258, systems: { "docking-hardpoint": 8, "grav-deck-small": 2 }, quarters: {},
    bays: [{ kind: "fighter", capacity: 54, doors: 4 }, { kind: "fighter", capacity: 54, doors: 4 }, { kind: "cargo", capacity: 14631, doors: 1 }],
    arms: [
      ["NO", ["nac-30-is", 5], ["ammo-nac-30-is", 1, 202], ["heavy-n-ppc-is", 3], ["ams-is", 2], ["ammo-ams-is", 1, 5]],
      ["FL FR", ["nac-30-is", 5], ["ammo-nac-30-is", 1, 202], ["heavy-n-ppc-is", 2], ["ams-is", 2], ["ammo-ams-is", 1, 5]],
      ["LB RB", ["nac-30-is", 5], ["ammo-nac-30-is", 1, 202], ["heavy-n-ppc-is", 2], ["ams-is", 2], ["ammo-ams-is", 1, 5]],
      ["AL AR", ["nac-30-is", 5], ["ammo-nac-30-is", 1, 202], ["heavy-n-ppc-is", 2], ["ams-is", 2], ["ammo-ams-is", 1, 5]],
      ["AF", ["nac-30-is", 5], ["ammo-nac-30-is", 1, 202], ["heavy-n-ppc-is", 2], ["ams-is", 2], ["ammo-ams-is", 1, 5]],
    ],
    printedBv: 271732, bv: 271732, remark: "Its 7,331 tons of spare parts are in the cargo bay. Where its page gives a bay no doors, we count one.",
  },
  {
    id: "dragons-teeth-odin", from: dragonsTeethPage("SCC_Odin.html"), chassis: "Odin", model: "Command Cruiser", year: 3067, tons: 650000, safe: 3, si: 75, fuelTons: 8000,
    armor: { type: "ferro-carbide", tons: 974.5, points: { NO: 152, FL: 138, FR: 138, AL: 138, AR: 138, AF: 124 } }, heatSinks: { type: "double", count: 2627 }, crew: 260, systems: { "docking-hardpoint": 6, "grav-deck-medium": 2, "grav-deck-small": 1, "lithium-fusion-battery": 1, hpg: 1 }, quarters: {},
    bays: [{ kind: "vehicle-light", capacity: 24, doors: 1 }, { kind: "fighter", capacity: 7, doors: 2 }, { kind: "mech", capacity: 12, doors: 3 }, { kind: "infantry-motorized", capacity: 6, doors: 1 }, { kind: "cargo", capacity: 11100, doors: 1 }],
    arms: [
      ["NO", ["guardian-ecm-suite-is", 2], ["screen-launcher-is", 1], ["ammo-screen-launcher-is", 1, 160], ["nac-25-is", 4], ["ammo-nac-25-is", 1, 36], ["medium-n-ppc-is", 3]],
      ["FL FR", ["guardian-ecm-suite-is", 2], ["screen-launcher-is", 1], ["ammo-screen-launcher-is", 1, 160], ["nac-25-is", 4], ["ammo-nac-25-is", 1, 36], ["medium-n-ppc-is", 3]],
      ["LB RB", ["guardian-ecm-suite-is", 2], ["screen-launcher-is", 1], ["ammo-screen-launcher-is", 1, 160], ["nac-25-is", 4], ["ammo-nac-25-is", 1, 36], ["medium-n-ppc-is", 4]],
      ["AL AR", ["guardian-ecm-suite-is", 2], ["screen-launcher-is", 1], ["ammo-screen-launcher-is", 1, 160], ["nac-25-is", 4], ["ammo-nac-25-is", 1, 36], ["medium-n-ppc-is", 3]],
      ["AF", ["guardian-ecm-suite-is", 2], ["screen-launcher-is", 1], ["ammo-screen-launcher-is", 1, 160], ["nac-25-is", 4], ["ammo-nac-25-is", 1, 36], ["medium-n-ppc-is", 3]],
    ],
    printedBv: 234715, bv: 235464, remark: "Its 11,100 tons of spare parts are in the cargo bay. Where its page gives a bay no doors, we count one.",
  },
  {
    id: "dragons-teeth-seawolf", from: dragonsTeethPage("WDLF_Seawolf.html"), chassis: "Seawolf", model: "Light Frigate", year: 3067, tons: 620000, safe: 5, si: 55, fuelTons: 5200,
    armor: { type: "lamellor-ferro-carbide", tons: 682, points: { NO: 135, FL: 119, FR: 119, AL: 119, AR: 119, AF: 107 } }, heatSinks: { type: "double", count: 1926 }, crew: 245, systems: { "docking-hardpoint": 4, "grav-deck-small": 2 }, quarters: {},
    bays: [{ kind: "fighter", capacity: 30, doors: 6 }, { kind: "small-craft", capacity: 6, doors: 2 }, { kind: "cargo", capacity: 12000, doors: 1 }],
    arms: [
      ["NO", ["nac-30-is", 3], ["ammo-nac-30-is", 1, 48], ["heavy-n-ppc-is", 3], ["killer-whale-t-is", 1], ["ammo-killer-whale-t-is", 1, 510], ["er-ppc-is", 3], ["ams-is", 2], ["ammo-ams-is", 1, 8], ["gauss-rifle-is", 4], ["ammo-gauss-rifle-is", 1, 16]],
      ["FL FR", ["heavy-n-ppc-is", 3], ["er-ppc-is", 3], ["ams-is", 2], ["ammo-ams-is", 1, 8], ["large-pulse-laser-is", 4], ["gauss-rifle-is", 4], ["ammo-gauss-rifle-is", 1, 16]],
      ["LB RB", ["nac-30-is", 3], ["ammo-nac-30-is", 1, 48], ["heavy-n-ppc-is", 1], ["killer-whale-t-is", 1], ["ammo-killer-whale-t-is", 1, 660], ["er-ppc-is", 3], ["ams-is", 1], ["ammo-ams-is", 1, 4], ["gauss-rifle-is", 6], ["ammo-gauss-rifle-is", 1, 24]],
      ["AL AR", ["nl-55-is", 3], ["er-ppc-is", 3], ["ams-is", 2], ["ammo-ams-is", 1, 8], ["large-pulse-laser-is", 4], ["gauss-rifle-is", 4], ["ammo-gauss-rifle-is", 1, 16]],
      ["AF", ["nac-30-is", 1], ["ammo-nac-30-is", 1, 16], ["heavy-n-ppc-is", 1], ["nl-55-is", 3], ["killer-whale-t-is", 1], ["ammo-killer-whale-t-is", 1, 660], ["er-ppc-is", 3], ["ams-is", 2], ["ammo-ams-is", 1, 8], ["large-pulse-laser-is", 4], ["gauss-rifle-is", 4], ["ammo-gauss-rifle-is", 1, 16]],
    ],
    printedBv: 182086, bv: 182199, remark: "Its 5,800 tons of spare parts are in the cargo bay. Where its page gives a bay no doors, we count one.",
  },
  {
    id: "dragons-teeth-ajax", from: dragonsTeethPage("SAC_Ajax.html"), chassis: "Ajax", model: "Assault Carrier", year: 3067, tons: 600000, safe: 5, si: 85, fuelTons: 16000,
    armor: { type: "lamellor-ferro-carbide", tons: 1020, points: { NO: 197, FL: 179, FR: 179, AL: 179, AR: 179, AF: 161 } }, heatSinks: { type: "double", count: 960 }, crew: 205, systems: { "docking-hardpoint": 3, "grav-deck-small": 2, "lithium-fusion-battery": 1 }, quarters: {},
    bays: [{ kind: "fighter", capacity: 63, doors: 1 }, { kind: "cargo", capacity: 18150, doors: 1 }, { kind: "small-craft", capacity: 4, doors: 1 }],
    arms: [
      ["NO", ["heavy-n-ppc-is", 6], ["large-pulse-laser-is", 4], ["er-ppc-is", 4], ["er-large-laser-is", 4], ["medium-n-ppc-is", 2]],
      ["FL FR", ["large-pulse-laser-is", 4], ["er-ppc-is", 4], ["er-large-laser-is", 4], ["screen-launcher-is", 2], ["ammo-screen-launcher-is", 1, 220]],
      ["LB RB", ["medium-n-ppc-is", 3], ["large-pulse-laser-is", 4], ["er-ppc-is", 4], ["er-large-laser-is", 4]],
      ["AL AR", ["large-pulse-laser-is", 4], ["er-ppc-is", 4], ["er-large-laser-is", 4], ["screen-launcher-is", 2], ["ammo-screen-launcher-is", 1, 220]],
      ["AF", ["medium-n-ppc-is", 2], ["large-pulse-laser-is", 4], ["er-ppc-is", 4], ["er-large-laser-is", 4]],
    ],
    printedBv: 83176, bv: 84330, remark: "Its 15,000 tons of spare parts are in the cargo bay. Where its page gives a bay no doors, we count one.",
  },
  {
    id: "dragons-teeth-iron-horse", from: dragonsTeethPage("SHT_IronHorse.html"), chassis: "Iron Horse", model: "Heavy Transport", year: 3067, tons: 600000, safe: 2, si: 69, fuelTons: 44000,
    armor: { type: "lamellor-ferro-carbide", tons: 828, points: { NO: 159, FL: 145, FR: 145, AL: 145, AR: 145, AF: 131 } }, heatSinks: { type: "double", count: 3342 }, crew: 269, systems: { "docking-hardpoint": 4, "grav-deck-small": 2, "grav-deck-medium": 1 }, quarters: {},
    bays: [{ kind: "small-craft", capacity: 9, doors: 1 }, { kind: "cargo", capacity: 30000, doors: 1 }, { kind: "cargo", capacity: 40000, doors: 1 }],
    arms: [
      ["NO", ["heavy-n-ppc-is", 4], ["large-pulse-laser-is", 6], ["er-ppc-is", 6], ["screen-launcher-is", 1], ["ammo-screen-launcher-is", 1, 160]],
      ["FL FR", ["heavy-n-ppc-is", 4], ["large-pulse-laser-is", 6], ["er-ppc-is", 6], ["screen-launcher-is", 1], ["ammo-screen-launcher-is", 1, 160]],
      ["LB RB", ["nl-35-is", 8], ["large-pulse-laser-is", 6], ["er-ppc-is", 6], ["screen-launcher-is", 1], ["ammo-screen-launcher-is", 1, 160]],
      ["AL AR", ["heavy-n-ppc-is", 4], ["large-pulse-laser-is", 6], ["er-ppc-is", 6], ["screen-launcher-is", 1], ["ammo-screen-launcher-is", 1, 160]],
      ["AF", ["heavy-n-ppc-is", 4], ["large-pulse-laser-is", 6], ["er-ppc-is", 6], ["screen-launcher-is", 1], ["ammo-screen-launcher-is", 1, 160]],
    ],
    printedBv: 123379, bv: 124361, remark: "Its page leaves out the extra fire control that the book asks for with more than 20 weapons in an arc, 1,144.8 tons here. Its 10,000 tons of spare parts are in the cargo bay. Where its page gives a bay no doors, we count one.",
  },
  {
    id: "dragons-teeth-tarawa", from: dragonsTeethPage("SAF_Tarawa.html"), chassis: "Tarawa", model: "Assault Frigate", year: 3067, tons: 550000, safe: 6, si: 70, fuelTons: 2000,
    armor: { type: "lamellor-ferro-carbide", tons: 555, points: { NO: 130, FL: 122, FR: 122, AL: 78, AR: 78, AF: 67 } }, heatSinks: { type: "double", count: 91 }, crew: 178, systems: { "docking-hardpoint": 4, "grav-deck-small": 1 }, quarters: {},
    bays: [{ kind: "cargo", capacity: 1430, doors: 1 }],
    arms: [
      ["NO", ["nac-30-is", 4], ["ammo-nac-30-is", 1, 296]],
      ["FL FR", ["nac-30-is", 2], ["ammo-nac-30-is", 1, 148], ["nac-20-is", 2], ["ammo-nac-20-is", 1, 120]],
      ["LB RB", ["nac-30-is", 1], ["ammo-nac-30-is", 1, 77]],
      ["AL AR", ["nl-55-is", 1]],
      ["AF", ["nac-20-is", 2], ["ammo-nac-20-is", 1, 120]],
    ],
    printedBv: 164421, bv: 164421, remark: "Its 1,430 tons of spare parts are in the cargo bay.",
  },
  {
    id: "dragons-teeth-feral", from: dragonsTeethPage("SAD_Feral.html"), chassis: "Feral", model: "Destroyer", year: 3062, tons: 400000, safe: 3, si: 77, fuelTons: 8000,
    armor: { type: "improved-ferro-aluminum", tons: 616, points: { NO: 80, FL: 69, FR: 69, AL: 69, AR: 69, AF: 62 } }, heatSinks: { type: "double", count: 1759 }, crew: 185, systems: { "docking-hardpoint": 4, "grav-deck-small": 1 }, quarters: {},
    bays: [{ kind: "fighter", capacity: 14, doors: 1 }, { kind: "fighter", capacity: 14, doors: 1 }, { kind: "cargo", capacity: 12000, doors: 1 }],
    arms: [
      ["NO", ["nac-20-is", 2], ["ammo-nac-20-is", 1, 12], ["heavy-n-ppc-is", 4], ["large-pulse-laser-is", 7], ["nac-30-is", 2], ["ammo-nac-30-is", 1, 24]],
      ["FL FR", ["gauss-rifle-is", 8], ["ammo-gauss-rifle-is", 1, 12], ["er-ppc-is", 6]],
      ["LB RB", ["nac-20-is", 4], ["ammo-nac-20-is", 1, 24], ["nac-30-is", 2], ["ammo-nac-30-is", 1, 24], ["heavy-n-ppc-is", 3]],
      ["AL AR", ["gauss-rifle-is", 8], ["ammo-gauss-rifle-is", 1, 12], ["er-ppc-is", 6], ["lrm-15-is", 3], ["ammo-lrm-15-is", 1, 5]],
      ["AF", ["large-pulse-laser-is", 7], ["nl-55-is", 5]],
    ],
    printedBv: 143563, bv: 143563, remark: "Its 8,000 tons of spare parts are in the cargo bay. Where its page gives a bay no doors, we count one.",
  },
  {
    id: "dragons-teeth-aquarius", from: dragonsTeethPage("SEC_Aquarius.html"), chassis: "Aquarius", model: "Escort Carrier", year: 3067, tons: 310000, safe: 4, si: 69, fuelTons: 7000,
    armor: { type: "lamellor-ferro-carbide", tons: 427.5, points: { NO: 87, FL: 78, FR: 78, AL: 78, AR: 78, AF: 71 } }, heatSinks: { type: "double", count: 947 }, crew: 184, systems: { "docking-hardpoint": 3, "grav-deck-small": 2 }, quarters: {},
    bays: [{ kind: "fighter", capacity: 42, doors: 1 }, { kind: "fighter", capacity: 42, doors: 1 }, { kind: "cargo", capacity: 5148, doors: 1 }],
    arms: [
      ["NO", ["heavy-n-ppc-is", 1], ["nl-45-is", 3], ["large-pulse-laser-is", 4], ["lb-10-x-ac-is", 4], ["ammo-lb-10-x-is", 1, 16]],
      ["FL FR", ["nl-45-is", 2], ["heavy-n-ppc-is", 1], ["large-pulse-laser-is", 4], ["lb-10-x-ac-is", 4], ["ammo-lb-10-x-is", 1, 16]],
      ["LB RB", ["heavy-n-ppc-is", 1], ["nl-45-is", 3], ["large-pulse-laser-is", 4], ["lb-10-x-ac-is", 4], ["ammo-lb-10-x-is", 1, 16]],
      ["AL AR", ["heavy-n-ppc-is", 1], ["nl-45-is", 2], ["large-pulse-laser-is", 4], ["lb-10-x-ac-is", 4], ["ammo-lb-10-x-is", 1, 16]],
      ["AF", ["heavy-n-ppc-is", 1], ["nl-45-is", 2], ["large-pulse-laser-is", 4], ["lb-10-x-ac-is", 4], ["ammo-lb-10-x-is", 1, 16]],
    ],
    printedBv: 56790, bv: 56790, remark: "Its page rounds the armor up to 428 tons, where its structure allows 427.8; the points are the same. Its 1,148 tons of spare parts are in the cargo bay. Where its page gives a bay no doors, we count one.",
  },
  {
    id: "dragons-teeth-baldur", from: dragonsTeethPage("BC_Baldur.html"), chassis: "Baldur", model: "Battlecruiser", year: 3084, tons: 1300000, safe: 5, si: 72, fuelTons: 5500,
    armor: { type: "lamellor-ferro-carbide", tons: 1872, points: { NO: 356, FL: 317, FR: 317, AL: 314, AR: 314, AF: 296 } }, heatSinks: { type: "double", count: 2605 }, crew: 385, systems: { "docking-hardpoint": 6, "grav-deck-medium": 2, hpg: 1, "lithium-fusion-battery": 1 }, quarters: {},
    bays: [{ kind: "fighter", capacity: 21, doors: 3 }, { kind: "fighter", capacity: 42, doors: 5 }, { kind: "cargo", capacity: 20000, doors: 4 }],
    arms: [
      ["NO", ["heavy-n-gauss-is", 1], ["ammo-heavy-n-gauss-is", 1, 15], ["heavy-n-ppc-is", 3], ["nac-30-is", 7], ["ammo-nac-30-is", 1, 168], ["barracuda-is", 3], ["ammo-barracuda-is", 1, 720], ["ams-is", 5], ["ammo-ams-is", 1, 32]],
      ["FL FR", ["gauss-rifle-is", 8], ["ammo-gauss-rifle-is", 1, 30], ["er-ppc-is", 7], ["large-pulse-laser-is", 5]],
      ["LB RB", ["heavy-n-ppc-is", 4], ["ams-is", 5], ["ammo-ams-is", 1, 32], ["nac-30-is", 8], ["ammo-nac-30-is", 1, 192], ["barracuda-is", 3], ["ammo-barracuda-is", 1, 720]],
      ["AL AR", ["gauss-rifle-is", 8], ["ammo-gauss-rifle-is", 1, 30], ["er-ppc-is", 7], ["large-pulse-laser-is", 5]],
      ["AF", ["heavy-n-ppc-is", 4], ["nac-30-is", 7], ["ammo-nac-30-is", 1, 168], ["barracuda-is", 3], ["ammo-barracuda-is", 1, 720], ["ams-is", 5], ["ammo-ams-is", 1, 32]],
    ],
    printedBv: 353101, bv: 326657, remark: "Its page gives its fighters 21 doors, where AeroTech 2 allows eight, and its Gauss rifles 960 shots in 80 tons, where the book needs 120.",
  },
  {
    id: "dragons-teeth-faust", from: dragonsTeethPage("PC_Faust.html"), chassis: "Faust", model: "Patrol Combat Ship", year: 3069, tons: 240000, safe: 6, si: 50, fuelTons: 2000,
    armor: { type: "lamellor-ferro-carbide", tons: 240, points: { NO: 45, FL: 45, FR: 45, AL: 45, AR: 45, AF: 45 } }, heatSinks: { type: "double", count: 105 }, crew: 111, systems: { "docking-hardpoint": 2 }, quarters: {},
    bays: [{ kind: "fighter", capacity: 12, doors: 2 }, { kind: "fighter", capacity: 12, doors: 2 }, { kind: "cargo", capacity: 2700, doors: 2 }],
    arms: [
      ["NO", ["nac-30-is", 1], ["ammo-nac-30-is", 1, 24], ["nl-45-is", 1], ["gauss-rifle-is", 4], ["ammo-gauss-rifle-is", 1, 20], ["lrm-15-is", 4], ["ammo-lrm-15-is", 1, 20], ["artemis-iv-is", 4], ["large-pulse-laser-is", 2], ["ams-is", 1], ["ammo-ams-is", 1, 7]],
      ["FL FR", ["nac-30-is", 1], ["ammo-nac-30-is", 1, 24], ["er-ppc-is", 3], ["er-large-laser-is", 3], ["ams-is", 2], ["ammo-ams-is", 1, 7]],
      ["LB RB", ["gauss-rifle-is", 3], ["ammo-gauss-rifle-is", 1, 15], ["lrm-15-is", 3], ["ammo-lrm-15-is", 1, 15], ["artemis-iv-is", 3], ["large-pulse-laser-is", 2], ["ams-is", 1], ["ammo-ams-is", 1, 3]],
      ["AL AR", ["nac-30-is", 1], ["ammo-nac-30-is", 1, 24], ["er-ppc-is", 3], ["er-large-laser-is", 3], ["ams-is", 2], ["ammo-ams-is", 1, 7]],
      ["AF", ["nl-45-is", 1], ["killer-whale-is", 1], ["ammo-killer-whale-is", 1, 350], ["gauss-rifle-is", 3], ["ammo-gauss-rifle-is", 1, 15], ["lrm-15-is", 3], ["ammo-lrm-15-is", 1, 15], ["artemis-iv-is", 3], ["large-pulse-laser-is", 2], ["ams-is", 1], ["ammo-ams-is", 1, 6]],
    ],
    printedBv: 92494, bv: 85143, remark: "Its page places 48 points of armor fewer than its 240 tons buy, and we left it so. Its crew was 103, 8 under what the book asks. The ammunition its page calls NAC/20 is for its NAC/30.",
  },
  {
    id: "dragons-teeth-cortez", from: dragonsTeethPage("DRE_Cortez.html"), chassis: "Cortez", model: "Deep Range Explorer", year: 3069, tons: 140000, safe: 2, si: 25, fuelTons: 13000,
    armor: { type: "ferro-carbide", tons: 70, points: { NO: 14, FL: 14, FR: 14, AL: 14, AR: 14, AF: 14 } }, heatSinks: { type: "double", count: 701 }, crew: 102, systems: { "docking-hardpoint": 2, "grav-deck-medium": 3, hpg: 1, "lithium-fusion-battery": 1 }, quarters: {},
    bays: [{ kind: "fighter", capacity: 6, doors: 1 }, { kind: "small-craft", capacity: 11, doors: 3 }, { kind: "cargo", capacity: 10408, doors: 1 }],
    arms: [
      ["NO", ["nl-55-is", 1], ["medium-n-ppc-is", 1]],
      ["FL FR", ["nl-55-is", 2]],
      ["LB RB", ["medium-n-ppc-is", 2]],
      ["AL AR", ["nl-55-is", 2]],
      ["AF", ["nl-55-is", 1], ["medium-n-ppc-is", 1]],
    ],
    printedBv: 35168.9, bv: 31086, remark: "Its page places 18 points of armor fewer than its 70 tons buy, and we left it so.",
  },
  {
    id: "dragons-teeth-victory", from: dragonsTeethPage("SLS_Victory.html"), chassis: "Victory", model: "Battlecruiser", year: 3076, tons: 900000, safe: 3, si: 50, fuelTons: 7500,
    armor: { type: "lamellor-ferro-carbide", tons: 900, points: { NO: 154, FL: 156, FR: 156, AL: 155, AR: 155, AF: 154 } }, heatSinks: { type: "double", count: 5886 }, crew: 424, systems: { "docking-hardpoint": 4, "grav-deck-small": 1, "grav-deck-medium": 1 }, quarters: {},
    bays: [{ kind: "fighter", capacity: 36, doors: 1 }, { kind: "small-craft", capacity: 2, doors: 1 }, { kind: "cargo", capacity: 37000, doors: 1 }],
    arms: [
      ["NO", ["nl-45-is", 5], ["nac-20-is", 3], ["ammo-nac-20-is", 1, 86], ["medium-n-ppc-is", 2], ["killer-whale-is", 1], ["ammo-killer-whale-is", 1, 1000], ["white-shark-is", 3], ["ammo-white-shark-is", 1, 640], ["large-pulse-laser-is", 8], ["lrm-10-is", 2], ["ammo-lrm-10-is", 1, 111], ["lrm-15-is", 2], ["ammo-lrm-15-is", 1, 111], ["lrm-20-is", 2], ["ammo-lrm-20-is", 1, 111], ["artemis-iv-is", 6], ["er-large-laser-is", 8], ["er-ppc-is", 8], ["gauss-rifle-is", 8], ["ammo-gauss-rifle-is", 1, 255], ["small-pulse-laser-is", 14], ["ams-is", 14], ["ammo-ams-is", 1, 266]],
      ["FL FR", ["nl-45-is", 5], ["nac-20-is", 2], ["ammo-nac-20-is", 1, 57], ["medium-n-ppc-is", 3], ["white-shark-is", 3], ["ammo-white-shark-is", 1, 640], ["barracuda-is", 1], ["ammo-barracuda-is", 1, 300], ["large-pulse-laser-is", 8], ["lrm-10-is", 4], ["ammo-lrm-10-is", 1, 218], ["lrm-15-is", 4], ["ammo-lrm-15-is", 1, 218], ["lrm-20-is", 4], ["ammo-lrm-20-is", 1, 218], ["artemis-iv-is", 12], ["er-large-laser-is", 8], ["er-ppc-is", 8], ["gauss-rifle-is", 8], ["ammo-gauss-rifle-is", 1, 255], ["small-pulse-laser-is", 13], ["ams-is", 13], ["ammo-ams-is", 1, 245]],
      ["LB RB", ["nl-45-is", 5], ["nac-20-is", 4], ["ammo-nac-20-is", 1, 114], ["medium-n-ppc-is", 6], ["white-shark-is", 6], ["ammo-white-shark-is", 1, 1280], ["large-pulse-laser-is", 8], ["lrm-10-is", 4], ["ammo-lrm-10-is", 1, 218], ["lrm-15-is", 4], ["ammo-lrm-15-is", 1, 218], ["lrm-20-is", 4], ["ammo-lrm-20-is", 1, 218], ["artemis-iv-is", 12], ["er-large-laser-is", 8], ["er-ppc-is", 8], ["gauss-rifle-is", 8], ["ammo-gauss-rifle-is", 1, 255], ["small-pulse-laser-is", 14], ["ams-is", 14], ["ammo-ams-is", 1, 264]],
      ["AL AR", ["nl-45-is", 5], ["nac-20-is", 2], ["ammo-nac-20-is", 1, 57], ["medium-n-ppc-is", 3], ["white-shark-is", 3], ["ammo-white-shark-is", 1, 640], ["barracuda-is", 1], ["ammo-barracuda-is", 1, 300], ["large-pulse-laser-is", 8], ["lrm-10-is", 4], ["ammo-lrm-10-is", 1, 218], ["lrm-15-is", 4], ["ammo-lrm-15-is", 1, 218], ["lrm-20-is", 4], ["ammo-lrm-20-is", 1, 218], ["artemis-iv-is", 12], ["er-large-laser-is", 8], ["er-ppc-is", 8], ["gauss-rifle-is", 8], ["ammo-gauss-rifle-is", 1, 255], ["small-pulse-laser-is", 13], ["ams-is", 13], ["ammo-ams-is", 1, 245]],
      ["AF", ["nl-45-is", 5], ["nac-20-is", 2], ["ammo-nac-20-is", 1, 58], ["medium-n-ppc-is", 2], ["white-shark-is", 3], ["ammo-white-shark-is", 1, 640], ["large-pulse-laser-is", 8], ["lrm-10-is", 2], ["ammo-lrm-10-is", 1, 111], ["lrm-15-is", 2], ["ammo-lrm-15-is", 1, 111], ["lrm-20-is", 2], ["ammo-lrm-20-is", 1, 111], ["artemis-iv-is", 6], ["er-large-laser-is", 8], ["er-ppc-is", 8], ["gauss-rifle-is", 8], ["ammo-gauss-rifle-is", 1, 255], ["small-pulse-laser-is", 14], ["ams-is", 14], ["ammo-ams-is", 1, 266]],
    ],
    bv: 263405, remark: "Its page gives only the totals of its weapons: which arc has which is our work. It prints 1,130 points of armor, 200 more than its structure may carry, so the armor is ours too: the 900 tons the book allows. The crew is the book's least, for the page gives none. Its page leaves out the extra fire control that the book asks for with more than 20 weapons in an arc, 57,005.9 tons here. A thousand tons of its cargo went for that. Where its page gives a bay no doors, we count one.",
  },
  {
    id: "dragons-teeth-kearsarge", from: dragonsTeethPage("HC_Kearsarge.html"), chassis: "Kearsarge", model: "Heavy Cruiser", year: 3079, tons: 785000, safe: 3, si: 70, fuelTons: 7000,
    armor: { type: "lamellor-ferro-carbide", tons: 1000, points: { NO: 174, FL: 174, FR: 174, AL: 174, AR: 174, AF: 172 } }, heatSinks: { type: "double", count: 3124 }, crew: 367, systems: { "docking-hardpoint": 4, "grav-deck-medium": 2, "lithium-fusion-battery": 1 }, quarters: {},
    bays: [{ kind: "fighter", capacity: 18, doors: 4 }, { kind: "cargo", capacity: 25000, doors: 2 }],
    arms: [
      ["NO", ["nac-25-is", 8], ["ammo-nac-25-is", 1, 96], ["medium-n-ppc-is", 5], ["killer-whale-is", 1], ["ammo-killer-whale-is", 1, 500], ["white-shark-is", 6], ["ammo-white-shark-is", 1, 2400]],
      ["FL FR", ["white-shark-is", 4], ["ammo-white-shark-is", 1, 1600], ["barracuda-is", 2], ["ammo-barracuda-is", 1, 600], ["er-large-laser-is", 19], ["er-ppc-is", 19], ["gauss-rifle-is", 19], ["ammo-gauss-rifle-is", 1, 523], ["small-pulse-laser-is", 54], ["ams-is", 54], ["ammo-ams-is", 1, 510]],
      ["LB RB", ["nac-25-is", 12], ["ammo-nac-25-is", 1, 144], ["medium-n-ppc-is", 4], ["white-shark-is", 4], ["ammo-white-shark-is", 1, 1600]],
      ["AL AR", ["er-large-laser-is", 18], ["er-ppc-is", 18], ["gauss-rifle-is", 18], ["ammo-gauss-rifle-is", 1, 497], ["small-pulse-laser-is", 54], ["ams-is", 54], ["ammo-ams-is", 1, 510]],
      ["AF", ["nac-25-is", 8], ["ammo-nac-25-is", 1, 96], ["medium-n-ppc-is", 5], ["killer-whale-is", 1], ["ammo-killer-whale-is", 1, 500], ["white-shark-is", 6], ["ammo-white-shark-is", 1, 2400]],
    ],
    bv: 291698, remark: "Its page gives only the totals of its weapons and the 1,000 tons of armor: which arc has which, and the points on each side, are our work. We put the light guns together on the sides, for the extra fire control of an even spread would weigh more than the ship can carry. Its crew was 244, where the book asks for 367, and 2,000 tons of its cargo went for fire control. AeroTech 2 builds WarShips in steps of 10,000 tons, and 785,000 is between two.",
  },
  {
    id: "dragons-teeth-onigumi", from: dragonsTeethPage("Onigumi.html"), chassis: "Onigumi", model: "Assault DropShip", unitType: "dropship", shape: "aerodyne", year: 3064, tons: 9400, safe: 6, si: 28, fuelTons: 200,
    armor: { type: "ferro-aluminum", tons: 126, points: { NO: 494, LW: 494, RW: 494, AF: 493 } }, heatSinks: { type: "double", count: 149 }, crew: 30, systems: {}, quarters: {},
    bays: [{ kind: "fighter", capacity: 6, doors: 2 }, { kind: "fighter", capacity: 6, doors: 2 }, { kind: "cargo", capacity: 210, doors: 2 }],
    arms: [
      ["NO", ["barracuda-is", 3], ["ammo-barracuda-is", 1, 450], ["gauss-rifle-is", 4], ["ammo-gauss-rifle-is", 1, 12], ["large-pulse-laser-is", 2], ["er-large-laser-is", 5], ["er-ppc-is", 3], ["ams-is", 1], ["ammo-ams-is", 1, 2]],
      ["LW RW", ["gauss-rifle-is", 4], ["ammo-gauss-rifle-is", 1, 12], ["er-large-laser-is", 5], ["er-ppc-is", 3], ["ppc-is", 3], ["ams-is", 1], ["ammo-ams-is", 1, 2]],
      ["LW* RW*", ["gauss-rifle-is", 4], ["ammo-gauss-rifle-is", 1, 12], ["large-pulse-laser-is", 3], ["ppc-is", 4], ["ams-is", 1], ["ammo-ams-is", 1, 2]],
      ["AF", ["gauss-rifle-is", 5], ["ammo-gauss-rifle-is", 1, 15], ["large-pulse-laser-is", 3], ["ppc-is", 4], ["ams-is", 1], ["ammo-ams-is", 1, 2]],
    ],
    printedBv: 23791, bv: 28672, remark: "Its page does not give its shape. Its 126 tons of armor and the points they buy fit only an aerodyne. The page forgot the 112 points that the structure gives free, and we left it so.",
  },
  {
    id: "dragons-teeth-predator", from: dragonsTeethPage("Predator.html"), chassis: "Predator", model: "Pursuit DropShip", unitType: "dropship", shape: "aerodyne", year: 3073, tons: 4000, safe: 9, si: 14, fuelTons: 210,
    armor: { type: "ferro-aluminum", tons: 54, points: { NO: 242, LW: 242, RW: 242, AF: 242 } }, heatSinks: { type: "double", count: 38 }, crew: 12, systems: {}, quarters: {},
    bays: [{ kind: "cargo", capacity: 99, doors: 1 }],
    arms: [
      ["NO", ["kraken-t-is", 1], ["ammo-kraken-t-is", 1, 300], ["gauss-rifle-is", 2], ["ammo-gauss-rifle-is", 1, 6], ["lrm-20-is", 2], ["ammo-lrm-20-is", 1, 10], ["artemis-iv-is", 2], ["er-ppc-is", 2], ["large-pulse-laser-is", 2]],
      ["LW RW", ["gauss-rifle-is", 2], ["ammo-gauss-rifle-is", 1, 6], ["lrm-20-is", 2], ["ammo-lrm-20-is", 1, 10], ["artemis-iv-is", 2], ["er-ppc-is", 2], ["large-pulse-laser-is", 2]],
      ["AF", ["gauss-rifle-is", 2], ["ammo-gauss-rifle-is", 1, 6], ["lrm-20-is", 2], ["ammo-lrm-20-is", 1, 10], ["artemis-iv-is", 2], ["er-ppc-is", 2], ["large-pulse-laser-is", 2]],
    ],
    printedBv: 21096, bv: 19448, remark: "Its page gives neither its shape, nor the tons of its armor, nor which arc has which weapon. The points fit 54 tons of ferro-aluminum on an aerodyne, to the point; the arcs are our work. Its Structural Integrity was 12, where a Maximum Thrust of 14 asks for 14, and its crew 10, where the book asks for 12.",
  },
  {
    id: "dragons-teeth-yamamoto", from: dragonsTeethPage("Yamamoto.html"), chassis: "Yamamoto", model: "Heavy Fighter Carrier", unitType: "dropship", shape: "spheroid", year: 3060, tons: 12400, safe: 5, si: 14, fuelTons: 800,
    armor: { type: "ferro-aluminum", tons: 50, points: { NO: 225, LS: 225, RS: 225, AF: 225 } }, heatSinks: { type: "double", count: 16 }, crew: 30, systems: {}, quarters: {},
    bays: [{ kind: "fighter", capacity: 20, doors: 1 }, { kind: "fighter", capacity: 20, doors: 1 }, { kind: "cargo", capacity: 300, doors: 1 }],
    arms: [
      ["NO", ["gauss-rifle-is", 2], ["ammo-gauss-rifle-is", 1, 4], ["er-ppc-is", 2], ["large-pulse-laser-is", 2], ["lrm-10-is", 1], ["ammo-lrm-10-is", 1, 1], ["artemis-iv-is", 1], ["ams-is", 2], ["ammo-ams-is", 1, 1.5]],
      ["FL FR", ["gauss-rifle-is", 1], ["ammo-gauss-rifle-is", 1, 2], ["er-ppc-is", 1], ["large-pulse-laser-is", 1], ["lrm-10-is", 1], ["ammo-lrm-10-is", 1, 1], ["artemis-iv-is", 1], ["ams-is", 1], ["ammo-ams-is", 1, 0.5]],
      ["AL AR", ["gauss-rifle-is", 1], ["ammo-gauss-rifle-is", 1, 2], ["er-ppc-is", 1], ["large-pulse-laser-is", 1], ["lrm-10-is", 1], ["ammo-lrm-10-is", 1, 1], ["artemis-iv-is", 1], ["ams-is", 1], ["ammo-ams-is", 1, 0.5]],
      ["AF", ["gauss-rifle-is", 1], ["ammo-gauss-rifle-is", 1, 2], ["er-ppc-is", 1], ["large-pulse-laser-is", 1], ["lrm-10-is", 1], ["ammo-lrm-10-is", 1, 1], ["artemis-iv-is", 1], ["ams-is", 2], ["ammo-ams-is", 1, 1.5]],
    ],
    printedBv: 26138, bv: 8663, remark: "Its page gives neither its shape nor which arc has which weapon. Its heat sinks fit only a spheroid; the arcs are our work. Its 5 tons of anti-missile ammunition are fewer than the book advises. Where its page gives a bay no doors, we count one.",
  },
];
