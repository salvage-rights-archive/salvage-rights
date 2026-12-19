// Sampson Mechanized Industries' designs (Nic and Chris, with the reader designs of the Gunslinger and the Net Mechs pages) as records,
// from the stat pages of the site (data/archaeology-sampson.ts has each page's text and links). The records follow Pleiades Mechworks'
// specs (data/pleiades-designs.ts) and their builder: every figure the page prints is kept; where the page leaves one out (a location,
// an engine type, a year) the figure is ours and the spec says so; where the page does not add up, `slips` says what the checks report.
//
// The designs are offered by the Classic book in force when each page was published and by every later one (data/sampson-editions.ts: the pages
// date from December 1998 and February 1999, so the BattleTech Master Rules of 1998, the Revised Edition, Total Warfare / TechManual and the Core
// Rulebook / TechManual). They are custom designs, Fan-made and never OFFICIAL, and their book is the Archaeology-TRO entry at page 1; where an older
// book reads a page otherwise than the current rules, `MASTER_RULES_SLIPS` says so. The pages print no price and no Battle Value. Sharing: the owner's ruling of 2026-12-17
// (data/archaeology-tro.ts, ARCHAEOLOGY_SAMPSON_SHARING).
import { sampsonClassicEditions, sampsonEntryOf, sampsonPublished } from "./sampson-editions";
import { ARCHAEOLOGY_SAMPSON_BOOK } from "./archaeology-tro";
import type { ReadyMadeDesign } from "./master-rules";
import type { PleiadesMechSpec, PleiadesSpec, PleiadesVehicleSpec } from "./pleiades-designs";
import { pleiadesDesignId } from "./pleiades-designs";

const BOOK = ARCHAEOLOGY_SAMPSON_BOOK.book;
const HOUSE = "sampson";

/** The credit a design's record carries: whose design, from which page, and what is ours. */
const credit = (by: string, page: string): string =>
  `Design by ${by}, from the ${page} page of Sampson Mechanized Industries (Nic's BattleTech Page), shared with its readers and reproduced with credit. Record built and checked by the Salvage Rights Archive Team; any figure the page leaves out is ours.`;
const NIC_CHRIS = "Nic and Chris";
/** The 'Mech pages print no year; 3058 is ours: the year Sampson's history has the Warhammer system's 'Mech plants running. */
const YEAR = 3058;
const YEAR_NOTE = " The page prints no year: 3058 is ours, the year the site's history has Sampson's 'Mech plants running.";

const NO_LOWER_LA = { LA: { lowerArm: false, hand: false } } as const;

/** A 'Mech as its page prints it; `reading` is how we read what the page leaves open, added to the record's notes after the credit. */
type Mech = Omit<PleiadesMechSpec, "family" | "house" | "book" | "year" | "jump"> & { year?: number; jump?: number; by?: string; pageName: string; reading?: string };
const mech = (spec: Mech): PleiadesMechSpec => {
  const { by = NIC_CHRIS, pageName, year = YEAR, jump = 0, overview, reading, ...rest } = spec;
  const notes = [overview ?? credit(by, pageName) + (spec.year === undefined ? YEAR_NOTE : ""), ...(reading === undefined ? [] : [reading])];
  return { family: "mech", house: HOUSE, book: BOOK, year, jump, ...rest, overview: notes.join(" ") };
};

/** A vehicle as its page prints it; `reading` is how we read what the page leaves open, added after the credit. */
type Vehicle = Omit<PleiadesVehicleSpec, "family" | "house" | "book" | "note"> & { pageName: string; reading?: string };
const vehicle = (spec: Vehicle): PleiadesVehicleSpec => {
  const { pageName, reading, ...rest } = spec;
  return { family: "vehicle", house: HOUSE, book: BOOK, ...rest, note: [credit(NIC_CHRIS, pageName), ...(reading === undefined ? [] : [reading])].join(" ") };
};

/** The Avenger's chassis, the same in all five models: 80 tons, tracked, a 240 fusion engine, 134 points of ferro-fibrous armor in 7.5 tons. */
const AVENGER = {
  pageName: "AVG Avenger Tank Series", chassis: "Avenger", tons: 80, year: 3058, motive: "tracked", cruise: 3, engine: "standard", turret: true,
  armor: { f: 30, l: 26, r: 26, b: 24, t: 30 }, armorTons: 7.5, armorType: "ferro-fibrous",
} as const;
const AVENGER_ARMOR = "Corrected (ours): the page prints 134 points of ferro-fibrous armor (7.5 tons), but its locations (front 30, sides 26, back 24, turret 30) add to 136, which 7.5 tons do not buy. We took a point off the front and one off the turret, to the page's 134.";
/** The chassis's armor as the corrections leave it: the page's 134 points, and the 125 that 7 tons buy for the two models whose turret runs half a ton over. */
const AVENGER_134 = { f: 29, l: 26, r: 26, b: 24, t: 29 } as const;
const AVENGER_7 = { f: 28, l: 24, r: 24, b: 22, t: 27 } as const;

const BIPED_55 = { HD: 9, CT: { front: 27, rear: 9 }, LT: { front: 19, rear: 7 }, RT: { front: 19, rear: 7 }, LA: 18, RA: 18, LL: 26, RL: 26 } as const;
const BIPED_85 = { HD: 9, CT: { front: 40, rear: 14 }, LT: { front: 27, rear: 9 }, RT: { front: 27, rear: 9 }, LA: 28, RA: 28, LL: 36, RL: 36 } as const;

export const SAMPSON_SPECS: readonly PleiadesSpec[] = [
  // ---- Light 'Mechs ---------------------------------------------------------------------------------------------------------
  mech({
    pageName: "HUD-5Q Hudson", name: "Hudson HUD-5Q", chassis: "Hudson", model: "HUD-5Q", tons: 35, armorFactor: 119, engine: 210, engineType: "xl",
    slips: [
      "Corrected (ours): the page weighs its Thunderbolt 15 at 8 tons and its endo steel at 1.75, where the rules give 11 and 2, so its parts came to 38 tons on a 35-ton 'Mech. We kept every weapon, the engine and the speed and took the 3 tons off the armor: 72 points (4.5 tons), where the page prints 119 points (7.5 tons).",
    ],
    reading: "The page names no endo steel, but its 1.75 tons of structure is endo steel's weight on 35 tons, so the record has it.",
    structure: "endo-steel", heatSinkType: "double", heatSinks: 10,
    armor: { HD: 9, CT: { front: 9, rear: 4 }, LT: { front: 7, rear: 2 }, RT: { front: 7, rear: 2 }, LA: 7, RA: 7, LL: 9, RL: 9 },
    mounts: [["thunderbolt-15-is", "LA"], ["ammo-thunderbolt-15-is", "LT"], ["er-large-laser-is", "RA"], ["medium-laser-is", "CT"]],
  }),
  mech({
    pageName: "LCT-6F Flyswatter", name: "Flyswatter LCT-6F", chassis: "Flyswatter", model: "LCT-6F", tons: 20, armorFactor: 69, engine: 160, engineType: "xl",
    slips: [
      "Corrected (ours): the page prints Walking 4 and Running 6, but a 160 engine on 20 tons walks 8 and runs 12, and the page's own cruising speed (86.4 km/h) is 8; the record walks 8.",
      "The page's weight column adds to 33 tons (7.5 for the structure, 9.5 for the engine); at the rules' weights (endo steel 1, the 160 XL engine 3) the parts weigh exactly 20.",
      "Corrected (ours): endo steel and ferro-fibrous armor each take 14 slots, and with the six lasers, MASC and the four double heat sinks outside the engine the 'Mech has room for only one of them. We kept the endo steel and made the armor standard. Standard armor buys fewer points a ton, so the page's 69 points (3.85 tons of ferro-fibrous) would weigh 4.5 tons and the 'Mech would be half a ton over: the armor is 64 points (4 tons).",
    ],
    structure: "endo-steel", heatSinkType: "double", heatSinks: 10, sinksAt: [["LA", 1], ["RA", 1], ["LT", 1], ["RT", 1]],
    armor: { HD: 9, CT: { front: 8, rear: 3 }, LT: { front: 6, rear: 3 }, RT: { front: 6, rear: 3 }, LA: 6, RA: 6, LL: 7, RL: 7 },
    mounts: [["medium-laser-is", "LA", 2], ["medium-laser-is", "RA", 2], ["medium-laser-is", "CT", 2], ["masc-is", "RT"]],
  }),
  // ---- Medium 'Mechs --------------------------------------------------------------------------------------------------------
  mech({
    pageName: "BLSN-63 Black Sunshine", name: "Black Sunshine BLSN-63", chassis: "Black Sunshine", model: "BLSN-63", tons: 55, armorFactor: 185, engine: 275,
    slips: [
      "Corrected (ours): the page weighs its Ultra AC/10 at 12 tons (the rules: 13) and its endo steel at 7.5 (the rules: 3); at the rules' weights the parts came to 56 tons on 55. We took the ton off the armor: 176 points (11 tons), where the page prints 185 points (12 tons).",
    ],
    reading: "The CASE sits in the left torso, as the page prints it; the ammunition it would protect is in the right.",
    structure: "endo-steel", heatSinks: 10, armor: { HD: 9, CT: { front: 25, rear: 8 }, LT: { front: 18, rear: 7 }, RT: { front: 18, rear: 7 }, LA: 17, RA: 17, LL: 25, RL: 25 },
    mounts: [
      ["ultra-ac-10-is", "RT"], ["ammo-ultra-ac-10-is", "RT", 2], ["medium-laser-is", "RT"], ["medium-laser-is", "CT"], ["medium-laser-is", "LT"],
      ["machine-gun-is", "LA"], ["ammo-machine-gun-half-is", "LA"], ["case-is", "LT"],
    ],
  }),
  mech({
    pageName: "BLSN-64 Black Sunshine II", name: "Black Sunshine II BLSN-64", chassis: "Black Sunshine II", model: "BLSN-64", tons: 55, armorFactor: 185, engine: 330, engineType: "xl",
    slips: [
      "Corrected (ours): the page prints Walking 5 and Running 8, but a 330 engine on 55 tons walks 6, and its cruising speed (63.7 km/h) is 6; the record walks 6.",
      "Corrected (ours): the page weighs its Ultra AC/10 at 12 tons and its Angel ECM at 1.5 (the rules: 13 and 2), and its 330 XL engine at 12.25 (the rules round to 12.5), so the parts came to 57 tons on 55. We took the 2 tons off the armor: 160 points (10 tons), where the page prints 185 points (12 tons).",
      "Corrected (ours): the page puts the Ultra AC/10, its two tons of rounds, a medium laser and the Angel ECM in the right torso, 12 slots beside the XL engine's 3 in a location of 12. We moved that medium laser and the Angel ECM to the left torso, which has the room.",
    ],
    structure: "endo-steel", heatSinks: 10, armor: { HD: 9, CT: { front: 23, rear: 8 }, LT: { front: 16, rear: 6 }, RT: { front: 16, rear: 6 }, LA: 16, RA: 16, LL: 22, RL: 22 },
    mounts: [
      ["ultra-ac-10-is", "RT"], ["ammo-ultra-ac-10-is", "RT", 2], ["medium-laser-is", "LT"], ["medium-laser-is", "CT"], ["medium-laser-is", "LT"],
      ["srm-2-is", "LA"], ["ammo-srm-2-is", "LA"], ["case-is", "LT"], ["angel-ecm-is", "LT"],
    ],
  }),
  mech({
    pageName: "WH-7AX War Axe", name: "War Axe WH-7AX", chassis: "War Axe", model: "WH-7AX", tons: 55, armorFactor: 185, engine: 220, engineType: "xl",
    reading: "The power plant line says a 220 XL and the weight table a 210 XL; the walking speed (4 on 55 tons) and the 5 tons both fit the 220, which the record has.",
    structure: "endo-steel", heatSinkType: "double", heatSinks: 10, armor: BIPED_55,
    mounts: [["lb-10-x-ac-is", "LA"], ["ammo-lb-10-x-is", "LA", 2], ["lrm-20-is", "RA"], ["ammo-lrm-20-is", "RA", 3], ["medium-laser-is", "LT", 3]],
  }),
  mech({
    pageName: "GRG-83 Gargoyle", name: "Gargoyle GRG-83", chassis: "Gargoyle", model: "GRG-83", tons: 55, armorFactor: 185, engine: 330, engineType: "xl",
    slips: [
      "Corrected (ours): the page weighs its endo steel at 2.75 tons and its 330 XL engine at 12.25, and leaves the six jump jets (3 tons) out of its table; the rules round the structure to 3 and the engine to 12.5, so the parts came to 55.5 tons on 55. We took the half ton off the armor: 184 points (11.5 tons), where the page prints 185 points (12 tons).",
    ],
    reading: "Triple Strength Myomer (the page's \"Blood Rage\") takes six slots the page does not place: ours are two in each side torso and one in each leg. \"Gargoyle Skin\" is the page's description, not equipment.",
    structure: "endo-steel", myomer: "tsm", heatSinkType: "double", heatSinks: 11, armor: { HD: 9, CT: { front: 26, rear: 9 }, LT: { front: 19, rear: 7 }, RT: { front: 19, rear: 7 }, LA: 18, RA: 18, LL: 26, RL: 26 },
    mounts: [
      ["ppc-is", "LA"], ["ppc-is", "RA"], ["medium-laser-is", "RA"], ["medium-laser-is", "CT"], ["medium-laser-is", "LA"],
      ["tsm-is", "LT", 2], ["tsm-is", "RT", 2], ["tsm-is", "LL"], ["tsm-is", "RL"],
    ],
    jump: 6,
  }),
  // ---- Heavy 'Mechs ---------------------------------------------------------------------------------------------------------
  mech({
    pageName: "HNT-03H Hunter", name: "Hunter HNT-03H", chassis: "Hunter", model: "HNT-03H", tons: 75, armorFactor: 224, engine: 300, engineType: "xl",
    reading: "The Gauss rifle and ER PPC fill the left arm, so it has no lower arm or hand actuator.",
    heatSinkType: "double", heatSinks: 13, arms: NO_LOWER_LA,
    armor: { HD: 9, CT: { front: 34, rear: 9 }, LT: { front: 23, rear: 7 }, RT: { front: 23, rear: 7 }, LA: 24, RA: 24, LL: 32, RL: 32 },
    mounts: [
      ["gauss-rifle-is", "LA"], ["er-ppc-is", "LA"], ["lrm-10-is", "RT"], ["medium-laser-is", "RT", 2], ["srm-2-is", "HD"],
      ["ammo-gauss-rifle-is", "LT", 2], ["ammo-lrm-10-is", "RT", 2], ["ammo-srm-2-is", "RT"],
    ],
  }),
  mech({
    pageName: "HNT-03J Jaeger", name: "Jaeger HNT-03J", chassis: "Jaeger", model: "HNT-03J", tons: 75, armorFactor: 231, engine: 300, engineType: "xl",
    slips: [
      "Corrected (ours): the page weighs its Ultra AC/10 at 12 tons (the rules: 13), and its own column adds to 78.5 tons on a 75-ton 'Mech; the parts came to 79.5. We kept every weapon and took the 4.5 tons off the armor: 160 points (10 tons), where the page prints 231 points (14.5 tons).",
    ],
    reading: "The Gauss rifle and ER PPC fill the left arm, so it has no lower arm or hand actuator.",
    heatSinkType: "double", heatSinks: 13, arms: NO_LOWER_LA,
    armor: { HD: 9, CT: { front: 25, rear: 6 }, LT: { front: 17, rear: 5 }, RT: { front: 17, rear: 5 }, LA: 16, RA: 16, LL: 22, RL: 22 },
    mounts: [["gauss-rifle-is", "LA"], ["er-ppc-is", "LA"], ["ammo-gauss-rifle-is", "LT", 2], ["ultra-ac-10-is", "RT"], ["ammo-ultra-ac-10-is", "RT", 2]],
  }),
  mech({
    pageName: "CRD-8G Crusader", name: "Crusader CRD-8G", chassis: "Crusader", model: "CRD-8G", tons: 65, armorFactor: 184, engine: 260,
    slips: [
      "The page's table prints its two “Rhino 15 LRMs” as “DFM-15” at 15 slots and 15 tons in the right arm and 1 and 1 in the left; the record reads them as the LRM 15 (7 tons, 3 slots) in each arm.",
      "Corrected (ours): its 260 engine weighs 9.5 tons on the page and 13.5 under the rules (it names no XL), and its armor locations add to 200 points, not the 184 it prints, so the parts came to 67 tons on 65. We took the 2 tons off the armor: 168 points (10.5 tons), where the locations print 200 points (12.5 tons).",
    ],
    reading: "The left arm's LRM rounds are one ton, as the tonnage column prints, though the page counts 16 shots.",
    heatSinkType: "double", heatSinks: 10,
    armor: { HD: 9, CT: { front: 26, rear: 7 }, LT: { front: 19, rear: 6 }, RT: { front: 19, rear: 6 }, LA: 17, RA: 17, LL: 21, RL: 21 },
    mounts: [
      ["lrm-15-is", "RA"], ["lrm-15-is", "LA"], ["ammo-lrm-15-is", "RA", 2], ["ammo-lrm-15-is", "LA"], ["medium-laser-is", "RA"], ["medium-laser-is", "LA"],
      ["machine-gun-is", "RA"], ["machine-gun-is", "LA"], ["ammo-machine-gun-half-is", "RT"], ["srm-6-is", "RL"], ["srm-6-is", "LL"], ["ammo-srm-6-is", "LT"], ["ammo-srm-6-is", "HD"],
    ],
  }),
  mech({
    pageName: "VLH-34A Valhalla", name: "Valhalla VLH-34A", chassis: "Valhalla", model: "VLH-34A", tons: 75, armorFactor: 231, engine: 300, engineType: "xl",
    reading: "The page prints 14 double heat sinks as \"14(38)\"; 14 double sinks dissipate 28. The Arrow IV lies over the right arm (9 slots, with no lower arm or hand) and the right torso (6), as the page prints it \"RA/RT\"; the TAG takes the arm's last slot.",
    heatSinkType: "double", heatSinks: 14, arms: { RA: { lowerArm: false, hand: false } }, overflow: true,
    splits: [["arrow-iv-is", "RA", 2, "RT", 4, 6]], printedSlots: [["tag-is", "RA", 11]],
    armor: { HD: 9, CT: { front: 38, rear: 8 }, LT: { front: 24, rear: 8 }, RT: { front: 24, rear: 8 }, LA: 24, RA: 24, LL: 32, RL: 32 },
    mounts: [
      ["arrow-iv-is", "RA"], ["tag-is", "RA"], ["ppc-is", "LA"], ["medium-pulse-laser-is", "LA", 2], ["medium-laser-is", "LT", 2], ["small-laser-is", "HD"],
      ["ammo-arrow-iv-is", "RL", 2], ["ammo-arrow-iv-is", "RT"], ["ammo-arrow-iv-is", "CT"],
    ],
  }),
  mech({
    pageName: "BLWD-03 Black Widow", name: "Black Widow BLWD-03", chassis: "Black Widow", model: "BLWD-03", tons: 75, armorFactor: 232, engine: 300, engineType: "xl",
    slips: [
      "Corrected (ours): the page weighs each Ultra AC/10 at 12 tons and the small laser at 1 (the rules: 13 and half a ton), so the parts came to 77 tons on 75. We took the 2 tons off the armor: 200 points (12.5 tons), where the page prints 232 points (14.5 tons).",
    ],
    reading: "Four-legged: \"RFL\" and \"LFL\" are the front legs; the rear legs' lasers fire to the rear, as \"(R)\" prints.",
    configuration: "quad", heatSinkType: "double", heatSinks: 10,
    armor: { HD: 9, CT: { front: 26, rear: 10 }, LT: { front: 17, rear: 9 }, RT: { front: 17, rear: 8 }, FLL: 26, FRL: 26, RLL: 26, RRL: 26 },
    mounts: [
      ["ultra-ac-10-is", "RT"], ["ammo-ultra-ac-10-is", "RT", 2], ["ultra-ac-10-is", "LT"], ["ammo-ultra-ac-10-is", "LT", 2], ["er-large-laser-is", "CT"],
      ["medium-laser-is", "FRL"], ["medium-laser-is", "FLL"], ["medium-laser-is", "RRL", 1, true], ["medium-laser-is", "RLL", 1, true], ["small-laser-is", "HD"],
    ],
  }),
  mech({
    pageName: "SPH-AW3B Sparrow Hawk", name: "Sparrow Hawk SPH-AW3B", chassis: "Sparrow Hawk", model: "SPH-AW3B", tons: 75, armorFactor: 224, engine: 375, engineType: "xl",
    slips: [
      "Corrected (ours): the page weighs its 375 XL engine at 19.25 tons (the rules round to 19.5) and its endo steel at 7.5 (the rules: 4), so the parts came to 75.5 tons on 75. We took the half ton off the armor: 216 points (13.5 tons), where the page prints 224 points (14 tons).",
    ],
    reading: "The page prints a second, higher speed in brackets with no equipment that gives it; the record has the engine's speed.",
    structure: "endo-steel", heatSinkType: "double", heatSinks: 20,
    armor: { HD: 9, CT: { front: 34, rear: 9 }, LT: { front: 23, rear: 8 }, RT: { front: 23, rear: 8 }, LA: 23, RA: 23, LL: 28, RL: 28 },
    mounts: [["er-large-laser-is", "LT"], ["medium-pulse-laser-is", "LA", 3], ["medium-pulse-laser-is", "RA", 3], ["medium-pulse-laser-is", "CT", 2]],
  }),
  // ---- Assault 'Mechs -------------------------------------------------------------------------------------------------------
  mech({
    pageName: "MTSTR-3A Metal Storm", name: "Metal Storm MTSTR-3A", chassis: "Metal Storm", model: "MTSTR-3A", tons: 85, armorFactor: 263, engine: 255, engineType: "xl",
    slips: [
      "Corrected (ours): the page prints Walking 5 and Running 8, but a 255 engine on 85 tons walks 3, and its cruising speed (32.2 km/h) is 3; the record walks 3.",
      "The page gives the Ultra AC/20 11 slots over the left arm and torso; the rules give it 10, laid as 6 in the torso and 4 in the arm.",
      "Corrected (ours): a 255 XL engine holds 10 of the 14 double heat sinks, and only 2 of the other 4 find room. We dropped the 2 that do not fit (12 double heat sinks). The page weighs its Thunderbolt 20 at 11 tons (the rules: 15), so the parts came to 89 tons on 85; with the 2 heat sinks gone we took the other 2 tons off the armor: 232 points (14.5 tons), where the page prints 263 points (16.5 tons).",
    ],
    reading: "The site's text calls it \"an XL engine\" and the 6.5 tons is a 255 XL's weight, so the record has an XL engine.",
    heatSinkType: "double", heatSinks: 12, sinksAt: [["LA", 1], ["RT", 1]], armor: { HD: 9, CT: { front: 35, rear: 12 }, LT: { front: 24, rear: 8 }, RT: { front: 24, rear: 8 }, LA: 24, RA: 24, LL: 32, RL: 32 }, splits: [["ultra-ac-20-is", "LT", 6, "LA", 5, 4]],
    mounts: [
      ["ultra-ac-20-is", "LT"], ["ammo-ultra-ac-20-is", "LT", 2], ["ammo-ultra-ac-20-is", "LL", 2], ["thunderbolt-20-is", "RA"], ["ammo-thunderbolt-20-is", "RA"],
      ["ammo-thunderbolt-20-is", "RT", 2], ["ammo-thunderbolt-20-is", "RL"], ["er-large-laser-is", "CT"], ["small-laser-is", "LA"], ["medium-laser-is", "RT", 2],
      ["medium-laser-is", "HD"], ["medium-laser-is", "LT"],
    ],
  }),
  mech({
    pageName: "PHX-021J Phalanx", name: "Phalanx PHX-021J", chassis: "Phalanx", model: "PHX-021J", tons: 85, armorFactor: 263, engine: 255,
    slips: [
      "Corrected (ours): a 255 engine holds 10 of the 15 double heat sinks, and as the page lays them out 2 of the other 5 found no room. We moved ammunition to make it: the three tons of LRM 20 rounds from the right arm to the left arm (2) and the centre torso (1), and the two tons of SRM 6 rounds from the right torso to the left leg. The heat sinks outside the engine sit two in the left arm, two in the right torso and one in the right arm.",
    ],
    reading: "The page prints both CASE in the left torso.",
    heatSinkType: "double", heatSinks: 15, sinksAt: [["LA", 2], ["RT", 2], ["RA", 1]], armor: BIPED_85,
    mounts: [
      ["lrm-20-is", "RA"], ["ammo-lrm-20-is", "LA", 2], ["ammo-lrm-20-is", "CT"], ["srm-6-is", "RT", 3], ["srm-6-is", "LT", 3], ["ammo-srm-6-is", "LL", 2], ["ammo-srm-6-is", "LT", 2], ["case-is", "LT", 2],
    ],
  }),
  mech({
    pageName: "HNT-03UJ UberJaeger", name: "UberJaeger HNT-03UJ", chassis: "UberJaeger", model: "HNT-03UJ", tons: 100, armorFactor: 296, engine: 300, engineType: "xl",
    slips: [
      "Corrected (ours): the page weighs the Hellripper (Ultra AC/10) at 12 tons and the Angel ECM at 1.5 (the rules: 13 and 2), so the parts came to 101.5 tons on 100. We took the 1.5 tons off the armor: 272 points (17 tons), where the page prints 296 points (18.5 tons).",
    ],
    reading: "The page's armament names the Hellripper Ultra AC/10 and its table carries the cannon's rounds, but not the cannon; ours is in the right arm, the one place with room. The Gauss rifle and ER PPC fill the left arm, so it has no lower arm or hand actuator.",
    heatSinkType: "double", heatSinks: 15, arms: NO_LOWER_LA,
    armor: { HD: 9, CT: { front: 42, rear: 14 }, LT: { front: 29, rear: 9 }, RT: { front: 28, rear: 9 }, LA: 29, RA: 29, LL: 37, RL: 37 },
    mounts: [
      ["gauss-rifle-is", "LA"], ["er-ppc-is", "LA"], ["lrm-10-is", "RT"], ["medium-laser-is", "RT"], ["medium-laser-is", "CT"], ["srm-2-is", "HD"], ["small-laser-is", "CT"],
      ["angel-ecm-is", "RL"], ["ultra-ac-10-is", "RA"], ["ammo-ultra-ac-10-is", "LL", 2], ["ammo-gauss-rifle-is", "LT", 2], ["ammo-lrm-10-is", "RT", 2], ["ammo-srm-2-is", "RT"],
    ],
  }),
  mech({
    pageName: "AZH-666 Azheel", name: "Azheel AZH-666", chassis: "Azheel", model: "AZH-666", tons: 100, year: 3061, armorFactor: 307, engine: 400, engineType: "xl",
    slips: [
      "Corrected (ours): the page weighs its mace at 7 tons and 7 slots; the rules make a mace a tenth of the 'Mech, 10 tons and 10 slots, which ran past the end of the left arm. We took the left arm's lower arm and hand actuators out, which gives the mace its 10 slots. Its 400 XL engine is 26.25 tons on the page (the rules round to 26.5), so the parts came to 103 tons on 100; we took the 3 tons off the armor: 264 points (16.5 tons), where the page prints 307 points (19.5 tons).",
    ],
    reading: "The page gives the Ultra AC/20 11 slots over the right and centre torso; the rules give it 10, laid as 9 and 1. The \"Nitro Blast coolant system\" is 1 ton and 1 slot on the page: that is the Coolant Pod, which the record has. The claw replaces the right hand. Triple Strength Myomer takes six slots the page does not place: ours are two in each leg and two in the left torso. The page prints no year; the mace is first made in 3061, so the record's year is 3061, ours.",
    myomer: "tsm", heatSinkType: "double", heatSinks: 11, splits: [["ultra-ac-20-is", "RT", 3, "CT", 10, 1]],
    arms: { LA: { lowerArm: false, hand: false }, RA: { lowerArm: true, hand: false } },
    armor: { HD: 9, CT: { front: 43, rear: 10 }, LT: { front: 27, rear: 9 }, RT: { front: 27, rear: 9 }, LA: 29, RA: 29, LL: 36, RL: 36 },
    mounts: [
      ["ultra-ac-20-is", "RT"], ["ammo-ultra-ac-20-is", "LT", 3], ["medium-laser-is", "LT", 2], ["medium-laser-is", "HD"], ["coolant-pod-is", "LT"],
      ["claws-is", "RA"], ["mace-is", "LA"], ["tsm-is", "LL", 2], ["tsm-is", "RL", 2], ["tsm-is", "LT", 2],
    ],
  }),
  // ---- Vehicles ------------------------------------------------------------------------------------------------------------
  vehicle({
    ...AVENGER, name: "Avenger AVG-1", model: "AVG-1", heatSinks: 30,
    mounts: [["ppc-is", "t"], ["ppc-is", "t"], ["ppc-is", "t"]],
    armor: AVENGER_7, armorTons: 7,
    slips: ["Corrected (ours): the page weighs the turret at 2.1 tons, a tenth of its weapons; the rules round a turret up to the half ton, 2.5, and its locations add to 136 points where the page prints 134, so the parts came to 80.5 tons on 80. We took the half ton off the armor: 125 points of ferro-fibrous (7 tons), where the page prints 134 (7.5 tons)."],
    reading: "The Particle Cannon Model: three PPCs in the turret and 30 heat sinks (20 tons).",
  }),
  vehicle({
    ...AVENGER, name: "Avenger AVG-2", model: "AVG-2", heatSinks: 10,
    mounts: [["ultra-ac-20-is", "t"], ["ultra-ac-20-is", "t"], ["ammo-ultra-ac-20-is", "body", 8], ["medium-laser-is", "t"], ["medium-laser-is", "t"]],
    armor: AVENGER_7, armorTons: 7,
    slips: ["Corrected (ours): the page weighs the turret at 3.2 tons, a tenth of its weapons; the rules round a turret up to the half ton, 3.5, and its locations add to 136 points where the page prints 134, so the parts came to 80.5 tons on 80. We took the half ton off the armor: 125 points of ferro-fibrous (7 tons), where the page prints 134 (7.5 tons)."],
    reading: "The MechBuster Model: two Ultra AC/20s and two medium lasers in the turret, eight tons of rounds. The page lists no heat sinks; the engine's ten cover the lasers.",
  }),
  vehicle({
    ...AVENGER, name: "Avenger AVG-3", model: "AVG-3", heatSinks: 10,
    mounts: [["medium-laser-is", "f"], ["lrm-20-is", "t"], ["lrm-20-is", "t"], ["lrm-20-is", "t"], ["ammo-lrm-20-is", "body", 9]],
    armor: AVENGER_134,
    slips: [AVENGER_ARMOR],
    reading: "The Support Version: three LRM 20s in the turret with nine tons of rounds, and a medium laser in front.",
  }),
  vehicle({
    ...AVENGER, name: "Avenger AVG-4", model: "AVG-4", heatSinks: 10,
    mounts: [
      ["ppc-is", "t"], ["lrm-20-is", "t"], ["ammo-lrm-20-is", "body", 3], ["srm-6-is", "t"], ["srm-6-is", "t"], ["srm-6-is", "f"], ["srm-6-is", "f"], ["srm-6-is", "b"],
      ["ammo-srm-6-is", "body", 5],
    ],
    armor: AVENGER_134,
    slips: [AVENGER_ARMOR],
    reading: "The Assault Version: a PPC, an LRM 20 and two SRM 6 in the turret, two SRM 6 in front and one behind.",
  }),
  vehicle({
    ...AVENGER, name: "Avenger AVG-5", model: "AVG-5", heatSinks: 10, turret: false,
    mounts: [
      ["machine-gun-is", "f"], ["machine-gun-is", "l"], ["machine-gun-is", "r"], ["machine-gun-is", "b"], ["ammo-machine-gun-is", "body", 2], ["cargo-standard-is", "body", 38],
    ],
    armor: { f: 37, l: 33, r: 33, b: 31 },
    slips: [
      "Corrected (ours): the page prints the chassis's turret armor (30) for all five models, but the Transport Version mounts its machine guns one in each arc and carries no turret. The record leaves the turret off and puts the 28 points it would have had on the other locations (front 37, sides 33, back 31), so all 134 points of the 7.5 tons are on the tank.",
    ],
    reading: "The Transport Version: four machine guns, one in each arc, two tons of rounds, and 38.3 tons the page calls \"Cargo/Infantry\"; the record carries 38 tons of cargo space.",
  }),
  vehicle({
    pageName: "Paranoia Hovertank", name: "Paranoia Hovertank", chassis: "Paranoia", model: "", tons: 35, year: 3058, motive: "hover", cruise: 7, engine: "standard", turret: true,
    armor: { f: 13, l: 10, r: 10, b: 10, t: 13 }, armorTons: 3.5, heatSinks: 10,
    mounts: [
      ["ppc-is", "t"], ["srm-6-is", "t"], ["ammo-srm-6-is", "body", 1], ["c3-computer-slave-is", "t"], ["srm-2-is", "f"], ["ammo-srm-2-is", "body", 1],
    ],
    slips: [
      "Corrected (ours): the page prints a 70 fusion engine (3 tons) and no lift equipment. A 35-ton hovercraft with a cruising speed of 7 needs a 160 engine (35 times 7, less the 85 its hover lift gives), and a hovercraft's engine weighs at least a fifth of the vehicle (7 tons) whatever its speed; the rules add a tenth of its weight for lift equipment. The parts came to 39 tons on 35. We kept the speed, the PPC, both SRM racks and the C3 slave, which the page's description stresses, and dropped the three machine guns and their ton of rounds (2.5 tons) and 1.5 tons of armor: 56 points (3.5 tons), where the page prints 80 (5 tons).",
    ],
    reading: "The page puts the C3 slave in the turret, as the record does.",
  }),
  // ---- Mechs from the Internet ----------------------------------------------------------------------------------------------
  mech({
    pageName: "GUN-3R Gunslinger", by: "David Matthew Gottlieb", name: "Gunslinger GUN-3R", chassis: "Gunslinger", model: "GUN-3R", tons: 85, armorFactor: 144, engine: 255,
    slips: [
      "Corrected (ours): a 255 engine holds 10 of the 15 double heat sinks, and with an Ultra PPC filling each side torso only 2 of the other 5 find room. We dropped the 3 that do not fit (12 double heat sinks).",
      "Corrected (ours): the page prints an armor factor of 144 (9 tons), but its locations add to 234 points, which need 15 tons, and the parts came to 89.5 tons on 85. With the 3 heat sinks gone we took the other 1.5 tons off the armor: 216 points (13.5 tons).",
    ],
    reading: "The Ultra PPC is an Unlimited-level weapon, so the Gunslinger is built at Unlimited level.",
    heatSinkType: "double", heatSinks: 12, rulesLevel: "unlimited",
    armor: { HD: 9, CT: { front: 30, rear: 11 }, LT: { front: 19, rear: 11 }, RT: { front: 19, rear: 11 }, LA: 22, RA: 22, LL: 31, RL: 31 },
    mounts: [["lrm-20-is", "LA"], ["ac-2-is", "RA"], ["ammo-ac-2-is", "RA"], ["ammo-lrm-20-is", "LA"], ["ultra-ppc-is", "LT"], ["ultra-ppc-is", "RT"]],
  }),
  mech({
    pageName: "Net Mechs One", by: "a reader the page does not name", name: "Night Wolf", chassis: "Night Wolf", model: "", tons: 100, year: 3059, armorFactor: 304, engine: 300, engineType: "xl-clan",
    slips: [
      "Corrected (ours): the page puts the Watchdog in the head, which has one free slot for its two; ours is in the centre torso.",
      "Corrected (ours): with the Clan endo steel's 7 slots and the Watchdog's 2, the 'Mech has room for only 3 double heat sinks outside its engine's 12, where the page asks for 20. We dropped the 5 that do not fit (15 double heat sinks). The page prints 50.5 tons of pod space, but its weapons at the Clan weights it implies weigh 52.5, and the parts came to 102 tons on 100; without the 5 heat sinks they weigh 97. We raised the armor to the most 100 tons can carry, 307 points (19.5 tons). The 2.5 tons left have no slot to go in, and the weight check notes them.",
    ],
    reading: "Read as a Clan 'Mech from its figures: a 9.5-ton 300 XL engine on 100 tons, 5 tons of endo steel, and 10 tons of heat sinks for 40 points of dissipation (20 double sinks). The page lists pod space, but no base and pods; the record is a standard 'Mech with every item fixed. Weapon places are ours where the page says only arms or torsos. The Watchdog is first made in 3059, so the record's year is 3059, ours.",
    techBase: "clan", structure: "endo-steel-clan", heatSinkType: "double-clan", heatSinks: 15,
    armor: { HD: 9, CT: { front: 47, rear: 15 }, LT: { front: 32, rear: 10 }, RT: { front: 32, rear: 10 }, LA: 34, RA: 34, LL: 42, RL: 42 },
    mounts: [
      ["gauss-rifle-clan", "LA"], ["er-ppc-clan", "LA"], ["gauss-rifle-clan", "RA"], ["er-ppc-clan", "RA"], ["ammo-gauss-rifle-clan", "LT"], ["ammo-gauss-rifle-clan", "RT"],
      ["streak-srm-6-clan", "LT"], ["ammo-streak-srm-6-clan", "LT"], ["streak-srm-6-clan", "RT"], ["ammo-streak-srm-6-clan", "RT"],
      ["srm-6-clan", "LT"], ["ammo-srm-6-clan", "LT"], ["srm-6-clan", "RT"], ["ammo-srm-6-clan", "RT"], ["watchdog-cews-clan", "CT"],
    ],
  }),
  mech({
    pageName: "Net Mechs One", by: "a reader the page does not name", name: "Stone Rhino I2", chassis: "Stone Rhino", model: "I2", tons: 100, armorFactor: 304, engine: 300, engineType: "xl-clan",
    slips: [
      "Corrected (ours): the page prints 49.5 tons of pod space, but its weapons weigh 53 (the two Thunderbolt 20s at 15 tons each, which only the Inner Sphere makes), so the parts came to 103.5 tons on 100. We kept every weapon and took the 3.5 tons off the armor: 248 points (15.5 tons), where the page prints 304 points (19 tons).",
    ],
    reading: "Read as a Clan 'Mech with Inner Sphere Thunderbolts (mixed tech) from its figures: a 9.5-ton 300 XL engine, 10 tons of standard structure, 10 double sinks in the engine, three 2-ton jump jets. \"Coolant systems\" with no weight are read as Coolant Pods, \"SRDFM 4\" as the SRM 4 and the head's laser AMS as the Laser Anti-Missile System. Places are ours where the page says only arms or torsos; the record is a standard 'Mech.",
    techBase: "mixed", heatSinkType: "double-clan", heatSinks: 10, overflow: true,
    armor: { HD: 9, CT: { front: 37, rear: 12 }, LT: { front: 26, rear: 8 }, RT: { front: 26, rear: 8 }, LA: 28, RA: 28, LL: 33, RL: 33 },
    mounts: [
      ["er-ppc-clan", "LA"], ["er-ppc-clan", "RA"], ["thunderbolt-20-is", "LT"], ["ammo-thunderbolt-20-is", "LT", 2], ["thunderbolt-20-is", "RT"], ["ammo-thunderbolt-20-is", "RT", 2],
      ["coolant-pod-clan", "LT"], ["coolant-pod-clan", "RT"], ["srm-4-clan", "LA"], ["ammo-srm-4-clan", "LA"], ["srm-4-clan", "RA"], ["ammo-srm-4-clan", "RA"],
      ["laser-anti-missile-system-clan", "HD"],
    ],
    jump: 3,
  }),
  mech({
    pageName: "Net Mechs One", by: "a reader the page does not name", name: "Akuma Y", chassis: "Akuma", model: "Y", tons: 90, armorFactor: 280, engine: 270,
    slips: [
      "Corrected (ours): the page prints 17.5 tons of armor for 280 points; a 90-ton 'Mech carries at most 279, which the record has. That left a ton unused, and the page gives its Streak SRM 6 no rounds: the ton is a ton of Streak SRM 6 rounds in the right torso.",
      "Corrected (ours): the page puts the claw, a PPC and a medium laser in the right arm, 13 slots with the shoulder, upper and lower arm actuators in a location of 12. We moved the medium laser to the right torso.",
    ],
    reading: "The page prints no tonnage; its structure (4.5 tons of endo steel) and engine (14.5 tons, a standard 270 that walks 3) are a 90-ton 'Mech's, the weight of the canon Akuma, so the record is 90 tons. 13 single heat sinks give the 26 points it prints. Places are ours where the page gives none.",
    structure: "endo-steel", heatSinks: 13, arms: { RA: { lowerArm: true, hand: false } },
    armor: { HD: 9, CT: { front: 44, rear: 14 }, LT: { front: 28, rear: 10 }, RT: { front: 28, rear: 10 }, LA: 30, RA: 30, LL: 38, RL: 38 },
    mounts: [
      ["ppc-is", "LA"], ["ppc-is", "RA"], ["medium-pulse-laser-is", "LA"], ["streak-srm-4-is", "LT"], ["ammo-streak-srm-4-is", "LT"], ["medium-laser-is", "RT"], ["ammo-streak-srm-6-is", "RT"],
      ["mrm-30-is", "LT"], ["ammo-mrm-30-is", "LT", 2], ["streak-srm-6-is", "RT"], ["claws-is", "RA"],
    ],
  }),
  mech({
    pageName: "Net Mechs Two", by: "Nathan J. Galeotti", name: "SL-Black Widow", chassis: "Black Widow", model: "SL", tons: 50, armorFactor: 185, engine: 350, engineType: "xl-clan",
    slips: [
      "Corrected (ours): the page gives no weights. Its 350 XL engine, endo steel, twelve double heat sinks, seven jump jets and “full 50 ton” ferro-fibrous armor with four medium pulse lasers, an AMS and MASC came to 51.5 tons. We took the 1.5 tons off the armor: 163 points (8.5 tons), where the page prints 185 points (10 tons).",
    ],
    reading: "Read as Clan equipment, as the page says. Our armor layout is the most a 50-ton four-legged 'Mech carries. The MASC sits in the left torso (the page: \"LT/RT\").",
    techBase: "clan", configuration: "quad", structure: "endo-steel-clan", armorType: "ferro-fibrous-clan", heatSinkType: "double-clan", heatSinks: 12, overflow: true, cells: { "masc-clan": 2 },
    armor: { HD: 9, CT: { front: 21, rear: 7 }, LT: { front: 16, rear: 5 }, RT: { front: 16, rear: 5 }, FLL: 21, FRL: 21, RLL: 21, RRL: 21 },
    mounts: [
      ["medium-pulse-laser-clan", "LT", 2], ["medium-pulse-laser-clan", "RT", 2], ["ams-clan", "HD"], ["masc-clan", "LT"], ["ammo-ams-clan", "CT"],
    ],
    jump: 7,
  }),
  mech({
    pageName: "Net Mechs Three", by: "John Almond", name: "Pillager-2", chassis: "Pillager", model: "2", tons: 100, armorFactor: 307, engine: 300, engineType: "xl-clan",
    slips: [
      "The page prints no engine; ours is a 300 Clan XL (walking 3) (our reading). With it the parts weigh 96 tons, 4 short of 100. The page's armor is already the most the frame carries, and its 21 double heat sinks fill every slot that can take one (one slot is left, in the head), so the 4 tons stay unused and the weight check notes them.",
    ],
    reading: "The page gives no places: the cannons are in the side torsos, the lasers and half the rounds in the arms (no hands, as the page says). Maximum armor on 100 tons is 307 points.",
    techBase: "clan", heatSinkType: "double-clan", heatSinks: 21, arms: { LA: { lowerArm: true, hand: false }, RA: { lowerArm: true, hand: false } },
    armor: { HD: 9, CT: { front: 47, rear: 15 }, LT: { front: 32, rear: 10 }, RT: { front: 32, rear: 10 }, LA: 34, RA: 34, LL: 42, RL: 42 },
    mounts: [
      ["ultra-ac-20-clan", "LT"], ["ultra-ac-20-clan", "RT"], ["ammo-ultra-ac-20-clan", "LT", 2], ["ammo-ultra-ac-20-clan", "RT", 2], ["er-large-laser-clan", "LA"], ["er-large-laser-clan", "RA"],
      ["ammo-ultra-ac-20-clan", "LA", 2], ["ammo-ultra-ac-20-clan", "RA", 2],
    ],
  }),
  mech({
    pageName: "Net Mechs Four", by: "Nathan Galeotti", name: "Bull Dog", chassis: "Bull Dog", model: "", tons: 65, armorFactor: 170, engine: 260,
    reading: "Both arms drop their hands for the PPCs, as the page says.",
    structure: "endo-steel", armorType: "ferro-fibrous", heatSinkType: "double", heatSinks: 11, arms: { LA: { lowerArm: true, hand: false }, RA: { lowerArm: true, hand: false } },
    armor: { HD: 9, CT: { front: 28, rear: 9 }, LT: { front: 18, rear: 8 }, RT: { front: 18, rear: 8 }, LA: 8, RA: 8, LL: 28, RL: 28 },
    mounts: [["ac-10-is", "RT"], ["ppc-is", "LA"], ["ppc-is", "RA"], ["srm-4-is", "LT"], ["ammo-ac-10-is", "RT", 2], ["ammo-srm-4-is", "RT"], ["case-is", "RT"]],
  }),
  mech({
    pageName: "Net Mechs Four", by: "Nathan Galeotti", name: "Mamba", chassis: "Mamba", model: "", tons: 80, armorFactor: 240, engine: 320, engineType: "xl",
    slips: [
      "Corrected (ours): the page puts the AC/10, five tons of its rounds, the LRM 5's rounds and CASE in the right torso: 15 slots beside the XL engine's 3 in a location of 12. We kept the AC/10, one ton of its rounds and the CASE there and moved the other four tons of AC/10 rounds and the LRM 5's ton to the left torso, beside the LRM 5.",
    ],
    reading: "The left arm drops its lower arm and hand for the two large lasers, as the page says.",
    structure: "endo-steel", heatSinkType: "double", heatSinks: 12, arms: { LA: { lowerArm: false, hand: false } },
    armor: { HD: 9, CT: { front: 40, rear: 9 }, LT: { front: 25, rear: 8 }, RT: { front: 25, rear: 8 }, LA: 24, RA: 24, LL: 34, RL: 34 },
    mounts: [
      ["hatchet-is", "RA"], ["ac-10-is", "RT"], ["large-laser-is", "LA", 2], ["lrm-5-is", "LT"], ["ammo-ac-10-is", "RT"], ["ammo-ac-10-is", "LT", 4], ["ammo-lrm-5-is", "LT"], ["case-is", "RT"],
    ],
    jump: 4, jetsAt: [["LL", 2], ["RL", 2]],
  }),
];

/** A design's record id: "sampson-" and its name in lower-case words. */
export const sampsonDesignId = (spec: Pick<PleiadesSpec, "name">): string => pleiadesDesignId({ name: spec.name, house: HOUSE });

/** The Sampson spec with this record id, when there is one. */
export const sampsonSpecOf = (designId: string): PleiadesMechSpec | PleiadesVehicleSpec | undefined => SAMPSON_SPECS.find((one) => sampsonDesignId(one) === designId);

const MASTER_RULES = ["master-rules-1998", "master-rules-revised"];
const UNUSED = (tons: string) => `The Master Rules books (1998 and Revised) ask the parts to weigh the full tonnage, so the ${tons} left unused is an error there (a note under the current rules). Our corrections follow the current rules.`;
const NOT_IN = (item: string) => `The Master Rules books (1998 and Revised) print no ${item}, which came later; their check reports it, and the custom design keeps it.`;

/** What the Master Rules books (1998 and Revised) make of a design where the current rules make something else, by design name. */
export const MASTER_RULES_SLIPS: Readonly<Record<string, readonly string[]>> = {
  "Azheel AZH-666": [NOT_IN("claws and no mace")],
  "Avenger AVG-4": [UNUSED("half ton")],
  "Avenger AVG-5": [UNUSED("ton")],
  "Paranoia Hovertank": [UNUSED("half ton")],
  "Night Wolf": [NOT_IN("Watchdog CEWS"), UNUSED("2.5 tons")],
  "Pillager-2": [UNUSED("4 tons")],
  "Stone Rhino I2": [
    "The Master Rules books (1998 and Revised) weigh the Clan laser anti-missile system at 1.5 tons and 2 slots, where the current rules give 1 ton and 1 slot: the parts come to 100.5 tons, and the system finds no slot in a sheet already full. Our corrections follow the current rules.",
  ],
  "Akuma Y": [NOT_IN("claws")],
};

/** The year a design's page was published, by its first capture in the archive; 1998 (the site's first captures) for a design whose page is not found. */
export const sampsonYearOf = (spec: PleiadesSpec): number => sampsonPublished(sampsonEntryOf(spec))?.year ?? 1998;

/** The Classic editions a design is offered by: the book in force when its page was published and every later one. */
export const sampsonEditionsOf = (spec: PleiadesSpec): string[] => sampsonClassicEditions(sampsonYearOf(spec));

/** Whether an edition offers any of Sampson's designs. */
export const offersSampsonDesigns = (editionId: string): boolean => SAMPSON_SPECS.some((spec) => sampsonEditionsOf(spec).includes(editionId));

/** A design's slips under an edition: the page's own, and what the Master Rules books make of it where they read it otherwise. */
export const sampsonSlipsIn = (spec: PleiadesSpec, editionId: string): readonly string[] | undefined => {
  const more = MASTER_RULES.includes(editionId) ? (MASTER_RULES_SLIPS[spec.name] ?? []) : [];
  const all = [...(spec.slips ?? []), ...more];
  return all.length === 0 ? undefined : all;
};

/** The designs an edition offers, each as a ready-made row: never OFFICIAL, grouped under the Archaeology-TRO entry. */
export function sampsonListFor(editionId: string): readonly ReadyMadeDesign[] {
  return SAMPSON_SPECS.filter((spec) => sampsonEditionsOf(spec).includes(editionId)).map((spec) => ({
    id: sampsonDesignId(spec),
    name: spec.name,
    sheet: 1,
    book: spec.book,
    family: spec.family,
    year: spec.year,
    official: false,
    fanMade: true,
    note: spec.family === "mech" ? (spec.overview ?? "") : (spec.note ?? ""),
    ...(sampsonSlipsIn(spec, editionId) === undefined ? {} : { slips: sampsonSlipsIn(spec, editionId) }),
  }));
}
