// Players' own personal equipment from the Custom Weaponry pages of the old Solaris7 site (the Dig Digest list/solaris7-weapons keeps each page and its text).
// Fan-made in every edition and offered only when the player turns it on (rpg/engine/canon.ts, FAN_GEAR). Each figure is the page's: the ranges in its own
// units (most name none), the damage in its own dice; a weight in pounds or ounces is given in kilograms. What a page leaves out is named in `unprinted`.
// What a thing does is in our words. A page's misspelled name is corrected, and `slip` keeps the print.
import type { ItemDef } from "../engine/module";

export const SOLARIS7_GEAR_BOOK = "Solaris7: Custom Weaponry";

type Extra = Pick<ItemDef, "note" | "slip" | "cost" | "unprinted" | "category">;
const item = (page: number, name: string, stats: ItemDef["stats"], { unprinted = [], ...extra }: Extra = {}): ItemDef => {
  const missing = [...(extra.cost === undefined ? ["cost"] : []), ...unprinted];
  return {
    id: `s7-${String(page)}`,
    name,
    list: "equipment",
    category: "weapon",
    stats,
    fan: true,
    ...(missing.length === 0 ? {} : { unprinted: missing }),
    cite: { book: SOLARIS7_GEAR_BOOK, page: `page ${String(page)}` },
    ...extra,
  };
};
const printedAs = (name: string): string => `The page prints the name as "${name}".`;

export const SOLARIS7_PERSONAL: readonly ItemDef[] = [
  item(264, "Four-Barreled Laser", { short: 1, medium: 4, long: 10, damage: "40", shots: 24, heat: 5, "weight-kg": 2.3 }, { note: "Fires one, two or all four barrels at once. The page does not say whether 40 is for one barrel or for four.", slip: printedAs("4-bareld Lazer") }),
  item(998, "25mm Support MG", { short: 1, medium: 3, long: 4, damage: "3D6", shots: 250, heat: 1, "weight-kg": 9.1 }, { cost: 10000, note: "After four rounds of firing it must cool for one round." }),
  item(1290, "Soviet Dragunov", { short: 13, medium: 23, long: 33, damage: "4D6", shots: 10, "weight-kg": 4.31 }, { cost: 300, note: "-1 to the to-hit number, or -2 with its silver-tipped rounds. Comes with a case, a night scope, a silencer and flash suppressor, and 300 silver-tipped rounds. A crate costs 6,000 C-bills." }),
  item(1303, "Composite Armor", { "damage-stopped": 50, "weight-kg": 1 }, { category: "armor", cost: 600, note: "Stops 50 points of damage and halves laser damage. The price is the vest's; a full suit costs 1,600 C-bills.", slip: printedAs("composit armor") }),
  item(1309, "AWI Auto-Pistol", { short: "1-2", medium: "3-4", long: "5-8", damage: "3D6", shots: 10, "weight-kg": 1 }, { cost: 100, note: "A reload costs 2 C-bills, and a crate of pistols 2,000." }),
  item(1310, "AWI Caseless Rifle", { short: "1-12", medium: "13-36", long: "37-72", damage: "6D6+6", shots: 50, "weight-kg": 8 }),
  item(1718, ".45 cal. M-2011 Automatic Pistol", { short: "1-3", medium: "4-6", long: "7-9", damage: "5D6", shots: 9, "weight-kg": 0.23 }, { note: "+1 to hit, as the page puts it. Takes a silencer and suppressor." }),
  item(1719, "10mm M-4501 Automatic Pistol", { short: "1-4", medium: "5-7", long: "8-12", damage: "6D6", shots: "13+1", "printed-weight": ".5, no unit" }, { unprinted: ["weight-kg"] }),
  item(1723, ".45 Compact Automatic Pistol MP-055", { short: "1-3", medium: "4-6", long: "7-9", damage: "4D6", shots: 10, "printed-weight": ".25, no unit" }, { note: "Takes a silencer and suppressor.", unprinted: ["weight-kg"] }),
  item(1727, ".50 cal. Sniping Rifle", { short: "1-15", medium: "16-30", long: "31-45", damage: "12D6", shots: 10, "weight-kg": 3.4 }, { note: "+3 to hit at any time, as the page puts it. Its depleted uranium core also damages radars and communication arrays on vehicles." }),
  item(1729, "40 mm Grenade Launcher", { short: "1-9", medium: "10-18", long: "19-27", damage: "4D6", shots: 6, "weight-kg": 2 }, { note: "Takes clips of six rounds. Smoke rounds block line of sight through the area they fill. Knockout gas makes everyone in the area save against BLD or be out for 1D6 rounds." }),
  item(1735, "40mm Personal Assault Pistol", { "minimum-range": 2, short: "2-4", medium: "5-7", long: 8, damage: "4D6+9", shots: 25, heat: 2, "weight-kg": 2.3 }, { slip: printedAs("40mm personal assualt pistol") }),
  item(1797, "10mm SLAP Rounds (M-41A and M-53)", { damage: "6D6", "rounds-in-a-clip": 99, "weight-kg": 1.4 }, { category: "gear", cost: 25, note: "Light armor-piercing rounds for the M-41A Pulse Rifle and the M-53 SmartGun. The price is a clip's; a box of 990 rounds costs 250 C-bills." }),
  item(1819, "13mm EM-Railgun", { short: "1-7", medium: "7-9", long: "9-15", damage: "8 a round", shots: 30, heat: 1, "weight-kg": 5.9 }, { note: "Its scope sees through solid objects up to 90 meters deep. The page's range bands share their end figures (7 and 9)." }),
  item(1928, "2mm Gauss Rifle", { short: 1, medium: 5, long: 10, damage: "6D6 against power armor", shots: 12, "weight-kg": 5.4 }, { note: "Ignores armor. Against a target without armor it disables the part of the body it hits. It cannot be dodged. A silencer lasts one magazine, and the gun is hard to hide. A pound of ammunition is 50 shots.", slip: printedAs("2mm Guass Rifle") }),
  item(2091, ".408 Kriegz Round [A]", { short: "1-1.5", medium: "1.5-2", damage: "4D6+1", rounds: 10, "weight-kg": 0.011 }, { category: "gear", note: "A medium rifle round that only Kriegz-style rifles fire. The page's damage is \"4d+1\", read here as six-sided dice; the weight is one round's.", unprinted: ["long"] }),
  item(2180, "Paintball Gun", { "minimum-range": 2, short: 1, medium: 2, long: 3, shots: 500, heat: 1, "printed-weight": "2, no unit" }, { note: "Does no damage. It covers a 'Mech in paint, or decorates your own.", slip: printedAs("\"PaintBall Fun\""), unprinted: ["weight-kg"] }),
  item(2239, "WF Advanced Pilot Interface", { "piloting-bonus": "+1" }, { category: "gear", note: "A compact neurohelmet: +1 to piloting skill rolls. Its visor can aim when the 'Mech's own targeting system is lost, and finds ranges on foot. Its air scrubber works in a hostile atmosphere, but not in vacuum.", unprinted: ["weight-kg"] }),
  item(2322, "BBI Infantry Combat Armor", { "protection-points": 2, "weight-kg": 20 }, { category: "armor", note: "A vest, trousers and helmet of hard plastic. In the infantry rules it counts as heavy infantry armor for cost and use, but gives two points of protection in place of one. Not for jump or motorized infantry, who may still ride in tanks. Its wearer may use only rifles and lasers. The page says it has no role-playing figures." }),
  item(2349, "Mauser 1060 Assault System", { short: 2, medium: 6, long: 12, damage: "5*5D6", "weight-kg": 9.8 }, { note: "The Mauser 960 in lighter, stronger materials: it costs 1,000 C-bills more than the 960, and only high explosive destroys it.", unprinted: ["shots"] }),
  item(2607, "WF I-HUD C-Helm", { "weight-kg": 1 }, { category: "gear", note: "An infantry combat helmet with a visor that shows all sides, sees ultraviolet and infrared, X-rays up to ten meters, finds ranges and aims a linked rifle. Its laser communicator needs line of sight, and only someone with line of sight can listen in." }),
  item(2609, "WF \"Warlord\" Command Computer", {}, { category: "gear", note: "Not carried: a net of computers, satellites, trucks and DropShips that tracks and coordinates up to 30,000 troops from orbit. The page gives no figures for it.", unprinted: ["weight-kg"] }),
];

/** From an article, not a weapon page: Puch-Lorenz GAB-C 0102/I, by Taipan (12 November 2008). */
export const SOLARIS7_ARTICLE_GEAR: readonly ItemDef[] = [
  {
    id: "s7-article-800",
    name: "Puch-Lorenz GAB-C 0102/I \"Polo\" Machine Gun",
    list: "equipment",
    category: "weapon",
    stats: { "range-m": 2200, shots: 200, "weight-kg": 12.77 },
    fan: true,
    unprinted: ["cost", "damage", "short", "medium", "long"],
    note: "A 10.2 mm general-purpose machine gun of 3039 with caseless rounds in a belt that burns up, so it leaves no trace of who fired. It fires 400 to 1,750 rounds a minute. The weight is with a belt of 200. The article gives its greatest range and no damage: settle on a figure with your game master, such as your edition's own support machine gun.",
    cite: { book: "Solaris7: Puch-Lorenz GAB-C 0102/I, by Taipan", page: "article 800" },
  },
];
