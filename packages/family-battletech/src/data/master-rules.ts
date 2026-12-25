// How BattleTech Master Rules, Revised Edition (FanPro 35000) builds a 'Mech where it differs from TechManual: plain data on the
// edition's ruleset (`Ruleset.rules`, data/rulesets.ts). Every shared rule reads it through `rulesetOf(record.editionId).rules` and
// branches only where the book differs; a ruleset with no `rules` (the current editions, Gothic) takes the existing code untouched.
// Pages are printed pages, read against the page images (.superpowers/master-rules-audit.md). Nothing here quotes the book.
import { BORROWED_COMPENDIUM_LAM } from "./lam-books";
import { MASTER_RULES_REVISED_COST } from "./cost-master-rules";
import type { EditionCost } from "./cost-master-rules";
import { MASTER_RULES_REVISED_UNITS } from "./master-rules-units";
import type { EditionUnits } from "./master-rules-units";
import type { RulesLevel, StructureRow } from "./chassis";
import type { TechBase } from "../rules/mech";
import type { SheetHeat, SheetOwn } from "./sheet";

/** How the book builds a combat vehicle where it differs from TechManual (pp. 126-129, and the Equipment chapter's "Vehicles" paragraphs). The vehicle code reads this through
 * `rulesetOf(record.editionId).rules?.vehicle`; a ruleset with none keeps the current code. Each "our reading" is stated where the figure is used (rules/vehicle/vehicle.ts). */
export interface EditionVehicleRules {
  /** The motive types the book's Vehicle Table has (p. 127): seven, no WiGE. Ids are `MOTIVES` ids (data/vehicle.ts). */
  motives: string[];
  /** The engines a vehicle may have (p. 128): internal combustion or fusion, the fusion standard, XL (Inner Sphere or Clan) or Light; no ICE XL. `ENGINE_TYPES` ids. */
  engines: string[];
  /** The armor a vehicle may wear (p. 128): standard or ferro-fibrous (Inner Sphere or Clan). Stealth armor is barred (p. 147). `ARMOR.types` ids. */
  armor: string[];
  /** The share of the shielded engine weight (the table weight x 1.5) that an XL or Light engine weighs, rounded up to the half ton once (our reading of p. 128: the book halves "the total weight of the
   * engine plus shielding", and cuts the Light engine's by three-quarters, read as three-quarters of it). */
  engineShare: Record<string, number>;
  /** A hovercraft's least engine weight, as a share of its tons, and the page of the book that prints it. Every FASA-era vehicle book prints the 20 percent in its Vehicle Table or construction text
   * (CityTech p. 31, the Manual p. 80, the Compendium p. 124, the Rules of Warfare p. 108, the Master Rules p. 118, the Revised p. 127), so each ruleset carries it; an edition whose book did not print it
   * would not carry it and the minimum would not apply. The editions with no vehicle rules of their own build by TechManual, which prints it on p. 101. */
  hoverEngine: { share: number; page: number };
  /** Power amplifiers round up to this many tons (p. 128: the tenth of a ton), so a vehicle's weights may carry tenths. */
  amplifierStep: number;
  /** The book states no total cap on armor (p. 128): only a VTOL's rotor holds at most 2 points. */
  armorCap: false;
  /** Weapons the book counts as ballistic where the catalog's group holds them with the energy weapons, by catalog id stem: the vehicle flamer burns fuel from tanks, "considered a ballistic rather than
   * energy weapon", so a vehicle needs no heat sinks for it (p. 137). */
  ballistic: string[];
  /** What a turret's weight is a tenth of: the weapons in it (p. 128), not the other equipment or the ammunition. */
  turretCounts: "weapons";
  /** Ammunition is sold by the ton, machine gun ammunition by the half ton (p. 120, where p. 126 sends a vehicle's builder): a bin of any other weight is an error. */
  ammoLot: { tons: number; machineGunTons: number; page: number };
  /** All the ammunition for one class of weapon counts as one item, however many bins or tons (p. 126). */
  ammoItems: "per-class";
  /** Set where the book gives a vehicle's Artemis IV an item of its own: the Rules of Warfare, whose pages print no "not a separate item"
   * sentence (owner ruling 33). Absent: the 1998 book's reading, that it is not a separate item (p. 126), which the catalog's `by.vehicle` carries. */
  artemisAsItem?: true;
  /** Catalog id stems (no `-is` or `-clan`) the book gives a BattleMech alone, with the page that says so: a vehicle may not mount them (the Equipment chapter says its items are for BattleMechs
   * and vehicles "except where otherwise indicated", p. 130). */
  mechOnly: { what: string; stems: string[]; page: number }[];
  /** The single heat sink is no item of a vehicle: its sinks are the Heat sinks field's count (p. 128; p. 138 bars only the double heat sink from a vehicle). Catalog id stems. */
  heatSinkField: { stems: string[]; page: number };
  /** The book sets no limit on the items a vehicle may carry and no item slots (The BattleTech Compendium pp. 123-125, audit s. 4.2); absent: the item
   * slots of the standard rules. The slot count the app lays out is then its editor's alone and no check compares against it. */
  itemLimit?: false;
  /** Heavy Gauss rifle (p. 138): a conventional vehicle takes it in the front or the rear alone, and only a fusion engine may power it. */
  heavyGauss?: { stems: string[]; places: string[]; page: number };
  /** OmniVehicles. The book applies the OmniMech pod rules to them (p. 129) and lets any of its seven types be one (p. 127). Absent: the book
   * has no OmniVehicle rules, and a vehicle is built as a standard one (the Rules of Warfare, audit A s.1). */
  omni?: {
    /** The page of the Omni rules: pods, and a turret designed for a maximum tonnage whose weight is fixed (p. 129). */
    page: number;
    /** What a turret of a fixed weight holds, as a multiple of that weight: the book's example is a 2-ton turret with up to 20 tons of equipment in it (p. 129). */
    turretCapacity: number;
    /** Whether ammunition counts as "equipment" against that capacity. Our reading of p. 129: it does not (the page says "equipment" and puts no number on rounds). */
    turretCountsAmmo: boolean;
    /** Whether an OmniVehicle costs more than another. The Vehicle Costs Table prints no factor (p. 150). */
    costFactor: boolean;
  };
  /** The ground each motive type may not enter, in the table's own words, by motive id (The BattleTech Manual pp. 80-81): a note on every vehicle of a type the table limits. Absent: the table prints no such line. */
  terrain?: Record<string, string>;
  /** The book's own page for the rule a vehicle finding rests on, by the finding's `rule` where it has one and else its check id (as `EditionRules.checkPages`). A finding with no entry keeps no cite. */
  checkPages: Record<string, number>;
  /** The book these pages are printed in, where it is not the edition's play book: CityTech (FASA 1608, 1986), the Second Edition's second book.
   * Absent: the edition's own book cites them. */
  citeBook?: string;
  /** Vehicle check ids that do not apply: the book has no years, eras or rules levels to ask for. */
  checksOff: string[];
  /** What its second book, Maximum Tech, adds at Level Three. Absent: nothing. */
  levelThree?: EditionVehicleLevelThree;
}

/** One special vehicle addition of Maximum Tech, Revised (pp. 67-71) and where it may go: catalog id stems, the printed page of its entry, the mount locations its entry names (absent: none named), the motive types
 * it is for (absent: all), whether it is top-mounted or enhances the motive system (the two things a VTOL may not use, p. 67), and the other addition it may not be built with. */
export interface VehicleAddition {
  what: string;
  stems: readonly string[];
  page: number;
  places?: readonly string[];
  motives?: readonly string[];
  top?: true;
  motiveSystem?: true;
  notWith?: "sponsons";
}

/** What Maximum Tech, Revised adds to a vehicle's construction under the edition (Level Three), as data the vehicle checks and weights read, each with its page (plan 9, task 8). Out of scope, named in the notes:
 * super-heavy tanks (p. 65), large naval vessels (pp. 65-66), trailers (pp. 69-70) and structures (pp. 48-50). */
export interface EditionVehicleLevelThree {
  book: string;
  /** The engines the Combined Engines Table (p. 58) adds for a vehicle, by `ENGINE_TYPES` id: the vehicle items each takes, the share of the shielded table weight it weighs (XXL a third, XL a half), whether it reads the Large Fusion Engine Table
   * (ratings above 400), whether it burns fuel, and the part of the edition's list that offers it where that is not its own key (the large internal combustion engine is listed with the large engine: the 'Mech list holds no
   * such part). The compact engine is "NA" for vehicles and not here. */
  engines: Record<string, { slots: number; share: number; large: boolean; fusion: boolean; listedAs?: string }>;
  /** The most a large engine is rated (p. 58), the least rating a vehicle's standard engine is held to being no concern of this table. */
  largeMaxRating: number;
  enginePage: number;
  /** The armor types of the Combined Armor Table (p. 75) a vehicle may wear besides the book's own; hardened armor has "-" for vehicle slots there, so it is not one. `ARMOR.types` ids. */
  armor: string[];
  armorPage: number;
  /** Reinforced structure (p. 62): the structure weighs this many times the standard, and costs by that weight (p. 88). */
  reinforced: { weight: number; page: number };
  /** The turret options (pp. 65-66): the motive types sponsons are for (tracked, wheeled and VTOL: structure bars the naval vessel and the hovercraft), and the one that has a chin turret. */
  turrets: { sponsonMotives: string[]; chinMotives: string[]; page: number; sponsonPage: number; chinPage: number; costPage: number; sponsonPerTon: number };
  /** The page that says a location holds one special item (p. 67). */
  occupancyPage: number;
  /** Dual and co-axial rotors (p. 66), for a VTOL. */
  rotors: { kinds: string[]; motives: string[]; page: number };
  /** The jet booster (p. 66, VTOL only) and the supercharger (p. 84): the motive types each is for. */
  booster: { stems: string[]; motives: string[]; page: number };
  supercharger: { stems: string[]; barredMotives: string[]; page: number };
  additions: VehicleAddition[];
  /** A mobile HQ's communications gear (p. 70): at least this many tons for a basic field HQ (+1 Initiative), the advanced mobile HQ from `advancedTons` (+2). */
  mobileHq: { stems: string[]; basicTons: number; advancedTons: number; page: number };
  /** How the equipment moves a vehicle, by catalog id stem (pp. 66, 68-69, 84): the Cruising MP the dune buggy and snowmobile equipment take off (the Flank MP follows, being 1.5 times it), the snowmobile's limit on Flank speed, and the
   * supercharger and the VTOL jet booster, which "work like MASC" and so double the Cruising MP as MASC doubles the Walking MP (our reading of pp. 66 and 84). */
  movement: {
    cruiseCut: Record<string, { mp: number; page: number }>;
    flankLimit: { stem: string; page: number };
    boost: Record<string, { factor: number; page: number }>;
  };
  /** A drone's remote equipment needs at least this many tons of special sensors (p. 71). */
  drone: { remote: string[]; sensor: string[]; sensorTons: number; page: number };
}

/** How the book builds a ProtoMech where it differs from TechManual (pp. 124-126, audit A section 5.3). The ProtoMech code reads this through `rulesetOf(record.editionId).rules?.protomech`; a ruleset
 * with none keeps the current code. Every structure, armor, engine, jump jet, heat sink and location figure the book prints equals TechManual's (audit A 5.3), so none is repeated, nor the weight range
 * (`PROTO_WEIGHT` holds it, and `ultraheavy` says the book stops at its standard top): what is here is what the book adds, drops or reads differently. The book has no years, eras or rules levels, and the
 * ProtoMech checks skip those wherever the edition has a book (rules/protomech/checks.ts), so nothing here switches them off. */
export interface EditionProtoRules {
  /** Whether the book has the Ultraheavy band (10 to 15 tons, with the quad and the glider): it has not, its weights end at the 9 tons of p. 124, whole tons only. */
  ultraheavy: boolean;
  /** The printed page of each rule a finding rests on: the chassis (weight, tech base, biped, structure) p. 124; the cockpit, engine, jump jets, armor, location limits and the equipment a ProtoMech has (all the Clan BattleMech equipment but what is named) p. 125; the main gun, rear
   * fire, heat sinks, launchers and ammunition p. 126. `weight` is the 'Mech rule that a unit's weight may not fall short of its tonnage (p. 116), which the ProtoMech procedure says it is based on
   * (p. 124): our reading, so the ProtoMech's unspent weight is an error as the 'Mech's is. */
  pages: { chassis: number; cockpit: number; engine: number; jump: number; armor: number; locations: number; equipment: number; torsoWeight: number; mainGun: number; rear: number; heat: number; launchers: number; ammo: number; weight: number };
  /** The ProtoMech Ammunition Weights Table (p. 126) rows that name a Clan weapon, by catalog id: the kilograms a shot weighs are the figure of `PROTO_AMMO_KG` for the same id (equal to TechManual's). The
   * table's first column names ammunition classes, so its AC/2 and AC/5 are read as every Clan autocannon of those sizes, the Ultra and the LB-X (our reading of p. 126; both fit a ProtoMech's main gun). A weapon not listed weighs its ammunition as the same ammunition weighs for
   * other units, a ton over the shots a ton (the page says its weights are rounded for ease and may differ from the same ammunition's in other units), and is worked out from the catalog. */
  ammoRows: string[];
  /** The kilograms one missile weighs, by launcher kind (`PROTO_LAUNCHERS` key): the table's LRM is 25 kg for 3 missiles, the SRM 10 a missile. The Streak SRM is not on the table: read as the SRM's 10
   * (our reading; the Hydra's sheet in Technical Readout: 3060 (FanPro 10987), p. 200, weighs "Ammo (Streak) 10" for a Streak SRM 3 at 300 kg, and its cost on p. 195 buys that weight: both agree). A kind not
   * here is not a launcher the book has (the Streak LRM). A bin's weight is rounded up to the whole kilogram (our reading of p. 126, which prints no rounding: kept from TechManual p. 88), so an LRM bin
   * of a number of missiles that is not a multiple of 3 (100 missiles are 833.33 kg) weighs the next whole kilogram (834). */
  missileKg: Record<string, number>;
  /** What the book keeps from a ProtoMech by catalog id stem, and the page that says so (p. 125: special construction, MASC, CASE, A-pods, targeting computers; p. 126: ATMs, double heat sinks). */
  barred: { what: string; stems: string[]; page: number }[];
}

/** What Maximum Tech, Revised adds to a 'Mech's construction under the edition (Level Three), where it is a rule and not a figure: data the checks read, each with the page that says it (plan 9). */
export interface EditionLevelThree {
  /** The level Maximum Tech's list puts its items at: its Level Three (p. 6). A unit at this level or above is built, priced and valued with its rules. */
  level: RulesLevel;
  /** The book, as findings cite it. */
  book: string;
  /** Armor types an OmniMech may not wear (p. 75: hardened and reactive; the Clan one is the same armor). `ARMOR.types` ids. */
  omniBarredArmor: { types: string[]; page: number };
  /** The large engines: their `ENGINE_TYPES` ids, and the least rating a large engine is built at (p. 58: ratings above 400). */
  largeEngines: { types: string[]; minRating: number; page: number };
  /** The targeting and tracking systems (pp. 58-59): a 'Mech has one, and a targeting computer or a C3 computer counts as one when the 'Mech has any of these. Catalog id stems. */
  targeting: { systems: string[]; counts: string[]; what: string; page: number };
  /** The command console is for 'Mechs of at least this many tons (p. 60: heavy or assault), and Inner Sphere only (p. 59). Catalog id stems. */
  commandConsole: { stems: string[]; minTons: number; page: number };
  /** The 'Mech construction options (pp. 62-65), each an `option:*` part of the edition's list (data/chassis.ts PARTS_IN_BOOK). */
  options: {
    /** The tonnages below the BattleMech's least that are allowed, and the page (p. 64: the 10 and 15 ton table). */
    veryLight: { tons: readonly number[]; page: number };
    /** The low-tech internal combustion 'Mech (p. 64): its engine, the catalog id stems barred from it (jump jets; the mechanical booster is allowed), and the share of energy weapons' weight the power amplifiers are. */
    ice: { barred: readonly string[]; amplifierEvery: number; page: number };
    /** The utility 'Mech (pp. 64-65): its cargo bay rows (a utility 'Mech's alone, never with the internal combustion engine) and what the critical hit table adds. */
    utility: { cargoStems: readonly string[]; criticalTableAdds: number; structureShare: number; page: number };
    /** The armless 'Mech (p. 62). */
    armless: { page: number };
    /** The Critical Space Limits Table (p. 63): the slots marked off at the bottom of a location, by the weight of the 'Mech (up to `maxTons`). */
    limits: { page: number; rows: readonly { maxTons: number; slots: Partial<Record<string, number>> }[] };
    /** The BattleMech turrets (p. 63): catalog id stems of each kind, and how many a 'Mech may carry. */
    turrets: { shoulder: { stem: string; most: number }; head: { stem: string; cockpit: string; most: number }; quad: { stem: string; most: number }; page: number };
    /** The hand-held weapon (pp. 79-80): its catalog id stem, how many a 'Mech carries, the other equipment stems it may hold besides weapons and ammunition (single heat sinks, Artemis, TAG), and what it is never linked to. */
    /** The hand-held weapon (pp. 79-80): one to a 'Mech, what it may hold besides weapons and ammunition, the links it may not have, and the share of the 'Mech's tonnage it may weigh, being "carried according to the rules for BattleMech
     * Lifting Capabilities" of the Master Rules book (p. 77: objects up to 10 percent of the tonnage). */
    handHeld: { stem: string; most: number; carries: readonly string[]; barredLinks: readonly string[]; liftShare: number; liftPage: number; page: number };
    /** Armored components (p. 62): half a ton a slot, a ton for the cockpit, never ammunition, and a Gauss rifle so armored may not also be under CASE. */
    armored: { stem: string; ammunition: false; gaussStems: readonly string[]; caseStems: readonly string[]; page: number };
  };
  /** For an edition with no Level Three rules of its own (a current edition at Licensed non-canon): the older book's keys the walk reaches, which are all its Level Three holds (plan 1998, task 8). Absent: the edition's own rules. */
  apocryphal?: readonly string[];
}

/** One mode of a book's Land-Air 'Mech, with the figures the book prints for it. Play text: the tool builds the conversion equipment and its
 * cost, not a mode switch, so no rule reads these. */
export interface EditionLamMode {
  /** The mode's name ("AirMech"), or the change between two of them ("Conversion"). */
  mode: string;
  /** Each figure as the book gives it, in our own words: what it is, then the figure. */
  figures: readonly (readonly [what: string, figure: string])[];
  /** The printed page the mode's figures are on. */
  page: number;
}

/** A table a book prints for the Land-Air 'Mech: its title, the page, a head row and the rows, cells as the book gives them, and the notes under it. */
export interface EditionLamTable {
  title: string;
  page: number;
  head: readonly string[];
  rows: readonly (readonly string[])[];
  notes?: readonly string[];
}

/** How a book builds its Land-Air 'Mech, where it prints construction rules of its own (The BattleTech Compendium p. 105). Absent: Interstellar
 * Operations: Alternate Eras' rules (data/chassis `LAM`: 10 or 15 percent of the tonnage rounded to a whole ton, three jump jets, Inner Sphere only). */
export interface EditionLam {
  /** The construction page. */
  page: number;
  /** The page that prices the conversion equipment (p. 128). */
  costPage: number;
  /** The most it may weigh, where the book sets a cap of its own (The BattleTech Compendium, 55 tons). Absent: the BattleMech range holds it
   * (The BattleTech Manual p. 78 prints no cap, audit s. 5). */
  maxTons?: number;
  conversionPercent: number;
  /** Conversion equipment rounds up to the next half ton (p. 105); IO:AE rounds up to a whole ton. */
  rounding: "half-ton";
  /** The conversion equipment's share of the weapons and structural cost, added before the tonnage multiplier (75 percent, p. 128). */
  costFactor: number;
  /** The book adds these lines alone to the BattleMech construction rules (p. 105): no engine, gyro, slot, actuator or equipment restriction of its own. */
  plain: true;
  /** The modes the book's play rules give it (pp. 104-105), read on the page images and kept as this book's play text. Absent: no mode figures. */
  modes?: readonly EditionLamMode[];
  /** The figures of the modes that the tool works out from the 'Mech (AirMech and fighter movement, fuel, structural integrity, bombs). Absent: none printed. */
  movement?: LamMovement;
  /** The book these rules are borrowed from, where the edition prints none of its own: a later book has no Land-Air 'Mech rules, so the nearest older book that has them
   * is used and the 'Mech is apocryphal there (owner ruling 2026-12-10). The pages in a borrowed block are that book's own; the derivation leaves them as they are. */
  borrowedFrom?: string;
  /** The tables the book prints for the Land-Air 'Mech (conversion limits, critical hits, hit locations, bombs, skills). */
  tables?: readonly EditionLamTable[];
  /** What the book does not print, said on the page rather than left out. */
  notPrinted?: readonly string[];
}

/** How a book works out the two other modes from the BattleMech's movement. */
export interface LamMovement {
  /** The page that prints the AirMech and fighter figures. */
  page: number;
  /** AirMech Walking MP: the BattleMech's Walking MP times this, rounded up (one third, or 0.33 in Interstellar Operations: Alternate Eras). */
  airMechWalk: number;
  /** AirMech Running MP: "third-of-run" is the BattleMech's Running MP times the same factor (The BattleTech Manual p. 74); "from-walk" is 1.5 times the AirMech Walking MP, rounded up. */
  airMechRun: "third-of-run" | "from-walk";
  /** AirMech Cruise MP per Jumping MP (a jump is multiplied by 3 in every book). */
  cruisePerJump: number;
  /** AirMech Flank MP as a multiple of the Cruise MP, rounded up; absent where the book has no such mode. */
  flankFactor?: number;
  fighter: {
    /** Thrust: the BattleMech's Walking MP ("walk", the older books) or its Jumping MP ("jump", Interstellar Operations: Alternate Eras). */
    thrust: "walk" | "jump";
    /** Maximum (Over) Thrust: the BattleMech's Running MP ("run") or 1.5 times the Safe Thrust rounded up ("times-1.5"). */
    maxThrust: "run" | "times-1.5";
    /** Fuel points at the start; the free ton in the engine in the current book. */
    fuel: number;
    /** Fuel points that each extra full ton of tank adds (absent: the book has no extra tank). */
    fuelPerTon?: number;
    /** Structural integrity: "tonnage" is the tonnage divided by 10, less 1, or the Thrust, whichever is greater; "center-torso" is the center torso's internal structure points. */
    structuralIntegrity: "tonnage" | "center-torso";
    /** Bombs: none may be carried (the older books), or internal bomb bays of 1 ton each (the current book). */
    bombs: "none" | "bays";
  };
}

export interface EditionRules {
  /** The book as findings cite it. */
  book: string;
  /** The book as a sentence names it. */
  name: string;
  /** Where the book has a 'Mech built from its own list, each base keeping to its own equipment (the page a "not listed" finding cites). */
  constructionPage: number;
  /** The weights a BattleMech may have, where the edition prints a range of its own (Fourth Edition and Rules of Warfare). Absent: the BattleMech range of the construction rules (`MECH_TYPES`). */
  tonnage?: { min: number; max: number; step: number; page: number };
  /** The book's own heat scale, where it prints one (Fourth Edition, r.p32): the sheet prints its rows and stops where the book does, with no Overflow box.
   * Absent: the current editions' (`SHEET_HEAT`, data/sheet.ts). */
  heat?: SheetHeat;
  /** The book's own sheet layout where it differs from the later sheets' (Battledroids): its warrior block, heat sink grid and critical chart marks. Absent: the later sheets'. */
  sheetOwn?: SheetOwn;
  /** The tiers the book grades its game in, where it has them (Battledroids: Basic, Advanced, Expert). A record keeps the tier it is built at. Absent: the book has none. */
  tiers?: PlayTiers;
  /** The rules a four-legged walker has under a book that prints some without printing its construction (the kit box backs of Battledroids). Absent: none are printed. */
  quad?: QuadRules;
  /** false: the book's sheet prints no technology base box (The BattleTech Compendium's sheet, p. 140). Absent: it prints one. */
  sheetTechBase?: false;
  /** true: the book's sheet prints a Pod Space line (The BattleTech Compendium's sheet, p. 140). Absent: it prints none. */
  sheetPodSpace?: true;
  /** The manufacturer the book's engine table prints beside each rating (Fourth Edition, Fusion Engine Table, r.p41), by rating; a table with no
   * manufacturer column has none (owner ruling 27, 2026-12-03). */
  engineMakers?: Record<number, string>;
  /** The book's only way of balancing forces, where it has no Battle Value: an agreed tonnage limit (Fourth Edition p. 38) or a Combat Value
   * printed on its record sheets with no method (Rules of Warfare p. 102). What a screen says in place of a figure, and the page. Absent: the
   * book has a balance figure of its own. */
  balance?: { kind: "tonnage" | "combat-value"; page: number };
  /** false: the book marks no levels and nothing asks for one (a thing it lists is allowed, whatever level the record carries). "by-list": a record has a level, and the level of a thing is the one the
   * book that lists it gives (`Ruleset.equipment` and `Ruleset.parts`): the Master Rules book is Level Two (p. 6) and Maximum Tech, Revised is Level Three (its p. 6). */
  levels: false | "by-list";
  /** Each base keeps to its own equipment (p. 115): Inner Sphere technology is never a Clan 'Mech's own, Star League era or not. */
  starLeagueLending: false;
  /** Armor points come from tons by rounding to the nearest point (p. 119), not down. */
  armorRounding: "nearest";
  /** The book puts no limit on a torso's front and rear armor together: each of the eleven armor locations may carry twice the internal structure of its location, so the rear of a torso
   * may carry as much as its front (Battledroids p. 25, BattleTech Second Edition p. 40, The BattleTech Manual p. 80). `page` is the book's own page for that rule. The checks, the armor
   * editor, the paper doll and the record sheet all read it through `rearArmorOwnMaximum` (rules/mech.ts). Absent: front and rear together within twice the structure, as every book from the
   * 1990 Compendium on prints, and the rule is offered as an alternative rule at Licensed non-canon (data/alternative-rules.ts). */
  rearArmorOwnMaximum?: { page: number };
  /** Unused tonnage: an error where the book says a 'Mech's weight "may not fall short" of its tonnage (the page that says so), a note where it
   * sets no least weight for the parts and says only that the total may not exceed the tonnage (Fourth Edition p. 40). */
  underweight: { level: "error" | "note"; page: number };
  /** The least ammunition a weapon that uses some must carry: a ton, half a ton for a machine gun (p. 120). `perWeapon` where the book asks
   * it of each weapon rather than of each kind of weapon, so two launchers need two tons (BattleTech, Second Edition p. 39); `false` where a book
   * derives the least of each weapon from the base and its own book shares one ton among the launchers (Battledroids p. 25). */
  minimumAmmo: { tons: number; machineGunTons: number; page: number; perWeapon?: boolean };
  /** The rows of the Internal Structure Table this book prints differently from the shared one, with its page (BattleTech, Second Edition
   * Battledroids prints a 5-ton row the shared table has not, p. 24). Absent: the shared table holds. */
  structure?: { page: number; rows: Record<number, Partial<StructureRow>> };
  /** How many of its free heat sinks the engine holds, where the book prints a count rather than the rating / 25 rule of the later books:
   * the Second Edition's engine holds all ten (p. 39), and Battledroids' engine holds none, so each sink takes a slot (pp. 24-25). Absent: the
   * rating / 25 rule holds. */
  sinksInEngine?: number;
  /** The jump jet's weight for each Jumping MP where the book gives one figure at every tonnage rather than the Jump Jets Table's bands, and where
   * it caps the jets at the walking speed: Battledroids prints half a ton a jet for every tonnage, with no cap (p. 24). `cap: "none"` leaves the
   * check's walking-speed limit out. Absent: the bands (TechManual p. 51) and the walking-speed cap. */
  jumpJet?: { tonsPerMp: number; page: number; cap?: "none" };
  /** The weight of an engine rating the book prints differently from the shared Engine Table, by rating: Battledroids prints 6.5 tons for its 170
   * engine where the table prints 6 (p. 23). Absent: the shared table holds. */
  engineWeight?: Record<number, number>;
  /** Special munitions that name no launcher family (`feeds` does that for the missile rounds): the weapons each may stand in for, by catalog id stem, and the page. The check counts
   * a weapon's own standard bins first, then shares these out, a ton to one kind of weapon at most. */
  munitionFills: { ammo: string[]; fills: string[]; page: number }[];
  /** Artemis IV links launchers by class, and where the book allows it a head Artemis may serve a center torso launcher (p. 131). */
  artemis: { perClass: true; headServesCenterTorso: boolean; page: number };
  /** A hatchet or sword needs the hand actuator only, and the page each is on (pp. 138, 147). */
  bladeNeeds: "hand";
  bladePages: Record<string, number>;
  /** Equipment a unit may carry only one of, by catalog id stem (ECM p. 136, TAG p. 147, targeting computer p. 148); `what` is how a finding names them. */
  onePerUnit: { what: string; stems: string[]; page: number }[];
  /** Why the book does not list an item, by catalog id stem, with the page that says so. A finding for a mount of such an item names
   * this reason instead of the plain "not in the book" words (the Inner Sphere targeting computer is Clan only, p. 134). */
  unlistedWhy?: Record<string, { why: string; page: number }>;
  /** The page where the book starts the rules of a unit type (the note under Type): BattleMech construction p. 115, OmniMechs p. 129. A type the book has no page for is not listed. */
  typePages: Record<string, number>;
  /** The book's own printed page for the rule a finding rests on, by the finding's `rule` where it has one and else its check id, for a finding whose cite names another book.
   * The check runner puts this page in place of that cite; a finding with no entry here keeps no cite, because the book has the rule on no page, and a wrong page is worse than none
   * (audit A sections 4 and 2.1-2.9, audit B for the equipment pages). */
  checkPages: Record<string, number>;
  /** Check ids that do not apply: what they check is not in the book. */
  checksOff: string[];
  /** Items the book lets split between two locations beside the catalog rows that say `splittable`, by catalog id stem: the Rules of Warfare
   * p. 102 names the Long Tom among the artillery that may split, where the 1998 book's list (p. 120) does not. */
  splitExtra?: string[];
  /** The only items the book lets split between two locations, by catalog id stem, where it allows fewer than the catalog marks
   * (BattleTech, Third Edition p. 43: the AC/20 alone). Absent: every row the catalog marks `splittable`, plus `splitExtra`. */
  splitOnly?: string[];
  /** A rear mount may sit in an arm too, beside the torso, head and leg (The BattleTech Compendium p. 23); absent: the arm keeps its own arc. */
  rearArms?: true;
  /** An arm's lower arm and hand actuators each come off on their own, the hand staying without its lower arm (The BattleTech Manual p. 80,
   * where the upper and lower arm are needed to punch); absent: a hand cannot stay without the lower arm (TechManual p. 54). */
  armActuatorsFree?: true;
  /** Its own cost tables: their pages, and the prices that differ from the current ones (data/cost-master-rules.ts; Master Rules, Revised pp. 149-151, The BattleTech Compendium pp. 128-131). */
  cost: EditionCost;
  /** The edition whose cost tables price this one's units, where its own book prints none: the Fourth Edition prints one price on each of its box's
   * record sheets and no table at all, so it borrows the 1998 Master Rules' (FASA 1707), cites them, and says so on the panel (owner ruling 21).
   * `note` is the sentence the panel prints. Absent: the edition's own tables, or none. */
  costBorrowed?: { edition: string; note: string };
  /** What its second book, Maximum Tech, adds at Level Three. Absent: nothing. */
  levelThree?: EditionLevelThree;
  /** How it builds a combat vehicle. Absent: the vehicle rules as they are. */
  vehicle?: EditionVehicleRules;
  /** How it builds a ProtoMech. Absent: the ProtoMech rules as they are. */
  protomech?: EditionProtoRules;
  /** How it builds a Land-Air 'Mech. Absent: Interstellar Operations: Alternate Eras' rules. */
  lam?: EditionLam;
  /** The fixed infantry and battle armor entries the book offers in place of construction (data/master-rules-units.ts). Absent: those families are built. */
  units?: EditionUnits;
  /** What the book says of Omni units: the page of its rules, and whether it asks for a Primary and at least one Alternate (TechManual p. 20 does; this book does not). Absent: TechManual's. */
  omni?: {
    page: number;
    alternateRequired: boolean;
    /** The tech bases the book builds Omnis for, where it builds them for fewer than all: the Rules of Warfare ties the Omni choice to Clan
     * technology (p. 99), and `techBasePage` is that page. Absent: any base, as the current books and 1998 have it. */
    techBases?: TechBase[];
    techBasePage?: number;
  };
  /** How the book builds its simplified fighter, where it prints such a system (Rules of Warfare p. 70): three weight classes, every weapon
   * forward, a ton of ammunition a weapon, and no heat sinks or control components. Absent: the edition has no such system. */
  fighter?: EditionFighterRules;
  /** The ready-made designs the edition's own book prints, as figures a screen sorts and shows: the Fourth Edition's twenty-four 'Mechs
   * (plan fourth-edition, task 3), the Third Edition's fourteen (plan third-edition, task 5) and the Rules of Warfare's nineteen. Absent:
   * the edition prints none. */
  readyMade?: readonly ReadyMadeDesign[];
  /** The designs the edition prints outside its own book's ready-made list, as figures a screen sorts and shows apart from that list: the
   * Battledroids' Merlin worked example (in the book), the SPI-5R Spider of Game News #3 and the six biped sheets on the 1984 TCI kit-box backs.
   * `official: false` where the publisher did not print the design in one of its own books. Absent: the edition prints none outside its list. */
  otherDesigns?: readonly ReadyMadeDesign[];
  /** The fixed units the edition's book prints with no construction rules and no record sheet, as figures a screen sorts and shows: Battledroids'
   * three tanks, two jeeps and one squad (pp. 22-23). Absent: the book prints none. */
  fixedUnits?: readonly FixedUnit[];
  /** The DropShips the edition's book prints as record sheets with no construction rules, as figures a screen shows and a sheet draws: The BattleTech Manual's
   * Leopard, Union and Overlord (PDF pages 95-97). Absent: the book prints none. */
  fixedDropShips?: readonly FixedDropShip[];
}

/** The areas of a DropShip's armor key: the boxes the sheet's small "Armor" picture names. "unplaced" is a group of boxes the key does not assign to an area. */
export type DropShipArea = "nose" | "left side" | "right side" | "fuselage" | "engine" | "unplaced";

/** A DropShip as the book's record sheet prints it: its header figures, the weapons of each firing arc with that arc's fire factors, and the boxes of its armor key. A figure
 * the sheet does not print is named in `notPrinted` and given no value. */
export interface FixedDropShip {
  id: string;
  /** "Leopard". */
  name: string;
  /** The PDF page of the sheet (the sheets are unnumbered). */
  page: number;
  thrust: number;
  overthrust: number;
  structuralIntegrity: number;
  /** The total the sheet prints. */
  heatSinks: number;
  arcs: readonly {
    id: string;
    /** The arc's name in our words ("Left wing"). */
    label: string;
    fireFactors: number;
    weapons: readonly { count: number; name: string }[];
    /** Where the arc's block stands on our drawing of the sheet. */
    at: { x: number; y: number };
  }[];
  /** The boxes of the armor drawing, one entry for each grid: how many, the area the key gives it, and where it stands on our drawing (cols across, a turn in degrees). */
  armor: readonly { id: string; area: DropShipArea; boxes: number; cols: number; x: number; y: number; rot?: number }[];
  /** The size of one box on our drawing, and where the sheet's header block ends. */
  cell: number;
  /** What the sheet does not print. */
  notPrinted: readonly string[];
  /** What the sheet shows that no figure holds, in our words, with the page. */
  notes: readonly { text: string; page: number }[];
}

/** A one-page fighter system, as the Rules of Warfare prints it (p. 70): a weight class fixes the armor, the item tons and the bombs, and
 * nothing else is assigned. Read on the page images (rules-of-warfare-audit-A.md s.9). */
export interface EditionFighterRules {
  /** The page the classes and their figures are printed on. */
  page: number;
  /** Light, Medium and Heavy: the fuselage's armor points, the tons of weapons and equipment each may mount, and its bombs. */
  classes: readonly { id: "light" | "medium" | "heavy"; name: string; armor: number; tons: number; bombs: number }[];
  /** The tons of ammunition every weapon that uses any must carry (p. 70). */
  ammoTons: number;
  /** Items the system does not assign, by catalog id stem: its heat sinks, control components "and other such items" (p. 70). */
  noParts: readonly { what: string; stems: readonly string[] }[];
}

/** A weapon a fixed unit carries: the name the book gives it, the shots it has, how many of it, and the arc it fires in. */
export interface FixedWeapon {
  name: string;
  shots: number;
  /** The number of this weapon the unit carries (the Scorpion's three launchers). Absent: one. */
  count?: number;
  /** "front": the three hexes before it and its own hex; "turret": a turret that fires in any direction; "any": any direction. */
  arc?: "front" | "turret" | "any";
}

/** A unit the edition's book prints ready to play, with no construction rules and no record sheet: its figures only (Battledroids' tanks, jeeps
 * and squad). The app builds no record from one; the list says what the book gives it. */
/** The special rules printed for four-legged walkers, and the source they are printed in (a box back, page 1, where the edition's own book has none). */
export interface QuadRules {
  cite: { book: string; page: number };
  /** Hits and critical hits on an arm count as leg hits and leg criticals. */
  armsAsLegs: true;
  /** The walker may not jump. */
  noJump: true;
  /** The walker may not punch. */
  noPunch: true;
  /** The modifier it takes on the Falling and Standing Table. */
  fallingBonus: number;
  /** A second printing of the rules, fuller than the first (the Set 1 booklet's, against the Crabgunner box back's): what it adds, and where its wording differs. */
  booklet?: { cite: { book: string; page: number }; lines: readonly string[] };
}

/** A book's play tiers: each with the pages it prints on, what it adds (our words), and whether every section of it is optional. */
export interface PlayTiers {
  rows: { id: string; label: string; pages: string; adds: string; optional?: boolean }[];
  /** The Basic tier's statistics table, and its printed page. */
  statistics: { page: number };
}

export interface FixedUnit {
  id: string;
  /** As the book names it. */
  name: string;
  kind: "tank" | "jeep" | "infantry";
  /** The page that prints it. */
  page: number;
  /** Movement points: the turn it does not fire and the turn it does, where the book gives two figures, else one figure. */
  mp: { move: number; fire: number } | number;
  /** Armor points by facing, where the book prints them. */
  armor?: { front: number; side: number; rear: number; turret?: number };
  /** A turret that fires in any direction. */
  turret?: true;
  /** The men in it, for infantry. */
  troopers?: number;
  /** The damage that destroys it, where the book prints a figure instead of armor (a jeep, an infantry unit). */
  destroyedBy?: number;
  /** What it may carry: one list of weapons, or one list for each choice the book gives (the squad's launcher or gun). */
  loadouts: readonly (readonly FixedWeapon[])[];
  /** What the book says of it that no figure holds, in our words, with the page. */
  notes?: readonly { text: string; page: number }[];
}

/** Where one figure of a reconstructed design came from: the kit's label, a later book, or our own choice to fit the rules. */
export interface ReconstructionNote {
  figure: string;
  from: "kit label" | "later book" | "our choice";
  detail: string;
}

/** A design the edition's box prints on a record sheet, recorded as figures only: nothing of the sheet's text or art.
 * The printed year is the sheet's "Technology Base". It sorts the list and is never a date the availability check reads (owner ruling 29);
 * the printed price is the C-bill total under the sheet's critical hit table (owner ruling 28). */
export interface ReadyMadeDesign {
  /** The record id the design is offered under (data/fourth-edition-ready-made.ts `readyMadeId`). */
  id: string;
  /** As the sheet titles it, model and chassis. */
  name: string;
  /** The name variants the summary cards and scenarios print, where they differ. */
  aliases?: readonly string[];
  /** The page of the design (the box's sheets PDF, which prints no number, or the design's printed page). */
  sheet: number;
  /** The year the design prints beside its technology base: a field to sort by, never a date the availability check reads (ruling 29).
   * Absent where the book prints no year (the Rules of Warfare's pages). */
  year?: number;
  /** The C-bill total the design's sheet prints. Absent: the book prints no price. */
  cost?: number;
  /** What the design is (default the Fourth Edition's 'Mechs). */
  family?: "mech" | "omni" | "vehicle";
  /** The book the design is printed in (default the Fourth Edition's box). */
  book?: string;
  /** A heading the list groups the design under where it is neither the year nor the book (the AeroTech lists: Fighters, DropShips, WarShips). */
  section?: string;
  /** The other printing of the same design, where a second book prints it too. */
  also?: { book: string; sheet: number };
  /** What the sheet prints where the app holds the table's figure instead, in our words. */
  slips?: readonly string[];
  /** false: the design is not marked OFFICIAL, because the publisher did not print it in one of its own books (a magazine page, a kit-box back).
   * Absent: OFFICIAL as printed. */
  official?: boolean;
  /** true: the design is a Licensed non-canon (apocryphal) one of the edition, a licensed magazine's design in a book printed after the licence ended (BattleTechnology,
   * data/battletechnology-designs.ts). Absent: not apocryphal here. */
  apocryphal?: true;
  /** true: no level under Unlimited reaches the design's parts in this edition. */
  unlimited?: true;
  /** true: the design is a Fan-made one of the edition (Pleiades Mechworks' posts, data/pleiades-designs.ts). Never OFFICIAL. */
  fanMade?: true;
  /** Our own note shown with the design (the maker's credit for a homebrew design). */
  note?: string;
  /** Present only on a design the edition never printed: our reconstruction from a kit's labels, with each figure's source and what the edition lacks. Never OFFICIAL. */
  reconstruction?: { sources: readonly ReconstructionNote[]; dropped: readonly string[] };
}

export const MASTER_RULES_REVISED_RULES: EditionRules = {
  book: "BattleTech Master Rules, Revised Edition",
  name: "Master Rules, Revised",
  constructionPage: 115,
  levels: "by-list",
  starLeagueLending: false,
  armorRounding: "nearest",
  underweight: { level: "error", page: 116 },
  minimumAmmo: { tons: 1, machineGunTons: 0.5, page: 120 },
  munitionFills: [
    // The autocannon rounds are for the standard autocannons alone, not the Ultra, LB-X or Rotary (p. 133).
    { ammo: ["ammo-armor-piercing", "ammo-flechette", "ammo-precision", "ammo-incendiary-ac"], fills: ["ac-2", "ac-5", "ac-10", "ac-20"], page: 133 },
    // The Narc explosive pod is for the Narc beacon, the other pods for the iNarc launcher (p. 146).
    { ammo: ["ammo-narc-explosive"], fills: ["narc-missile-beacon"], page: 146 },
    { ammo: ["ammo-improved-narc-ecm", "ammo-improved-narc-explosive", "ammo-improved-narc-haywire", "ammo-improved-narc-nemesis"], fills: ["improved-narc-launcher"], page: 146 },
    // The Arrow IV's special rounds (pp. 76-77); its homing round is counted as its own ammunition.
    { ammo: ["ammo-thunder-fascam-artillery", "ammo-inferno-iv", "ammo-thunder-vibrabomb-iv"], fills: ["arrow-iv"], page: 77 },
  ],
  artemis: { perClass: true, headServesCenterTorso: true, page: 131 },
  bladeNeeds: "hand",
  bladePages: { hatchet: 138, sword: 147 },
  onePerUnit: [
    { what: "ECM suite", stems: ["guardian-ecm-suite", "ecm-suite"], page: 136 },
    // p. 147 prints one TAG system to a unit; the owner ruled (2026-12-03) that a Light TAG counts toward it. TechManual p. 238 and Total Warfare print no cap, so only this edition has one.
    { what: "TAG", stems: ["tag", "light-tag"], page: 147 },
    { what: "targeting computer", stems: ["targeting-computer"], page: 148 },
  ],
  typePages: { mech: 115, omnimech: 129, vehicle: 127 },
  omni: { page: 129, alternateRequired: false },
  checkPages: {
    // The total weight "may not exceed or fall short" of the tonnage (p. 116); an OmniMech's pods may not weigh more than its pod space (p. 129).
    weight: 116,
    "omni-overweight": 129,
    "omni-pod-space": 129,
    // The Critical Space Table (p. 115); what endo steel takes (p. 116) and what ferro-fibrous and stealth armor take (p. 119).
    slots: 115,
    "slots-structure": 116,
    "slots-armor": 119,
    armor: 119,
    engine: 117,
    "heat-sinks": 118,
    "omni-heat-sink-type": 118,
    "omni-heat-sink-slots": 129,
    jump: 118,
    // Where a jump jet may go (p. 118; an OmniMech's, p. 129), where CASE may go (p. 135), triple-strength myomer's count and places (p. 148) and stealth armor's slots (p. 147).
    "placement-jump": 118,
    "placement-jump-omni": 129,
    "placement-case": 135,
    "placement-tsm": 148,
    "slots-stealth": 147,
    // Only torso, leg and head mounts may fire to the rear, and an item sits in one location unless it may split (p. 120). The linked-host and per-item location findings have no page.
    "placement-rear": 120,
    split: 120,
    // What an OmniMech's pods may not hold, and the arm actuators of an arm that carries a heavy weapon (p. 129).
    "omni-pod-forbidden": 129,
    "omni-arm-actuators": 129,
    // MASC with triple-strength myomer (MASC, p. 145; triple-strength myomer, p. 148, says the same), and the Guardian ECM Suite stealth armor needs (p. 147).
    myomer: 145,
    stealth: 147,
  },
  // Patchwork armor is a Level Three option now (Maximum Tech p. 75), so its check runs.
  checksOff: ["era", "shields", "superheavy", "primitive", "quadvee", "frankenmech"],
  // No Land-Air 'Mech rules of its own: the Compendium's are borrowed, and the 'Mech is apocryphal here (owner ruling 2026-12-10).
  lam: BORROWED_COMPENDIUM_LAM,
  cost: MASTER_RULES_REVISED_COST,
  levelThree: {
    level: "experimental",
    book: "Maximum Tech, Revised",
    omniBarredArmor: { types: ["hardened", "reactive", "reactive-clan"], page: 75 },
    largeEngines: { types: ["large", "large-xl", "large-xl-clan", "large-xxl", "large-xxl-clan", "large-ice"], minRating: 401, page: 58 },
    // Our reading of pp. 58-59: the one-system sentence counts the targeting computer and the C3 computer, which the page says count as a targeting and tracking system, only against the Level Three systems.
    targeting: { systems: ["long-range-targeting", "short-range-targeting", "variable-range-targeting", "anti-aircraft-targeting", "multi-trac", "multi-trac-ii"], counts: ["targeting-computer", "c3-computer-master", "c3-computer-slave", "improved-c3-computer"], what: "targeting or tracking system", page: 58 },
    commandConsole: { stems: ["cockpit-command-console"], minTons: 60, page: 60 },
    options: {
      veryLight: { tons: [10, 15], page: 64 },
      ice: { barred: ["jump-jet", "improved-jump-jet"], amplifierEvery: 10, page: 64 },
      // A utility 'Mech allocates 20 percent of its tonnage to internal structure, whatever the type (p. 64: our reading; the type's own weight factor does not apply).
      utility: { cargoStems: ["cargo-bay"], criticalTableAdds: 2, structureShare: 0.2, page: 65 },
      armless: { page: 62 },
      // The Critical Space Limits Table (p. 63): very light 10-15 t: 3 in each arm and side torso, 1 in each leg; light 20-35: 2 in each arm and side torso; medium 40-55: 1; heavy 60-75: 1 in each arm; assault: none.
      limits: {
        page: 63,
        rows: [
          { maxTons: 15, slots: { LA: 3, RA: 3, LT: 3, RT: 3, LL: 1, RL: 1 } },
          { maxTons: 35, slots: { LA: 2, RA: 2, LT: 2, RT: 2 } },
          { maxTons: 55, slots: { LA: 1, RA: 1, LT: 1, RT: 1 } },
          { maxTons: 75, slots: { LA: 1, RA: 1 } },
          { maxTons: 100, slots: {} },
        ],
      },
      turrets: { shoulder: { stem: "battlemech-turret-shoulder", most: 2 }, head: { stem: "battlemech-turret-head", cockpit: "torso-mounted", most: 1 }, quad: { stem: "battlemech-turret-quad", most: 1 }, page: 63 },
      handHeld: { stem: "hand-held-weapon", most: 1, carries: ["heat-sink", "artemis-iv", "artemis-v", "tag", "light-tag"], barredLinks: ["targeting-computer"], liftShare: 0.1, liftPage: 77, page: 79 },
      armored: { stem: "armored-component", ammunition: false, gaussStems: ["gauss-rifle"], caseStems: ["case", "case-ii"], page: 62 },
    },
  },
  vehicle: {
    // The Vehicle Table (p. 127): Tracked, Wheeled, Hovercraft, Hydrofoil, Displacement Hull, Submarine and VTOL.
    motives: ["tracked", "wheeled", "hover", "hydrofoil", "naval", "submarine", "vtol"],
    engines: ["ice", "standard", "xl", "xl-clan", "light"],
    armor: ["standard", "ferro-fibrous", "ferro-fibrous-clan"],
    engineShare: { xl: 0.5, "xl-clan": 0.5, light: 0.75 },
    hoverEngine: { share: 0.2, page: 127 },
    amplifierStep: 0.1,
    armorCap: false,
    ballistic: ["vehicle-flamer"],
    turretCounts: "weapons",
    ammoItems: "per-class",
    ammoLot: { tons: 1, machineGunTons: 0.5, page: 120 },
    mechOnly: [
      { what: "jump jets", stems: ["jump-jet"], page: 118 },
      { what: "A-pods", stems: ["a-pods"], page: 131 },
      { what: "double heat sinks", stems: ["double-heat-sink"], page: 138 },
      { what: "the hatchet", stems: ["hatchet"], page: 138 },
      { what: "MASC", stems: ["masc"], page: 145 },
      { what: "the sword", stems: ["sword"], page: 147 },
      { what: "triple-strength myomer", stems: ["tsm"], page: 148 },
    ],
    heatSinkField: { stems: ["heat-sink"], page: 128 },
    heavyGauss: { stems: ["heavy-gauss-rifle"], places: ["f", "b"], page: 138 },
    omni: { page: 129, turretCapacity: 10, turretCountsAmmo: false, costFactor: false },
    checkPages: {
      // The Vehicle Table and its limits (p. 127); the item limit and what counts as an item (p. 126); the cockpit, structure and lift (pp. 127-128).
      type: 127,
      "type-vtol-turret": 128,
      weight: 127,
      equipment: 126,
      "equipment-ammo": 120,
      engine: 128,
      "engine-table": 117,
      armor: 128,
      "armor-stealth": 147,
      heat: 128,
      turret: 128,
      // What an OmniVehicle's pods may not hold and the fixed turret's capacity (p. 129).
      "omni-pod-forbidden": 129,
      "omni-overweight": 129,
      "omni-turret-capacity": 129,
      "omni-turret-weight": 129,
      "omni-turret-fixed": 129,
      "omni-detached": 129,
      "omni-unit-type": 127,
      "omni-pod-space": 129,
    },
    checksOff: ["time"],
    levelThree: {
      book: "Maximum Tech, Revised",
      // The Combined Engines Table (p. 58), vehicle item column: Large 1, Clan Large XL 2, Clan Large XXL 3, Clan XXL 2, IS XXL 4, IS Large XL 3, IS Large XXL 5, Large ICE 1 (the table's XL rows, 2 and 1, are TechManual's).
      engines: {
        large: { slots: 1, share: 1, large: true, fusion: true },
        "large-xl": { slots: 3, share: 0.5, large: true, fusion: true },
        "large-xl-clan": { slots: 2, share: 0.5, large: true, fusion: true },
        "large-xxl": { slots: 5, share: 1 / 3, large: true, fusion: true },
        "large-xxl-clan": { slots: 3, share: 1 / 3, large: true, fusion: true },
        xxl: { slots: 4, share: 1 / 3, large: false, fusion: true },
        "xxl-clan": { slots: 2, share: 1 / 3, large: false, fusion: true },
        "large-ice": { slots: 1, share: 2, large: true, fusion: false, listedAs: "large" },
      },
      largeMaxRating: 500,
      enginePage: 58,
      armor: ["light-ferro-fibrous", "heavy-ferro-fibrous", "laser-reflective", "laser-reflective-clan", "reactive", "reactive-clan"],
      armorPage: 75,
      reinforced: { weight: 2, page: 62 },
      // A pair of sponsons is priced 4,000 a ton of the pair on the Expanded Vehicle Costs Table (p. 88).
      turrets: { sponsonMotives: ["tracked", "wheeled", "vtol"], chinMotives: ["vtol"], page: 65, sponsonPage: 66, chinPage: 66, costPage: 88, sponsonPerTon: 4_000 },
      occupancyPage: 67,
      rotors: { kinds: ["dual", "co-axial"], motives: ["vtol"], page: 66 },
      booster: { stems: ["vtol-jet-booster"], motives: ["vtol"], page: 66 },
      supercharger: { stems: ["supercharger"], barredMotives: ["vtol", "hydrofoil", "naval", "submarine"], page: 84 },
      additions: [
        { what: "additional crew", stems: ["additional-crew"], page: 67 },
        { what: "mast mount", stems: ["vtol-mast-mount"], page: 67, motives: ["vtol"] },
        { what: "bridgelayer", stems: ["bridgelayer-light", "bridgelayer-medium", "bridgelayer-heavy"], page: 67, places: ["f"], top: true },
        { what: "bulldozer", stems: ["bulldozer"], page: 67, places: ["f"], motives: ["tracked", "wheeled"] },
        { what: "minesweeper", stems: ["minesweeper"], page: 68, places: ["f"] },
        { what: "MASH unit", stems: ["mash-core-unit", "mash-added-theater"], page: 68, places: ["b"], motives: ["tracked", "wheeled", "hover", "hydrofoil", "naval", "submarine"] },
        { what: "amphibious equipment", stems: ["amphibious-equipment"], page: 68, places: ["motive"], motives: ["tracked", "wheeled"], motiveSystem: true },
        { what: "dune buggy equipment", stems: ["dune-buggy-equipment"], page: 68, places: ["motive"], motives: ["wheeled"], motiveSystem: true },
        { what: "snowmobile equipment", stems: ["snowmobile-equipment"], page: 69, places: ["motive"], motives: ["tracked", "wheeled"], motiveSystem: true },
        { what: "coolant system", stems: ["coolant-system"], page: 69, places: ["b"] },
        { what: "vehicle jump jets", stems: ["vehicle-jump-jets"], page: 70, places: ["l", "r", "motive"], motives: ["tracked", "wheeled", "hover"], motiveSystem: true, notWith: "sponsons" },
        { what: "mobile HQ", stems: ["mobile-hq"], page: 70, places: ["b"] },
      ],
      mobileHq: { stems: ["mobile-hq"], basicTons: 3, advancedTons: 7, page: 70 },
      movement: {
        cruiseCut: { "dune-buggy-equipment": { mp: 1, page: 68 }, "snowmobile-equipment": { mp: 1, page: 68 } },
        flankLimit: { stem: "snowmobile-equipment", page: 69 },
        boost: { supercharger: { factor: 2, page: 84 }, "vtol-jet-booster": { factor: 2, page: 66 } },
      },
      drone: { remote: ["drone-remote-equipment"], sensor: ["drone-sensor-equipment"], sensorTons: 0.5, page: 71 },
    },
  },
  units: MASTER_RULES_REVISED_UNITS,
  protomech: {
    ultraheavy: false,
    pages: { chassis: 124, cockpit: 125, engine: 125, jump: 125, armor: 125, locations: 125, equipment: 125, torsoWeight: 126, mainGun: 126, rear: 126, heat: 126, launchers: 126, ammo: 126, weight: 116 },
    ammoRows: ["ams-clan", "heavy-machine-gun-clan", "light-machine-gun-clan", "machine-gun-clan", "narc-missile-beacon-clan", "ultra-ac-2-clan", "ultra-ac-5-clan", "lb-2-x-ac-clan", "lb-5-x-ac-clan"],
    missileKg: { lrm: 25 / 3, srm: 10, streak: 10 },
    barred: [
      { what: "CASE", stems: ["case"], page: 125 },
      { what: "A-pods", stems: ["a-pods"], page: 125 },
      { what: "MASC", stems: ["masc"], page: 125 },
      { what: "targeting computers", stems: ["targeting-computer"], page: 125 },
      { what: "ATMs", stems: ["atm-3", "atm-6", "atm-9", "atm-12"], page: 126 },
      { what: "double heat sinks", stems: ["double-heat-sink"], page: 126 },
    ],
  },
};
