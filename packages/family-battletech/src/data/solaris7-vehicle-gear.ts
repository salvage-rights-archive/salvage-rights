// The gear and the one house rule that the players' vehicles of the old Solaris7 armories need and no book prints for a vehicle (docs/house-rule-solaris7-vehicles.md
// is this file for players). Everything else those vehicles carry is in a book: most were designed under Master Rules, Revised, whose "Level 1, 2 and 3" their pages name,
// and the odd ones under Maximum Tech's fractional accounting (p. 57) and drones (pp. 70-71). Each item is credited to the designer who used it; what the pages leave open
// is settled by the Salvage Rights Archive Team and said to be ours.
import type { Cite } from "./chassis";
import type { EquipmentGroup } from "../rules/catalog";
import type { HexapodRule } from "./hexapod";

const book = (what: string): Cite => ({ book: `Solaris7: ${what}; house rule written by the Salvage Rights Archive Team`, page: 1 });
export const OPTICAL_PROBE_CITE = book("Advanced Optical Probe, by Orochi Cavalcanti");
export const LUXURY_BAY_CITE = book("Luxury Passenger Bay, by Orochi Cavalcanti");
export const VEHICLE_SEALING_CITE = book("Vehicle Environmental Sealing, as truegrit used it");
export const NAVAL_GUN_CITE = book("16-inch/50 Mk. 7 Naval Gun, by Captain");

const TEAM = "the Salvage Rights Archive Team wrote out the rules and filled the gaps";

export const SOLARIS7_VEHICLE_GEAR_CREDIT =
  "These rules let the players' vehicles of the old Solaris7 armories be played as they were designed. The items are their designers' ideas: the Advanced Optical Probe and the Luxury Passenger Bay are Orochi Cavalcanti's, and truegrit put environmental sealing on a vehicle. The naval gun is Captain's, from the forum. The wording and everything marked \"Our part\" are ours.";

export const SOLARIS7_VEHICLE_RULES: readonly HexapodRule[] = [
  {
    letter: "",
    title: "As designed",
    text: "A player's old design that weighs more than its tonnage may be played as its designer made it. The check says by how much it is over, as a note and not an error. Nothing else about it changes: its armor, speed and Battle Value are those of its sheet.",
    ours: "All of it. It is for a design by someone else that cannot be put right without redesigning it, so agree on it with your opponent before the game. Added weight that the designer did not put there is still an error.",
  },
  {
    letter: "",
    title: "Advanced Optical Probe",
    text: "1 ton, 1 item, 50,000 C-bills, Battle Value 35. It sees all around the vehicle, as far as its line of sight goes. It identifies every unit it can see, infantry included, and gives its exact position. The pictures can be recorded, or sent to a remote computer. It cannot see through anything that blocks line of sight. With it, the vehicle's own attacks at night take no worse than a +1 modifier for darkness.",
    ours: "The weight, price, Battle Value and effects are Orochi Cavalcanti's. We offer it from 3067, the year of the drone it was made for, and count its Battle Value as an active probe's is counted. On an Alpha Strike card it gives the Recon ability (RCN).",
  },
  {
    letter: "",
    title: "Luxury Passenger Bay",
    text: "1 ton, 1 item. It seats four passengers in comfort.",
    ours: "The weight and the four seats are Orochi Cavalcanti's. The page gives the bay no rules, and the Hotaru's printed cost and Battle Value are those of the rest of the vehicle, so the bay adds nothing to either. It carries people, such as the person a scenario is about, but no infantry platoon or battle armor.",
  },
  {
    letter: "",
    title: "Vehicle Environmental Sealing",
    text: "A tenth of the vehicle's tonnage, rounded up to the whole ton, and 1 item, in the body. The vehicle can operate where there is no air.",
    ours: "The weight is what truegrit's Yojimbo Patrol prints. The rest is ours: the price is the 225 C-bills a ton that TechManual charges an IndustrialMech, it adds no Battle Value, and only a vehicle whose engine needs no air (fusion, fission or fuel cell) may move or fight in a vacuum. An Alpha Strike card gets Environmental Sealing (SEAL), and Space Operations Adaptation (SOA) with such an engine.",
  },
  {
    letter: "",
    title: "16-inch/50 Mk. 7 Naval Gun",
    text: "The main gun of the battleship New Jersey. 121.5 tons, 120 items, range 76 mapsheets, 2 shells to 3 tons. It does 200 points in the target hex, 100 in the hexes beside it and 50 in the ring after those. After a shot it takes two turns to load, so it fires every third turn. Attacks are at -1 against other units of the Second World War and +2 against anything later.",
    ours: "The figures and the rules are Captain's, in our words. Captain said later that the damage might be halved; we keep the figures first posted, and the gun is in the list at Unlimited. We read the ammunition, printed 2/3t, as two shells to three tons: the shell and its powder weighed about a ton and a half. It takes artillery's rules for everything the post leaves open, and makes no heat, which a vehicle's guns need no sinks for. The price is ours, 5 million C-bills, as are the year, 1943, and the Battle Value of 1,267: the Cruise Missile/120's by damage, divided by three for the slow loading. The app does not count the turns of loading.",
  },
];

/** The Hotaru HTU-M1's printed 185,625 C-bills are the cost of everything else on it, so its page charges nothing for the bay (held by rules/solaris7-vehicles.test.ts). */
export const LUXURY_BAY_PRICE = 0;

/** The items' Battle Value, under the old system and the new alike: Orochi Cavalcanti printed the probe's 35; the other two do nothing in a fight. */
export const SOLARIS7_GEAR_BV: Readonly<Record<string, number>> = { "advanced-optical-probe-is": 35, "luxury-passenger-bay-is": 0, "vehicle-environmental-sealing-is": 0 };

/** The naval gun's Battle Value and that of a ton of its shells. */
export const NAVAL_GUN_BV = [1267, 158] as const;

export const SOLARIS7_VEHICLE_GEAR: EquipmentGroup[] = [
  {
    defaults: { kind: "other", techBase: "inner-sphere", rulesLevel: "fan-made", checked: "text", slots: 1, units: ["vehicle"], yearsInferred: true, bvInferred: true, cite: OPTICAL_PROBE_CITE },
    items: [
      {
        id: "advanced-optical-probe-is", name: "Advanced Optical Probe", aliases: ["OT Specialized Pod"], tons: 1, availability: [{ from: 3067 }], cite: OPTICAL_PROBE_CITE,
        credit: `The Advanced Optical Probe is by Orochi Cavalcanti, from the old Solaris7 site; ${TEAM}.`,
        printedNote: "Identifies and places every unit in line of sight, all around; the vehicle's own attacks at night take at most +1 for darkness (fan-made).",
      },
      {
        id: "luxury-passenger-bay-is", name: "Luxury Passenger Bay (4 passengers)", aliases: ["Luxury Bay (4 Passengers)"], tons: 1, availability: [{ from: 1950 }], cite: LUXURY_BAY_CITE,
        credit: `The Luxury Passenger Bay is by Orochi Cavalcanti, from the old Solaris7 site; ${TEAM}.`,
        printedNote: "Seats four passengers; carries no infantry platoon or battle armor (fan-made).",
      },
      {
        id: "vehicle-environmental-sealing-is", name: "Vehicle Environmental Sealing", aliases: [], tons: "ceil-tenth-tons", availability: [{ from: 1950 }], cite: VEHICLE_SEALING_CITE,
        credit: `Environmental sealing on a vehicle is from truegrit's Yojimbo Patrol, from the old Solaris7 site; ${TEAM}.`,
        printedNote: "The vehicle works where there is no air; to move or fight in a vacuum it needs an engine that needs no air (fan-made).",
      },
    ],
  },
  {
    // A ship's gun: only a hull of 8,500 tons and more has the item slots.
    defaults: { kind: "weapon", techBase: "inner-sphere", rulesLevel: "unlimited", checked: "text", units: ["vehicle"], yearsInferred: true, cite: NAVAL_GUN_CITE, credit: `The 16-inch/50 Mk. 7 Naval Gun is by Captain, from the Solaris7 forum; ${TEAM}.` },
    items: [
      {
        id: "naval-gun-16-inch-is", name: "16-inch/50 Mk. 7 Naval Gun", aliases: ["16\"/50 Mk. 7"], type: "AE, S", heat: 0, damage: "200A", mapsheets: 76, tons: 121.5, slots: 120, tonsPerShot: 1.5, availability: [{ from: 1943 }],
        by: { vehicle: { slots: 120, note: "Support vehicle: 120 slots" } },
        printedNote: "200 points in the target hex, 100 beside it, 50 in the next ring. Fires every third turn; -1 to hit units of the Second World War, +2 anything later (fan-made).",
      },
    ],
  },
  {
    defaults: { kind: "ammunition", techBase: "inner-sphere", rulesLevel: "unlimited", checked: "text", tons: 1, slots: 1, units: ["vehicle"], yearsInferred: true, cite: NAVAL_GUN_CITE, credit: `The 16-inch/50 Mk. 7 Naval Gun is by Captain, from the Solaris7 forum; ${TEAM}.` },
    items: [{ id: "ammo-naval-gun-16-inch-is", name: "16-inch/50 Mk. 7 Naval Gun Ammo", tonsPerShot: 1.5, availability: [{ from: 1943 }], reloadCostPerTon: 10_000 }],
  },
];
