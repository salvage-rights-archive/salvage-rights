// Battle Value 1: the figures of BattleTech Master Rules, Revised Edition (FanPro 35000), printed pp. 152-159, read against the page
// images (audit, reader C, section 2; the Target Movement Modifiers on p. 33). This is a different system from the current Battle Value
// (data/bv.ts, TechManual's), and its tables stand alone: no figure here is read from that file, whether or not the two happen to agree.
// An item the tables print no figure for is simply absent, and the calculation (rules/bv1.ts) says so. Nothing here quotes the book.
//
// Weapon and equipment rows are [key, item BV, ammunition BV a ton, single-shot BV]. A key is a catalog id without its tech base ending
// (`-is`, `-clan`) where the Inner Sphere and Clan tables print the same figures, and the full id where they differ.
//
// An older edition declared against this one reads its own book's figures (plan 1998, task 10): `bv1Book` gives its title, its pages through the lineage's page map, and the TAG ids its note A
// prints, and `bv1Entry`/`bv1AmmoEntry` print no figure for an item that edition's book dropped, however high the level that offers it again.
import { C4_MASTER_ID, C4_SLAVE_ID } from "./dark-phoenix";
import { CLAN_2830_BV1, COMNET_ID } from "./clan-2830";
import { SUPPORT_GUN, SUPPORT_GUN_SMALL_BIN } from "./heavy-metal-gear";
import { HEAVY_METAL_INVENTIONS } from "./heavy-metal-gear-rows";
import { HEDGEHOG_BV, HEDGEHOG_ID } from "./dragons-hobbies";
import { SOLARIS7_MECH_GEAR_BV } from "./solaris7-mech-gear";
import { SOLARIS7_WEAPON_VALUES } from "./solaris7-weapon-figures";
import { VIDEO_GAME_BV } from "./video-game-weapons";
import { HAWKEYE_FACTOR, HAWKEYE_ID, ORION_BV } from "./orion-gear";
import { DAMAGE_INC_BV, GAUSS_BEAR_BV, GAUSS_BEAR_NO_BV } from "./old-site-gear";
import { ATHENA_IDS, FROGGIE_BV, SPEAR_FACTOR } from "./froggie-gear";
import { SOLARIS7_GEAR_BV } from "./solaris7-vehicle-gear";
import { bookPage, rulesetOf } from "./rulesets";
import { SAMPSON_VALUES } from "./archaeology-sampson-figures";

export const BV1_BOOK = "BattleTech Master Rules, Revised Edition";
/** The pages of the system: the method pp. 152-154, the tables pp. 156-158, the skill multipliers p. 158, the worked example p. 159. */
export const BV1_PAGES = { first: 152, last: 159, method: 152, factors: 153, tables: 156, skill: 158, example: 159 };

// ---------------------------------------------------------------------------------------------------------------------------------
// Step 1: Defensive Battle Rating (pp. 152-153)
// ---------------------------------------------------------------------------------------------------------------------------------
export const DEFENSIVE = {
  page: 152,
  /** Each armor point counts this many. */
  armorFactor: 2,
  /** Each internal structure point counts this many, by engine type (p. 152). An engine type not here has no printed rate. */
  structureFactor: { standard: 1.5, xl: 0.75, light: 1.125, "xl-clan": 1.125 } as Record<string, number>, // Maximum Tech's large and XXL engines are BV1_LEVEL_THREE.engineMultipliers
  /** Points off for each ton of explosive ammunition (p. 153), and the tons a Gauss rifle counts as. */
  explosivePerTon: 20,
  gaussTons: 1,
  /** Points off for each heat point the heat sinks cannot dissipate (p. 153). */
  heatPoint: 5,
  /** The running total never falls below this (p. 152). */
  floor: 1,
};
/** Defensive Movement Factor by Target Movement Modifier +0 to +5 (p. 153). */
export const DEFENSIVE_MOVEMENT_FACTOR = { page: 153, factors: [1.0, 1.1, 1.2, 1.3, 1.4, 1.5] };

/** Target Movement Modifier of a unit by the hexes it moves, the Attack Modifiers Table of the combat chapter (p. 33): up to 2 hexes +0, 3-4 +1, 5-6 +2, 7-9 +3, 10 or more +4,
 * and +1 more for a unit that jumped. `upTo` is the most hexes a band covers. */
export const TARGET_MOVEMENT = {
  page: 33,
  bands: [
    { upTo: 2, modifier: 0 },
    { upTo: 4, modifier: 1 },
    { upTo: 6, modifier: 2 },
    { upTo: 9, modifier: 3 },
    { upTo: Infinity, modifier: 4 },
  ],
  jumpBonus: 1,
};

/** The heat movement makes (pp. 20-21): walking 1, running 2, jumping 1 a hex and at least 3. */
export const MOVEMENT_HEAT = { page: 21, walking: 1, running: 2, jumpPerHex: 1, jumpMinimum: 3 };

/** The Gauss rifles of data/heavy-metal-gear.ts, by stem. */
const HEAVY_METAL_GAUSS = HEAVY_METAL_INVENTIONS.filter((one) => one.gauss).map((one) => one.id.replace(/-(is|clan)$/, ""));
/** Ammunition that is not explosive for the Defensive Battle Rating: Gauss rifle ammunition does not explode (p. 137), the rifle itself counts as a ton instead (p. 153). */
export const INERT_AMMO = { page: 137, stems: ["ammo-gauss-rifle", "ammo-heavy-gauss-rifle", "ammo-light-gauss-rifle", "ammo-gauss-rifle-penetrator", "ammo-ultra-gauss-cannon", ...HEAVY_METAL_GAUSS.map((stem) => `ammo-${stem}`)] };
export const GAUSS = { page: 153, stems: ["gauss-rifle", "heavy-gauss-rifle", "light-gauss-rifle", "ultra-gauss-cannon", ...HEAVY_METAL_GAUSS] };
/** CASE: the rows that protect a location's explosive ammunition (p. 153). */
export const CASE_STEMS = ["case"];

/** Heat each weapon counts for the maximum potential heat (p. 153): Ultra doubled, Streak halved. A Rotary autocannon is counted for its six-shot burst (p. 132), our reading of the
 * "most heat-intensive manner possible" of p. 153: the page names Ultra and Streak alone. Patterns on the catalog id. */
export const HEAT_MULTIPLIER = {
  page: 153,
  ultra: { pattern: /^(?:(?:hm-|ssw-)?ultra-(ac|caseless-ac|gauss-cannon)|ssw-atac)-/, factor: 2 },
  streak: { pattern: /^(?:hm-|ssw-)?streak-(srm|mrm)-/, factor: 0.5 },
  rotary: { pattern: /^(?:hm-)?rotary-ac-/, factor: 6, page: 132 },
};
/** Stealth armor (p. 154): 10 more maximum potential heat in the heat efficiency step, and 0.2 more on the Speed Factor. */
export const STEALTH = { page: 154, heat: 10, speedFactor: 0.2 };

// ---------------------------------------------------------------------------------------------------------------------------------
// Step 2: Offensive Battle Rating (pp. 153-154)
// ---------------------------------------------------------------------------------------------------------------------------------
/** Speed Factor by Running MP + Jumping MP (+1 with MASC or triple-strength myomer), 0 to 25 (p. 153). Beyond the table: ((total - 5) / 10 + 1) to the power 1.2, two decimals. */
export const SPEED_FACTOR = {
  page: 153,
  table: [0.44, 0.54, 0.65, 0.77, 0.88, 1.0, 1.12, 1.24, 1.37, 1.5, 1.63, 1.76, 1.89, 2.02, 2.16, 2.3, 2.44, 2.58, 2.72, 2.86, 3.0, 3.15, 3.29, 3.44, 3.59, 3.74],
  offset: 5,
  divisor: 10,
  exponent: 1.2,
  decimals: 2,
};
/** An enhancement (MASC, triple-strength myomer) adds this much to the speed total (p. 153), and MASC doubles Walking MP for running (p. 145). */
export const ENHANCED_MOVEMENT = { speedBonus: 1, mascRunFactor: 2, tsmWalkBonus: 1, tsmPage: 148, mascPage: 145 };

/** What a rear-mounted weapon counts (p. 153): half. */
export const REAR_FACTOR = 0.5;
/** A targeting computer is worth this share of the BV of the weapons it links, rear ones halved, no ammunition (pp. 153, 158, notes D and E). */
export const TARGETING_COMPUTER = {
  page: 158,
  share: 0.2,
  ids: ["targeting-computer-is", "targeting-computer-clan"],
  /** The weapons it links: lasers, PPCs, Gauss rifles and autocannon (p. 148); nothing else is helped by it. */
  linked: [
    /^(er-|heavy-)?(large|medium|small|micro)(-pulse)?-laser-(is|clan)$/,
    /^(er-)?ppc-(is|clan)$/,
    /^(light-|heavy-)?gauss-rifle-(is|clan)$/,
    /^(ac-\d+|ultra-ac-\d+|rotary-ac-\d+|lb-\d+-x-ac)-(is|clan)$/,
  ],
};
/** C3 master, slave and improved C3 (note D, p. 157): in a complete network, 35 percent of the BV of the unit's weapons (no ammunition, defensive equipment or artillery, rear ones halved) is
 * added to the final BV. A record is worked as if its network were complete: the book makes the value depend on the fighting group, which a record does not know. */
export const C3 = {
  page: 157,
  share: 0.35,
  ids: ["c3-computer-master-is", "c3-computer-slave-is", "improved-c3-computer-is"],
  artillery: ["arrow-iv", "long-tom-artillery", "sniper-artillery", "thumper-artillery"],
};
/** Artemis IV: the BV of the launcher it is on goes up by this share, its ammunition does not (note B, pp. 157-158). It serves a standard LRM or SRM launcher, a single-shot one included (p. 131). */
// The Athena (fan-made, data/froggie-gear.ts) follows the Artemis IV rules at the same 20 percent, and the Compact LRM of the same site takes either.
export const ARTEMIS = { page: 157, factor: 1.2, ids: ["artemis-iv-is", "artemis-iv-clan", ...ATHENA_IDS, HAWKEYE_ID] as string[], launchers: /^((compact-)?lrm|srm)-\d+(-os)?-(is|clan)$/ };
/** What a fire control system of `ARTEMIS.ids` multiplies its launcher by: the fan-made Hawkeye (data/orion-gear.ts) as much as an Artemis V. */
export const artemisFactorOf = (id: string): number => (id === HAWKEYE_ID ? HAWKEYE_FACTOR : ARTEMIS.factor);
/** Arrow IV with homing missiles and a TAG (or, for the Inner Sphere, a C3 master) in play together: 200 points on the final BV (note A, pp. 157-158). */
export const TAG_ARROW = {
  page: 157,
  /** The page whose note A also names the Light TAG. */
  lightTagPage: 158,
  points: 200,
  tagIds: ["tag-is", "tag-clan", "light-tag-clan", "c3-computer-master-is"],
  arrowStem: "arrow-iv",
  homingAmmoStem: "ammo-arrow-iv-homing",
};
/** The book a BV1 figure is cited from: this one, or, for an edition declared against it, that edition's book, its pages mapped down the lineage and the TAG ids its note A prints. */
export interface Bv1Book {
  book: string;
  /** The page of this book that prints a base page (a Revised page), or undefined where it prints nothing there. */
  page: (basePage: number, key?: string) => number | undefined;
  /** The ids that stand with Arrow IV and homing missiles for the 200 (note A): the C3 master is an Inner Sphere stand-in here, and the 1998 note A does not print it. */
  tagIds: readonly string[];
}
/** The BV1 book an edition reads: Revised's own figures and pages, or those of the older book it is declared against. */
export function bv1Book(editionId: string | undefined): Bv1Book {
  const derived = editionId === undefined ? undefined : rulesetOf(editionId);
  if (derived === undefined || derived.base === undefined) return { book: BV1_BOOK, page: (basePage) => basePage, tagIds: TAG_ARROW.tagIds };
  const minus = new Set(derived.bv1?.tagMinus ?? []);
  return {
    book: derived.rules?.book ?? BV1_BOOK,
    page: (basePage, key) => bookPage(derived.edition ?? editionId, basePage, key),
    tagIds: TAG_ARROW.tagIds.filter((id) => !minus.has(id)),
  };
}

/** Items the tables give no BV of their own, though the defensive rules use them (note C, p. 157-158). */
export const NO_BV_OF_THEIR_OWN = { page: 157, stems: ["case", "masc", "tsm"] };
/** Equipment the book counts as defensive (p. 152): anti-missile systems with their ammunition, anti-personnel pods and ECM suites. Everything else is offensive. */
export const DEFENSIVE_STEMS = ["ams", "a-pods", /* fan-made (data/old-site-gear.ts) */ "advanced-ams", "advanced-laser-ams", "improved-a-pods", "guardian-ecm-suite", "ecm-suite", "laser-anti-missile-system", "angel-ecm", "black-knight-ews"]; // the laser anti-missile system and the Angel are Maximum Tech's (p. 90), the Black Knight is fan-made (data/orion-gear.ts)
/** The anti-missile system's ammunition, which is defensive with it. */
export const DEFENSIVE_AMMO_STEMS = ["ammo-ams"];
/** The physical weapons (the Other Equipment tables, pp. 157-158): damage times a factor. A hatchet does a club's damage, 1 for every 5 tons (p. 40); a sword's is 1 for every 10 tons,
 * rounded up, and 1 more (p. 147). */
export const PHYSICAL = {
  page: 157,
  rows: {
    hatchet: { factor: 1.5, tonsPerPoint: 5, bonus: 0, damagePage: 40 },
    sword: { factor: 1.725, tonsPerPoint: 10, bonus: 1, damagePage: 147 },
    // Fan-made (data/froggie-gear.ts).
    spear: { factor: SPEAR_FACTOR, tonsPerPoint: 10, bonus: 0, damagePage: 0 },
    // The claw, which only our Custom levels lend to this book: 1 for every 7 tons, times the factor Tactical Operations: AUE gives it (pp. 100 and 195).
    claws: { factor: 1.275, tonsPerPoint: 7, bonus: 0, damagePage: 0 },
  } as Record<string, { factor: number; tonsPerPoint: number; bonus: number; damagePage: number }>,
};
/** Artillery weapons, which the C3 share leaves out and which carry the two Arrow IV rules. */
export const ARTILLERY_STEMS = C3.artillery;

// ---------------------------------------------------------------------------------------------------------------------------------
// Combat vehicles (pp. 154-155, 158): the steps that differ from a 'Mech's
// ---------------------------------------------------------------------------------------------------------------------------------
/** The Vehicle Type Modifiers Table (p. 154), by motive type id: tracked 0.8, wheeled 0.7, hover 0.6, VTOL 0.4, and 0.5 for surface vessels, hydrofoils and submarines ("Naval"). A motive type not here
 * (the book's Vehicle Table has none besides these) has no modifier. */
export const VEHICLE_TYPE_MODIFIER = {
  page: 154,
  values: { tracked: 0.8, wheeled: 0.7, hover: 0.6, naval: 0.5, hydrofoil: 0.5, submarine: 0.5, vtol: 0.4 } as Record<string, number>,
};
/** A vehicle's Defensive Battle Rating adds its armor factor once and half its internal structure points, the turret's and rotor's included (p. 154), and nothing for tonnage. */
export const VEHICLE_DEFENSIVE = { page: 154, armorFactor: 1, structureFactor: 0.5 };
/** Equipment a vehicle's Defensive Battle Rating counts (p. 154): anti-missile systems with their ammunition and ECM suites; the anti-personnel pod is not named for a vehicle, so it is offensive equipment. */
export const VEHICLE_DEFENSIVE_STEMS = ["ams", "guardian-ecm-suite", "ecm-suite", "black-knight-ews"];
/** A VTOL's Target Movement Modifier is the one for jumping (p. 59, and p. 154's "bonuses for VTOL movement capability"): 1 more than the hexes alone give. */
export const VEHICLE_VTOL = { page: 59 };
/** Items with no BV of their own on a vehicle: cargo space changes neither the damage it deals nor its survival, and the book counts only what does (p. 152). */
export const VEHICLE_NO_BV = { page: 152, stems: ["cargo-standard"] };

// ---------------------------------------------------------------------------------------------------------------------------------
// Weapons and equipment (pp. 156-158)
// ---------------------------------------------------------------------------------------------------------------------------------
export type Bv1Row = readonly [key: string, bv: number, ammoBv?: number, oneShotBv?: number];
export interface Bv1Group {
  /** The printed pages of the table the rows are on. */
  pages: readonly number[];
  rows: readonly Bv1Row[];
}

export const BV1_ROWS: readonly Bv1Group[] = [
  // Inner Sphere Weapons and Equipment BV, pp. 156-157: the rows whose figures differ from the Clan table's, or that the Clan table has no row for.
  {
    pages: [156, 157],
    rows: [
      ["er-large-laser-is", 163], ["er-medium-laser-is", 62], ["er-small-laser-is", 17], ["large-laser-is", 124], ["medium-laser-is", 46], ["small-laser-is", 9],
      ["ppc-is", 176], ["er-ppc-is", 229], ["large-pulse-laser-is", 119], ["medium-pulse-laser-is", 48], ["small-pulse-laser-is", 12],
      ["ac-2-is", 37, 5], ["ac-5-is", 70, 9], ["ac-10-is", 124, 15], ["ac-20-is", 178, 20],
      ["heavy-gauss-rifle-is", 346, 43], ["gauss-rifle-is", 321, 37], ["light-gauss-rifle-is", 159, 20],
      ["lb-2-x-ac-is", 42, 5], ["lb-5-x-ac-is", 83, 10], ["lb-20-x-ac-is", 237, 27],
      ["rotary-ac-2-is", 118, 15], ["rotary-ac-5-is", 247, 31],
      ["ultra-ac-2-is", 56, 7], ["ultra-ac-5-is", 113, 14], ["ultra-ac-10-is", 253, 29], ["ultra-ac-20-is", 282, 32],
      ["lrm-5-is", 45, 6, 9], ["lrm-10-is", 90, 11, 18], ["lrm-15-is", 136, 17, 27], ["lrm-20-is", 181, 23, 36],
      ["mrm-10-is", 56, 7, 11], ["mrm-20-is", 112, 14, 22], ["mrm-30-is", 168, 21, 34], ["mrm-40-is", 224, 28, 45],
      ["rocket-launcher-10-is", 18], ["rocket-launcher-15-is", 23], ["rocket-launcher-20-is", 24],
      ["streak-srm-2-is", 30, 4, 6], ["streak-srm-4-is", 59, 7, 12], ["streak-srm-6-is", 89, 11, 18],
      ["ams-is", 32, 11], ["beagle-active-probe-is", 10], ["guardian-ecm-suite-is", 61], ["improved-narc-launcher-is", 75, 0, 15],
    ],
  },
  // Clan Weapons and Equipment BV, pp. 157-158: likewise.
  {
    pages: [157, 158],
    rows: [
      ["er-large-laser-clan", 249], ["er-medium-laser-clan", 108], ["er-small-laser-clan", 31], ["er-micro-laser-clan", 7],
      ["heavy-large-laser-clan", 243], ["heavy-medium-laser-clan", 76], ["heavy-small-laser-clan", 15], ["er-ppc-clan", 412],
      ["large-pulse-laser-clan", 265], ["medium-pulse-laser-clan", 111], ["small-pulse-laser-clan", 24], ["micro-pulse-laser-clan", 12],
      ["gauss-rifle-clan", 321, 33], ["heavy-machine-gun-clan", 6, 1], ["light-machine-gun-clan", 5, 1],
      ["lb-2-x-ac-clan", 47, 6], ["lb-5-x-ac-clan", 93, 12], ["lb-20-x-ac-clan", 237, 33],
      ["ultra-ac-2-clan", 62, 8], ["ultra-ac-5-clan", 123, 15], ["ultra-ac-10-clan", 211, 26], ["ultra-ac-20-clan", 337, 35],
      ["atm-3-clan", 53, 14], ["atm-6-clan", 105, 26], ["atm-9-clan", 147, 36], ["atm-12-clan", 212, 52],
      ["lrm-5-clan", 55, 7, 11], ["lrm-10-clan", 109, 14, 22], ["lrm-15-clan", 164, 21, 33], ["lrm-20-clan", 220, 27, 44],
      ["streak-srm-2-clan", 40, 5, 8], ["streak-srm-4-clan", 79, 10, 16], ["streak-srm-6-clan", 119, 15, 24],
      ["active-probe-clan", 12], ["light-active-probe-clan", 7], ["ams-clan", 63, 21], ["ecm-suite-clan", 61],
    ],
  },
  // Rows both tables print with the same figures: keyed by the id without its tech base ending. Each is on the Inner Sphere page and the Clan page.
  {
    pages: [156, 157, 158],
    rows: [
      ["flamer", 6], ["vehicle-flamer", 5, 1], ["machine-gun", 5, 1], ["lb-10-x-ac", 148, 19],
      ["srm-2", 21, 3, 4], ["srm-4", 39, 5, 8], ["srm-6", 59, 7, 12],
      ["arrow-iv", 171, 11], ["long-tom-artillery", 171, 11], ["sniper-artillery", 86, 5], ["thumper-artillery", 40, 3],
      ["a-pods", 1], ["narc-missile-beacon", 30, 0, 6],
    ],
  },
];

// ---------------------------------------------------------------------------------------------------------------------------------
// Level Three (Maximum Tech, Revised, FanPro 35013, printed pp. 90-92, read against the page images)
// ---------------------------------------------------------------------------------------------------------------------------------
/** What Maximum Tech adds to the system for a 'Mech built with its Level Three equipment and rules: the rows of p. 90, the general and 'Mech rules of pp. 90-92. An item the chapter gives no rule has no
 * significant effect on Battle Value (p. 90) and counts 0. */
export const BV1_LEVEL_THREE = {
  book: "Maximum Tech, Revised",
  /** The weapon and equipment tables (p. 90) and the rules of the 'Mech section (pp. 91-92). */
  pages: { rows: 90, general: 90, mech: 91, mechMore: 92, levels: 6 },
  /** The Engine Multipliers Table (p. 91): the factor on the internal structure points, as the XL engine's is in the base system. By `ENGINE_TYPES` id. */
  engineMultipliers: {
    large: 1.125, "xxl-clan": 0.75, "large-xl-clan": 0.75, "large-xxl-clan": 0.5, xxl: 0.5, "large-xl": 0.75, "large-xxl": 0.375,
    // The table lists no other engine, and an item with no rule has no significant effect (p. 90): the compact, the low-tech internal combustion and the large internal combustion engine count as the standard engine's 1.5.
    compact: 1.5, "ice-low-tech": 1.5, "large-ice": 1.5,
  } as Record<string, number>,
  /** The heat movement makes (pp. 58, 81): an extra-extralight engine, large or not, runs at 6 and doubles a jump's heat (at least 6); improved jump jets halve a jump's heat, a point for every 2 hexes or part of 2, at least 3. */
  movementHeat: { hotEngines: ["xxl", "xxl-clan", "large-xxl", "large-xxl-clan"], running: 6, jumpFactor: 2, jumpMinimum: 6, enginePage: 58, improvedStem: "improved-jump-jet", improvedPerPoint: 2, improvedMinimum: 3, improvedPage: 81 },
  /** Hardened armor (p. 90): the armor factor times 4 in place of 2, and 1 off the Running MP, in the defensive movement factor and the speed factor alike. */
  hardened: { armorFactor: 4, runPenalty: 1 },
  /** Internal structure (p. 92): the structure's BV doubled for reinforced, halved for composite. */
  structure: { reinforced: 2, composite: 0.5 } as Record<string, number>,
  /** Component armor (p. 92): added to the Defensive Battle Rating for each critical slot it protects. */
  componentArmorPerSlot: 5,
  /** Cockpits (p. 91): the torso-mounted adds the center torso's armor, front and rear, times 2; a small or torso-mounted cockpit uses the Piloting Skill 1 higher, the enhanced imaging one 1 lower; enhanced
   * imaging adds 5 percent to the weapons' BV and takes 25 off the Defensive Battle Rating; the command console adds 25. */
  cockpits: { torsoArmorFactor: 2, smallPiloting: 1, torsoPiloting: 1, eiPiloting: -1, eiWeaponShare: 0.05, eiDefensive: -25, commandConsole: 25 },
  eiIds: ["enhanced-imaging-interface-clan"],
  commandConsoleIds: ["cockpit-command-console-is", "cockpit-command-console-clan"],
  /** The heavy-duty gyro (p. 92) adds this to the Defensive Battle Rating; the other new gyros balance out. */
  heavyDutyGyro: 30,
  /** The supercharger (p. 91): the defensive movement factor takes the greatest possible movement, the speed total 1 more as for MASC (our reading: once for each of the two enhancements). */
  superchargerIds: ["supercharger-is", "supercharger-clan"],
  /** The null-signature system (p. 92): 0.5 on the defensive movement factor, and its heat added to the maximum potential heat. */
  nullSignature: { ids: ["null-signature-system-is"], factor: 0.5 },
  /** The hand-held weapon (p. 92): its own BV is what it holds plus its armor times 2, added to the final BV. Catalog id stem. */
  handHeld: { stem: "hand-held-weapon", noFigureStems: ["tag", "light-tag", "artemis-iv"] as string[] },
  /** The armless 'Mech (p. 92): 0.1 on the defensive movement factor, for a design built without arms only. */
  armless: { factor: 0.1 },
  /** The coolant pod (p. 92): 1 for each pod added to the heat sink capacity. */
  coolantPod: { ids: ["coolant-pod-is", "coolant-pod-clan"], capacity: 1 },
  /** CASE II (p. 92): the explosive ammunition penalty in its location is 5 a ton, not 20. */
  caseIi: { ids: ["case-ii-is", "case-ii-clan"], perTon: 5 },
  /** Targeting (p. 91): variable-range adds 10 percent to the weapons' BV; Multi-Trac II counts rear weapons at full value in the weapons and in the heat. */
  variableRange: { ids: ["variable-range-targeting-is", "variable-range-targeting-clan"], share: 0.1 },
  multiTracIi: { ids: ["multi-trac-ii-is", "multi-trac-ii-clan"] },
  /** The Artemis V (p. 90): 30 percent on the launcher it serves. */
  artemisV: { ids: ["artemis-v-clan"], factor: 1.3 },
  /** A PPC with a capacitor counts as one weapon (p. 90): the pair's figure replaces the PPC's, and the capacitor adds 5 heat charged (p. 83). */
  capacitor: { id: "ppc-capacitor-is", pairs: { "ppc-is": 247, "er-ppc-is": 321 } as Record<string, number>, heat: 5 },
  /** Items the chapter lists or the catalog holds as Level Three that carry no rule of their own: no significant effect (p. 90), counted 0. Catalog id stems. */
  noRule: ["compact-heat-sink", "laser-heat-sink", "enhanced-satellite-uplink", "long-range-targeting", "short-range-targeting", "anti-aircraft-targeting", "multi-trac"],
  /** Items with a rule that counts them in another figure (so no Battle Value of their own), by catalog id stem: which figure, and the page of the rule (pp. 90-92). */
  counted: {
    "armored-component": { in: "defensive figure", page: 92 },
    "improved-jump-jet": { in: "speed and heat figures", page: 92 },
    supercharger: { in: "defensive and speed figures", page: 91 },
    "case-ii": { in: "defensive figure", page: 92 },
    "coolant-pod": { in: "heat figure", page: 92 },
    "null-signature-system": { in: "defensive and heat figures", page: 92 },
    "variable-range-targeting": { in: "weapon figure", page: 91 },
    "multi-trac-ii": { in: "weapon and heat figures", page: 91 },
    "cockpit-command-console": { in: "defensive figure", page: 91 },
    "enhanced-imaging-interface": { in: "weapon, defensive and piloting figures", page: 91 },
    "ppc-capacitor": { in: "weapon and heat figures", page: 90 },
  } as Record<string, { in: string; page: number }>,
  /** The jump pack (p. 92, with the weights of p. 81's example): not counted as jets; its Jumping MP times 5 is added to the final BV. The pack's MP is its tons over the tons a jet weighs for the 'Mech's
   * weight class (0.5 for 10 to 55 tons, 1 for 60 to 85, 2 for 90 to 100: the example gives 8, 4 and 2 MP for a 4-ton pack), and never more than the Walking MP (p. 81). */
  jumpPack: { stem: "jump-pack", perMp: 5, tonsPerJet: [{ upTo: 55, tons: 0.5 }, { upTo: 85, tons: 1 }, { upTo: Infinity, tons: 2 }] },
  /** What the unit's figure leaves to its side: the satellite uplink and the command console, 200 each, once for a side (p. 91). */
  sideBonus: { uplinkIds: ["enhanced-satellite-uplink-is", "enhanced-satellite-uplink-clan"], uplinkStem: "enhanced-satellite-uplink", consoleStem: "cockpit-command-console", uplink: 200, commandConsole: 200 },
  /** Special ammunition (p. 91): each round's multiplier, the launcher families it feeds (a round's weapon is the one of those on the unit, as the Artemis-capable round's is), and whether it counts only with a TAG-equipped
   * unit on the side (the Semi-Guided round: otherwise the standard value, x 1). The LB-X cluster round is the weapon's own round at 0.75. The Narc pods print a flat BV a ton. Our reading of what the multipliers multiply:
   * the table does not say; it is the ammunition BV a ton of the weapon the round feeds. */
  ammo: {
    page: 91,
    rounds: [
      // Special munitions are made for the standard and the light autocannons (p. 76).
      { stem: "ammo-armor-piercing", factor: 6, feeds: ["ac", "light-ac"] },
      { stem: "ammo-caseless-ac", factor: 1, feeds: ["ac", "light-ac"] },
      { stem: "ammo-flechette", factor: 0.5, feeds: ["ac", "light-ac"] },
      { stem: "ammo-tracer-ac", factor: 1, feeds: ["ac", "light-ac"] },
      { stem: "ammo-flare-lrm", factor: 0.05, feeds: ["lrm"] },
      { stem: "ammo-fragmentation", factor: 0.5, feeds: ["lrm", "srm", "mml"] },
      { stem: "ammo-heat-seeking-lrm", factor: 1, feeds: ["lrm", "mml"] },
      { stem: "ammo-heat-seeking-srm", factor: 1, feeds: ["srm", "mml"] },
      { stem: "ammo-incendiary-lrm", factor: 1, feeds: ["lrm", "mml"] },
      { stem: "ammo-semi-guided", factor: 6, feeds: ["lrm"], tag: true },
      { stem: "ammo-smoke-lrm", factor: 1, feeds: ["lrm", "mml"] },
      { stem: "ammo-smoke-srm", factor: 1, feeds: ["srm", "mml"] },
      { stem: "ammo-swarm-i", factor: 1.5, feeds: ["lrm"] },
    ] as readonly { stem: string; factor: number; feeds: readonly string[]; tag?: true }[],
    lbxCluster: 0.75,
    narcPods: { "ammo-narc-explosive": 4, "ammo-bola-narc-pods": 1 } as Record<string, number>,
  },
  /** A combat vehicle's additions (p. 92, "conventional vehicles only"): +2 on the Base Weapon Rating for each additional crew member and +10 for a VTOL's mast mount; +10 (bulldozer), +30 (minesweeper) and +15 for each
   * coolant system on the base Defensive Battle Rating; +5, +10 or +20 for a light, medium or heavy bridge on the Defensive Battle Rating after the factors; +0.1 (amphibious) and +0.05 (dune buggy, snowmobile) on the Vehicle Type
   * Modifier; the jump MP to the flank MP for the speed factor. The mobile HQ's 100 (3 to 6 tons) or 200 (7 or more) belongs to its side, once (p. 92). By catalog id stem. */
  vehicle: {
    page: 92,
    crew: { stem: "additional-crew", baseWeapon: 2 },
    mastMount: { stem: "vtol-mast-mount", baseWeapon: 10 },
    baseDefensive: { bulldozer: 10, minesweeper: 30, "coolant-system": 15 } as Record<string, number>,
    bridge: { "bridgelayer-light": 5, "bridgelayer-medium": 10, "bridgelayer-heavy": 20 } as Record<string, number>,
    typeModifier: { "amphibious-equipment": 0.1, "dune-buggy-equipment": 0.05, "snowmobile-equipment": 0.05 } as Record<string, number>,
    jumpStem: "vehicle-jump-jets",
    hq: { stem: "mobile-hq", field: 100, mobile: 200 },
    /** The satellite uplink a vehicle may carry (p. 59) is worth 200 to its side, once, and is no part of the vehicle's figure (p. 91). */
    uplink: { stem: "enhanced-satellite-uplink", side: 200 },
    /** Level Three items of a vehicle that carry no rule of their own: no significant effect (p. 90). CASE II, the coolant pod and the compact and laser heat sinks are for 'Mechs alone (pp. 77, 80), so a vehicle carries none of them. */
    noEffect: ["mash-core-unit", "mash-added-theater", "drone-carrier-package", "drone-remote-equipment", "drone-sensor-equipment"],
    /** The supercharger and the VTOL jet booster, which "apply to all types of units" (pp. 90-91): the defensive movement factor takes the greatest movement with them and the speed total gains 1, as for MASC. */
    counted: { supercharger: { in: "defensive and speed figures", page: 91 }, "vtol-jet-booster": { in: "defensive and speed figures", page: 91 } } as Record<string, { in: string; page: number }>,
    /** The speed total's gain from a supercharger or jet booster (p. 91). */
    speedBonus: 1,
  },
  /** The Level 3 Infantry Battle Values Table and the LRM Infantry Battle Values Table (p. 93): the engineers 42, or 63 trained against 'Mechs, and the LRM platoons (one figure each: the page prints none for anti-'Mech training). */
  units: {
    page: 93,
    platoons: { "motorized-engineers": { bv: 42, antiMech: 63 }, "foot-lrm": { bv: 56 }, "motorized-lrm": { bv: 75 }, "jump-lrm": { bv: 87 } } as Record<string, { bv: number; antiMech?: number }>,
  },
};

/** The weapon and equipment rows of Maximum Tech's table (p. 90), by full catalog id: [id, item BV, ammunition BV a ton, single-shot BV]. A row printed with a slash prints the item BV and the single-shot BV. */
export const BV1_LEVEL_THREE_ROWS: readonly Bv1Row[] = [
  ["x-pulse-laser-large-is", 178], ["x-pulse-laser-medium-is", 71], ["x-pulse-laser-small-is", 21], ["vehicular-grenade-launcher-is", 1], ["heavy-flamer-is", 20, 3],
  ["light-ac-2-is", 30, 3], ["light-ac-5-is", 62, 5], ["long-tom-cannon-is", 348, 48], ["sniper-cannon-is", 115, 16], ["thumper-cannon-is", 58, 7],
  ["thunderbolt-5-is", 64, 8, 13], ["thunderbolt-10-is", 127, 16, 25], ["thunderbolt-15-is", 229, 26, 46], ["thunderbolt-20-is", 305, 35, 61],
  ["angel-ecm-is", 100], ["bloodhound-active-probe-is", 25], ["laser-anti-missile-system-is", 105],
  ["er-pulse-laser-large-clan", 271], ["er-pulse-laser-medium-clan", 116], ["er-pulse-laser-small-clan", 36], ["laser-anti-missile-system-clan", 105], ["vehicular-grenade-launcher-clan", 1],
  ["streak-lrm-5-clan", 87, 11, 17], ["streak-lrm-10-clan", 173, 22, 35], ["streak-lrm-15-clan", 260, 32, 52], ["streak-lrm-20-clan", 346, 43, 69], ["angel-ecm-clan", 100],
];

/** The Level Three book as the edition names it: Maximum Tech (1999) under the 1998 edition, Maximum Tech, Revised otherwise. Its pages are the
 * ones declared above (`BV1_LEVEL_THREE.pages`): the audit found the 1999 printing numbers them alike. */
export const bv1LevelThreeBook = (editionId: string | undefined): string => rulesetOf(editionId).rules?.levelThree?.book ?? BV1_LEVEL_THREE.book;

/** A catalog row's table entry. */
export interface Bv1Entry {
  bv: number;
  ammoBv?: number;
  oneShotBv?: number;
  pages: readonly number[];
}

const stemOf = (id: string) => id.replace(/-(is|clan)$/, "");
const BY_KEY = new Map<string, Bv1Entry>();
for (const group of BV1_ROWS) for (const [key, bv, ammoBv, oneShotBv] of group.rows) BY_KEY.set(key, { bv, ammoBv, oneShotBv, pages: group.pages });
// Maximum Tech's rows (p. 90) join them by full id; their page is that book's, not the Master Rules book's.
for (const [key, bv, ammoBv, oneShotBv] of BV1_LEVEL_THREE_ROWS) BY_KEY.set(key, { bv, ammoBv, oneShotBv, pages: [BV1_LEVEL_THREE.pages.rows] });

/** Whether an edition's book prints a row of the weapon and equipment tables: every row under this book, and under an edition declared against it only what its own book lists, so an
 * item it dropped has no figure even where a higher level offers it again. */
function printedIn(id: string, editionId: string | undefined): boolean {
  if (editionId === undefined) return true;
  const ruleset = rulesetOf(editionId);
  const listed = ruleset.equipment;
  return ruleset.base === undefined || listed === undefined || listed.has(id) || listed.has(stemOf(id));
}

/** The table entry of a weapon or equipment row: its full id, else the id without its tech base ending; a single-shot row ("lrm-5-os-is") is its launcher's entry. */
export function bv1Entry(id: string, editionId?: string): Bv1Entry | undefined {
  return (printedIn(id, editionId) ? (BY_KEY.get(id) ?? BY_KEY.get(stemOf(id))) : undefined) ?? SAMPSON_BV1.get(id) ?? SOLARIS7_BV1.get(id);
}
/** The gear of the old Solaris7 armories' vehicles and 'Mechs, and the Hedgehog of Dragon's Hobbies: fan-made, so it cites no page. */
const SOLARIS7_BV1 = new Map<string, Bv1Entry>([
  ...Object.entries(SOLARIS7_GEAR_BV).map(([id, bv]): [string, Bv1Entry] => [id, { bv, pages: [] }]),
  ...Object.entries(SOLARIS7_MECH_GEAR_BV).map(([id, [bv, ammoBv]]): [string, Bv1Entry] => [id, { bv, ammoBv, pages: [] }]),
  // ReggNet's C4 network adds no Battle Value.
  ...[C4_MASTER_ID, C4_SLAVE_ID].map((id): [string, Bv1Entry] => [`${id}-is`, { bv: 0, pages: [] }]),
  ...Object.entries(CLAN_2830_BV1).map(([id, [bv, ammoBv]]): [string, Bv1Entry] => [id, { bv, ammoBv, pages: [] }]),
  [COMNET_ID, { bv: 0, pages: [] }],
  ...["is", "clan"].map((tech): [string, Bv1Entry] => [`${HEDGEHOG_ID}-${tech}`, { bv: HEDGEHOG_BV[0], ammoBv: HEDGEHOG_BV[1], pages: [] }]),
  // Damage Inc. and the Gauss Bear: the same figure under both systems, but for a ton of ammunition.
  ...Object.entries({ ...DAMAGE_INC_BV, ...GAUSS_BEAR_BV }).map(([id, v]): [string, Bv1Entry] => [id, { bv: v.bv, ...(v.ammoBv1 === undefined ? {} : { ammoBv: v.ammoBv1 }), pages: [] }]),
  ...GAUSS_BEAR_NO_BV.map((id): [string, Bv1Entry] => [id, { bv: 0, pages: [] }]),
  // Froggie's BattleTech Page and the video games' weapons: the same figure under both systems.
  ...Object.entries(FROGGIE_BV).map(([id, [bv, ammoBv]]): [string, Bv1Entry] => [id, { bv, ...(ammoBv === undefined ? {} : { ammoBv }), pages: [] }]),
  ...Object.entries(ORION_BV).map(([id, bv]): [string, Bv1Entry] => [id, { bv, pages: [] }]),
  ...Object.entries(VIDEO_GAME_BV).map(([id, bv]): [string, Bv1Entry] => [id, { bv, pages: [] }]),
  // What players added by hand to the Heavy Metal programs: the files' own figures, which are of the old system.
  ...HEAVY_METAL_INVENTIONS.map((one): [string, Bv1Entry] => [one.id, { bv: one.bv, ...(one.ammoBv === undefined ? {} : { ammoBv: one.ammoBv }), pages: [] }]),
  // The old site's Custom Weaponry: the same Battle Value under the old system; a ton of ammunition is the weapon's / 8.9 (docs/solaris7-weapons-figures.md).
  ...Object.entries(SOLARIS7_WEAPON_VALUES).map(([id, v]): [string, Bv1Entry] => [id, { bv: v.bv, ammoBv: v.ammoBv1, pages: [] }]),
]);
const SOLARIS7_BV1_AMMO = new Map<string, Bv1AmmoEntry>([
  ...HEAVY_METAL_INVENTIONS.flatMap((one): [string, Bv1AmmoEntry][] => (one.ammoBv === undefined ? [] : [`ammo-${one.id}`, ...(one.id === SUPPORT_GUN ? [SUPPORT_GUN_SMALL_BIN] : [])].map((id) => [id, { ammoBv: one.ammoBv ?? 0, pages: [] }]))),
  ...Object.entries(DAMAGE_INC_BV).flatMap(([id, { ammoBv1 }]): [string, Bv1AmmoEntry][] => (ammoBv1 === undefined ? [] : [[`ammo-${id}`, { ammoBv: ammoBv1, pages: [] }]])),
  ...Object.entries(FROGGIE_BV).flatMap(([id, [, ammoBv]]): [string, Bv1AmmoEntry][] => (ammoBv === undefined ? [] : [[`ammo-${id}`, { ammoBv, pages: [] }]])),
  ...Object.entries(CLAN_2830_BV1).map(([id, [, ammoBv]]): [string, Bv1AmmoEntry] => [`ammo-${id}`, { ammoBv, pages: [] }]),
  ...["is", "clan"].map((tech): [string, Bv1AmmoEntry] => [`ammo-${HEDGEHOG_ID}-${tech}`, { ammoBv: HEDGEHOG_BV[1], pages: [] }]),
  ...Object.entries(SOLARIS7_MECH_GEAR_BV).flatMap(([id, [, ammoBv]]): [string, Bv1AmmoEntry][] => (ammoBv === undefined ? [] : [[`ammo-${id}`, { ammoBv, pages: [] }]])),
  ...Object.entries(SOLARIS7_WEAPON_VALUES).flatMap(([id, v]): [string, Bv1AmmoEntry][] => (v.ammoBv1 === undefined ? [] : [[`ammo-${id}`, { ammoBv: v.ammoBv1, pages: [] }]])),
]);
/** The Sampson rows (data/archaeology-sampson-figures.ts): BV1 is our figure, not a book's, so it holds under every edition that offers the row and cites no page. */
const SAMPSON_BV1 = new Map<string, Bv1Entry>(Object.entries(SAMPSON_VALUES).filter(([id]) => !id.startsWith("ammo-")).map(([id, v]) => [id, { bv: v.bv, ammoBv: v.ammoBv1, pages: [] }]));
const SAMPSON_BV1_AMMO = new Map<string, Bv1AmmoEntry>(
  Object.entries(SAMPSON_VALUES).flatMap(([id, v]): [string, Bv1AmmoEntry][] => (v.ammoBv1 === undefined ? [] : [[id.startsWith("ammo-") ? id : `ammo-${id}`, { ammoBv: v.ammoBv1, pages: [] }]])),
);
/** The launcher a single-shot row is the one-shot form of ("lrm-5-os-is" is "lrm-5-is"), or undefined for any other row. */
export const launcherOfOneShot = (id: string): string | undefined => (/-os-(is|clan)$/.test(id) ? id.replace("-os-", "-") : undefined);

/** The ammunition BV a ton of an ammunition row is worth, by the weapon whose ammunition it is: the weapon's table entry gives the figure. A row's id is `ammo-` and its weapon's
 * id (an LB-X weapon is "lb-2-x-ac", its ammunition "ammo-lb-2-x"), with `-half` for a half-ton bin and `-cluster` for the LB-X cluster round. The table prints one ammunition figure for an
 * LB-X weapon, so its cluster round is worked at that figure (our reading of pp. 156-157). */
export interface Bv1AmmoEntry {
  ammoBv: number;
  pages: readonly number[];
}
const AMMO = new Map<string, Bv1AmmoEntry>();
for (const [key, entry] of BY_KEY) {
  if (entry.ammoBv === undefined) continue;
  const m = /^(.*?)(-is|-clan)?$/.exec(key);
  const stem = (m?.[1] ?? key).replace(/-x-ac$/, "-x");
  AMMO.set(`ammo-${stem}${m?.[2] ?? ""}`, { ammoBv: entry.ammoBv, pages: entry.pages });
}
/** Ammunition that is another round for a weapon whose table figure it shares: Arrow IV has two basic missile types, standard and homing (pp. 131-132), and the tables print one ammunition figure. */
/** Inferno fuel (Maximum Tech p. 78): the Level Three Battle Value tables print no figure for it, and a rule not addressed has no significant impact on BV (p. 90), so a ton is worth a ton of the standard fuel of its flamer
 * (our reading; the heavy flamer's is 3 a ton, p. 90). */
const INFERNO_FUEL_OF: Record<string, string> = { "ammo-inferno-fuel-vehicle-flamer": "ammo-vehicle-flamer", "ammo-inferno-fuel-heavy-flamer": "ammo-heavy-flamer" };
const AMMO_OF_THE_SAME_WEAPON: Record<string, string> = { "ammo-arrow-iv-homing": "ammo-arrow-iv", "ammo-arrow-iv-falcon": "ammo-arrow-iv", "ammo-thunderbolt-5-falcon": "ammo-thunderbolt-5", "ammo-gauss-rifle-penetrator": "ammo-gauss-rifle", ...INFERNO_FUEL_OF };
/** Artemis-capable missile ammunition is an ordinary missile for every game purpose but price (p. 131), and note B (pp. 157-158) keeps only the ammunition out of the Artemis IV x1.2: it is worth
 * what the ammunition of the launcher it feeds is, which only the record knows (rules/bv1.ts). */
export const ARTEMIS_AMMO = { stem: "ammo-artemis-capable", page: 131, /** Maximum Tech p. 75: the Artemis V follows the Artemis IV rules, so its rounds count as the Artemis-capable round does. */ levelThreeStems: ["ammo-artemis-v-capable"] as readonly string[] };
/** The ammunition entry of a catalog ammunition row, or undefined when the tables print no figure for it. */
export function bv1AmmoEntry(id: string, editionId?: string): Bv1AmmoEntry | undefined {
  const sampson = SAMPSON_BV1_AMMO.get(id) ?? SOLARIS7_BV1_AMMO.get(id);
  if (sampson !== undefined) return sampson;
  if (!printedIn(id, editionId)) return undefined;
  const base = /-(is|clan)$/.exec(id)?.[0] ?? "";
  const named = stemOf(id).replace(/-(half|cluster)$/, "");
  const stem = AMMO_OF_THE_SAME_WEAPON[named] ?? named;
  return AMMO.get(`${stem}${base}`) ?? AMMO.get(stem);
}

// ---------------------------------------------------------------------------------------------------------------------------------
// BV Skill Multipliers (p. 158): Gunnery 0 to 7 by Piloting 0 to 7
// ---------------------------------------------------------------------------------------------------------------------------------
export const SKILL_MULTIPLIER: { page: number; rows: readonly (readonly number[])[] } = {
  page: 158,
  rows: [
    [2.05, 2.0, 1.95, 1.9, 1.85, 1.8, 1.75, 1.7],
    [1.85, 1.8, 1.75, 1.7, 1.65, 1.6, 1.55, 1.5],
    [1.65, 1.6, 1.55, 1.5, 1.45, 1.4, 1.35, 1.3],
    [1.45, 1.4, 1.35, 1.3, 1.25, 1.2, 1.15, 1.1],
    [1.25, 1.2, 1.15, 1.1, 1.05, 1.0, 0.95, 0.9],
    [1.15, 1.1, 1.05, 1.0, 0.95, 0.9, 0.85, 0.8],
    [1.05, 1.0, 0.95, 0.9, 0.85, 0.8, 0.75, 0.7],
    [0.95, 0.9, 0.85, 0.8, 0.75, 0.7, 0.65, 0.6],
  ],
};

// ---------------------------------------------------------------------------------------------------------------------------------
// ProtoMechs (pp. 155-156, 158): the steps that differ from a combat vehicle's
// ---------------------------------------------------------------------------------------------------------------------------------
/** The ProtoMech Missile Weapons BV table (p. 155): [tubes, item BV, ammunition BV a ton] for a launcher of a number of tubes that is not a standard size. The standard sizes (LRM 5, 10, 15 and 20, SRM 2, 4
 * and 6, Streak SRM 2, 4 and 6) are the Clan table's rows (p. 157), which `protoLauncherBv` reads. The odd steps are as printed. */
export const PROTO_MISSILES: { page: number; tables: Record<string, readonly (readonly [tubes: number, bv: number, ammoBv: number])[]>; standard: Record<string, { id: (tubes: number) => string; sizes: readonly number[] }> } = {
  page: 155,
  tables: {
    lrm: [[1, 17, 2], [2, 25, 3], [3, 35, 5], [4, 46, 6], [6, 69, 9], [7, 92, 12], [8, 93, 12], [9, 95, 12], [11, 139, 18], [12, 141, 18], [13, 161, 20], [14, 163, 21], [16, 214, 27], [17, 215, 27], [18, 217, 27], [19, 218, 28]],
    srm: [[1, 15, 2], [3, 30, 4], [5, 58, 8]],
    streak: [[1, 20, 3], [3, 59, 8], [5, 99, 13]],
  },
  standard: {
    lrm: { id: (tubes) => `lrm-${String(tubes)}-clan`, sizes: [5, 10, 15, 20] },
    srm: { id: (tubes) => `srm-${String(tubes)}-clan`, sizes: [2, 4, 6] },
    streak: { id: (tubes) => `streak-srm-${String(tubes)}-clan`, sizes: [2, 4, 6] },
  },
};

/** The Battle Value of a ProtoMech launcher of `tubes` tubes of a kind (`PROTO_LAUNCHERS` key), with its ammunition BV a ton and the page it is on: the ProtoMech table (p. 155), else the Clan table row
 * for a standard size (pp. 157-158). Undefined for a kind or a count the book prints no figure for (the Streak LRM is not in it). */
export function protoLauncherBv(kind: string, tubes: number): { bv: number; ammoBv: number; page: number } | undefined {
  const printed = Object.hasOwn(PROTO_MISSILES.tables, kind) ? PROTO_MISSILES.tables[kind]?.find(([count]) => count === tubes) : undefined;
  if (printed) return { bv: printed[1], ammoBv: printed[2], page: PROTO_MISSILES.page };
  const standard = Object.hasOwn(PROTO_MISSILES.standard, kind) ? PROTO_MISSILES.standard[kind] : undefined;
  const entry = standard?.sizes.includes(tubes) ? bv1Entry(standard.id(tubes)) : undefined;
  return entry?.ammoBv === undefined ? undefined : { bv: entry.bv, ammoBv: entry.ammoBv, page: entry.pages[0] ?? PROTO_MISSILES.page };
}

/** A ProtoMech Defensive Battle Rating adds its armor factor once, half its internal structure points and its tonnage, with no Vehicle Type Modifier, and its Defensive Movement Factor is 0.1 higher
 * (pp. 154, 156); `vehiclePage` is the page of the vehicle method that section sends the reader to. The skill multiplier reads the table column 5 for every ProtoMech, whose pilot has no Piloting Skill (p. 158). */
export const PROTO_DEFENSIVE = { vehiclePage: 154, page: 156, armorFactor: 1, structureFactor: 0.5, tonnage: 1, movementBonus: 0.1, skillColumn: 5, skillPage: 158 };

// ---------------------------------------------------------------------------------------------------------------------------------
// Infantry and battle armor (p. 155, the Infantry Battle Values table; the rule text p. 156; the skill multipliers p. 158)
// ---------------------------------------------------------------------------------------------------------------------------------
export interface Bv1UnitRow {
  /** The figure printed under "BV" (a platoon not trained against 'Mechs). A suit has one printed figure, whichever column it is in: our reading of audit D 2.1, the six suits with a plain figure being the six the text bars from leg and swarm attacks. */
  bv?: number;
  /** The figure printed under the anti-'Mech trained column (a platoon). */
  antiMech?: number;
}
/** The Infantry Battle Values table. The figures are for a standard Clan Point of 5 or an Inner Sphere squad of 4; another size is scaled in proportion (p. 156). Infantry have no Piloting Skill, so the skill
 * multiplier reads the table's column 5 (p. 158). The 25-man Clan platoon takes the platoon rows unscaled: our reading of p. 156, which scales only a battle armor Point or squad (its example is a Clan Point), and the
 * book prints one platoon row for both tech bases. A platoon is keyed by its entry id, a suit by `suit:option` or, where the book prints one figure for the suit, by the suit's id; the Gray Death Light Scout's
 * options share two rows (`rifle-flamer`, `laser-srm`). The Cavalier, Raiden and Gray Death Standard have no row: the book prints no Battle Value for them. The infantry LRM rows are cut by the errata. */
export const BV1_UNITS: { page: number; scalePage: number; skillColumn: number; platoons: Record<string, Bv1UnitRow>; suits: Record<string, Bv1UnitRow> } = {
  page: 155,
  scalePage: 156,
  skillColumn: 5,
  platoons: {
    "foot-rifle": { bv: 23, antiMech: 32 }, "foot-machine-gun": { bv: 31, antiMech: 47 }, "foot-flamer": { bv: 28, antiMech: 41 }, "foot-laser": { bv: 37, antiMech: 60 }, "foot-srm": { bv: 60, antiMech: 60 },
    "motorized-rifle": { bv: 28, antiMech: 42 }, "motorized-machine-gun": { bv: 39, antiMech: 63 }, "motorized-flamer": { bv: 35, antiMech: 54 }, "motorized-laser": { bv: 42, antiMech: 70 }, "motorized-srm": { bv: 70, antiMech: 70 },
    "jump-rifle": { bv: 29, antiMech: 46 }, "jump-machine-gun": { bv: 37, antiMech: 62 }, "jump-flamer": { bv: 32, antiMech: 51 }, "jump-laser": { bv: 41, antiMech: 71 }, "jump-srm": { bv: 71, antiMech: 71 },
  },
  suits: {
    "elemental:flamer": { bv: 245 }, "elemental:machine-gun": { bv: 234 }, "elemental:small-laser": { bv: 279 },
    gnome: { bv: 360 }, salamander: { bv: 247 }, sylph: { bv: 211 }, undine: { bv: 168 },
    "standard-is:flamer": { bv: 150 }, "standard-is:machine-gun": { bv: 141 }, "standard-is:small-laser": { bv: 177 }, "standard-is:srm": { bv: 132 },
    "achileus:flamer": { bv: 88 }, "achileus:machine-gun": { bv: 86 }, "achileus:small-laser": { bv: 95 },
    "fa-shih:flamer": { bv: 87 }, "fa-shih:machine-gun": { bv: 85 }, "fa-shih:small-laser": { bv: 94 }, "fa-shih:tag": { bv: 75 },
    "fenrir:medium-pulse-laser": { bv: 222 }, "fenrir:small-pulse-lasers": { bv: 138 }, "fenrir:small-lasers": { bv: 148 }, "fenrir:machine-guns": { bv: 106 }, "fenrir:srm-4": { bv: 166 },
    "gray-death-light-scout:rifle-flamer": { bv: 63 }, "gray-death-light-scout:machine-gun": { bv: 65 }, "gray-death-light-scout:laser-srm": { bv: 74 },
    "infiltrator-stealth": { bv: 60 }, "infiltrator-mk-ii": { bv: 121 },
    "kage:flamer": { bv: 79 }, "kage:machine-gun": { bv: 77 }, "kage:small-laser": { bv: 88 }, "kage:tag": { bv: 63 },
    kanazuchi: { bv: 251 },
    "longinus:flamer": { bv: 168 }, "longinus:machine-gun": { bv: 159 }, "longinus:small-laser": { bv: 195 },
    "purifier:er-small-laser": { bv: 184 }, "purifier:narc": { bv: 89 }, "purifier:tag": { bv: 70 },
    sloth: { bv: 109 },
  },
};

/** Whether a stem is Artemis-capable missile ammunition for the Battle Value: the Artemis IV round, and at Level Three the Artemis V round. */
export const isArtemisAmmo = (stem: string, levelThree: boolean): boolean => stem === ARTEMIS_AMMO.stem || (levelThree && ARTEMIS_AMMO.levelThreeStems.includes(stem));
