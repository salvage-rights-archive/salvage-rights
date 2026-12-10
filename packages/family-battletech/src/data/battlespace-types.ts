// BattleSpace (FASA 1680, 1993) large craft as the book prints them: weapons are CLASSES per firing arc (a class, its heat, its damage at four
// ranges), not individual weapons, so the figures cannot be held as the catalog's weapon rows. This file holds the shape of one printed design;
// the figures themselves are in data/battlespace-catalog-*.ts, each read off the page image. Nothing of the book's text or art is kept.

/** What a design is, by the book's own sections: its Small Craft section prints fighters, its Large Craft section the rest. */
export type BsKind = "fighter" | "small-craft" | "dropship" | "jumpship" | "warship" | "station";

/** A printed damage figure: a number, or null where the page prints a dash (no damage at that range). */
export type BsDamage = number | null;

/** One line of a weapons table: a class of weapon in one firing arc, its heat, and its damage at Short, Medium, Long and Extreme range. */
export interface BsBay {
  /** The arc as the page prints it ("Nose", "LW", "FL", "LBS", "AL"...). */
  arc: string;
  /** The weapon class as the page prints it ("Laser", "Mixed", "AC", "NPPC", "Whale", "AR10"...). */
  weaponClass: string;
  /** Heat; null where the page prints a dash. */
  heat: BsDamage;
  s: BsDamage;
  m: BsDamage;
  l: BsDamage;
  e: BsDamage;
  /** Fighters and small craft: the Mounts column (how many weapons stand behind the line). */
  mounts?: number;
  /** WarShip tables: the FTR column's "Y" (the line can engage fighters). */
  ftr?: true;
  /**
   * A bay built from single weapons of the Master Weapons Table (data/battlespace-weapons.ts): then `heat` and the four damage figures are worked out from
   * these parts (rules/battlespace-bays.ts) and the line is written back with them. A printed line has no parts.
   */
  parts?: BsBayPart[];
}

/** One kind of weapon in a built bay: the table row's id and how many stand in the bay. */
export interface BsBayPart {
  /** The id of a row of the Master Weapons Table (`BS_WEAPONS`). */
  weapon: string;
  count: number;
  /** The weapon fires fewer than 10 shots a round, so it adds only 75 percent of its Fire Factor (Rulebook p. 68). The player says so; the app does not decide which weapons do. */
  fewShots?: true;
}

/** One cargo bay line: what it carries and its doors, as the page prints them (a bay printed "NA" is kept with `text: "NA"`). */
export interface BsCargoBay {
  /** The bay's number as printed ("Bay 1"). */
  number: number;
  /** What the page says the bay holds, e.g. "Vehicles (8 Light)", "Small Craft (2)", "Cargo", "Fighters (18)", "NA". */
  text: string;
  /** Doors; absent where the page prints none for the line. */
  doors?: number;
}

export interface BsDesign {
  /** The printed Sourcebook page the design starts on (the number at the foot of the page, not the PDF index). */
  page: number;
  /** The design's name as its heading prints it, e.g. "SPD-502 SPAD", "Fury", "Sovetskii Soyuz". */
  name: string;
  /** The heading's bracketed class line for ships ("Heavy Cruiser", "Troop Cruiser", "Battleship"...), where there is one. */
  designation?: string;
  kind: BsKind;
  /** The Type line as printed ("Fighter", "Military Aerodyne", "Omni-Fighter"...), where there is one. */
  type?: string;
  /** The Use line ("Troop carrier"...), where there is one. */
  use?: string;
  /** The Tech line ("Standard", "Star League", "Clan"...). */
  tech?: string;
  introduced?: number;
  /** "Number in Class", where printed. */
  numberInClass?: number;
  mass: number;
  /** Length, Width, Height, Sail Diameter in metres, where printed. */
  dimensions?: { length?: number; width?: number; height?: number; sailDiameter?: number };
  fuelTons?: number;
  /** The Thrust Points the fuel gives, the number in parentheses after the tons. */
  fuelPoints?: number;
  tonsPerBurnDay?: number;
  safeThrust?: number;
  maxThrust?: number;
  /** A JumpShip's Station-keeping Thrust line, in words as printed ("0.1G (0.2 Thrust)"). */
  stationKeeping?: string;
  /** A fighter's single Armor Value. */
  armorValue?: number;
  /** Large craft: Armor by printed facing ("Fore", "Fore-Side", "Aft-Side", "Aft", "Side", "Nose"). */
  armor?: Record<string, number>;
  /** A station's armor "(each of six sides)". */
  armorEachSide?: number;
  heatSinks?: number;
  sailIntegrity?: number;
  kfDriveIntegrity?: number;
  /** A station's Energy Banks. */
  energyBanks?: number;
  /** The weapons table, line for line. Empty where the page prints "Weapons: None". */
  weapons: BsBay[];
  /** A station's table printed "in each of 6 weapons arcs": the lines hold the class only (arc "each"). */
  weaponsEachArc?: number;
  /** An "Alternate Configuration" table, line for line. */
  alternate?: BsBay[];
  /** Total cargo, tons, where printed. */
  cargoTons?: number;
  cargoBays?: BsCargoBay[];
  dropShipCapacity?: number;
  dockingCollars?: number;
  /** Grav Deck line as printed, e.g. "1 (65-meter diameter)". */
  gravDeck?: string;
  crew?: number;
  passengers?: number;
  troops?: number;
  marinePoints?: number;
  /** Cost in C-bills; absent where the page prints NA. */
  cost?: number;
  revenuePerMission?: number;
  /** Every other labelled figure the page prints and the fields above lack, label to value as printed. */
  extras?: Record<string, string>;
  /** The page's Notes line, in our own words. */
  notes?: string;
  /** Where the page's own figures disagree with each other or with the book's rules, in our words (never silently corrected). */
  slips?: string[];
}
