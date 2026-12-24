// Technical Readout 2830, a fan book of the early Clans' vehicles by James Shirley (2008), on the Cavalier Cavalry web site: its weapons and an index of its vehicles.
// The site is still online, so every design links to the book and none of its story is kept. What each vehicle is made of is in the Dig Digests (rules/clan-2830.ts).
import type { Cite } from "./chassis";
import type { EquipmentGroup } from "../rules/catalog";

/** The site's id among the recovered sites (data/archaeology-leads.ts). */
export const CAVALIER_ID = "cavalier_cavalry";
export const CLAN_2830 = "Technical Readout 2830";
export const CLAN_2830_AUTHOR = "James Shirley";
export const CLAN_2830_URL = "https://battletech.cavaliercavalry.com/documents/tro2830.pdf";
export const CLAN_2830_DIGEST = "site/clan-2830";
/** Every vehicle's model: most are the Clans' refits of vehicles we know by the same name. */
export const CLAN_2830_MODEL = "2830";

export const CLAN_2830_CITE: Cite = { book: "Technical Readout 2830, by James Shirley", page: 1 };
const CREDIT = "The weapons of Technical Readout 2830 are James Shirley's, from his fan book on the Cavalier Cavalry web site; the rules are in the Salvage Rights Archive Team's words.";
export const ASSAULT_GAUSS_ID = "assault-gauss-rifle-clan";
export const HAAC_ID = "haac-50-clan";
export const GAA_22_ID = "gaa-22-ac-2-clan";
export const COMNET_ID = "fac-comnet-computer-clan";
/** The book's prices; the GAA-22's and the COMNET's are ours, those of the Autocannon/2 and of a C3 slave. */
export const CLAN_2830_PRICES = { "assault-gauss-rifle": 500_000, "haac-50": 290_000, "gaa-22-ac-2": 75_000, "fac-comnet-computer": 250_000 };
/** Battle Value of a weapon and of a ton of its ammunition: worked back from what the sheets of the Hell Fire and the Strum Tigre print (rules/clan-2830.test.ts); the GAA-22's is the Autocannon/2's. */
export const CLAN_2830_BV: Readonly<Record<string, readonly [bv: number, ammoBv: number]>> = { [ASSAULT_GAUSS_ID]: [286, 36], [HAAC_ID]: [355, 44], [GAA_22_ID]: [37, 5] };
/** The same under the old system, where the Strum Tigre's sheet gives its gun less. */
export const CLAN_2830_BV1: typeof CLAN_2830_BV = { ...CLAN_2830_BV, [HAAC_ID]: [314, 40] };

const base = { techBase: "clan", rulesLevel: "fan-made", checked: "text", units: ["mech", "vehicle"], yearsInferred: true, cite: CLAN_2830_CITE, credit: CREDIT } as const;
export const CLAN_2830_GEAR: EquipmentGroup[] = [
  {
    defaults: { ...base, units: [...base.units], kind: "weapon" },
    items: [
      { id: ASSAULT_GAUSS_ID, name: "Assault Gauss Rifle", aliases: ["AGR"], type: "DB, X", heat: 2, damage: "25", range: [1, 2, 4, 7], tons: 16, slots: 12, by: { vehicle: { slots: 1 } }, availability: [{ from: 2830 }], printedNote: "An experiment of the Hell's Horses, lost to the Clans by 2841 (fan-made)." },
      { id: HAAC_ID, name: "Heavy Assault Autocannon/50", aliases: ["HAAC 50"], type: "DB", heat: 30, damage: "50", range: [0, 2, 4, 8], tons: 20, slots: 15, by: { vehicle: { slots: 1 } }, availability: [{ from: 2829 }], printedNote: "A concept of the Hell's Horses, lost to the Clans later (fan-made)." },
      { id: GAA_22_ID, name: "Series GAA-22 Autocannon/2", aliases: ["GAA-22"], type: "DB", heat: 1, damage: "2", range: [4, 8, 16, 24], tons: 4, slots: 1, availability: [{ from: 2829 }], printedNote: "An Autocannon/2 two tons lighter (fan-made)." },
    ],
  },
  {
    defaults: { ...base, units: [...base.units], kind: "ammunition", tons: 1, slots: 1 },
    items: [
      { id: `ammo-${ASSAULT_GAUSS_ID}`, name: "Assault Gauss Rifle Ammo", aliases: ["AGR Ammo"], shotsPerTon: 4, availability: [{ from: 2830 }], reloadCostPerTon: 25_000 },
      { id: `ammo-${HAAC_ID}`, name: "Heavy Assault Autocannon/50 Ammo", aliases: ["HAAC 50 Ammo"], shotsPerTon: 3, availability: [{ from: 2829 }], reloadCostPerTon: 15_000 },
      { id: `ammo-${GAA_22_ID}`, name: "Series GAA-22 Autocannon/2 Ammo", aliases: ["GAA-22 Ammo"], shotsPerTon: 45, availability: [{ from: 2829 }], reloadCostPerTon: 1_000 },
    ],
  },
  {
    defaults: { ...base, units: [...base.units], kind: "other", type: "E", heat: 0 },
    items: [
      { id: COMNET_ID, name: "FAC COMNET Computer", aliases: ["COMNET"], tons: 1.5, slots: 1, availability: [{ from: 2830 }], printedNote: "Calls in a strafing or bombing run: +2 to the attack of a friendly fighter, or of a VTOL within 12 hexes that its unit named in the Movement Phase. No other use (fan-made)." },
    ],
  },
];

/** [id, chassis, tons, what a player should know of our build, the edition of the two whose gear Master Rules, Revised lacks] */
export type Clan2830Row = readonly [id: string, chassis: string, tons: number, remark?: string, edition?: "total-warfare"];
export const CLAN_2830_UNITS: readonly Clan2830Row[] = [
  ["clan2830-gabriel", "Gabriel", 5, "Its sheet rounds each part up, so 0.06 tons are left over here."],
  ["clan2830-ripper", "Ripper", 10, "Its infantry bay is cargo space here, which is how Master Rules, Revised carries infantry."],
  ["clan2830-beagle", "Beagle", 15],
  ["clan2830-thief-scout-tank", "Thief Scout Tank", 15],
  ["clan2830-maultier-ii", "Maultier II", 20, "Its infantry bay is cargo space here, which is how Master Rules, Revised carries infantry."],
  ["clan2830-packrat-lrpv", "Packrat LRPV", 20, "Its infantry bay is cargo space here, which is how Master Rules, Revised carries infantry."],
  ["clan2830-rotunda", "Rotunda", 20, "Its prisoner bay is a ton of cargo space here."],
  ["clan2830-infantry-support-weapons-carrier", "Infantry Support Weapons Carrier", 25],
  ["clan2830-j-edgar", "J. Edgar", 25],
  ["clan2830-nightshade", "Nightshade", 25],
  ["clan2830-coolant-truck", "Coolant Truck", 30, "Its 15 tons of coolant and its hoses are cargo here: the book gives no rule for cooling a 'Mech with them."],
  ["clan2830-cyrano", "Cyrano", 30],
  ["clan2830-karnov-ur-transport", "Karnov UR Transport", 30],
  ["clan2830-hunter-light-support-tank", "Hunter Light Support Tank", 35],
  ["clan2830-lightning", "Lightning", 35],
  ["clan2830-striker", "Striker", 35],
  ["clan2830-zephyr", "Zephyr", 40],
  ["clan2830-goblin", "Goblin", 45, "Its infantry bay is cargo space here, which is how Master Rules, Revised carries infantry."],
  ["clan2830-artic-wind", "Artic Wind", 50],
  ["clan2830-chaparral", "Chaparral", 50, "By our rounding of its engine and its turret, half a ton is left over."],
  ["clan2830-condor", "Condor", 50],
  ["clan2830-kanga-2", "Kanga 2", 50, "Its sheet prints a Battle Value of 1,715, which its experimental gun does not account for; the same gun fits the Hell Fire's to the point.", "total-warfare"],
  ["clan2830-vedette", "Vedette", 50],
  ["clan2830-mobile-hyperpulse-generator-command", "Mobile Hyperpulse Generator Command", 50, "Its advanced mobile headquarters is 7 tons of communications equipment here.", "total-warfare"],
  ["clan2830-mongoose", "Mongoose", 55],
  ["clan2830-thor", "Thor", 55, "Its infantry bay is cargo space here, which is how Master Rules, Revised carries infantry."],
  ["clan2830-ac-2-carrier", "AC/2 Carrier", 60],
  ["clan2830-bulldog", "Bulldog", 60],
  ["clan2830-demon", "Demon", 60],
  ["clan2830-srm-carrier", "SRM Carrier", 60],
  ["clan2830-lrm-carrier", "LRM Carrier", 60],
  ["clan2830-manticore", "Manticore", 60],
  ["clan2830-marksman", "Marksman", 65],
  ["clan2830-hades", "Hades", 70],
  ["clan2830-magi", "Magi", 70],
  ["clan2830-burke", "Burke", 75],
  ["clan2830-padilla-heavy-artillery-tank", "Padilla Heavy Artillery Tank", 75, "By our rounding of its engine and its turret, half a ton is left over."],
  ["clan2830-von-luckner", "Von Luckner", 75],
  ["clan2830-demolisher-mk-ii", "Demolisher Mk II", 80],
  ["clan2830-fury", "Fury", 80],
  ["clan2830-icaza-heavy-support", "Icaza Heavy Support", 80, "Its infantry bay is cargo space here, which is how Master Rules, Revised carries infantry. By our rounding of its engine and its turret, half a ton is left over."],
  ["clan2830-rhino", "Rhino", 80, "By our rounding of its engine and its turret, half a ton is left over."],
  ["clan2830-schrek-ppc-carrier", "Schrek PPC Carrier", 80],
  ["clan2830-steel-horse-heavy-pursuit-tank", "Steel Horse Heavy Pursuit Tank", 80],
  ["clan2830-swatter-flak-tank", "Swatter Flak Tank", 90, "By our rounding of its engine and its turret, a ton is left over."],
  ["clan2830-alacorn-heavy-tank", "Alacorn Heavy Tank", 95, "By our rounding of its engine and its turret, half a ton is left over."],
  ["clan2830-ontos", "Ontos", 95],
  ["clan2830-puma", "Puma", 95],
  ["clan2830-strum-tigre", "Strum Tigre", 100],
  ["clan2830-hell-fire-main-battle-tank", "Hell Fire Main Battle Tank", 100, "By our rounding of its engine and its turret, half a ton is left over."],
];
