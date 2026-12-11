// The two large craft BattleTechnology magazine (Pacific Rim Publishing Company, FASA-licensed) prints with full stats, as figures only: nothing of the magazine's text or
// art is kept. Every figure was read on the page image. Pages cited are the printed ones.
//
// Owner ruling 2026-12-11: both are held AS PRINTED on the BattleSpace section (canon there: the issues are 1990 and 1993, BattleSpace is 1993) and are apocryphal (Licensed non-canon,
// never OFFICIAL) in every later edition that can hold them, where they are converted by that edition's own rules (rules/battletechnology-large.ts). The Falconhurst is an armed
// merchantman (a Q-ship), not a rules-built WarShip; where an edition's model needs a WarShip record for its Thrust and SI, that record only holds the printed figures.
//
// Where the printed figures do not add up, the owner's ruling of 2026-12-10 holds: the figure the rules need is stored and the slip starts "Corrected from the original print: ", or,
// where the rules cannot say which figure is the slip, the print is kept and the slip says it is undetermined. The magazine prints no price and no Battle Value for either craft.
import { corrected, undetermined } from "./print-correction";

/** One weapon location of the page: the BattleSpace arc the Weapon Location Table (BattleSpace p. 78; AeroTech 2 p. 50) gives it, its printed name, and its weapons as ids of the
 * BattleSpace Master Weapons Table (data/battlespace-weapons.ts) with how many. */
export interface MagazineLargeLocation {
  /** The page's name for the location ("Command Right"). */
  printed: string;
  /** BattleSpace's arc for it: "Nose", "FL", "FR", "LBS", "RBS", "AL", "AR" or "Aft". */
  arc: string;
  weapons: readonly (readonly [weaponId: string, count: number])[];
  /** The fire factor the page prints for the location, where it prints one. */
  fireFactor?: number;
}

export interface MagazineLargeSpec {
  family: "large";
  /** The issue's id as the magazine numbers it ("20"). */
  issue: string;
  /** The printed page of the stat block. */
  page: number;
  chassis: string;
  model: string;
  kind: "jumpship" | "warship";
  tons: number;
  /** The year the page prints as the first introduction ("2695"), kept in the record's notes; the record's year is the masthead's in-universe year. */
  introduced: number;
  length: number;
  sailDiameter: number;
  fuelTons: number;
  /** Thrust Points a ton of fuel. */
  fuelPointsPerTon: number;
  tonsPerBurnDay: number;
  /** A WarShip-kind record's printed Safe Thrust and Overthrust, and Structural Integrity. */
  safeThrust?: number;
  overthrust?: number;
  si?: number;
  kfDriveIntegrity: number;
  sailIntegrity: number;
  dockingCollars: number;
  dropShips: number;
  gravDecks: number;
  crew: number;
  heatSinks?: number;
  /** Printed armor by section, in print order, with the page's own names. */
  armor: readonly (readonly [section: string, points: number])[];
  armorTons: number;
  armorPointsPerTon: number;
  locations: readonly MagazineLargeLocation[];
  /** Every other labelled figure the page prints, label to value as printed. */
  extras: Readonly<Record<string, string>>;
  /** The page's totals of the armament, where it prints them apart from the lists. */
  armamentTotals?: string;
  notes: string;
  slips: readonly string[];
}

export const MAGAZINE_LARGE_DESIGNS: readonly MagazineLargeSpec[] = [
  {
    // Issue 20, p. 21 (the stat block is on the right of the page): the Royalty class variant that was the Amaris Star, with the sections' armor, a table of tons and the weapon
    // dispositions. The weapon locations add up to the totals the page prints.
    family: "large", issue: "20", page: 21, chassis: "Lorelei's Hope", model: "", kind: "jumpship", tons: 210_000, introduced: 2695, length: 600, sailDiameter: 1140,
    fuelTons: 500, fuelPointsPerTon: 1, tonsPerBurnDay: 39.52, kfDriveIntegrity: 5, sailIntegrity: 4, dockingCollars: 4, dropShips: 4, gravDecks: 1, crew: 32, heatSinks: 250,
    armor: [["Command Nose", 120], ["Command Right", 100], ["Command Left", 100], ["Cargo Right", 100], ["Cargo Left", 100], ["Engine Right", 100], ["Engine Left", 100], ["Engine (Aft)", 80]],
    armorTons: 100, armorPointsPerTon: 8,
    locations: [
      { printed: "Command Nose", arc: "Nose", fireFactor: 7, weapons: [["is-lrm-20", 2], ["is-gauss-rifle", 1], ["is-medium-laser", 6], ["is-ams", 1]] },
      { printed: "Command Right", arc: "FR", fireFactor: 7, weapons: [["is-ac-5", 1], ["is-ac-20", 1], ["is-ppc", 1], ["is-medium-laser", 4]] },
      { printed: "Command Left", arc: "FL", fireFactor: 7, weapons: [["is-ac-5", 1], ["is-ac-20", 1], ["is-ppc", 1], ["is-medium-laser", 4]] },
      { printed: "Cargo Right", arc: "RBS", fireFactor: 4, weapons: [["is-lrm-20", 1], ["is-large-laser", 1], ["is-medium-laser", 4]] },
      { printed: "Cargo Left", arc: "LBS", fireFactor: 4, weapons: [["is-lrm-20", 1], ["is-large-laser", 1], ["is-medium-laser", 4]] },
      { printed: "Engine Right", arc: "AR", fireFactor: 6, weapons: [["is-ac-5", 1], ["is-ac-20", 1], ["is-ppc", 1], ["is-medium-laser", 4], ["is-ams", 1]] },
      { printed: "Engine Left", arc: "AL", fireFactor: 6, weapons: [["is-ac-5", 1], ["is-ac-20", 1], ["is-ppc", 1], ["is-medium-laser", 4], ["is-ams", 1]] },
      { printed: "Engine (Aft)", arc: "Aft", fireFactor: 4, weapons: [["is-lrm-20", 1], ["is-large-laser", 1], ["is-medium-laser", 4]] },
    ],
    extras: {
      "Drive system": "K-F Mark VIII-A",
      "Frequency of sighting": "Unique",
      "K-F drive": "160,000 t",
      "Energy collector sail": "60 t",
      "Maneuver drive": "1.0 G, 13,500 t",
      "Docking hard points": "4 = 4,000 t",
      "Small craft cubicles": "16 = 2,400 t",
      "Small craft bay doors": "4 = 0 t",
      "Small craft capacity": "16",
      "Small craft pilots": "16",
      "Grav deck": "1 = 100 t",
      Bridge: "383 t",
      "Heat sinks": "250 = 130 t",
      "Armor factor": "8 points a ton, 800 points = 100 t",
      "Weapon fire factors": "Nose 7, Command sides 7 each, Cargo sides 4 each, Engine sides 6 each, Engine (aft) 4",
      "Other equipment": "Beagle active probe, Guardian ECM, 3 anti-missile systems",
      "Weapon locations": "Nose = Command nose; FR and FL = Command right and left (the Weapon Location Table's nose sides); RBS and LBS = Cargo right and left (its sides, the broadsides); AR and AL = Engine right and left; Aft = Engine (aft)",
    },
    notes: "The Amaris Star, a Royalty class JumpShip, refitted by its present crew; this is the variant. The page prints a maneuver drive of 1.0 G (our reading: about Safe Thrust 2, as BattleSpace p. 73 gives 0.1 G as 0.2 Thrust Points); no Safe Thrust is set. The page prints no Structural Integrity, no Battle Value and no price.",
    slips: [
      undetermined("the page's tons add to 181,173 against the 210,000 of the hull (160,000 + 60 + 13,500 + 4,000 + 2,400 + 100 + 500 + 383 + 130 + 100); the rules cannot say which line is the slip, so the print is kept."),
      undetermined("the page lists 250 heat sinks and 130 tons for them; one ton each would be 250, and 130 is what 250 less 120 free sinks would weigh (BattleSpace p. 74 gives the free sinks as 45 + the square root of twice the engine's tons, which 13,500 tons does not make 120)."),
      undetermined("the K-F drive of 160,000 tons is 76.2 percent of the ship, not the standard 95 percent (199,500 tons) or the compact 45.25 percent (BattleSpace p. 72; AeroTech 2 p. 44); its Integrity 5 fits the standard drive (1.2 + 199,500 / 60,000 = 4.5, up to 5), not 160,000 (3.9, which is 4)."),
      undetermined("the page prints armor at 8 points a ton; BattleSpace p. 74 and AeroTech 2 p. 46 give 6 (0.6 capital) for a ship of 150,000 to 249,999 tons, and the page's 800 points and 100 tons agree with each other and with the 8; either the points or the tons would change."),
      undetermined("the maneuver drive of 13,500 tons is 6.4 percent of the ship; BattleSpace p. 73 gives 1.2 percent for each tenth of a G (12 percent for 1.0 G) and AeroTech 2 p. 44 gives 6 percent for each point of Safe Thrust; neither reads 13,500."),
      undetermined("sixteen small craft cubicles are printed at 2,400 tons, 150 each; a small craft bay weighs 200 tons a cubicle in AeroTech 2 (p. 47)."),
      undetermined("the page prints a fire factor of 7 for each Command side; the Master Weapons Table (BattleSpace pp. 69-71) gives that bay of an AC/5, an AC/20, a PPC and four medium lasers 5.5, which rounds to 6, and every other location's printed factor agrees with the table."),
      corrected("the page spells the Beagle probe \"Proble\"; it is the Beagle active probe."),
    ],
  },
  {
    // Issue 12, p. 29 (the stat block is on the right of the page and the side box under it): the mother ship of the vid "Star Vengeance", printed as if it existed. The page's weapon lists
    // name only the Nose, a Right Side and a Left Side, headings that match the three entries of the Command Section's armor; the Middle and Engine sections list none.
    family: "large", issue: "12", page: 29, chassis: "Falconhurst (armed merchantman, Q-ship)", model: "FST", kind: "warship", tons: 811_000, introduced: 3045, length: 792, sailDiameter: 1352,
    fuelTons: 650, fuelPointsPerTon: 0.5, tonsPerBurnDay: 39.52, safeThrust: 3, overthrust: 5, si: 80, kfDriveIntegrity: 20, sailIntegrity: 5, dockingCollars: 4, dropShips: 4, gravDecks: 2, crew: 205,
    armor: [["Command Nose", 1000], ["Command Right", 800], ["Command Left", 800], ["Middle Right", 800], ["Middle Left", 800], ["Engine Right", 800], ["Engine Left", 800], ["Engine (Aft)", 720]],
    armorTons: 652, armorPointsPerTon: 10,
    locations: [
      { printed: "Nose", arc: "Nose", weapons: [["naval-nac-20", 2], ["naval-white-shark", 1], ["naval-nl-45", 2], ["naval-nac-30", 1], ["naval-medium-n-ppc", 1]] },
      { printed: "Right Side", arc: "FR", weapons: [["naval-nac-20", 2], ["naval-barracuda", 1], ["naval-nl-45", 1], ["naval-medium-n-ppc", 1]] },
      { printed: "Left Side", arc: "FL", weapons: [["naval-nac-20", 2], ["naval-barracuda", 1], ["naval-nl-45", 1], ["naval-medium-n-ppc", 1]] },
    ],
    extras: {
      Engine: "Amer/Kerensky Star Drive",
      "Frequency of sighting": "Unique",
      "Communication system": "Comm Center Type 3",
      "Targeting/tracking system": "Ultra Scan 5",
      "Docking hard points": "4",
      "Small craft cubicles": "21",
      "Small craft bay doors": "7",
      "Armor factor": "10 points a ton, 6,520 points = 652 t",
      Armor: "Alderban StarStrike-equivalent",
      Hull: "Kalleran Defense Type 9",
      "Drive system": "Kearny-Fuchida, 2 interplanetary engines",
      "Aerospace fighter capacity": "18",
      "Small craft complement": "9",
      Manufacturer: "Jesselan Shipyards",
      "Weapon locations": "Nose = Nose; FR and FL = the Right and Left Side (the page names no section; its headings match the Command Section's armor entries, so the Fore Sides)",
    },
    armamentTotals: "22 autocannons type 20, 5 Barracuda missile tubes, 4 White Shark missile tubes, 10 Star Devil naval lasers, 9 Guardian naval autocannons class 30, 4 Nova naval particle projection cannons",
    notes: "An armed JumpShip as the page names it: an armed merchantman (a Q-ship), not a rules-built WarShip, so its armor is light for its mass and no WarShip armor is added. The record is WarShip-kind only because it prints Thrust, Overthrust and a Structural Integrity of 80, which only a WarShip has. The page prints no heat sinks, no fire factors, no Battle Value and no price.",
    slips: [
      corrected("the page prints the naval laser as \"NL/4S\"; the naval lasers are NL/35, NL/45 and NL/55 (BattleSpace p. 71) and only NL/45 has a 4, so the S is a misprint of the 5 and the record has NL/45."),
      undetermined("the side box totals 22 AC/20, 5 Barracuda, 4 White Shark, 10 naval lasers, 9 NAC/30 and 4 naval PPCs, and the page lists 6, 2, 1, 4, 1 and 3 (the Nose and the two sides); the Middle and Engine sections list no weapons, so the record holds the listed weapons and the totals are kept in its notes."),
      undetermined("the K-F Drive Integrity is printed 20; a compact core of this mass gives 2 + 366,978 / 25,000 = 16.7, so 17 (BattleSpace p. 72), and a standard core 14; the sail's Integrity 5 agrees with the rule (71 tons, 1 + 71 / 20 = 4.55)."),
      undetermined("the armor is printed at 10 points a ton; BattleSpace p. 74 and AeroTech 2 p. 46 give 0.4 capital (4 standard) for a ship of 250,000 tons and over."),
      undetermined("the stat block gives 21 small craft cubicles; the side box gives 18 fighters and 9 small craft, which is 27."),
      undetermined("811,000 tons is not a step of 10,000 (AeroTech 2 p. 42; Strategic Operations); BattleSpace prints no step."),
    ],
  },
];
