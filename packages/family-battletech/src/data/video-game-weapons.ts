// Weapons of the BattleTech video games that no rulebook prints, with tabletop figures players worked out in public threads: the COIL
// beams of BATTLETECH (Harebrained Schemes, the Heavy Metal expansion) and the PPC-X of MechWarrior 5: Mercenaries (Solaris Showdown).
// The figures are the players'; each row credits them and links the thread. The wording is ours. What a thread leaves open (the years,
// the price, the Battle Value, the PPC-X's damage) is the Salvage Rights Archive Team's, and the credit says so.
//
// Battle Value: the weapon's damage times the longest range it reaches. The PPC, worked the same way, gives 180 against 176 printed.
//   PPC-X: 15 x 12 = 180. COIL-S: 3 x 3 = 9. COIL-M: 5 x 9 = 45. COIL-L: 7 x 15 = 105.
// A COIL hits harder the faster its 'Mech runs, and so does its Battle Value: `coilMultiple` below, used by both Battle Value systems.
// Alpha Strike (docs/solaris7-weapons-figures.md, section 5): damage / 10, the PPC-X at the 0.63 of a cluster weapon. A card has no line
// for a weapon that changes with speed, so a COIL is worth its standing figure there.
import type { Cite } from "./chassis";
import type { EquipmentGroup } from "../rules/catalog";

export const VIDEO_GAMES = "The BattleTech video games";

export const COIL_CITE: Cite = { book: "BattleTech forums: A Hare-Brained Weapon (COIL beams on the tabletop)", page: 1 };
export const PPC_X_CITE: Cite = { book: "r/battletech: the PPC-X on the tabletop", page: 1 };
const COIL_THREAD = "https://battletech.com/forums/index.php?topic=71729.0";
const PPC_X_THREAD = "https://www.reddit.com/r/battletech/comments/1hqnzwy/";

const COIL_CREDIT =
  "The COIL beams are from the video game BATTLETECH. The tabletop figures are DevianID's, from the BattleTech forums thread \"A Hare-Brained Weapon\", with Speedbump and namar13766. The years, the price and the Battle Value are the Salvage Rights Archive Team's.";
const PPC_X_CREDIT =
  "The PPC-X is from the video game MechWarrior 5: Mercenaries. The weight, slots, heat and ranges are u/Severe_Ad_5022's, from r/battletech, where u/Omega_Chris_8352 had the idea of a PPC on the cluster table. The damage, the year, the price and the Battle Value are the Salvage Rights Archive Team's.";
const COIL_NOTE =
  "+1 to hit. A 'Mech that ran multiplies its damage and heat by its movement modifier when that is over +1: twice for 5 or 6 hexes, three times for 7 to 9, four times for 10 to 17. Standing, moving 4 hexes or fewer, or jumping, it fires at the figures shown. A critical hit on it does half its damage to its own 'Mech. (fan-made)";

export const COIL_IDS: readonly string[] = ["coil-s-is", "coil-m-is", "coil-l-is"];
/** What a COIL's damage, heat and Battle Value are multiplied by, from the movement modifier of its 'Mech's best run. */
export const coilMultiple = (movementModifier: number): number => (movementModifier > 1 ? movementModifier : 1);

export const VIDEO_GAME_BV: Readonly<Record<string, number>> = { "ppc-x-is": 180, "coil-s-is": 9, "coil-m-is": 45, "coil-l-is": 105 };
export const COIL_PRICES: Readonly<Record<string, number>> = { "coil-s": 110_000, "coil-m": 220_000, "coil-l": 360_000 };
export const PPC_X_PRICES: Readonly<Record<string, number>> = { "ppc-x": 236_000 };

const defaults: EquipmentGroup["defaults"] = { kind: "weapon", techBase: "inner-sphere", rulesLevel: "fan-made", checked: "text", yearsInferred: true };
/** Made by a Clan that lasted until 2824, and sold in the Inner Sphere once a wreck's cargo came to light. */
const COIL_YEARS = [{ from: 2815, to: 2824 }, { from: 3025 }];
export const VIDEO_GAME_GEAR: EquipmentGroup[] = [
  {
    defaults: { ...defaults, units: ["mech"], cite: COIL_CITE, credit: COIL_CREDIT },
    items: [
      { id: "coil-s-is", name: "COIL-S", aliases: ["Small COIL", "COIL Small"], type: "DE", heat: 2, damage: "3", range: [0, 1, 2, 3], directFire: true, tons: 2, slots: 4, availability: COIL_YEARS, printedNote: COIL_NOTE },
      { id: "coil-m-is", name: "COIL-M", aliases: ["Medium COIL", "COIL Medium"], type: "DE", heat: 4, damage: "5", range: [0, 3, 6, 9], directFire: true, tons: 3, slots: 6, availability: COIL_YEARS, printedNote: COIL_NOTE },
      { id: "coil-l-is", name: "COIL-L", aliases: ["Large COIL", "COIL Large"], type: "DE", heat: 9, damage: "7", range: [0, 5, 10, 15], directFire: true, tons: 4, slots: 8, availability: COIL_YEARS, printedNote: COIL_NOTE },
    ],
  },
  {
    defaults: { ...defaults, units: ["mech", "industrialmech", "vehicle"], cite: PPC_X_CITE, credit: PPC_X_CREDIT },
    items: [
      {
        id: "ppc-x-is", name: "PPC-X", aliases: ["PPC-X (Solaris Arms)", "Ion Separator PPC"], type: "DE, C", heat: 10, damage: "15-C", range: [0, 5, 9, 12], tons: 7, slots: 3, availability: [{ from: 3015 }],
        printedNote: "-1 to hit. Fires three bolts of 5 damage: roll on the 3 column of the Cluster Hits Table for how many hit, and a location for each. (fan-made)",
      },
    ],
  },
];

/** The thread each row's figures are from. */
export const videoGameThread = (id: string): string => (COIL_IDS.includes(id) ? COIL_THREAD : PPC_X_THREAD);
