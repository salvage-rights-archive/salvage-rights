// BattleTech Compendium: The Rules of Warfare (FASA 1691, third printing September 1995), with CityTech, Second Edition (FASA 1608,
// 1994) as the source of twelve ready-made units, declared as the differences from Master Rules (1998) (plan rules-of-warfare, task 1).
// The book prints two Weapons and Equipment Tables (pp. 104-106) of ninety rows, a construction chapter of pp. 99-109, and no Battle
// Value of any kind. Nothing here quotes the book; every page is a printed page read against the page images (rules-of-warfare-audit-A.md
// sections 5 and 7, -B.md sections 2 and 5, -C.md).
import { PARTS_IN_EDITION } from "./chassis";
import { unitListing } from "./master-rules-units";
import type { EditionUnits, PlatoonEntry, PlatoonWeapon, SuitOption } from "./master-rules-units";
import { RULES_OF_WARFARE_COST } from "./cost-master-rules";
import { RULES_OF_WARFARE_READY_MADE_LIST } from "./rules-of-warfare-ready-made";
import type { EditionDiff } from "./edition-diff";
import { MASTER_RULES_REVISED_LIST, MASTER_RULES_REVISED_VEHICLE_LIST } from "./equipment/master-rules";
import { ENGINE_MAKERS } from "./sheet";
import type { SheetHeat } from "./sheet";
import { BATTLETECHNOLOGY_UNDERWATER } from "./battletechnology-underwater";
import { BATTLETECHNOLOGY_0101, BATTLETECHNOLOGY_1990_ITEMS, BATTLETECHNOLOGY_1991_ITEMS, BATTLETECHNOLOGY_MECH_ITEMS, BATTLETECHNOLOGY_TORPEDOES, BATTLETECHNOLOGY_VEHICLE_ITEMS, BATTLETECHNOLOGY_VEHICLE_JETS } from "./battletechnology-books";
import { OTHER_MAGAZINE_ITEMS, STARDATE_ITEMS, STARDATE_PARTS } from "./other-magazines-books";
import { battletechnologyNewItemsFor } from "./battletechnology-16-21";

/** The table rows the book does not print: 17 Inner Sphere and 9 Clan (audit A 5.1 and 5.2, audit B 2). Every other 1998 row is one of its 90. */
const ROWS_REMOVED = [
  "er-medium-laser-is", "er-small-laser-is", "light-gauss-rifle-is", "lb-2-x-ac-is", "lb-5-x-ac-is", "lb-20-x-ac-is",
  "ultra-ac-2-is", "ultra-ac-10-is", "ultra-ac-20-is", "mrm-10-is", "mrm-20-is", "mrm-30-is", "mrm-40-is",
  "streak-srm-4-is", "streak-srm-6-is", "a-pods-is", "sword-is",
  "er-micro-laser-clan", "heavy-large-laser-clan", "heavy-medium-laser-clan", "heavy-small-laser-clan",
  "micro-pulse-laser-clan", "heavy-machine-gun-clan", "light-machine-gun-clan", "light-active-probe-clan", "light-tag-clan",
] as const;
/** The standard ammunition of those rows: the book prints no bin without the weapon it feeds (design 2.2). */
const AMMO_REMOVED = [
  "ammo-light-gauss-rifle-is",
  "ammo-lb-2-x-is", "ammo-lb-2-x-cluster-is", "ammo-lb-5-x-is", "ammo-lb-5-x-cluster-is", "ammo-lb-20-x-is", "ammo-lb-20-x-cluster-is",
  "ammo-ultra-ac-2-is", "ammo-ultra-ac-10-is", "ammo-ultra-ac-20-is",
  "ammo-mrm-10-is", "ammo-mrm-20-is", "ammo-mrm-30-is", "ammo-mrm-40-is",
  "ammo-streak-srm-4-is", "ammo-streak-srm-6-is",
  "ammo-heavy-machine-gun-clan", "ammo-heavy-machine-gun-half-clan", "ammo-light-machine-gun-clan", "ammo-light-machine-gun-half-clan",
] as const;
/** The munitions the book has no text for (audit B D9, D15): Flare, Fragmentation, Incendiary, Semiguided, Swarm-I (both bases) and the explosive pods. */
const MUNITIONS_REMOVED = [
  "ammo-flare-lrm-is", "ammo-flare-lrm-clan", "ammo-fragmentation-is", "ammo-fragmentation-clan",
  "ammo-incendiary-lrm-is", "ammo-incendiary-lrm-clan", "ammo-semi-guided-is", "ammo-swarm-i-is", "ammo-swarm-i-clan",
  "ammo-narc-explosive-is", "ammo-narc-explosive-clan",
] as const;
/** The single-shot launchers the book does not name: the MRMs and the Narc beacon (audit B D8). The LRM and SRM ones stay (p. 120, rulings 7 and 26). */
const ONESHOT_REMOVED = ["mrm-10-os-is", "mrm-20-os-is", "mrm-30-os-is", "mrm-40-os-is", "narc-missile-beacon-os-is", "narc-missile-beacon-os-clan"] as const;

/**
 * The page the book prints each entry on, where its table's page would be wrong: its missile munitions (Inferno pp. 117-118, Swarm p. 120,
 * Thunder p. 121), the Artemis- and Narc-capable rounds (pp. 113, 119), the cluster rounds (p. 118), the homing and FASCAM Arrow IV rounds
 * (p. 113), the jump jets (p. 101), cargo (p. 115), and the single-shot launchers (p. 120).
 */
const TEXT_PAGES: Readonly<Record<string, number>> = {
  "ammo-inferno-is": 117, "ammo-inferno-clan": 117,
  "ammo-swarm-is": 120, "ammo-swarm-clan": 120,
  "ammo-thunder-is": 121, "ammo-thunder-clan": 121,
  "ammo-thunder-fascam-artillery-clan": 113,
  "ammo-artemis-capable-is": 113, "ammo-artemis-capable-clan": 113,
  "ammo-narc-capable-is": 119, "ammo-narc-capable-clan": 119,
  "ammo-lb-10-x-cluster-is": 118,
  "ammo-lb-2-x-cluster-clan": 118, "ammo-lb-5-x-cluster-clan": 118, "ammo-lb-10-x-cluster-clan": 118, "ammo-lb-20-x-cluster-clan": 118,
  "ammo-arrow-iv-homing-is": 113, "ammo-arrow-iv-homing-clan": 113,
  "jump-jet-is": 101, "jump-jet-clan": 101,
  "cargo-standard-is": 115, "cargo-standard-clan": 115,
};

/** The heat scale its record sheets print (pp. 153-154) and the text explains (pp. 53-55): boxes 00 to 30 with no Overflow box above the top, and
 * its own wording for each level that has an effect (audit C s.7). The thresholds equal the 1998 book's; the wording and the absent Overflow
 * box are this book's. */
const HEAT: SheetHeat = {
  cite: { book: "BattleTech Compendium: The Rules of Warfare", page: 53 },
  top: 30,
  overflow: false,
  rows: [
    { level: 30, effect: "Shutdown" },
    { level: 28, effect: "Ammo Explosion avoid 8+" },
    { level: 26, effect: "Shutdown avoid 10+" },
    { level: 25, effect: "-5 Movement Points" },
    { level: 24, effect: "+4 Modifier to Fire" },
    { level: 23, effect: "Ammo Explosion avoid 6+" },
    { level: 22, effect: "Shutdown avoid 8+" },
    { level: 20, effect: "-4 Movement Points" },
    { level: 19, effect: "Ammo Explosion avoid 4+" },
    { level: 18, effect: "Shutdown avoid 6+" },
    { level: 17, effect: "+3 Modifier to Fire" },
    { level: 15, effect: "-3 Movement Points" },
    { level: 14, effect: "Shutdown avoid 4+" },
    { level: 13, effect: "+2 Modifier to fire" },
    { level: 10, effect: "-2 Movement Points" },
    { level: 8, effect: "+1 Modifier to Fire" },
    { level: 5, effect: "-1 Movement Points" },
  ],
};

/** A row's page: its own text page where it has one, else the page its table starts on (the Clan table pp. 104-105, the Inner Sphere pp. 105-106). */
const pageOf = (id: string): number => TEXT_PAGES[id] ?? (/-os-(is|clan)$/.test(id) ? 120 : id.endsWith("-clan") ? 104 : 105);

/** Every row, bin and part of the 1998 list, on this book's page (the book's pages are its own and no base page is carried over). */
const BY_KEY: Readonly<Record<string, number>> = {
  ...Object.fromEntries([...MASTER_RULES_REVISED_LIST, ...MASTER_RULES_REVISED_VEHICLE_LIST].map(([id]) => [id, pageOf(id)])),
  ...Object.fromEntries(PARTS_IN_EDITION["rules-of-warfare"] ?? []),
};

/** The book's own page for each vehicle finding (the vehicle steps, pp. 107-109; audit A s.4, audit B s.6): the table and the type p. 108, the weight
 * and engine steps p. 107, the items, armor, sinks, turret and minimum ammunition p. 109, the XL engine table p. 122 and Artemis p. 113. No OmniVehicle
 * page: the book has none. */
const VEHICLE_PAGES = {
  type: 108,
  "type-vtol-turret": 108,
  weight: 107,
  equipment: 109,
  "equipment-ammo": 109,
  "equipment-place": 109,
  engine: 107,
  "engine-table": 122,
  armor: 109,
  heat: 109,
  turret: 109,
  "minimum-ammo": 109,
  artemis: 113,
} as const;

/** The fifteen platoon types of the Infantry Units Table (p. 66): three motives by five weapons, with the table's MP and one column of men (28
 * foot and motorized, 21 jump). The book prints no Clan column and no squads, so a Clan platoon has the same men as an Inner Sphere one and a
 * platoon is one unit (our reading of the one column, p. 66). */
const PLATOON_WEAPONS: readonly PlatoonWeapon[] = ["rifle", "machine-gun", "flamer", "laser", "srm"];
const rowPlatoon = (motive: PlatoonEntry["motive"], weapon: PlatoonWeapon): PlatoonEntry => {
  const slow = weapon === "laser" || weapon === "srm";
  const men = motive === "jump" ? 21 : 28;
  return {
    id: `${motive}-${weapon}`,
    motive,
    weapon,
    mp: motive === "foot" ? { ground: 1 } : motive === "motorized" ? { ground: slow ? 2 : 3 } : { ground: 1, jump: slow ? 2 : 3 },
    troopers: { "inner-sphere": men, clan: men },
    squads: { "inner-sphere": 1, clan: 1 },
  };
};

/** The anti-'Mech weapons every battle armor trooper may carry, one type for the whole unit (pp. 66, 69). */
const SUIT_WEAPONS: readonly SuitOption[] = [
  { id: "small-laser", name: "Small laser", weapons: [{ row: "small-laser-is" }] },
  { id: "flamer", name: "Flamer", weapons: [{ row: "flamer-is" }] },
  { id: "machine-gun", name: "Machine gun", weapons: [{ row: "machine-gun-is" }] },
];

/** The book builds neither family: infantry and battle armor are fixed entries, fifteen platoon types and two units (pp. 66-69, 123; audit A
 * s.1, audit C s.3.4). The rules text sends the player to the record sheets for the tables: the damage by the men left and the to-hit numbers
 * (Infantry Record Sheet, p. 158; the to-hit numbers also p. 67), and the battle armor attack and missile tables (p. 69 and the Battle Armor
 * Record Form, p. 157). The anti-'Mech rules themselves are pp. 75-77, which no audit has read, so no prone or immobile modifier is stored. */
const RULES_OF_WARFARE_UNITS: EditionUnits = {
  platoons: {
    entries: (["foot", "motorized", "jump"] as const).flatMap((motive) => PLATOON_WEAPONS.map((weapon) => rowPlatoon(motive, weapon))),
    unitsPage: 66,
    damage: {
      rifle: [5, 9, 13, 17, 21, 25, 28],
      "mg-flamer": [4, 8, 10, 13, 16, 19, 22, 25, 27, 28],
      "laser-srm": [3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23, 25, 27, 28],
    },
    range: {
      rifle: [-2, 0, 2, null, null, null, null],
      "machine-gun": [-2, 0, 2, 4, null, null, null],
      flamer: [-1, 0, 2, null, null, null, null],
      laser: [-2, 0, 2, 4, null, null, null],
      srm: [-1, 0, 0, 2, 2, 4, 4],
    },
    tablesPage: 158,
    damagePage: 158,
    rangePage: 67,
  },
  suits: {
    entries: [
      {
        id: "elemental",
        name: "Clan battle armor Point",
        techBase: "clan",
        troopers: 5,
        armor: 10,
        antiMech: true,
        pages: [66, 69],
        options: SUIT_WEAPONS.map((o) => ({ ...o, weapons: [{ row: "srm-2-clan", shots: 2 }, ...o.weapons] })),
        notes: [
          { text: "Every trooper carries an SRM-2 with four missiles, enough for two salvos of two, and the Point's one anti-'Mech weapon is the same for all five (p. 66).", page: 66 },
          { text: "The small laser is a standard Inner Sphere model, not an ER or pulse laser (p. 68).", page: 68 },
        ],
      },
      {
        id: "standard-is",
        name: "Inner Sphere battle suit unit",
        techBase: "inner-sphere",
        troopers: 5,
        armor: 9,
        antiMech: true,
        pages: [69],
        // The book prints the standard suit an "SRM" option and no launcher size (it bars only the heavy launchers, p. 69), so it is played as the SRM 2 of p. 66, in two-shot salvos: our reading, as in the 1998 book.
        options: [...SUIT_WEAPONS, { id: "srm", name: "SRM", weapons: [{ row: "srm-2-is", shots: 2 }] }],
        notes: [
          { text: "One anti-'Mech weapon a trooper and no heavy SRM launchers (p. 69).", page: 69 },
          { text: "A unit holds anywhere from one to five soldiers, not a fixed squad (p. 69): this record is the full five, and the price is the unit's, not a trooper's (owner ruling 34).", page: 69 },
        ],
      },
    ],
    // The Battle Armor Direct Fire Table and the Battle Armor Missiles Table (p. 69; the point 2 to 12 by one to five active troopers).
    attack: [[1, 1, 1, 1, 1], [1, 1, 1, 2, 2], [1, 1, 2, 2, 2], [1, 1, 2, 2, 3], [1, 1, 2, 2, 3], [1, 2, 2, 3, 3], [1, 2, 2, 3, 4], [1, 2, 3, 3, 4], [1, 2, 3, 4, 4], [1, 2, 3, 4, 5], [1, 2, 3, 4, 5]],
    missiles: [[1, 1, 2, 2, 3], [1, 2, 2, 3, 3], [1, 2, 3, 3, 4], [1, 2, 3, 4, 6], [1, 2, 4, 4, 6], [1, 3, 4, 5, 6], [2, 3, 4, 5, 6], [2, 3, 5, 6, 8], [2, 3, 5, 7, 8], [2, 4, 6, 8, 10], [2, 4, 6, 8, 10]],
    tablesPage: 69,
    lastPage: 69,
  },
  antiMech: {
    // The two record forms print the tables: the platoon's on the Infantry Record Sheet (p. 158), the suit's on the Battle Armor Record Form (p. 157).
    leg: { platoon: [[22, 4], [16, 7], [10, 10], [5, 12], [1, null]], suit: [[4, 4], [3, 7], [2, 10], [1, 12]] },
    swarm: { platoon: [[22, 7], [16, 10], [1, null]], suit: [[4, 7], [1, 10]] },
    swarmHits: ["HD", "CT (rear)", "RT (rear)", "RT", "RA", "CT", "LA", "LT", "LT (rear)", "CT (rear)", "HD"],
    pages: [158, 157],
  },
};

const CHECK_PAGES = {
  weight: 99,
  engine: 99,
  "engine-rating": 99,
  "tech-base": 99,
  "unit-type": 99,
  configuration: 99,
  "heat-sinks": 101,
  jump: 101,
  "placement-jump": 101,
  "minimum-ammo": 101,
  ammunition: 101,
  armor: 102,
  slots: 102,
  split: 102,
  artemis: 113,
  myomer: 119,
  "one-per-unit": 120,
  // The firing arcs (Combat, p. 33): the forward torso, legs and head fire forward, an arm fires into its own side arc, and the rear torso,
  // the rear of the legs and the head fire into the rear arc, so an arm weapon cannot be mounted to fire rearward.
  "placement-rear": 33,
  // The OmniMech rules (pp. 106-107): what a pod may not hold, the arm actuators an arm weapon costs, the pod space and a pod's jump jets.
  "omni-pod-forbidden": 107,
  "omni-arm-actuators": 107,
  "omni-pod-space": 106,
  "omni-overweight": 106,
  "placement-jump-omni": 106,
} as const;

/**
 * The base subtrees this book's diff takes over or leaves out. Each of the first seven is dropped so that the patch's own subtree replaces
 * it (a drop comes before the merge), and their pages are then given by `byPath`; the last five are the rules its later slices read (plan
 * tasks 3-9), which keep no page until the slice that reads them supplies one.
 */
const NOT_YET = [
  "underweight",
  "minimumAmmo",
  "munitionFills",
  "artemis",
  "bladePages",
  "onePerUnit",
  "checkPages",
  // Its own cost tables replace the 1998 book's: no Maximum Tech prices, and the suits it prints are two rows (the 1998 base has no ProtoMech table to drop).
  "cost.levelThree",
  "cost.units.suits",
  "levelThree",
  "vehicle",
  "units",
  "omni",
] as const;

export const RULES_OF_WARFARE: EditionDiff = {
  edition: "rules-of-warfare",
  base: "master-rules-1998",
  name: "BattleTech Compendium: The Rules of Warfare",
  book: "BattleTech Compendium: The Rules of Warfare",
  printing: "FASA 1691, third printing September 1995",
  // The book prints a Combat Value on its record sheet and no Battle Value of any kind; the value is typed, never worked out (design s.5).
  noBattleValue: true,
  // The book shares none of the 1998 book's page numbering (its construction chapter runs backwards in the PDF: audit A s.0), so every page
  // is given by key or by path and nothing is mapped page for page. Its words for Level Two (p. 7) are not cited from the base's.
  pages: {
    map: {},
    byKey: { ...BY_KEY, "levelText.standard": "absent" },
    byPath: {
      constructionPage: 99,
      "typePages.mech": 99,
      "typePages.omnimech": 106,
      // The key is added by the patch above and settled here, so the walk does not look for it in the (empty) page map.
      "typePages.vehicle": 107,
      // The one-page fighter system's own page (p. 70), and its classes' page, which no base book maps.
      "typePages.fighter": 70,
      "fighter.page": 70,
      // The ready-made units carry their own book and page in every row, so the walk leaves the list as it is.
      readyMade: "own",
      // The pages of the rules task 2 reads (design 2.5); a page record under a check the walk does not map cannot pass, which is why each is named here.
      "tonnage.page": 99,
      // Step 12 ("Complete the Record Sheet") is the page that sends the player to the sheet where the Combat Value and Cost lines are printed.
      "balance.page": 102,
      "underweight.page": 100,
      "minimumAmmo.page": 101,
      "munitionFills.0.page": 113,
      "artemis.page": 113,
      "bladePages.hatchet": 117,
      "onePerUnit.0.page": 120,
      "cost.tables.mech": 123,
      "cost.tables.infantry": 123,
      "cost.tables.vehicle": 124,
      "cost.pricePage": 124,
      "cost.units.page": 123,
      "omni.page": 106,
      "omni.techBasePage": 99,
      ...Object.fromEntries(Object.entries(CHECK_PAGES).map(([key, page]) => [`checkPages.${key}`, page])),
      // The vehicle rules' own pages (design 2.4), settled one by one so the walk does not look for them in the (empty) page map.
      "vehicle.ammoLot.page": 109,
      "vehicle.hoverEngine.page": 108,
      "vehicle.heatSinkField.page": 109,
      "vehicle.mechOnly.0.page": 101,
      "vehicle.mechOnly.1.page": 112,
      "vehicle.mechOnly.2.page": 117,
      "vehicle.mechOnly.3.page": 117,
      "vehicle.mechOnly.4.page": 119,
      "vehicle.mechOnly.5.page": 121,
      ...Object.fromEntries(Object.entries(VEHICLE_PAGES).map(([key, page]) => [`vehicle.checkPages.${key}`, page])),
      // The fixed units' pages are printed on its own pages (pp. 66-69, 123, 157-158), not carried over from the base's: the walk leaves them as they are.
      units: "own",
    },
  },
  // The Falcon's Light Laser (BattleTechnology issue 0101, p. 41): canon in the books printed in or after 1987, apocryphal in the later ones (data/apocryphal.ts).
  equipment: { minus: [...ROWS_REMOVED, ...AMMO_REMOVED, ...MUNITIONS_REMOVED, ...ONESHOT_REMOVED], plus: [["light-laser-is", 41, BATTLETECHNOLOGY_0101], ...BATTLETECHNOLOGY_VEHICLE_ITEMS, ...BATTLETECHNOLOGY_MECH_ITEMS, ...BATTLETECHNOLOGY_1990_ITEMS, ...BATTLETECHNOLOGY_1991_ITEMS, ...battletechnologyNewItemsFor(1995), ...OTHER_MAGAZINE_ITEMS, ...STARDATE_ITEMS, BATTLETECHNOLOGY_VEHICLE_JETS, ...BATTLETECHNOLOGY_TORPEDOES, ...BATTLETECHNOLOGY_UNDERWATER] },
  // Its construction chapter prints these twenty parts and no other (design 2.3): the Light engine, stealth armor and ProtoMech parts the
  // 1998 book already lacks stay out. Its fixed units are parts of its list too (unitListing): two battle armor units, not the 1998 book's
  // twenty suits, and the fifteen platoon types on p. 66.
  parts: { only: [], plus: [...(PARTS_IN_EDITION["rules-of-warfare"] ?? []), ...STARDATE_PARTS, ...unitListing(RULES_OF_WARFARE_UNITS)] },
  // It builds BattleMechs, OmniMechs, vehicles, infantry and battle armor; the 'Mech and the Clan OmniMech are built (plan tasks 2-3), the
  // vehicles (task 6) and the two fixed families (task 7) follow.
  unitTypes: { only: ["mech", "omnimech", "vehicle", "infantry", "battlearmor"] },
  // Its own one-page fighter system (p. 70), a family no other book of ours builds: the later books build fighters by full rules or not at all,
  // so the walk offers this type at Licensed non-canon with this book's page (owner ruling 12).
  newUnitTypes: [{ id: "fighter", name: "Fighter (simplified)" }],
  // Level Two, then the switches above it: the book says all its rules are Level Two and marks no item with a level (p. 7, ruling 11).
  ruleset: { levels: ["standard", "licensed-noncanon", "fan-made", "unlimited"], levelLabels: { standard: "Level Two" } },
  rules: {
    // Nothing is tested for a level: the book names Level Two once for the whole book (p. 7), as the Fourth Edition does.
    levels: false,
    // The vehicle construction chapter starts at p. 107 (the Vehicle Table is p. 108); the 'Mech's own page is set by path above.
    typePages: { vehicle: 107, fighter: 70 },
    // Each base keeps to its own table (p. 99, two tables pp. 104-106).
    starLeagueLending: false,
    // Ferro-fibrous armor rounds to the nearest point, a half down (p. 116); at half-ton lots no total lands on a half point (design 2.1).
    armorRounding: "nearest",
    // The construction chapter's step 1 prints the tonnage: 10 to 100 tons in 5-ton steps, the structure table holding the 10 and 15 rows (p. 99).
    tonnage: { min: 10, max: 100, step: 5, page: 99 },
    // The book prints a Combat Value on its record sheets and no Battle Value anywhere: the value is typed and never worked out (design s.5).
    balance: { kind: "combat-value", page: 102 },
    // Its own heat scale: boxes to 30, no Overflow box (pp. 53-55 and the sheets, audit C s.7).
    heat: HEAT,
    // The book says the total "may not exceed" the tonnage and nothing of falling short (p. 100, rulings 30 and 32).
    underweight: { level: "note", page: 100 },
    // A ton of ammunition for each launcher or ballistic class, half a ton for a machine gun, none for a one-shot launcher (p. 101).
    minimumAmmo: { tons: 1, machineGunTons: 0.5, page: 101 },
    // The one special round the book prints: the Clan Arrow IV's FASCAM round (p. 113, audit B D5). Every other special round of the
    // 1998 book is absent, so its fill is not carried.
    munitionFills: [{ ammo: ["ammo-thunder-fascam-artillery"], fills: ["arrow-iv"], page: 113 }],
    // Artemis IV is all-or-none by launcher class, and a head Artemis may serve a centre torso launcher (pp. 113-114, audit B D3).
    artemis: { perClass: true, headServesCenterTorso: true, page: 113 },
    // The split list (p. 102) names the Long Tom beside the AC/20-type, Arrow IV, Thumper and Sniper; the 1998 list does not.
    splitExtra: ["long-tom-artillery"],
    // A hatchet needs the hand actuator, takes a ton per 15 tons of the 'Mech and is Inner Sphere only; the book has no sword (p. 117).
    bladeNeeds: "hand",
    bladePages: { hatchet: 117 },
    // One TAG to a unit (p. 120); the book prints no such sentence for the ECM suite or the targeting computer (audit B D6, D13).
    onePerUnit: [{ what: "TAG", stems: ["tag"], page: 120 }],
    // The book's own page for each finding (design 2.5).
    checkPages: CHECK_PAGES,
    // The Omni choice sits in the sentence about Clan technology (p. 99), and "Outfitting an OmniMech" is pp. 106-107; the readout asks for a
    // Primary alone (CT s.14.2).
    omni: { page: 106, alternateRequired: false, techBases: ["clan"], techBasePage: 99 },
    // Its own cost tables (pp. 123-124), equal to the 1998 book's rows: the pages, the two battle armor rows and the two rounds it prints no price for (audit C s.3).
    cost: RULES_OF_WARFARE_COST,
    // Vehicles from the Vehicle Table (p. 108) and its steps (pp. 107-109), whose figures equal the 1998 book's: seven motive types (no WiGE), ICE
    // and fusion with the standard and both XL engines and no Light one (p. 122), standard and ferro-fibrous armor (ferro: IS 2 items, Clan 1, p. 116),
    // the vehicle flamer counted ballistic with its 20 shots (p. 105's table), the ammunition by the ton and machine gun ammunition by the half ton
    // (p. 109), and no OmniVehicle rules at all (audit A s.1, rows 6, 11, 13-16; audit B s.6).
    vehicle: {
      motives: ["tracked", "wheeled", "hover", "hydrofoil", "naval", "submarine", "vtol"],
      engines: ["ice", "standard", "xl", "xl-clan"],
      armor: ["standard", "ferro-fibrous", "ferro-fibrous-clan"],
      engineShare: { xl: 0.5, "xl-clan": 0.5 },
      // The Vehicle Table prints the hovercraft's Minimum Engine Weight, 20 % of hovercraft tonnage (p. 108).
      hoverEngine: { share: 0.2, page: 108 },
      amplifierStep: 0.1,
      armorCap: false,
      ballistic: ["vehicle-flamer"],
      turretCounts: "weapons",
      ammoItems: "per-class",
      // The book prints no "Artemis is not a separate item" sentence: a vehicle's Artemis IV is one item (owner ruling 33).
      artemisAsItem: true,
      ammoLot: { tons: 1, machineGunTons: 0.5, page: 109 },
      // The items the book gives a BattleMech alone (jump jets p. 101, A-pods pp. 112-113, double sinks and the hatchet p. 117, MASC p. 119, TSM
      // pp. 121-122); the sword is not printed here at all.
      mechOnly: [
        { what: "jump jets", stems: ["jump-jet"], page: 101 },
        { what: "A-pods", stems: ["a-pods"], page: 112 },
        { what: "double heat sinks", stems: ["double-heat-sink"], page: 117 },
        { what: "the hatchet", stems: ["hatchet"], page: 117 },
        { what: "MASC", stems: ["masc"], page: 119 },
        { what: "triple-strength myomer", stems: ["tsm"], page: 121 },
      ],
      heatSinkField: { stems: ["heat-sink"], page: 109 },
      // The vehicle steps' own pages (VEHICLE_PAGES above).
      checkPages: VEHICLE_PAGES,
      // The book dates nothing and names no rules level for a vehicle, and has no OmniVehicle rules to check.
      checksOff: ["time", "omni"],
    },
    // Infantry and battle armor are the book's fixed entries, not built (pp. 66-69): fifteen platoon types and two battle armor units.
    units: RULES_OF_WARFARE_UNITS,
    // The ready-made units its Technical Readout (pp. 125-132) and CityTech (pp. 74-87) print: nineteen designs, OFFICIAL as printed (ruling 15).
    readyMade: RULES_OF_WARFARE_READY_MADE_LIST,
    // Its one-page fighter system (pp. 70-75, read on the page images 2026-12-08, audit A s.9): three weight classes with their fuselage armor,
    // tons and bombs; every weapon forward; a ton of ammunition for each weapon that uses any; and no heat sinks or control components. The book
    // prints no thrust, structure or movement figure for the system, so none is kept.
    fighter: {
      page: 70,
      classes: [
        { id: "light", name: "Light", armor: 25, tons: 10, bombs: 5 },
        { id: "medium", name: "Medium", armor: 50, tons: 20, bombs: 10 },
        { id: "heavy", name: "Heavy", armor: 75, tons: 30, bombs: 15 },
      ],
      ammoTons: 1,
      noParts: [
        { what: "heat sinks", stems: ["heat-sink"] },
        { what: "control components", stems: ["cockpit", "gyro", "control"] },
        { what: "a targeting computer", stems: ["targeting-computer"] },
        { what: "an ECM suite", stems: ["guardian-ecm", "ecm-suite"] },
        { what: "a Beagle active probe", stems: ["beagle"] },
      ],
    },
    // The Fusion Engine Table prints a manufacturer beside every rating (p. 103, audit A s.7); its one weight column is the standard one.
    engineMakers: ENGINE_MAKERS,
  },
  drop: [...NOT_YET],
};
