// The BattleTech Compendium (FASA 1640, Corrected Second Printing 1990), declared as the differences from the Third Edition (plan
// compendium-1990, task 1). The book gathers the rules of BattleTech, CityTech and AeroTech in one volume: 'Mechs of 10 to 100 tons in
// two technology bases, the Clan table and the advanced equipment of its pp. 117-122, and one procedure for play and construction. It
// prints no Battle Value, no level and no introduction date. Nothing here quotes the book; every page is a printed page read against the
// page images (edition-compendium-1990-audit.md sections 3, 5, 7 and 9).
import { PARTS_IN_EDITION } from "./chassis";
import { COMPENDIUM_1990_COST } from "./cost-master-rules";
import type { EditionDiff } from "./edition-diff";
import type { EditionLamMode } from "./master-rules";
import type { SheetHeat } from "./sheet";
import { COMPENDIUM_1990_UNITS } from "./compendium-1990-units";
import { unitListing } from "./master-rules-units";

const BOOK = "The BattleTech Compendium";

/** Rows of the Inner Sphere Weapons and Equipment Table, p. 116. Every figure equals the 1998 catalog row's (audit s. 5). */
const IS_ROWS = [
  // The standard weapons: lasers, PPC, flamer, autocannon, machine gun, missiles.
  "flamer-is", "large-laser-is", "medium-laser-is", "small-laser-is", "ppc-is",
  "ac-2-is", "ac-5-is", "ac-10-is", "ac-20-is", "machine-gun-is",
  "lrm-5-is", "lrm-10-is", "lrm-15-is", "lrm-20-is", "srm-2-is", "srm-4-is", "srm-6-is", "vehicle-flamer-is",
  // The advanced equipment: extended-range, pulse, Gauss, LB-X, Ultra, Streak, Narc, artillery, probes, C3 and the rest (pp. 116-122).
  "er-large-laser-is", "er-ppc-is", "large-pulse-laser-is", "medium-pulse-laser-is", "small-pulse-laser-is",
  "ams-is", "gauss-rifle-is", "lb-10-x-ac-is", "ultra-ac-5-is", "narc-missile-beacon-is", "streak-srm-2-is",
  "arrow-iv-is", "tag-is", "long-tom-artillery-is", "sniper-artillery-is", "thumper-artillery-is",
  "artemis-iv-is", "beagle-active-probe-is", "case-is", "c3-computer-master-is", "c3-computer-slave-is",
  "double-heat-sink-is", "guardian-ecm-suite-is", "masc-is",
] as const;
/** Rows of the Clan Weapons and Equipment Table, p. 115: the standard weapons in their Clan form and the Clan advanced equipment. */
const CLAN_ROWS = [
  "er-large-laser-clan", "er-medium-laser-clan", "er-small-laser-clan", "flamer-clan", "er-ppc-clan",
  "large-pulse-laser-clan", "medium-pulse-laser-clan", "small-pulse-laser-clan", "vehicle-flamer-clan",
  "ams-clan", "gauss-rifle-clan", "lb-2-x-ac-clan", "lb-5-x-ac-clan", "lb-10-x-ac-clan", "lb-20-x-ac-clan",
  "machine-gun-clan", "ultra-ac-2-clan", "ultra-ac-5-clan", "ultra-ac-10-clan", "ultra-ac-20-clan",
  "lrm-5-clan", "lrm-10-clan", "lrm-15-clan", "lrm-20-clan", "narc-missile-beacon-clan",
  "srm-2-clan", "srm-4-clan", "srm-6-clan", "streak-srm-2-clan", "streak-srm-4-clan", "streak-srm-6-clan",
  "arrow-iv-clan", "tag-clan", "long-tom-artillery-clan", "sniper-artillery-clan", "thumper-artillery-clan",
  "active-probe-clan", "a-pods-clan", "artemis-iv-clan", "case-clan", "double-heat-sink-clan",
  "ecm-suite-clan", "masc-clan", "targeting-computer-clan",
] as const;
/** The bins the two tables give each weapon with an Ammo Per Ton figure (pp. 115-116). */
const IS_AMMO = [
  "ammo-ac-2-is", "ammo-ac-5-is", "ammo-ac-10-is", "ammo-ac-20-is",
  "ammo-machine-gun-is", "ammo-machine-gun-half-is",
  "ammo-lrm-5-is", "ammo-lrm-10-is", "ammo-lrm-15-is", "ammo-lrm-20-is",
  "ammo-srm-2-is", "ammo-srm-4-is", "ammo-srm-6-is", "ammo-vehicle-flamer-is",
  "ammo-ams-is", "ammo-gauss-rifle-is", "ammo-lb-10-x-is", "ammo-lb-10-x-cluster-is",
  "ammo-ultra-ac-5-is", "ammo-streak-srm-2-is", "ammo-narc-missile-beacon-is",
  "ammo-arrow-iv-is", "ammo-long-tom-artillery-is", "ammo-sniper-artillery-is", "ammo-thumper-artillery-is",
] as const;
const CLAN_AMMO = [
  "ammo-ams-clan", "ammo-vehicle-flamer-clan", "ammo-gauss-rifle-clan",
  "ammo-lb-2-x-clan", "ammo-lb-2-x-cluster-clan", "ammo-lb-5-x-clan", "ammo-lb-5-x-cluster-clan",
  "ammo-lb-10-x-clan", "ammo-lb-10-x-cluster-clan", "ammo-lb-20-x-clan", "ammo-lb-20-x-cluster-clan",
  "ammo-machine-gun-clan", "ammo-machine-gun-half-clan",
  "ammo-ultra-ac-2-clan", "ammo-ultra-ac-5-clan", "ammo-ultra-ac-10-clan", "ammo-ultra-ac-20-clan",
  "ammo-lrm-5-clan", "ammo-lrm-10-clan", "ammo-lrm-15-clan", "ammo-lrm-20-clan",
  "ammo-narc-missile-beacon-clan", "ammo-srm-2-clan", "ammo-srm-4-clan", "ammo-srm-6-clan",
  "ammo-streak-srm-2-clan", "ammo-streak-srm-4-clan", "ammo-streak-srm-6-clan",
  "ammo-arrow-iv-clan", "ammo-long-tom-artillery-clan", "ammo-sniper-artillery-clan", "ammo-thumper-artillery-clan",
] as const;

const rowsAt = (page: number, ids: readonly string[]): (readonly [string, number])[] => ids.map((id) => [id, page] as const);

/** The book's page for each finding (design 2.4): the construction procedure pp. 111-113, and the rear mounts of p. 23. */
const CHECK_PAGES = {
  weight: 111,
  engine: 111,
  "engine-rating": 111,
  "unit-type": 111,
  configuration: 111,
  "heat-sinks": 112,
  jump: 112,
  "placement-jump": 112,
  "minimum-ammo": 112,
  ammunition: 112,
  armor: 113,
  slots: 113,
  split: 113,
  // The torso, head, arm and leg may fire rearward (p. 23); the body is chosen with the technology base (p. 111).
  "placement-rear": 23,
  "tech-base": 111,
  // Artemis IV's all-launchers rule (p. 118), CASE (pp. 118-119), MASC with TSM (p. 120) and TSM's six slots (p. 122).
  artemis: 118,
  "placement-case": 118,
  myomer: 120,
  "placement-tsm": 122,
  // The OmniMech's pod rules (pp. 122-123): what a pod may not hold, the actuators of an arm that carries a heavy weapon, and the Clan-only
  // choice at the technology-base step (p. 111).
  "omni-unit-type": 111,
  "omni-pod-forbidden": 123,
  "omni-arm-actuators": 123,
  "omni-overweight": 122,
  "omni-pod-space": 122,
  // The Land-Air 'Mech (p. 105) and its conversion equipment's cost (p. 128).
  lam: 105,
} as const;

/** The heat scale its record sheet prints (p. 140) and its text explains (p. 35, read on the page images): boxes 00 to 30 with no Overflow box
 * above the top, each level that has an effect in the sheet's own wording. The thresholds equal every edition's table (audit s. 8). Level 8 takes the
 * text's "+1" (p. 35): the sheet prints "-1" there, a print slip, since heat never helps a shot. */
const HEAT: SheetHeat = {
  cite: { book: BOOK, page: 140 },
  top: 30,
  overflow: false,
  rows: [
    { level: 30, effect: "Shutdown" },
    { level: 28, effect: "Ammo Explosion, avoid on 8+" },
    { level: 26, effect: "Shutdown, avoid on 10+" },
    { level: 25, effect: "-5 Movement Points" },
    { level: 24, effect: "+4 Modifier to Fire" },
    { level: 23, effect: "Ammo Explosion, avoid on 6+" },
    { level: 22, effect: "Shutdown, avoid on 8+" },
    { level: 20, effect: "-4 Movement Points" },
    { level: 19, effect: "Ammo Explosion, avoid on 4+" },
    { level: 18, effect: "Shutdown, avoid on 6+" },
    { level: 17, effect: "+3 Modifier to Fire" },
    { level: 15, effect: "-3 Movement Points" },
    { level: 14, effect: "Shutdown, avoid on 4+" },
    { level: 13, effect: "+2 Modifier to fire" },
    { level: 10, effect: "-2 Movement Points" },
    { level: 8, effect: "+1 Modifier to Fire" },
    { level: 5, effect: "-1 Movement Points" },
  ],
};

/** The book's page for each vehicle finding (audit s. 4.2, pp. 123-125): the Vehicle Table is p. 124 and the ten steps run pp. 123-125. The audit
 * prints no separate page for each step, so each finding cites the step's page within that range; the Fusion Engines Table is p. 114 and the
 * ammunition rule the book carries to vehicles is the 'Mech's, p. 112. */
const VEHICLE_PAGES = {
  type: 124,
  "type-vtol-turret": 124,
  weight: 123,
  equipment: 124,
  "equipment-ammo": 112,
  "equipment-place": 124,
  engine: 123,
  "engine-table": 114,
  armor: 124,
  heat: 124,
  turret: 124,
  "minimum-ammo": 112,
  artemis: 118,
} as const;

/** The Land-Air 'Mech's modes and the figures the book prints for them (pp. 104-105), read on the page images of the Corrected Second Printing
 * and kept in our own words. Play text: the tool builds the conversion equipment and its cost (p. 128), not a mode switch, so no rule reads these. */
const LAM_MODES: EditionLamMode[] = [
  {
    mode: "BattleMech",
    figures: [["movement and combat", "as an ordinary BattleMech's"]],
    page: 104,
  },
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

export const COMPENDIUM_1990: EditionDiff = {
  edition: "compendium-1990",
  base: "third-edition",
  name: BOOK,
  book: BOOK,
  printing: "FASA 1640, Corrected Second Printing, 1990",
  // No Battle Value, Combat Value or other balance figure of any kind (audit s. 7): no label and no stand-in.
  noBattleValue: true,
  // The book shares no page numbering with the Third Edition, so nothing is mapped page for page: every page is given by path, and its
  // own word for the standard level (which it does not print) is not cited from the base's.
  pages: {
    map: {},
    byPath: {
      constructionPage: 111,
      "typePages.mech": 111,
      "typePages.omnimech": 122,
      "typePages.vehicle": 123,
      // The OmniMech chapter (pp. 122-123), and the technology-base step that ties it to Clan technology (p. 111).
      "omni.page": 122,
      "omni.techBasePage": 111,
      "artemis.page": 118,
      "unlistedWhy.targeting-computer.page": 121,
      "unlistedWhy.a-pods.page": 117,
      // The vehicle rules (pp. 123-125): its ammunition and heat sink rules, the items a vehicle may not carry, and each check's own page.
      "vehicle.ammoLot.page": 112,
      "vehicle.heatSinkField.page": 123,
      "vehicle.mechOnly.0.page": 112,
      "vehicle.mechOnly.1.page": 117,
      "vehicle.mechOnly.2.page": 119,
      "vehicle.mechOnly.3.page": 31,
      "vehicle.mechOnly.4.page": 120,
      "vehicle.mechOnly.5.page": 122,
      ...Object.fromEntries(Object.entries(VEHICLE_PAGES).map(([key, page]) => [`vehicle.checkPages.${key}`, page])),
      // The cost tables' pages are this book's own (pp. 128-131), not carried over from the base's, which prints none.
      cost: "own",
      // The fixed units' pages are this book's own (pp. 44-48, 144-145), not carried over from the base's, which has no units at all.
      units: "own",
      // The Land-Air 'Mech's own page (p. 105), the page that prices its conversion equipment (p. 128), and the pages of its modes (pp. 104-105).
      "lam.page": 105,
      "lam.costPage": 128,
      "lam.modes.0.page": 104,
      "lam.modes.1.page": 104,
      "lam.modes.2.page": 105,
      "lam.modes.3.page": 104,
      "tonnage.page": 111,
      "underweight.page": 111,
      "minimumAmmo.page": 112,
      "munitionFills.0.page": 117,
      ...Object.fromEntries(Object.entries(CHECK_PAGES).map(([key, page]) => [`checkPages.${key}`, page])),
    },
  },
  // The two tables of pp. 115-116, the bins they give, and the four construction items the book gives outside its tables: the single
  // heat sink and jump jet (p. 112), triple-strength myomer (p. 122) and the hatchet (p. 31). Its special munitions are the text's (s. 5).
  equipment: {
    only: [],
    plus: [
      ...rowsAt(116, [...IS_ROWS, ...IS_AMMO]),
      ...rowsAt(115, [...CLAN_ROWS, ...CLAN_AMMO]),
      // Its construction items, which its tables do not hold: the single heat sink and jump jet for both bases (p. 112), triple-strength
      // myomer's rules (p. 122) and the hatchet (pp. 31, 128).
      ...rowsAt(112, ["heat-sink-is", "heat-sink-clan", "jump-jet-is", "jump-jet-clan"]),
      ...rowsAt(122, ["tsm-is"]),
      ...rowsAt(31, ["hatchet-is"]),
      // The special rounds the book's rules chapter describes: Inferno (p. 60), Swarm and Thunder (p. 121), the Artemis- and Narc-capable
      // rounds (pp. 118, 120), and the Arrow IV homing round and the Clan FASCAM round (p. 117).
      ...rowsAt(60, ["ammo-inferno-is", "ammo-inferno-clan"]),
      ...rowsAt(121, ["ammo-swarm-is", "ammo-swarm-clan", "ammo-thunder-is", "ammo-thunder-clan"]),
      ...rowsAt(118, ["ammo-artemis-capable-is", "ammo-artemis-capable-clan"]),
      ...rowsAt(120, ["ammo-narc-capable-is", "ammo-narc-capable-clan"]),
      ...rowsAt(117, ["ammo-arrow-iv-homing-is", "ammo-arrow-iv-homing-clan", "ammo-thunder-fascam-artillery-clan"]),
    ],
  },
  // The construction chapter's parts: the standard and XL engines (pp. 111, 122), gyro and cockpit, standard and endo steel structure
  // (pp. 112, 119), standard and ferro-fibrous armor (p. 119), single and double heat sinks (pp. 112, 119), standard, MASC and
  // triple-strength myomer (pp. 120, 122), and the biped and four-legged bodies (pp. 111, 56). It has no Light or compact engine.
  parts: {
    only: [],
    // Its fixed units are parts of its list too (unitListing): the fifteen platoon types of p. 44 and its one BattleArmor point.
    plus: [...(PARTS_IN_EDITION["compendium-1990"] ?? []), ...unitListing(COMPENDIUM_1990_UNITS)],
  },
  // The book builds the BattleMech, the Clan OmniMech, the Land-Air 'Mech and the seven vehicles (pp. 105, 111, 122-125), and lists infantry
  // and battle armor as fixed entries (pp. 44-46). The base builds the BattleMech alone, so `only` keeps it and every other family is new.
  unitTypes: { only: ["mech"] },
  // The base book builds the BattleMech alone, so every family this one adds is named as new to it.
  newUnitTypes: [
    { id: "omnimech", name: "OmniMech" },
    { id: "vehicle", name: "Vehicle" },
    { id: "infantry", name: "Infantry" },
    { id: "battlearmor", name: "Battle armor" },
  ],
  // Two technology bases and no third: Inner Sphere and Clan (pp. 111, 123, 125, 126).
  techBases: ["inner-sphere", "clan"],
  // The book prints no level word at all, so the ladder's first rung is the app's own name rather than a borrowed level.
  ruleset: { levels: ["standard", "licensed-noncanon", "fan-made", "unlimited"], levelLabels: { standard: "Standard" } },
  rules: {
    // Nothing is tested for a level: the book marks none (audit s. 9).
    levels: false,
    // 10 to 100 tons in 5-ton steps (p. 111); the total "may not exceed" the tonnage and nothing is said of falling short, so unused
    // tonnage is a note (p. 111).
    tonnage: { min: 10, max: 100, step: 5, page: 111 },
    underweight: { level: "note", page: 111 },
    // The Clan Arrow IV's FASCAM round fills an Arrow IV bin (p. 117); the book prints no other special round's fill.
    munitionFills: [{ ammo: ["ammo-thunder-fascam-artillery"], fills: ["arrow-iv"], page: 117 }],
    // The OmniMech body and pods (pp. 122-123), and the Clan-only choice at the technology-base step (p. 111); the vehicle steps start p. 123.
    typePages: { omnimech: 122, vehicle: 123 },
    omni: { page: 122, alternateRequired: false, techBases: ["clan"], techBasePage: 111 },
    // The Land-Air 'Mech (p. 105): 10 percent of the tonnage rounded up to the half ton, at most 55 tons, no OmniMech, and nothing else added to
    // the BattleMech rules (no jump-jet minimum, no equipment or slot list); the conversion costs 75 percent of the weapons and structure (p. 128).
    // Its three modes (pp. 104-105) are play text the tool does not model: `modes` keeps their figures, and only the conversion equipment and
    // its cost are built.
    lam: { page: 105, costPage: 128, maxTons: 55, conversionPercent: 10, rounding: "half-ton", costFactor: 0.75, plain: true, modes: LAM_MODES },
    // Artemis IV is all or none for each class of launcher; the book's own page prints no head-serves-center-torso exception (p. 118).
    artemis: { perClass: true, headServesCenterTorso: false, page: 118 },
    // An arm may fire to the rear (p. 23), where the standard rule keeps the arm's own arc.
    rearArms: true,
    // The AC/20-type, the Arrow IV and the three artillery pieces may split; no other row may (p. 113). The catalog's own `splittable` rows are
    // read against the book rather than trusted.
    splitOnly: ["ac-20", "lb-20-x-ac", "ultra-ac-20", "arrow-iv", "long-tom-artillery", "sniper-artillery", "thumper-artillery"],
    // A targeting computer is Clan technology only (p. 121) and A-pods are Clan only (p. 117): the Inner Sphere rows are not in the book.
    unlistedWhy: {
      "targeting-computer": { why: "Clan technology only", page: 121 },
      "a-pods": { why: "Clan technology only", page: 117 },
    },
    // The Vehicle Table and its ten steps (pp. 123-125), whose figures equal the yardstick's: seven motive types (no WiGE), ICE and fusion with the
    // standard and both XL engines and no Light one, standard and ferro-fibrous armor, the vehicle flamer counted ballistic, a turret a tenth of its
    // weapons, ammunition by the ton (p. 112), and no item limit and no total armor cap (audit s. 4.2). The book has no OmniVehicle rules.
    vehicle: {
      motives: ["tracked", "wheeled", "hover", "hydrofoil", "naval", "submarine", "vtol"],
      engines: ["ice", "standard", "xl", "xl-clan"],
      armor: ["standard", "ferro-fibrous", "ferro-fibrous-clan"],
      engineShare: { xl: 0.5, "xl-clan": 0.5 },
      // Power amplifiers round up to a whole ton, one for each 10 tons of energy weapons (p. 124).
      amplifierStep: 1,
      armorCap: false,
      itemLimit: false,
      ballistic: ["vehicle-flamer"],
      turretCounts: "weapons",
      ammoItems: "per-class",
      ammoLot: { tons: 1, machineGunTons: 0.5, page: 112 },
      // The items the book gives a BattleMech alone: jump jets (p. 112), A-pods (p. 117), double sinks (p. 119), the hatchet (p. 31), MASC (p. 120)
      // and triple-strength myomer (p. 122). It prints no sword.
      mechOnly: [
        { what: "jump jets", stems: ["jump-jet"], page: 112 },
        { what: "A-pods", stems: ["a-pods"], page: 117 },
        { what: "double heat sinks", stems: ["double-heat-sink"], page: 119 },
        { what: "the hatchet", stems: ["hatchet"], page: 31 },
        { what: "MASC", stems: ["masc"], page: 120 },
        { what: "triple-strength myomer", stems: ["tsm"], page: 122 },
      ],
      heatSinkField: { stems: ["heat-sink"], page: 123 },
      checkPages: VEHICLE_PAGES,
      // The book dates nothing and names no rules level for a vehicle, and has no OmniVehicle rules.
      checksOff: ["time", "omni"],
    },
    // The checks the book has no rules for: no level, no era, no stealth or patchwork, no superheavy or primitive 'Mech, no quadvee or
    // FrankenMech, no AES, UMU or shields, no automatic Clan CASE (its CASE is an item, pp. 118-119), and no pairing. Its Land-Air 'Mech has
    // rules of its own (p. 105), so that check is on.
    checksOff: ["era", "level", "shields", "superheavy", "primitive", "quadvee", "patchwork", "frankenmech", "stealth", "aes", "umu", "clan-case", "pairing"],
    // A ton of ammunition for each launcher or ballistic class, half a ton for a machine gun (pp. 112-113).
    minimumAmmo: { tons: 1, machineGunTons: 0.5, page: 112 },
    // Infantry and battle armor are the book's fixed entries, not built (pp. 44-48): fifteen platoon types, its one BattleArmor point (given to both
    // technology bases, p. 46), the damage and to-hit tables of pp. 45 and 144, the anti-'Mech tables of pp. 47-48 and the cargo space of p. 44.
    units: COMPENDIUM_1990_UNITS,
    // The sheet's heat scale runs 00 to 30 with no box above it (p. 140), in its own wording.
    heat: HEAT,
    // The sheet prints no technology base box and no year (audit s. 8), and it does print a Pod Space line, which the book's OmniMechs fill.
    sheetTechBase: false,
    sheetPodSpace: true,
    // The Fusion Engines Table prints a manufacturer beside every rating (p. 114), a column like the Third Edition's, with the same makers
    // (audit s. 3), so the base's table is carried.
    // The book's own cost tables (pp. 128-131): its BattleMech table, its vehicle and infantry tables and its price list, borrowing no other book's.
    cost: COMPENDIUM_1990_COST,
    // The page of each finding, on this book's own pages (design 2.4).
    checkPages: CHECK_PAGES,
  },
  // The base's material this book does not have: its ready-made sheets (fourteen, of the Third Edition) and its borrowed price note.
  drop: ["readyMade", "costBorrowed"],
};
