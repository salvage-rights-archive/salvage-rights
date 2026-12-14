// Pleiades Mechworks: the homebrew equipment of the r/NormalBattletech posts by u/PleiadesMechworks, used with the author's
// permission under Creative Commons Attribution-NonCommercial 4.0 International (CC BY-NC 4.0). The credit and the licence
// text sit in NOTICE.md beside this file and in THIRD_PARTY.md at the repository root. The material stays in this package,
// which is free and non-commercial; it is not relicensed by the package's GPL.
//
// One book per post, page 1: a Reddit post has no printed pages, so the book name carries the post's date and the page is 1.
// BOOKS (data/editions.ts) dates each one, so the catalog can order it against the printed books.
//
// Years: the posts date only the Autocannon/12 (3020) and the Blue Saviour (3151). The improved weapons sit at 3050, the era
// the post places them in (after Clan technology spread through the Inner Sphere), and every other undated item at 3151, the
// Pleiades War the fiction sits in. Every such row is marked `yearsInferred`, so a check reports the year as a note.
//
// Left out, because the app has no rule to apply and the post gives no figures the construction rules can use:
//  - the Blue Saviour Dispersion Field (damage halving, ECM, heat and failure rolls);
//  - the Alcyone Targeting System (cluster and movement modifiers);
//  - the Pilot Suit and interface cockpit (a cockpit type, not an item);
//  - the Advanced Ammunition Feed's mixing rule (the item is added; the mixing itself is a note);
//  - Boosted Autocannon Rounds, Spitfire LRMs and Beehive LRMs (range, heat and cluster changes on ammunition);
//  - the Recon Drone (drone modes and height);
//  - the Light and Rotary Autocannons of the paper project (the post gives no heat or shots a ton, and the rotary ones
//    carry piloting rules the app does not apply).
import type { EquipmentGroup } from "../rules/catalog";

export const PLEIADES_IMPROVED = "Pleiades Mechworks: Improved Weaponry (r/NormalBattletech, 2026-09-27)";
export const PLEIADES_AC12 = "Pleiades Mechworks: Autocannon 12 (r/NormalBattletech, 2026-07-12)";
export const PLEIADES_GRAB_BAG = "Pleiades Mechworks: Equipment Grab Bag (r/NormalBattletech, 2026-12-06)";
export const PLEIADES_PERSONAL_ECM = "Pleiades Mechworks: Personal ECM Suite (r/NormalBattletech, 2026-03-01)";
export const PLEIADES_AMMO_FEED = "Pleiades Mechworks: Advanced Ammunition Feed (r/NormalBattletech, 2026-02-17)";

/** The units that may mount the Mechworks gear: a BattleMech, an IndustrialMech and a combat vehicle. */
const UNITS = ["mech", "industrialmech", "vehicle"] as const;

export const PLEIADES_EQUIPMENT: EquipmentGroup[] = [
  {
    // The post's table: weight and critical slots only. Range, damage, heat, ammunition, Battle Value and price are the
    // standard weapon's, as the post says in its own words.
    defaults: { kind: "weapon", techBase: "inner-sphere", checked: "text", yearsInferred: true, directFire: true, units: [...UNITS], cite: { book: PLEIADES_IMPROVED, page: 1 } },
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
    defaults: { kind: "weapon", techBase: "inner-sphere", checked: "text", units: ["mech", "industrialmech", "vehicle", "aero", "smallcraft", "dropship"], cite: { book: PLEIADES_AC12, page: 1 } },
    items: [
      { id: "ac-12-is", name: "Autocannon/12", aliases: ["AC/12"], tons: 13, slots: 7, type: "DB, S", heat: 4, damage: "12", range: [0, 4, 8, 12], availability: [{ from: 3020 }], bayClass: "Autocannon", by: { vehicle: { slots: 1, note: "Support vehicle: 7 slots" }, aero: { slots: 1, rangeClass: "Medium" }, smallcraft: { slots: 1 }, dropship: { slots: 1 } } },
    ],
  },
  {
    defaults: { kind: "ammunition", techBase: "inner-sphere", checked: "text", units: [...UNITS], cite: { book: PLEIADES_AC12, page: 1 } },
    items: [
      { id: "ammo-ac-12-is", name: "Autocannon/12 Ammo", aliases: ["AC/12 Ammo"], tons: 1, slots: 1, shotsPerTon: 8, availability: [{ from: 3020 }], reloadCostPerTon: 10_000 },
    ],
  },
  {
    // The grab bag's vehicle-mounted recoilless rifle: half a ton, 3 damage (2D6 more against infantry), 0/2/4/6, 50 shots a
    // ton, 8,000 C-bills, BV 10, ammunition 1,000 a ton and BV 1. The post prints no heat, no critical-slot count and no Type:
    // the one slot and the type "DB, S" are the app's placeholders, as the BattleTechnology rows use, and the row has no heat.
    defaults: { kind: "weapon", techBase: "inner-sphere", checked: "text", yearsInferred: true, directFire: true, units: ["vehicle"], cite: { book: PLEIADES_GRAB_BAG, page: 1 } },
    items: [
      { id: "recoilless-rifle-vehicle-is", name: "Vehicle-Mounted Recoilless Rifle", aliases: ["Recoilless Rifle (vehicle)"], tons: 0.5, slots: 1, type: "DB, S", damage: "3", range: [0, 2, 4, 6], availability: [{ from: 3151 }], printedNote: "Adds 2D6 damage against conventional infantry." },
    ],
  },
  {
    defaults: { kind: "ammunition", techBase: "inner-sphere", checked: "text", yearsInferred: true, units: ["vehicle"], cite: { book: PLEIADES_GRAB_BAG, page: 1 } },
    items: [
      { id: "ammo-recoilless-rifle-vehicle-is", name: "Recoilless Rifle Ammo", tons: 1, slots: 1, shotsPerTon: 50, availability: [{ from: 3151 }], reloadCostPerTon: 1_000 },
    ],
  },
  {
    // Half a ton, one slot, 200,000 C-bills, defensive BV 20. Its rule (a Guardian's ECM in its own hex only, no ECCM) is
    // printed beside the row, not applied by the app.
    defaults: { kind: "other", techBase: "inner-sphere", checked: "text", yearsInferred: true, units: [...UNITS], cite: { book: PLEIADES_PERSONAL_ECM, page: 1 } },
    items: [
      { id: "personal-ecm-suite-is", name: "\"Personal\" ECM Suite", aliases: ["Personal ECM Suite"], tons: 0.5, slots: 1, availability: [{ from: 3151 }], printedNote: "Works as a Guardian ECM suite in the unit's own hex only, gives no ECCM, and cannot meet an armour requirement for an ECM suite." },
    ],
  },
  {
    // Half a ton, one slot, 75,000 C-bills, BV 10. The mixing rule is printed beside the row, not applied by the app.
    defaults: { kind: "other", techBase: "inner-sphere", checked: "text", yearsInferred: true, units: ["mech"], cite: { book: PLEIADES_AMMO_FEED, page: 1 } },
    items: [
      { id: "advanced-ammunition-feed-is", name: "Advanced Ammunition Feed", aliases: ["Ammunition Selector"], tons: 0.5, slots: 1, availability: [{ from: 3151 }], printedNote: "Lets the autocannon bins in its location mix round types; incompatible with CASE." },
    ],
  },
];
