// Pleiades Mechworks: the homebrew equipment of the r/NormalBattletech posts by u/PleiadesMechworks, used with the author's
// permission under Creative Commons Attribution-NonCommercial 4.0 International (CC BY-NC 4.0). The credit and the licence
// text sit in NOTICE.md beside this file and in THIRD_PARTY.md at the repository root. The material stays in this package,
// which is free and non-commercial; it is not relicensed by the package's GPL.
//
// One book per post, page 1: a Reddit post has no printed pages, so the book name carries the post's date and the page is 1.
// BOOKS (data/editions.ts) dates each one, so the catalog can order it against the printed books.
//
// Attribution: each row names its maker in `credit`. Where a post prints every figure a row needs, the row is Pleiades
// Mechworks' alone. Where the post prints none (a price, a slot count, a heat figure or the shots a ton) or leaves a rule
// to be settled, the figure or rule is ours, worked out by the Salvage Rights Archive Team together with Pleiades Mechworks,
// and the credit names both teams.
//
// Rules work: the app builds designs and checks their construction. The play rules of these items (damage halving, ECM,
// cluster modifiers, failure rolls and so on) are kept as printed notes on the rows; the app does not play them out in a
// game of fire.
//
// Years: the posts date only the Autocannon/12 (3020) and the Blue Saviour (3151). The improved weapons sit at 3050, the era
// the post places them in (after Clan technology spread through the Inner Sphere), and every other undated item at 3151, the
// Pleiades War the fiction sits in. Every such row is marked `yearsInferred`, so a check reports the year as a note.
//
// Every row is Fan-made level, so a player who picks the Fan-made rules level (or higher) finds them in the picker.
import type { EquipmentGroup } from "../rules/catalog";
import {
  PLEIADES_AC12, PLEIADES_ALCYONE, PLEIADES_AMMO_FEED, PLEIADES_AUTOCANNONS, PLEIADES_BLUE_SAVIOUR, PLEIADES_BOOSTED_AMMO, PLEIADES_GRAB_BAG,
  PLEIADES_IMPROVED, PLEIADES_PERSONAL_ECM, PLEIADES_SMOKE_LAUNCHER, PLEIADES_SR1,
} from "./pleiades-books";
export * from "./pleiades-books";

/** A row the post prints in full, or that only uses standard figures the post points to. */
export const PLEIADES_CREDIT = "Pleiades Mechworks (u/PleiadesMechworks). CC BY-NC 4.0.";
/** A row whose price, slots, heat, shots or rules we had to work out: credited to both teams. */
export const PLEIADES_CREDIT_TOGETHER =
  "Pleiades Mechworks (idea and printed figures) and the Salvage Rights Archive Team (rules work and the figures the post leaves out). CC BY-NC 4.0.";

/** The units that may mount the Mechworks gear: a BattleMech, an IndustrialMech and a combat vehicle. */
const UNITS = ["mech", "industrialmech", "vehicle"] as const;

const BLUE_SAVIOUR_NOTE =
  "Switch it on or off in the End Phase. While active: 7 heat a turn; halves all non-capital energy damage, incoming and outgoing (round down, at least 1); acts as an anti-missile system against missiles; the unit counts as inside hostile ECM it cannot negate; stealth armour and null-signature benefits stop; the unit cannot hide. It never affects autocannons or Gauss weapons. After six turns of active use (they need not be consecutive), roll 2D6 at the start of each turn: fail on a roll under 2 plus the turns past six, and it shuts down for the scenario. A critical hit on a slot while active is a 5-point ammunition explosion and ends it; CASE contains the damage. A price is ours: the post prints none.";

export const PLEIADES_EQUIPMENT: EquipmentGroup[] = [
  {
    // The post's table: weight and critical slots only. Range, damage, heat, ammunition, Battle Value and price are the
    // standard weapon's, as the post says in its own words.
    defaults: { kind: "weapon", techBase: "inner-sphere", rulesLevel: "fan-made", credit: PLEIADES_CREDIT, checked: "text", yearsInferred: true, directFire: true, units: [...UNITS], cite: { book: PLEIADES_IMPROVED, page: 1 } },
    items: [
      { id: "improved-large-laser-is", name: "Improved Large Laser", tons: 4, slots: 1, type: "DE", heat: 8, damage: "8", range: [0, 5, 10, 15], availability: [{ from: 3050 }], bayClass: "Laser" },
      { id: "improved-ppc-is", name: "Improved PPC", tons: 6, slots: 2, type: "DE", heat: 10, damage: "10", range: [3, 6, 12, 18], availability: [{ from: 3050 }], bayClass: "PPC" },
      { id: "improved-ac-2-is", name: "Improved Autocannon/2", aliases: ["Improved AC/2"], tons: 5, slots: 1, type: "DB, S", heat: 1, damage: "2", range: [4, 8, 16, 24], availability: [{ from: 3050 }], bayClass: "Autocannon" },
      { id: "improved-ac-5-is", name: "Improved Autocannon/5", aliases: ["Improved AC/5"], tons: 7, slots: 4, type: "DB, S", heat: 1, damage: "5", range: [3, 6, 12, 18], availability: [{ from: 3050 }], bayClass: "Autocannon" },
      { id: "improved-ac-10-is", name: "Improved Autocannon/10", aliases: ["Improved AC/10"], tons: 10, slots: 5, type: "DB, S", heat: 3, damage: "10", range: [0, 5, 10, 15], availability: [{ from: 3050 }], bayClass: "Autocannon" },
      { id: "improved-ac-20-is", name: "Improved Autocannon/20", aliases: ["Improved AC/20"], tons: 12, slots: 9, type: "DB, S", heat: 7, damage: "20", range: [0, 3, 6, 9], availability: [{ from: 3050 }], splittable: true, bayClass: "Autocannon" },
    ],
  },
  {
    // The post's stat block: 13 tons, 7 slots, heat 4, damage 12, 4/8/12, 8 shots a ton, 300,000 C-bills, BV 142, ammunition
    // 10,000 a ton and BV 18, introduced 3020 in the Federated Suns. Its table prints it for the 'Mech, the combat and support
    // vehicle, the fighter, the small craft and the DropShip, so it takes the same unit list and per-unit columns as the AC/10.
    defaults: { kind: "weapon", techBase: "inner-sphere", rulesLevel: "fan-made", credit: PLEIADES_CREDIT, checked: "text", units: ["mech", "industrialmech", "vehicle", "aero", "smallcraft", "dropship"], cite: { book: PLEIADES_AC12, page: 1 } },
    items: [
      { id: "ac-12-is", name: "Autocannon/12", aliases: ["AC/12"], tons: 13, slots: 7, type: "DB, S", heat: 4, damage: "12", range: [0, 4, 8, 12], availability: [{ from: 3020 }], bayClass: "Autocannon", by: { vehicle: { slots: 1, note: "Support vehicle: 7 slots" }, aero: { slots: 1, rangeClass: "Medium" }, smallcraft: { slots: 1 }, dropship: { slots: 1 } } },
    ],
  },
  {
    defaults: { kind: "ammunition", techBase: "inner-sphere", rulesLevel: "fan-made", credit: PLEIADES_CREDIT, checked: "text", units: [...UNITS], cite: { book: PLEIADES_AC12, page: 1 } },
    items: [
      { id: "ammo-ac-12-is", name: "Autocannon/12 Ammo", aliases: ["AC/12 Ammo"], tons: 1, slots: 1, shotsPerTon: 8, availability: [{ from: 3020 }], reloadCostPerTon: 10_000 },
    ],
  },
  {
    // The grab bag's vehicle-mounted recoilless rifle: half a ton, 3 damage (2D6 more against infantry), 0/2/4/6, 50 shots a
    // ton, 8,000 C-bills, BV 10, ammunition 1,000 a ton and BV 1. The post prints no heat, no critical-slot count and no Type:
    // the one slot and the type "DB, S" are the app's placeholders, as the BattleTechnology rows use, and the row has no heat.
    defaults: { kind: "weapon", techBase: "inner-sphere", rulesLevel: "fan-made", credit: PLEIADES_CREDIT_TOGETHER, checked: "text", yearsInferred: true, directFire: true, units: ["vehicle"], cite: { book: PLEIADES_GRAB_BAG, page: 1 } },
    items: [
      { id: "recoilless-rifle-vehicle-is", name: "Vehicle-Mounted Recoilless Rifle", aliases: ["Recoilless Rifle (vehicle)"], tons: 0.5, slots: 1, type: "DB, S", damage: "3", range: [0, 2, 4, 6], availability: [{ from: 3151 }], printedNote: "Adds 2D6 damage against conventional infantry. The post prints no heat, slots or type: one slot and DB, S are ours." },
    ],
  },
  {
    defaults: { kind: "ammunition", techBase: "inner-sphere", rulesLevel: "fan-made", credit: PLEIADES_CREDIT, checked: "text", yearsInferred: true, units: ["vehicle"], cite: { book: PLEIADES_GRAB_BAG, page: 1 } },
    items: [
      { id: "ammo-recoilless-rifle-vehicle-is", name: "Recoilless Rifle Ammo", tons: 1, slots: 1, shotsPerTon: 50, availability: [{ from: 3151 }], reloadCostPerTon: 1_000 },
    ],
  },
  {
    // Half a ton, one slot, 200,000 C-bills, defensive BV 20. Its rule (a Guardian's ECM in its own hex only, no ECCM) is
    // printed beside the row, not applied by the app.
    defaults: { kind: "other", techBase: "inner-sphere", rulesLevel: "fan-made", credit: PLEIADES_CREDIT, checked: "text", yearsInferred: true, units: [...UNITS], cite: { book: PLEIADES_PERSONAL_ECM, page: 1 } },
    items: [
      { id: "personal-ecm-suite-is", name: "\"Personal\" ECM Suite", aliases: ["Personal ECM Suite"], tons: 0.5, slots: 1, availability: [{ from: 3151 }], printedNote: "Works as a Guardian ECM suite in the unit's own hex only, gives no ECCM, and cannot meet an armour requirement for an ECM suite." },
    ],
  },
  {
    // Half a ton, one slot, 75,000 C-bills, BV 10. The mixing rule is printed beside the row, not applied by the app.
    defaults: { kind: "other", techBase: "inner-sphere", rulesLevel: "fan-made", credit: PLEIADES_CREDIT, checked: "text", yearsInferred: true, units: ["mech"], cite: { book: PLEIADES_AMMO_FEED, page: 1 } },
    items: [
      { id: "advanced-ammunition-feed-is", name: "Advanced Ammunition Feed", aliases: ["Ammunition Selector"], tons: 0.5, slots: 1, availability: [{ from: 3151 }], printedNote: "Lets the autocannon bins in its location mix round types; incompatible with CASE." },
    ],
  },
  {
    // The Blue Saviour Dispersion Field (2026-05-31): 5 tons and one slot in every location of a 'Mech, the head included
    // (eight mounts, each carrying the weight, as the Blue Shield row is built), introduced 3151 as the post prints. Its play
    // rules are kept as the printed note; its price and its Battle Value are ours (the post prints neither): the Blue Shield's
    // rule, an anti-missile system and 7 heat (BV_RULE_ITEMS.blueSaviour, data/bv.ts).
    defaults: { kind: "other", techBase: "inner-sphere", rulesLevel: "fan-made", credit: PLEIADES_CREDIT_TOGETHER, checked: "text", units: ["mech", "industrialmech"], cite: { book: PLEIADES_BLUE_SAVIOUR, page: 1 } },
    items: [
      {
        id: "blue-saviour-dispersion-field-is", name: "Blue Saviour Dispersion Field", aliases: ["Blue Saviour", "Blue Savior Dispersion Field"], tons: 5, slots: 1, availability: [{ from: 3151 }], perMech: 8, splitWeight: true,
        locations: ["HD", "CT", "LT", "RT", "LA", "RA", "LL", "RL"], printedNote: BLUE_SAVIOUR_NOTE,
      },
    ],
  },
  {
    // The Alcyone Targeting System (2026-08-23): 1 ton, mounted like Artemis IV (one per launcher, in the launcher's
    // location), incompatible with Artemis, Streak and Apollo. Its play rules are kept as the printed note; slots, price and
    // Battle Value are ours (the post prints only the tonnage).
    defaults: { kind: "other", techBase: "inner-sphere", rulesLevel: "fan-made", credit: PLEIADES_CREDIT_TOGETHER, checked: "text", yearsInferred: true, units: [...UNITS], cite: { book: PLEIADES_ALCYONE, page: 1 } },
    items: [
      {
        id: "alcyone-targeting-system-is", name: "Alcyone Targeting System", aliases: ["Alcyone"], tons: 1, slots: 1, needs: "launcher", availability: [{ from: 3151 }],
        printedNote: "Fits an SRM, LRM or MML launcher like Artemis IV and cannot share the launcher with Artemis, Streak or Apollo. When firing that launcher at a target: -2 on the cluster hits table and ignore the target's movement penalty to hit. Indirect fire works only when the spotting unit also has Alcyone and shares the firer's C3 network. One slot is ours; the post gives the mounting rules.",
      },
    ],
  },
  {
    // Boosted Autocannon Rounds (2026-05-10). The post's table gives, for each autocannon, the new minimum, short, medium and
    // long range, the extra heat, the shots a ton and the Battle Value a ton. The rounds lend longer range at more heat, fewer
    // shots and less accuracy at close range; they cannot be fired from light autocannons. The post prints no cost: the prices
    // a ton here are ours (twice the standard round). Each row carries its own shots a ton, so it has no `feeds`.
    defaults: { kind: "ammunition", techBase: "inner-sphere", rulesLevel: "fan-made", credit: PLEIADES_CREDIT_TOGETHER, checked: "text", yearsInferred: true, units: [...UNITS], cite: { book: PLEIADES_BOOSTED_AMMO, page: 1 } },
    items: [
      { id: "ammo-boosted-ac-2-is", name: "Boosted Autocannon/2 Ammo", aliases: ["Boosted AC/2 Ammo"], tons: 1, slots: 1, shotsPerTon: 22, availability: [{ from: 3151 }], reloadCostPerTon: 4_000, printedNote: "Range 4/10/20/30, 2 extra heat a shot, less accurate at short range (the post gives no number). Not for light autocannons." },
      { id: "ammo-boosted-ac-5-is", name: "Boosted Autocannon/5 Ammo", aliases: ["Boosted AC/5 Ammo"], tons: 1, slots: 1, shotsPerTon: 10, availability: [{ from: 3151 }], reloadCostPerTon: 9_000, printedNote: "Range 3/8/16/24, 2 extra heat a shot, less accurate at short range (the post gives no number). Not for light autocannons." },
      { id: "ammo-boosted-ac-10-is", name: "Boosted Autocannon/10 Ammo", aliases: ["Boosted AC/10 Ammo"], tons: 1, slots: 1, shotsPerTon: 5, availability: [{ from: 3151 }], reloadCostPerTon: 12_000, printedNote: "Range 1/7/14/21, 3 extra heat a shot, less accurate at short range (the post gives no number). Not for light autocannons." },
      { id: "ammo-boosted-ac-12-is", name: "Boosted Autocannon/12 Ammo", aliases: ["Boosted AC/12 Ammo"], tons: 1, slots: 1, shotsPerTon: 4, availability: [{ from: 3151 }], reloadCostPerTon: 20_000, printedNote: "Range 1/5/10/15, 4 extra heat a shot, less accurate at short range (the post gives no number). Not for light autocannons." },
      { id: "ammo-boosted-ac-20-is", name: "Boosted Autocannon/20 Ammo", aliases: ["Boosted AC/20 Ammo"], tons: 1, slots: 1, shotsPerTon: 2, availability: [{ from: 3151 }], reloadCostPerTon: 20_000, printedNote: "Range 1/4/8/12, 5 extra heat a shot, less accurate at short range (the post gives no number). Not for light autocannons." },
    ],
  },
  {
    // Spitfire and Beehive LRMs (grab bag, 2026-12-06): field refits of LRM ammunition. They feed any LRM, so they carry
    // `feeds` and take the launcher's standard shots a ton (the app's rule for special munitions). Their price a ton is ours
    // (the standard LRM round's price); their Battle Value is the launcher's ammunition BV (data/bv.ts).
    defaults: { kind: "ammunition", techBase: "inner-sphere", rulesLevel: "fan-made", credit: PLEIADES_CREDIT_TOGETHER, checked: "text", yearsInferred: true, units: [...UNITS], cite: { book: PLEIADES_GRAB_BAG, page: 1 } },
    items: [
      { id: "ammo-spitfire-lrm-is", name: "Spitfire LRM Ammo", aliases: ["Spitfire LRMs"], tons: 1, slots: 1, feeds: ["lrm"], availability: [{ from: 3151 }], reloadCostPerTon: 30_000, printedNote: "LRM rounds: -2 on the cluster hits table, and each cluster does 3 damage instead of 5." },
      { id: "ammo-beehive-lrm-is", name: "Beehive LRM Ammo", aliases: ["Beehive LRMs", "Shotgun LRM Ammo"], tons: 1, slots: 1, feeds: ["lrm"], availability: [{ from: 3151 }], reloadCostPerTon: 30_000, printedNote: "LRM rounds: range 0/2/4/6 (no minimum), +1 to hit, -1 on the cluster hits table." },
    ],
  },
  {
    // The Recon Drone (grab bag): half a ton, one slot, two drones in the launcher, more at four a ton. Its play rules are
    // the printed note; its price is ours (the post prints none).
    defaults: { kind: "other", techBase: "inner-sphere", rulesLevel: "fan-made", credit: PLEIADES_CREDIT_TOGETHER, checked: "text", yearsInferred: true, units: ["mech", "industrialmech", "vehicle"], cite: { book: PLEIADES_GRAB_BAG, page: 1 } },
    items: [
      {
        id: "recon-drone-is", name: "Recon Drone", aliases: ["Recon Drone Launcher"], tons: 0.5, slots: 1, availability: [{ from: 3151 }],
        printedNote: "Carries two drones; more cost four to a ton. Directional mode: the drone rises 8 levels and gives line of sight like a 'Mech facing one way. Look-down mode: it shows all within 8 hexes. Each turn it drops 1 level and may turn one facing or change mode. Anyone in line of sight of it at 8 levels sees it launched. Meant for fog-of-war play. Its price is ours.",
      },
    ],
  },
  {
    // The Assault Smoke Launcher (2026-06-21): half a ton, one slot, one shot, front- or rear-facing. Its play rules are the printed note;
    // its price is ours (the post prints none): an SRM 2's.
    defaults: { kind: "other", techBase: "inner-sphere", rulesLevel: "fan-made", credit: PLEIADES_CREDIT_TOGETHER, checked: "text", yearsInferred: true, units: ["mech", "industrialmech"], cite: { book: PLEIADES_SMOKE_LAUNCHER, page: 1 } },
    items: [
      {
        id: "assault-smoke-launcher-is", name: "Assault Smoke Launcher", tons: 0.5, slots: 1, availability: [{ from: 3151 }],
        printedNote: "One shot, used in the Movement Phase at any point of the 'Mech's movement; it is not fired like a weapon. It makes a 3-hex-wide area of heavy smoke centred on the hex directly in front of the 'Mech (behind, if rear-mounted). The smoke drifts with the wind as normal and is gone at the start of the next Movement Phase. It is reloaded like an ammunition bin. A critical hit on an unfired launcher is a 5-point ammunition explosion; a spent one only needs repair. Its price is ours.",
      },
    ],
  },
  {
    // The SR-1 (2026-08-02): 1 ton, 2 slots, torso only. It is a row of its own and not one of the chassis' heat sinks, so the app does not add its
    // point of cooling. Its price is ours (the post prints none): five standard sinks, since the post calls it dearer for its consumable materials.
    defaults: { kind: "other", techBase: "inner-sphere", rulesLevel: "fan-made", credit: PLEIADES_CREDIT_TOGETHER, checked: "text", yearsInferred: true, units: ["mech"], cite: { book: PLEIADES_SR1, page: 1 } },
    items: [
      {
        id: "sr1-heat-sink-is", name: "SR-1 Jettison-Capable Heat Sink", aliases: ["SR1 Heat Sink", "SR-1"], tons: 1, slots: 2, availability: [{ from: 3151 }], locations: ["CT", "LT", "RT"],
        printedNote: "Works as one single heat sink, or is jettisoned at the start of the Heat Phase: the 'Mech's current heat drops by 4 at once and it cools 1 less until the sink is reloaded, as ammunition is. Any attack on the rear armor destroys one SR-1 in that location that has not been jettisoned, even if the armor holds. A critical hit disables it and does nothing more. Any of the ten sinks that come with the engine may be an SR-1 at no weight, but it then sits outside the engine: the app weighs each one at its ton and does not count its cooling, so add both by hand. Its price is ours.",
      },
    ],
  },
  {
    // The Light and Rotary Autocannons of the paper project (2026-11-23): tons, critical slots, ranges, costs, Battle Values,
    // ammunition costs and ammunition Battle Values are the post's table. The post prints no heat and no shots a ton: the
    // heat is the standard autocannon's of the same bore and the shots a ton the standard autocannon's (10 for the /10, 5
    // for the /20), which are ours. The rotary piloting rules are kept as the printed note on each rotary row.
    defaults: { kind: "weapon", techBase: "inner-sphere", rulesLevel: "fan-made", credit: PLEIADES_CREDIT_TOGETHER, checked: "text", yearsInferred: true, directFire: true, units: [...UNITS], cite: { book: PLEIADES_AUTOCANNONS, page: 1 } },
    items: [
      { id: "light-ac-10-is", name: "Light Autocannon/10", aliases: ["Light AC/10", "LAC/10"], tons: 7, slots: 5, type: "DB, S", heat: 3, damage: "10", range: [0, 4, 8, 12], availability: [{ from: 3151 }], bayClass: "Autocannon", printedNote: "Heat 3 is ours (the post prints none)." },
      { id: "light-ac-20-is", name: "Light Autocannon/20", aliases: ["Light AC/20", "LAC/20"], tons: 9.5, slots: 7, type: "DB, S", heat: 7, damage: "20", range: [0, 2, 4, 6], availability: [{ from: 3151 }], splittable: true, bayClass: "Autocannon", printedNote: "Heat 7 is ours (the post prints none)." },
      {
        id: "rac-10-is", name: "Rotary Autocannon/10", aliases: ["Rotary AC/10", "RAC/10"], tons: 15, slots: 10, type: "DB, R/C", heat: 3, damage: "10/Shot", range: [0, 4, 8, 12], availability: [{ from: 3151 }], bayClass: "Autocannon",
        printedNote: "Heat 3 is ours (the post prints none). Firing more than one shot while walking needs a Piloting roll; running gives it -1; jumping gives it a penalty equal to the shots fired. On a failed roll every shot has a further +2 and the 'Mech falls after the shots.",
      },
      {
        id: "rac-20-is", name: "Rotary Autocannon/20", aliases: ["Rotary AC/20", "RAC/20"], tons: 25, slots: 15, type: "DB, R/C", heat: 7, damage: "20/Shot", range: [0, 2, 4, 6], availability: [{ from: 3151 }], bayClass: "Autocannon",
        printedNote: "Heat 7 is ours (the post prints none). Firing more than one shot needs a Piloting roll at -1; walking gives it a penalty equal to the shots fired; running fails it at once; jumping destroys the 'Mech after the shots.",
      },
    ],
  },
  {
    defaults: { kind: "ammunition", techBase: "inner-sphere", rulesLevel: "fan-made", credit: PLEIADES_CREDIT_TOGETHER, checked: "text", yearsInferred: true, units: [...UNITS], cite: { book: PLEIADES_AUTOCANNONS, page: 1 } },
    items: [
      { id: "ammo-light-ac-10-is", name: "Light Autocannon/10 Ammo", aliases: ["Light AC/10 Ammo", "LAC/10 Ammo"], tons: 1, slots: 1, shotsPerTon: 10, availability: [{ from: 3151 }], reloadCostPerTon: 6_000, printedNote: "10 shots a ton is ours (the post prints none)." },
      { id: "ammo-light-ac-20-is", name: "Light Autocannon/20 Ammo", aliases: ["Light AC/20 Ammo", "LAC/20 Ammo"], tons: 1, slots: 1, shotsPerTon: 5, availability: [{ from: 3151 }], reloadCostPerTon: 10_000, printedNote: "5 shots a ton is ours (the post prints none)." },
      { id: "ammo-rac-10-is", name: "Rotary Autocannon/10 Ammo", aliases: ["Rotary AC/10 Ammo", "RAC/10 Ammo"], tons: 1, slots: 1, shotsPerTon: 10, availability: [{ from: 3151 }], reloadCostPerTon: 18_000, printedNote: "10 shots a ton is ours (the post prints none)." },
      { id: "ammo-rac-20-is", name: "Rotary Autocannon/20 Ammo", aliases: ["Rotary AC/20 Ammo", "RAC/20 Ammo"], tons: 1, slots: 1, shotsPerTon: 5, availability: [{ from: 3151 }], reloadCostPerTon: 30_000, printedNote: "5 shots a ton is ours (the post prints none)." },
    ],
  },
];
