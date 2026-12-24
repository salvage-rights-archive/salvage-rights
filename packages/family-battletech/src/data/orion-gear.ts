// Equipment of "Technical Readout 3062 Addendum: Orion Aerospace LTD" by Johannes Mohr, a fan book the BattleTech Fanon Wiki links. It is still
// online, so the wording here is ours and each item links the file; the book's own text is not kept. Weight, heat, damage, range and price are
// the book's. What it leaves open (the Laser Cannon's slots, every Battle Value) is the Salvage Rights Archive Team's, and the credit says so.
//
// Battle Value. The Laser Cannon: damage times the longest range, as our other unprinted weapons (data/video-game-weapons.ts): 15 x 25 = 375.
// An ER PPC worked the same way gives 230 against 229 printed. The Black Knight: a Guardian's 61 for 6 hexes, so 61 x 9 / 6 = 92 for 9.
// The Hawkeye: +3 on the Cluster Hits Table is the Artemis V's, so it raises its launcher by the same 30 percent.
//
// The book's missiles are not builder items: they are table rules (ORION_RULES).
import type { Cite } from "./chassis";
import type { HexapodRule } from "./hexapod";
import type { EquipmentGroup } from "../rules/catalog";
import type { SiteRules } from "./site-rules";

export const ORION = "Orion Aerospace";
/** The lead of the wiki that links the book. */
export const ORION_SITE_ID = "fanonwiki";
export const ORION_ADDENDUM = "https://drive.google.com/file/d/1n8EUzrL5NFlGy4wsVWoxRdy5ankNjmbz/view";
export const ORION_BOOK = "https://drive.google.com/file/d/13tB24BTetQcV7XDGzcVLdnqJh8pGTXDK/view";

const cite = (item: string): Cite => ({ book: `Orion Aerospace TRO 3062 Addendum: ${item}`, page: 1 });
export const LASER_CANNON_CITE = cite("Laser Cannon");
export const HAWKEYE_CITE = cite("Hawkeye FCS");
export const BLACK_KNIGHT_CITE = cite("Black Knight EWS");
const credit = (item: string, ours: string): string => `The ${item} is Johannes Mohr's, from Technical Readout 3062 Addendum: Orion Aerospace LTD. ${ours} the Salvage Rights Archive Team's.`;

export const ORION_BV: Readonly<Record<string, number>> = { "laser-cannon-is": 375, "black-knight-ews-is": 92 };
export const HAWKEYE_ID = "hawkeye-fcs-is";
export const HAWKEYE_FACTOR = 1.3;

const defaults: EquipmentGroup["defaults"] = { techBase: "inner-sphere", rulesLevel: "fan-made", checked: "text", units: ["mech", "industrialmech", "vehicle"], availability: [{ from: 3063 }] };

export const ORION_GEAR: EquipmentGroup[] = [
  {
    defaults: { ...defaults, kind: "weapon", cite: LASER_CANNON_CITE, credit: credit("Laser Cannon", "The slots and the Battle Value are") },
    items: [
      {
        id: "laser-cannon-is", name: "Laser Cannon", aliases: ["Orion Laser Cannon"], type: "DE", heat: 16, damage: "15", range: [5, 8, 17, 25], directFire: true, tons: 7.5, slots: 4,
        printedNote: "Two large laser tubes that fire one short burst. The book means it for DropShips and JumpShips. (fan-made)",
      },
    ],
  },
  {
    defaults: { ...defaults, kind: "other", cite: HAWKEYE_CITE, credit: credit("Hawkeye FCS", "The Battle Value is") },
    items: [
      {
        id: HAWKEYE_ID, name: "Hawkeye FCS", aliases: ["Hawkeye Fire Control System"], tons: 0.5, slots: 1, needs: "launcher", by: { vehicle: { slots: 0 } },
        printedNote: "Follows the Artemis IV rules and uses its ammunition, with +3 in place of +2 on the Cluster Hits Table. At the table one Hawkeye may serve two launchers of the same type; the builder counts one. (fan-made)",
      },
    ],
  },
  {
    defaults: { ...defaults, kind: "other", cite: BLACK_KNIGHT_CITE, credit: credit("Black Knight EWS", "The Battle Value is") },
    items: [
      {
        id: "black-knight-ews-is", name: "Black Knight EWS", aliases: ["Black Knight Electronic Warfare Suite"], tons: 0.5, slots: 1, by: { vehicle: { slots: 1 } },
        printedNote: "Works as a Guardian ECM Suite, out to 9 hexes instead of 6. It also jams radar and radio. (fan-made)",
      },
    ],
  },
];

const rule = (title: string, text: string, ours?: string): HexapodRule => ({ letter: "", title, text, ...(ours === undefined ? {} : { ours }) });

export const ORION_RULES: SiteRules = {
  id: ORION_SITE_ID,
  maker: "Johannes Mohr",
  name: "Orion Aerospace: missiles and sights",
  line: "Heavy fan-made missiles and two fire control systems for 3063, by Johannes Mohr.",
  credit: "This is the outline of part of Technical Readout 3062 Addendum: Orion Aerospace LTD, a fan book by Johannes Mohr that the BattleTech Fanon Wiki links. The book is still online, so the wording here is ours. Its Laser Cannon, Hawkeye FCS and Black Knight EWS are in the builders as Fan-made gear.",
  pages: [
    ["Technical Readout 3062 Addendum", ORION_ADDENDUM],
    ["Technical Readout 3062", ORION_BOOK],
  ],
  rules: [
    rule("Arrow V missile", "Fired from an Arrow IV launcher: 15 heat, and 100 damage to the target's hex with none around it. One kind homes on a laser TAG, the other on the target's heat. An anti-missile system can shoot it down. A launcher costs 450,000 C-bills and a ton holds five: 15,000 C-bills for the laser kind, 20,000 for the heat kind.", "At 100 damage a hit, agree on it before the game."),
    rule("Hellfire missile", "Two kinds, as the Arrow V: 5 heat and 45 damage. The rail it hangs from weighs 200 pounds and costs 2,500 C-bills. A ton holds twenty: 120,000 C-bills for the laser kind, 125,000 for the heat kind. An anti-missile system can shoot it down."),
    rule("Range in the air", "Both missiles reach 10 km. Against ships the Arrow V does 10 points of capital damage and the Hellfire 5."),
    rule("LRM-X and SRM-X", "Warheads for standard launchers: 5 damage for each LRM and 10 for each SRM, at twice the price of a normal ton. All else stays the same."),
    rule("TargeTrak II", "A sight that zooms two to five times, for 'Mechs and fighters. Aimed shots have no penalty to hit. 1 kg and 10,000 C-bills."),
    rule("DuoTrak", "For DropShips and JumpShips: a gunner fires at two targets at once with no penalty. 1 ton and 200,000 C-bills."),
    rule("TAG pods", "A satchel for infantry reaches 12 hexes, weighs 10 kg and costs 15,000 C-bills. A pod under a fighter's wing reaches 10 km, weighs 250 pounds and costs 300,000 C-bills."),
  ],
};
