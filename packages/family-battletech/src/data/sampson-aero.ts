// Sampson Mechanized Industries' aerospace designs (the Archaeology-TRO entry, data/archaeology-sampson.ts): three fighters, the Arrow II's heavy assault variant, the Conqueror
// DropShip with its two variants and the Halifax WarShip, as figures read on the archived pages (raw captures of infoweb.magi.com/~chopla, 1998).
//
// Where each is held. Like the 'Mechs, each is offered by the AeroTech book in force when its page was published (December 1998: BattleSpace) and every later one
// (data/sampson-editions.ts): BattleSpace, AeroTech 2, AeroTech 2 Revised and the current rules (Total Warfare, TechManual, Strategic Operations). The fighters print
// AeroTech's statistics (six armor areas, the cockpit's free ten points): the later books take their six areas as four facings by AeroTech 2's Armor Facing Table, as the
// magazine's fighters do, and BattleSpace converts them by its own rules (pp. 78-79). The Conqueror and the Halifax print BattleSpace's figures (Fire Factors, armor values,
// the Halifax's "Weapon Arcs (battlespace)"), so BattleSpace holds them as printed, and the later books take the copy out of BattleSpace (rules/battlespace-copy.ts: the lines
// built from single weapons become those weapons) with the armor, bays and systems `convert` gives. Never OFFICIAL: custom designs, fan-made, credited to the site's authors.
//
// Where the print does not add up the owner's rule for homebrew holds (as for Pleiades): the print is kept and a slip says what the rules make of it.
import type { AeroPlace, AeroReadyMadeSpec } from "./aero-ready-made";
import type { BsBayPart, BsCargoBay, BsDesign } from "./battlespace-types";
import { sampsonDesignId } from "./sampson-designs";

/** A fighter of the site: the AeroTech figures the page prints, as the AeroTech ready-made specs hold them. */
export interface SampsonFighterSpec extends Omit<AeroReadyMadeSpec, "edition" | "book" | "page" | "pages" | "source"> {
  family: "aero";
  /** The site's page (its file name), and the design entry (data/archaeology-sampson.ts) it is built for. */
  sitePage: string;
  entry: string;
  /** The design's name as the record and the list give it. */
  name: string;
  /** The level under the current rules, where it is not Fan-made: the heavy assault Arrow II carries the site's Ultra PPC, an Unlimited row. */
  rulesLevel?: "unlimited";
}

/** One weapon line of a large craft's page: the arc in BattleSpace's terms, what the page prints, and the weapons as rows of the Master Weapons Table. */
export interface SampsonLargeLine {
  arc: string;
  /** The line as the page prints it ("20 ER PPC, Nose, heat 300, Fire Factor 20"). */
  printed: string;
  parts: readonly BsBayPart[];
  /** The page's heat and Fire Factor for the line, where it prints them, to hold the built line to (tests/sampson-aero.test.ts). */
  heat?: number;
  fireFactor?: number | "as missile";
}

/** A large craft of the site, as a BattleSpace design with its weapon lines built from the Master Weapons Table. */
export interface SampsonLargeSpec extends Omit<BsDesign, "page" | "weapons" | "slips"> {
  family: "large";
  sitePage: string;
  entry: string;
  lines: readonly SampsonLargeLine[];
  /** Structural Integrity, which BattleSpace's DropShips and WarShips print beside the armor. */
  si: number;
  slips: readonly string[];
  /** What the later AeroTech books take beside the weapons the copy out of BattleSpace gives back: armor points by location, and how they were read; the bays (the cargo bay is
   * the design's cargo tons); the ship systems; the heat sink type. */
  convert: {
    points: Readonly<Record<string, number>>;
    armorNote: string;
    bays: readonly { kind: string; capacity: number; doors: number }[];
    systems?: Readonly<Record<string, number>>;
    heatSinkType: "single" | "double";
    /** The page's ammunition as the later books place it: [arc, ammunition row, tons]. */
    ammo?: readonly (readonly [string, string, number])[];
    /** Our corrections for the later books: equipment rows put in place of those the copy gives, and the crew they ask. */
    swap?: Readonly<Record<string, string>>;
    crew?: number;
    /** What the later books' checks report of the conversion, after the general slip. */
    slips: readonly string[];
  };
}

const CREDIT = "Sampson Mechanized Industries (Nic and Chris), archived site";

const ML = "medium-laser-is";
const SL = "small-laser-is";
const PPC = "ppc-is";
const SRM6 = "srm-6-is";
const at = (arc: string, id: string, n = 1, amount?: number): AeroPlace[] => Array.from({ length: n }, () => (amount === undefined ? [arc, id] : [arc, id, amount]) as AeroPlace);

const SIX_AREAS =
  "Corrected (ours): the page prints AeroTech's six armor areas, the cockpit's free ten points among them (AeroTech p. 9; the Compendium p. 117). The later books have four facings and no free points, so the record carries the areas over by AeroTech 2's Armor Facing Table (p. 50), and where that comes to more points than the armor's tons buy, every facing is cut in proportion to what they buy.";

/** The Arrow II as the page prints it; the heavy assault version changes its weapons and sinks. */
const ARROW: Omit<SampsonFighterSpec, "name" | "model" | "mounts" | "heatSinks" | "slips"> = {
  family: "aero", sitePage: "AV-RO3.html", entry: "av-ro3", chassis: "Arrow II", unitType: "aerospace-fighter", year: 3059, tons: 50, safe: 8, engine: "xl", fuelTons: 6,
  armor: { type: "ferro-aluminum", tons: 10, points: { NO: 35, CP: 14, LW: 35, RW: 35, FU: 35, EN: 35 } },
};
const ARROW_STEALTH =
  "The page lists a Stealth Cloak in the engine and gives it no weight; the record carries the site's own Stealth Cloak (the Archaeology-TRO catalog row, a Fan-made fighter system of 1.5 tons from Sampson's R+D page) in the aft arc, where the engine is. No rules book prints it, so the check names it.";

export const SAMPSON_FIGHTERS: readonly SampsonFighterSpec[] = [
  {
    family: "aero", sitePage: "str-fr3.html", entry: "str-fr3", name: "Star Fire STR-FR3", chassis: "Star Fire", model: "STR-FR3", unitType: "aerospace-fighter", year: 3058, tons: 75, safe: 6, engine: "xl", fuelTons: 5,
    armor: { type: "standard", tons: 12, points: { NO: 39, CP: 15, LW: 37, RW: 37, FU: 37, EN: 37 } },
    heatSinks: { type: "double", count: 5 },
    mounts: [...at("NO", PPC), ...at("RW", PPC), ...at("LW", PPC), ...at("NO", SRM6, 2), ...at("RW", SRM6), ...at("LW", SRM6), ...at("NO", ML), ...at("AF", ML, 2), ...at("AF", SL), ["NO", "ammo-srm-6-is", 1]],
    notes: { printed: "Max Thrust 9, Structural Integrity 8, heat sinks 15 (30): read as fifteen double heat sinks, ten of them the engine's. The page prints the cockpit armor as 10 + 5. The fluff names a Sampson Hi-Power 300XL fusion engine (75 tons at Safe Thrust 6 make the 300) and twelve tons of armor." },
    slips: [
      SIX_AREAS,
      "The page prints no ammunition for the four SRM 6 racks; the record gives them one ton in the nose (ours), which the weight check counts.",
      "With that ton the parts come to 72 of the 75 tons, and the weight check notes the 3 left; the page prints no weight column, so what fills them is not invented.",
      "The page prints Structural Integrity 8; the current rules work it out from the Safe Thrust and the tons and give 7, which the record carries.",
    ],
  },
  {
    family: "aero", sitePage: "str-scr2.html", entry: "str-scr2", name: "Star Scream STR-SCR2", chassis: "Star Scream", model: "STR-SCR2", unitType: "aerospace-fighter", year: 3058, tons: 30, safe: 12, engine: "xl", fuelTons: 4,
    armor: { type: "standard", tons: 3, points: { NO: 10, CP: 10, LW: 8, RW: 8, FU: 10, EN: 8 } },
    heatSinks: { type: "double", count: 0 },
    mounts: [...at("NO", "er-large-laser-is"), ...at("NO", ML, 2), ...at("LW", ML), ...at("RW", ML), ...at("AF", SL)],
    notes: { printed: "Max Thrust 18, Structural Integrity 12, heat sinks 10 (20): read as the engine's ten double heat sinks. The page prints no armor tonnage; the points (44 beyond the cockpit's free ten) are read as 3 tons. The fluff names the Hi-Power 300XL engine (30 tons at Safe Thrust 12 make the 300)." },
    slips: [SIX_AREAS, "The page prints no armor tonnage. The record's 3 tons are ours: the least whole half-ton lot (the current rules sell armor in half tons) that buys the 44 points beyond the cockpit's free ten, under the rules the page uses.", "The parts come to 29 of the 30 tons, and the weight check notes the ton left."],
  },
  {
    ...ARROW, name: "Arrow II AV-RO3", model: "AV-RO3",
    heatSinks: { type: "double", count: 0 },
    mounts: [...at("NO", "ultra-ac-10-is"), ["NO", "ammo-ultra-ac-10-is", 4], ...at("NO", ML, 2), ...at("LW", ML), ...at("RW", ML), ...at("AF", "stealth-cloak-is")],
    notes: { printed: "Max Thrust 12, interplanetary acceleration 1 G and 1 ton a burn day, Structural Integrity 8, heat sinks 10 (20): read as the engine's ten double heat sinks. Ferro-aluminum armor, 10 tons. The fluff names the Hi-Power 300XL (50 tons at Safe Thrust 8 make the 300) and a Hellripper autocannon in an underbelly pod (the page's UAC 10, read as an Ultra AC/10)." },
    armor: { ...ARROW.armor, tons: 9 },
    slips: [SIX_AREAS, ARROW_STEALTH, "Corrected (ours): with the cloak's 1.5 tons the parts came to 51 of the 50 tons. We took the ton off the armor: 9 tons of ferro-aluminum, where the page prints 10."],
  },
  {
    ...ARROW, name: "Arrow II AV-RO3 Heavy Assault", model: "AV-RO3 Heavy Assault",
    heatSinks: { type: "double", count: 5 },
    mounts: [...at("NO", ML), ...at("LW", ML), ...at("RW", ML), ...at("NO", "ultra-ppc-is"), ...at("AF", "stealth-cloak-is")],
    rulesLevel: "unlimited",
    notes: { printed: "The page's heavy assault version: the Ultra AC/10, all its ammunition and one nose medium laser removed, an Ultra PPC and five more heat sinks added (read as double, as the base's are). The page prints no designation for it; the record names it after the line." },
    slips: [
      SIX_AREAS,
      ARROW_STEALTH,
      "The page adds an Ultra PPC and gives it no arc; the record carries the site's own Ultra PPC (the Archaeology-TRO catalog row, 12 tons, from the Gunslinger's page) in the nose, where the Ultra AC/10 it replaces was (our reading). The row is Unlimited and built for ground units, so the record is at Unlimited level under the current rules, and the check names what the fighter rules make of it. With it and the cloak the parts weigh exactly the 50 tons.",
    ],
  },
];

// ---- The large craft ---------------------------------------------------------------------------------------------------------------------

const line = (arc: string, printed: string, parts: readonly BsBayPart[], heat?: number, fireFactor?: number | "as missile"): SampsonLargeLine => ({
  arc, printed, parts, ...(heat === undefined ? {} : { heat }), ...(fireFactor === undefined ? {} : { fireFactor }),
});
const part = (weapon: string, count: number): BsBayPart => ({ weapon, count });

const CONQUEROR_BAYS: BsCargoBay[] = [
  { number: 1, text: "'Mechs (36) / Vehicles (40 heavy, 32 light)" },
  { number: 2, text: "Cargo" },
  { number: 3, text: "Aerospace Fighters (18) / Small Craft (3)" },
];

const CONQUEROR_LINES: readonly SampsonLargeLine[] = [
  line("Nose", "20 ER PPC, Nose, heat 300, Fire Factor 20", [part("is-er-ppc", 8)], 120, 8),
  line("LW", "20 ER PPC, Left Wing, heat 300, Fire Factor 20", [part("is-er-ppc", 8)], 120, 8),
  line("RW", "20 ER PPC, Right Wing, heat 300, Fire Factor 20", [part("is-er-ppc", 8)], 120, 8),
  line("Aft", "20 ER PPC, Aft, heat 300, Fire Factor 20", [part("is-er-ppc", 8)], 120, 8),
  line("AR", "10 ER PPC, Right wing (r), heat 150, Fire Factor 10", [part("is-er-ppc", 8)], 120, 8),
  line("AL", "10 ER PPC, Left wing (r), heat 150, Fire Factor 10", [part("is-er-ppc", 8)], 120, 8),
  line("Nose", "3 UAC/20, Nose, heat 60, Fire Factor 9", [part("clan-ultra-ac-20", 3)], 60, 9),
  line("Aft", "2 UAC/20, Rear, heat 40, Fire Factor 6", [part("clan-ultra-ac-20", 2)], 40, 6),
  line("LW", "2 UAC/20, Left wing, heat 40, Fire Factor 6", [part("clan-ultra-ac-20", 2)], 40, 6),
  line("RW", "2 UAC/20, Right wing, heat 40, Fire Factor 6", [part("clan-ultra-ac-20", 2)], 40, 6),
  line("Nose", "40 MG, Front, heat 0, Fire Factor 8", [part("is-machine-gun", 8)], 0, 2),
  line("Aft", "40 MG, Rear, heat 0, Fire Factor 8", [part("is-machine-gun", 8)], 0, 2),
  line("RW", "30 MG, Right Wing, heat 0, Fire Factor 6", [part("is-machine-gun", 8)], 0, 2),
  line("LW", "30 MG, Left Wing, heat 0, Fire Factor 6", [part("is-machine-gun", 8)], 0, 2),
  line("AR", "30 MG, Right Wing (R), heat 0, Fire Factor 6", [part("is-machine-gun", 8)], 0, 2),
  line("AL", "30 MG, Left Wing (R), heat 0, Fire Factor 6", [part("is-machine-gun", 8)], 0, 2),
];

const UAC20_SLIP =
  "The page arms an Inner Sphere ship with nine UAC/20s; BattleSpace's Inner Sphere table has no Ultra AC/20 (Rulebook p. 69), so the record builds those lines from the Clan table's row (p. 70). Its Fire Factors agree with the page's (3 a gun); its heat is 14 a gun where the page prints 20, so the built lines carry 42 and 28 heat against the page's 60 and 40 (undetermined: the rules cannot say which figure the page meant).";

const CONQUEROR: Omit<SampsonLargeSpec, "name" | "designation" | "lines" | "cargoTons" | "slips" | "notes"> = {
  family: "large", sitePage: "conquer.html", entry: "conqueror", kind: "dropship", type: "Military Aerodyne", use: "Space Control Ship", tech: "Inner Sphere", introduced: 3058, mass: 35_000,
  dimensions: { length: 384, width: 102, height: 56 }, fuelTons: 200, tonsPerBurnDay: 1.84, safeThrust: 4, maxThrust: 6, armor: { Fore: 21, Side: 17, Aft: 17 }, heatSinks: 840, si: 20,
  cargoBays: CONQUEROR_BAYS, crew: 75,
  extras: {
    Crew: "75 (60 normal, 15 deluxe)",
    Infantry: "10 squads of battle armor, 10 platoons of foot infantry, 10 platoons of motorized infantry",
    "Escape pods": "30",
    Ammunition: "45 tons of UAC/20 ammunition, 200 tons of machine gun ammunition",
    "Heat sinks": "840 (1680), read as double heat sinks",
    "Structural Integrity": "20",
  },
  convert: {
    // BattleSpace's Armor Conversion Table (Rulebook p. 79) run backwards: a facing's value times ten, less a quarter of the Structural Integrity (the structure, as the magazine's DropShip is read).
    points: { NO: 205, LW: 165, RW: 165, AF: 165 },
    armorNote:
      "The page prints only BattleSpace armor values (Fore 21, Sides 17, Aft 17). The later books' points are ours: BattleSpace's own conversion (Rulebook p. 79: the AeroTech armor and a quarter of the structure, over ten) run backwards, reading the structure as the Structural Integrity of 20, so 205 on the nose and 165 on each wing and the aft.",
    bays: [
      { kind: "mech", capacity: 36, doors: 4 },
      { kind: "fighter", capacity: 18, doors: 3 },
    ],
    heatSinkType: "double",
    swap: { "ultra-ac-20-clan": "ultra-ac-20-is" },
    // The page's 45 tons of UAC/20 ammunition and 200 of machine gun ammunition, shared out over the arcs by the shots each arc's guns ask (ours: the page does not place it).
    ammo: [
      ["NO", "ammo-ultra-ac-20-is", 15], ["AF", "ammo-ultra-ac-20-is", 10], ["LW", "ammo-ultra-ac-20-is", 10], ["RW", "ammo-ultra-ac-20-is", 10],
      ["NO", "ammo-machine-gun-is", 57], ["AF", "ammo-machine-gun-is", 57], ["LW", "ammo-machine-gun-is", 43], ["RW", "ammo-machine-gun-is", 43],
    ],
    slips: [
      "The page's 45 tons of UAC/20 ammunition and 200 tons of machine gun ammunition are placed by us, shared over the arcs by the shots each arc's guns ask (15, 10, 10 and 10 tons; 57, 57, 43 and 43).",
      "Corrected (ours): the armor points read back from the page's BattleSpace values (700 in all) weigh 117 tons, over the 90 tons the later books let the structure of a 35,000-ton DropShip carry. We cut the armor to those 90 tons and every facing in proportion: 182 points on the nose and 146 on each wing and the aft.",
      "Corrected (ours): BattleSpace has only a Clan Ultra AC/20, but the later books' tables have an Inner Sphere one (prototype from 3057, so a ship of 3058 can carry it). The later books build the nine guns and their ammunition from that row, not the Clan one, so the Inner Sphere ship carries no Clan equipment.",
      "The page's 36 'Mech and 18 fighter cubicles get 4 and 3 doors (ours), to stay inside the current rules' limit of 8 doors with the cargo bay's one.",
    ],
  },
};

const CONQUEROR_SLIPS = [
  UAC20_SLIP,
  "The page prints the rear-firing wing lines as \"Right wing (r)\" and \"Left wing (r)\"; BattleSpace calls a DropShip's aft wing an aft side arc (Weapon Location Table, Rulebook p. 78), so the record holds them as AR and AL (our reading), and the later books fire them from the wings, aft.",
  "The page prints 200 tons of fuel and no Thrust Points; BattleSpace gives a DropShip's fuel as Thrust Points beside the tons (Rulebook p. 74), so the record keeps the tons and leaves the points unset.",
  "The page's ER PPCs number 100 and its machine guns 200, as its text says (cut to 48 of each, see the next note); its UAC/20s add to nine, as its text says.",
  "Corrected (ours): the page puts 10 to 40 weapons in one line. A BattleSpace DropShip holds at most eight weapons in a bay and one bay of each kind in an arc (Rulebook p. 68), so no split can keep them: each of the twelve ER PPC and machine gun lines is cut to eight, with the heat and Fire Factors eight give. That leaves 48 ER PPCs where the page prints 100 and 48 machine guns where it prints 200. The page's own lines are kept in the notes, and the tons the cut weapons weighed are not given to anything else.",
];

export const SAMPSON_LARGE: readonly SampsonLargeSpec[] = [
  {
    ...CONQUEROR, name: "Conqueror", designation: "Space Control DropShip", lines: CONQUEROR_LINES, cargoTons: 5000.5, slips: CONQUEROR_SLIPS,
    notes: "As the page prints it. Bay 1 holds 36 'Mechs or 40 heavy and 32 light vehicles; bay 3 18 aerospace fighters or 3 small craft. Four elevator shafts unload the troops and lift the fighters to the flat roof, which serves as a runway when the ship has landed.",
  },
  {
    ...CONQUEROR, name: "Conqueror", designation: "Space Bombardment Version", cargoTons: 2000, slips: CONQUEROR_SLIPS,
    lines: [...CONQUEROR_LINES, line("Nose", "Heavy NPPC, front (the variant's roof turret)", [part("naval-heavy-n-ppc", 1)])],
    notes: "The page's first variant: a heavy naval PPC in a forward roof turret for orbital bombardment, and 2,000 tons of cargo. The page prints no figures for the PPC's line; the record builds it from the Master Weapons Table.",
  },
  {
    ...CONQUEROR, name: "Conqueror", designation: "VTOL Version", cargoTons: 1000, slips: [...CONQUEROR_SLIPS, "The page makes the aerodyne VTOL-capable, landing and hovering like a spheroid; BattleSpace has no rule for that (our reading), so it is kept as the page's words in the notes."],
    lines: [...CONQUEROR_LINES, line("Nose", "Killer Whale missile system, front, 17 shots", [part("naval-killer-whale", 1)])],
    notes: "The page's second variant: VTOL-capable, with a Killer Whale missile system in front with 17 shots, and 1,000 tons of cargo. The page prints no figures for the missile's line; the record builds it from the Master Weapons Table.",
  },
  {
    family: "large", sitePage: "halifax.html", entry: "halifax", name: "Halifax", designation: "Exploratory Cruiser", kind: "warship", tech: "Sampson", introduced: 3058, mass: 500_000,
    dimensions: { length: 595, sailDiameter: 1123 }, fuelTons: 20_000, fuelPoints: 10_000, tonsPerBurnDay: 39.52, safeThrust: 3, maxThrust: 5, sailIntegrity: 4, kfDriveIntegrity: 13,
    heatSinks: 5819, si: 50, armor: { Fore: 50, "Fore-Side": 50, "Aft-Side": 50, Aft: 50 }, dropShipCapacity: 4, gravDeck: "3 (250-meter)", crew: 120, cargoTons: 53_480,
    convert: {
      points: { NO: 50, FL: 50, FR: 50, AL: 50, AR: 50, AF: 50 },
      armorNote: "The page prints the BattleTech armor values beside the BattleSpace ones: 500 for the fore, each fore side, each aft side and the aft. A WarShip's armor is counted in capital points, ten standard points each, so the later books take 50 a facing.",
      bays: [
        { kind: "fighter", capacity: 10, doors: 2 },
        { kind: "small-craft", capacity: 10, doors: 2 },
      ],
      systems: { "docking-hardpoint": 4, "grav-deck-medium": 3, hpg: 2 },
      heatSinkType: "single",
      crew: 185,
      slips: [
        "Corrected (ours): the page's 500 standard points a facing are 50 capital points; 300 capital points weigh 750 tons of standard armor, over the 500 tons the later books let the structure of a 500,000-ton WarShip carry. We cut the armor to those 500 tons and every facing in proportion, free points included: 39 capital points on the nose and the fore left, 38 on each of the others.",
        "Corrected (ours): the page's crew of 120 is under the 185 the later books ask for a ship of its weapons (145 to run it and 40 gunners), so the later books' record carries a crew of 185.",
        "The page's two hyperpulse generators, three 250-meter grav decks and four DropShip collars are carried as ship systems (the grav decks as the 100-to-250-meter size); its 10 squads of Elementals, 30 escape pods and the HPG's turret are kept in the notes.",
      ],
    },
    lines: [
      ...([["Nose", "FA", 2], ["Aft", "RA", 2], ["FR", "FR", 1], ["FL", "FL", 1], ["AR", "RR", 1], ["AL", "RL", 1], ["RBS", "RBS", 1], ["LBS", "RLBS", 1]] as const).flatMap(([arc, printed, n]) => [
        line(arc, `${String(n)} HNPPC, ${printed}, heat ${printed === "FL" ? "50" : String(150 * n)}, Fire Factor ${String(9 * n)}`, [part("naval-heavy-n-ppc", n)], printed === "FL" ? 50 : 150 * n, 9 * n),
        line(arc, `${String(n)} NL-55, ${printed === "RLBS" ? "LBS" : printed}, heat ${String(85 * n)}, Fire Factor ${n === 2 ? "11" : "6"}`, [part("naval-nl-55", n)], 85 * n, n === 2 ? 11 : 6),
        line(arc, `${String(n)} AR-10, ${printed === "RLBS" ? "LBS" : printed}, as missile`, [part("naval-ar-10-launcher", n)], 0, "as missile"),
        line(arc, "15 ER PPC (each arc), heat 225, Fire Factor 15", [part("is-er-ppc", 15)], 225, 15),
        line(arc, "10 AMS (each arc), heat 10, Fire Factor 5", [part("is-ams", 10)], 10, 5),
      ]),
    ],
    extras: {
      Tech: "Sampson",
      "Fuel": "20,000 tons (10,000)",
      "Escape pods": "30",
      Troops: "10 squads of Elementals",
      "Small craft": "10",
      "Aerospace fighters": "10",
      "Other equipment": "Two hyperpulse generators (one in a nose turret, one among the engines), as the text says",
      "Armor (BattleTech values)": "Fore 500, Fore Sides 500, Aft Sides 500, Aft 500",
      "Structural Integrity": "50",
    },
    notes: "As the page prints it, with its weapon arcs in BattleSpace's terms. The page gives the armor in BattleSpace values with the BattleTech values in parentheses (500 a facing); the record holds the BattleSpace ones. Only the Ottawa, of the four ships laid down, was fitted with its K-F drive, the text says.",
    slips: [
      "The page prints a heavy naval PPC at 150 heat and Fire Factor 9 (300 and 18 for two); the Master Weapons Table gives it 225 and 15 (Rulebook p. 71), so the built lines carry the table's figures and the page's are kept in the notes (undetermined). The FL line prints 50 heat, where every other single line prints 150.",
      "The page prints ten anti-missile systems at Fire Factor 5; the table gives them 3 (rounded from ten at 0.3). The built lines carry the table's.",
      "The page prints the AR-10 lines \"as missile\", as the table does: an AR-10 takes the figures of the missile it fires, so those lines are kept as printed with no figures, and no bay is built from them.",
      "The page puts 15 ER PPCs and 10 anti-missile systems in each arc's line. BattleSpace's limit of eight weapons a bay is a DropShip rule (Rulebook p. 68); a WarShip's standard bay may mount any number of standard weapons (p. 75), so the lines stand as printed.",
      "The page names one HNPPC arc \"RLBS\", read as the left broadside (LBS), the arc the NL-55 and AR-10 lines beside it name.",
      "The page arms every arc with 15 ER PPCs and 10 anti-missile systems, which make the 120 particle beams and 80 anti-missile systems its text counts.",
    ],
  },
];

export const SAMPSON_AERO_CREDIT = CREDIT;

/** The large craft's name: the ship and its line ("Conqueror Space Control DropShip"). */
export const sampsonLargeName = (spec: Pick<SampsonLargeSpec, "name" | "designation">): string => (spec.designation === undefined ? spec.name : `${spec.name} ${spec.designation}`);
export const sampsonFighterId = (spec: Pick<SampsonFighterSpec, "name">): string => sampsonDesignId({ name: spec.name });
export const sampsonLargeId = (spec: Pick<SampsonLargeSpec, "name" | "designation">): string => sampsonDesignId({ name: sampsonLargeName(spec) });
