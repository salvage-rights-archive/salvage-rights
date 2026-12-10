// The Land-Air 'Mech as each book prints it: the Compendium's (pp. 104-105, 128) and the Manual's play text (pp. 74-75), read on the page images and kept in our
// own words. The Compendium's block is also the one every later book without Land-Air 'Mech rules borrows (apocryphal there, owner ruling 2026-12-10).
import type { EditionLam, EditionLamMode, LamMovement } from "./master-rules";
import { COMPENDIUM_LAM_NOT_PRINTED, COMPENDIUM_LAM_TABLES } from "./lam-tables";

export const COMPENDIUM_BOOK = "The BattleTech Compendium";

/** The Compendium's modes (pp. 104-105): "its Walking rate is one-third of its BattleMech rates (round up). Figure its Running rate from its Walking rate", Jump times 3. */
export const COMPENDIUM_LAM_MOVEMENT: LamMovement = {
  page: 104,
  airMechWalk: 1 / 3,
  airMechRun: "from-walk",
  cruisePerJump: 3,
  fighter: { thrust: "walk", maxThrust: "run", fuel: 30, structuralIntegrity: "tonnage", bombs: "none" },
};

/** The Manual's (p. 74): "walking and running rates are one-third normal 'Mech rates (rounded up)", jump times 3; the fighter's thrust and overthrust equal its walk and run. */
export const MANUAL_LAM_MOVEMENT: LamMovement = {
  page: 74,
  airMechWalk: 1 / 3,
  airMechRun: "third-of-run",
  cruisePerJump: 3,
  fighter: { thrust: "walk", maxThrust: "run", fuel: 30, structuralIntegrity: "tonnage", bombs: "none" },
};

/** The Compendium's Land-Air 'Mech modes and the figures the book prints for them (pp. 104-105). Play text beside the figures the tool works out. */
export const COMPENDIUM_LAM_MODES: EditionLamMode[] = [
  { mode: "BattleMech", figures: [["movement and combat", "as an ordinary BattleMech's"]], page: 104 },
  {
    mode: "AirMech",
    figures: [
      ["walking", "one-third of the BattleMech's Walking rate, rounded up"],
      ["running", "figured from that Walking rate"],
      ["jumping", "three times the BattleMech's Jump rate"],
      ["heat", "none from jumping or flying"],
      ["launching and landing", "2 MP each; a landing also needs a Piloting Skill roll"],
      ["landing roll", "-4 when no leg damage modifies it"],
      ["flight", "at least 6 hexes each turn, or land that turn; no backward flight"],
      ["flying height", "1 level above the ground it began over"],
      ["firing at a flying AirMech", "as a jumping BattleMech; a -1 modifier against ground-attacking fighters"],
      ["side torso loss", "no more flight, and a jump at its normal range; a crash as a VTOL if lost in flight"],
      ["crash skid", "one-half the distance moved, at one-half normal falling damage for each hex"],
    ],
    page: 104,
  },
  {
    mode: "Fighter",
    figures: [
      ["Thrust and OverThrust", "equal to the Walking and Running rates"],
      ["fuel", "30 points at the start"],
      ["structural integrity", "tonnage divided by 10, minus 1, or the Thrust rating, whichever is greater"],
      ["bombs", "none"],
      ["damage locations", "cockpit Head, nose Arms, wings Side Torsos, fuselage Center Torso, engine Legs"],
    ],
    page: 105,
  },
  {
    mode: "Conversion",
    figures: [
      ["time", "one full turn; the LAM may move and attack with the restrictions below"],
      ["movement", "half a BattleMech's rate to AirMech, half an AirMech's to BattleMech, an AirMech's to fighter, a fighter's to AirMech"],
      ["combat", "+3 to hit into or out of AirMech mode; no fire into or out of fighter mode"],
      ["critical hits", "a gyro or hip hit bars BattleMech and AirMech conversion; a shoulder or upper arm actuator, AirMech to fighter; an upper or lower leg actuator, every conversion"],
    ],
    page: 104,
  },
];

/** The Manual's modes (pp. 74-75). It prints the same three modes as the Compendium would later, with its own table of what a critical hit bars. */
export const MANUAL_LAM_MODES: EditionLamMode[] = [
  { mode: "BattleMech", figures: [["movement and combat", "as the 'Mech the design is based on: a Stinger-based LAM has a Stinger's figures"]], page: 74 },
  {
    mode: "AirMech",
    figures: [
      ["walking and running", "each one-third of the BattleMech's rate, rounded up"],
      ["jumping", "three times the BattleMech's Jump rate"],
      ["heat", "none from jumping or flying"],
      ["launching and landing", "2 MP each; a landing needs a Piloting Skill roll at -4 for the legs, and leg damage that changes a BattleMech's roll changes it too"],
      ["flight", "may stay up as long as it can fly; at least 6 hexes forward each flying turn; moves as a VTOL, one level above the terrain"],
      ["firing", "as a BattleMech on the ground; as a jumping BattleMech in flight, with a -1 modifier to hit a ground-attacking fighter"],
      ["wings", "armor of one-half the side torso's armor (front, and back); torso hits become wing hits; a lost wing means no flight and a jump at normal range"],
      ["wing lost in flight", "a fall as from Level 4, a skid of one-half the distance moved, one-half normal falling damage a hex"],
    ],
    page: 74,
  },
  {
    mode: "Fighter",
    figures: [
      ["Thrust and overthrust", "equal to its walk and run capabilities"],
      ["fuel", "30 points at the start, spent in fighter mode only"],
      ["structural integrity", "tonnage divided by 10, minus 1, or the thrust rating, whichever is greater"],
      ["bombs", "none"],
      ["heat sinks", "very efficient in flight: energy weapons fire at greatly extended range and build up normal heat"],
      ["weapon arcs", "arm weapons become wing weapons, leg weapons fire aft, torso weapons forward"],
      ["damage locations", "cockpit Head, nose Arms, wings Side Torso, fuselage Center Torso, engine Legs"],
      ["destroyed", "when the center torso's internal structure goes, in any mode"],
    ],
    page: 75,
  },
  {
    mode: "Conversion",
    figures: [
      ["time", "one full turn, in flight too; normal movement and attacks with the restrictions below"],
      ["movement", "half the normal rate between BattleMech and AirMech; the AirMech rate between AirMech and fighter"],
      ["combat", "+3 to hit between BattleMech and AirMech; no fire between AirMech and fighter"],
      ["critical hits", "a gyro or hip hit bars BattleMech and AirMech conversion; a shoulder or upper arm actuator, AirMech to fighter; an upper or lower leg actuator, every conversion"],
    ],
    page: 74,
  },
];

/** The Compendium's Land-Air 'Mech: 10 percent of the tonnage rounded up to the half ton, at most 55 tons, no OmniMech, nothing else added to the BattleMech rules (p. 105); priced at 75 percent of the weapons and structure (p. 128). */
export const COMPENDIUM_LAM: EditionLam = {
  page: 105,
  costPage: 128,
  maxTons: 55,
  conversionPercent: 10,
  rounding: "half-ton",
  costFactor: 0.75,
  plain: true,
  modes: COMPENDIUM_LAM_MODES,
  movement: COMPENDIUM_LAM_MOVEMENT,
  tables: COMPENDIUM_LAM_TABLES,
  notPrinted: COMPENDIUM_LAM_NOT_PRINTED,
};

/** What a later book without Land-Air 'Mech rules uses: the Compendium's, marked as borrowed so the derivation leaves its pages alone. */
export const BORROWED_COMPENDIUM_LAM: EditionLam = { ...COMPENDIUM_LAM, borrowedFrom: COMPENDIUM_BOOK };
