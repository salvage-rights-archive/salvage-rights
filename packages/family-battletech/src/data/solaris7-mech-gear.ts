// The gear and the one house rule that the players' 'Mechs of the old Solaris7 armories need and no book prints (docs/house-rule-solaris7-mechs.md is this file for
// players). Everything else those 'Mechs carry is in a book, read under the edition each was built for. Each item is credited to where the old site had it; what the
// pages leave open is settled by the Salvage Rights Archive Team and said to be ours.
import type { Cite } from "./chassis";
import type { EquipmentGroup } from "../rules/catalog";
import type { HexapodRule } from "./hexapod";

const book = (what: string): Cite => ({ book: `Solaris7: ${what}; house rule written by the Salvage Rights Archive Team`, page: 1 });
export const CLAN_ROTARY_CITE = book("Clan Rotary AC/10 and AC/20, from the site's own weapon list");
export const ONE_SHOT_THUNDERBOLT_CITE = book("Thunderbolt (OS), as Lonely Coyote used it");
export const RECON_POD_CITE = book("Recon Pod, by the armory Kinnetic Impact Weapons Industries");

const TEAM = "the Salvage Rights Archive Team wrote out the rules and filled the gaps";

export const SOLARIS7_MECH_GEAR_CREDIT =
  "These rules let the players' 'Mechs of the old Solaris7 armories be played as they were designed. The items are the old site's and its members' ideas: the Clan Rotary AC/10 and AC/20 stood in the site's own weapon list, Lonely Coyote put one-shot Thunderbolts on three designs, and the armory Kinnetic Impact Weapons Industries sold the Recon Pod. The wording and everything marked \"Our part\" are ours.";

export const SOLARIS7_MECH_RULES: readonly HexapodRule[] = [
  {
    letter: "",
    title: "As designed",
    text: "A player's old design may be played as its designer made it where it breaks one of these construction rules: it weighs more or less than its tonnage, an item sits in a place its book bars, there are too few slots for its structure, armor or heat sinks, or its body or an item is not in the book it was built by. The check says what is wrong, as a note and not an error. Nothing else about the design changes: its armor, speed and Battle Value are those of its sheet.",
    ours: "All of it. It is for a design by someone else that cannot be put right without redesigning it, so agree on it with your opponent before the game. Each such design lists what is kept. Anything you change beyond that is checked as usual.",
  },
  {
    letter: "",
    title: "Clan Rotary AC/10",
    text: "14 tons, 7 slots, heat 3 and damage 10 for each shot, range 6/12/18, 10 shots to a ton. It fires one to six shots a turn and jams as the other rotary autocannons do.",
    ours: "The figures are the old site's. The price, 400,000 C-bills, is ours.",
  },
  {
    letter: "",
    title: "Clan Rotary AC/20",
    text: "16 tons, 10 slots, heat 7 and damage 20 for each shot, range 4/8/12, 5 shots to a ton. It fires one to six shots a turn and jams as the other rotary autocannons do. It may be split over two adjacent locations, as any ranged weapon of ten or more slots may.",
    ours: "The figures are the old site's. The price, 600,000 C-bills, is ours.",
  },
  {
    letter: "",
    title: "Thunderbolt (OS)",
    text: "1 ton, 1 slot. One Thunderbolt missile in a disposable launcher: heat 3, damage 5 to one location, minimum range 5, range 6/12/18. It fires once in a game and cannot be reloaded.",
    ours: "The pages print the name, the weight and the slot. We gave it the figures of the Thunderbolt 5 launcher (Maximum Tech, Revised, p. 84), a Battle Value of 13 (a fifth of that launcher's 64, as other one-shot launchers are valued) and half its price.",
  },
  {
    letter: "",
    title: "Recon Pod",
    text: "Half a ton, 1 slot. A video camera for all weathers that sees ultraviolet and infrared, with a range of 22/44/66 hexes and its own navigation computer.",
    ours: "The weight, slot, range and description are the armory's. The rest is ours: it works as the Recon Camera of Tactical Operations does, it costs the same, it adds no Battle Value, and on an Alpha Strike card it gives the Recon ability (RCN).",
  },
];

/** The items' Battle Value and that of a ton of their ammunition, under the old system and the new alike. The rotaries' are worked back from the Battle Values printed for the designs that carry them. */
export const SOLARIS7_MECH_GEAR_BV: Readonly<Record<string, readonly [bv: number, ammoBv?: number]>> = {
  "rotary-ac-10-clan": [778, 97],
  "rotary-ac-20-clan": [878, 110],
  "thunderbolt-5-one-shot-is": [13],
  "recon-pod-is": [0],
};

const ROTARY_CREDIT = `The Clan Rotary AC/10 and AC/20 are from the old Solaris7 site's weapon list; ${TEAM}.`;

export const SOLARIS7_MECH_GEAR: EquipmentGroup[] = [
  {
    defaults: { kind: "weapon", techBase: "clan", type: "DB, R/C", directFire: true, bayClass: "Autocannon", rulesLevel: "fan-made", checked: "text", units: ["mech", "industrialmech"], yearsInferred: true, cite: CLAN_ROTARY_CITE, credit: ROTARY_CREDIT },
    items: [
      { id: "rotary-ac-10-clan", name: "Rotary AC/10", aliases: ["RAC/10"], tons: 14, slots: 7, heat: 3, damage: "10/Shot", range: [0, 6, 12, 18], availability: [{ from: 3067 }] },
      { id: "rotary-ac-20-clan", name: "Rotary AC/20", aliases: ["RAC/20"], tons: 16, slots: 10, heat: 7, damage: "20/Shot", range: [0, 4, 8, 12], availability: [{ from: 3067 }], splittable: true },
    ],
  },
  {
    defaults: { kind: "ammunition", techBase: "clan", rulesLevel: "fan-made", checked: "text", tons: 1, slots: 1, units: ["mech", "industrialmech"], yearsInferred: true, cite: CLAN_ROTARY_CITE, credit: ROTARY_CREDIT },
    items: [
      { id: "ammo-rotary-ac-10-clan", name: "Rotary AC/10 Ammo", aliases: ["RAC/10 Ammo"], shotsPerTon: 10, availability: [{ from: 3067 }], reloadCostPerTon: 18_000 },
      { id: "ammo-rotary-ac-20-clan", name: "Rotary AC/20 Ammo", aliases: ["RAC/20 Ammo"], shotsPerTon: 5, availability: [{ from: 3067 }], reloadCostPerTon: 30_000 },
    ],
  },
  {
    defaults: { kind: "weapon", techBase: "inner-sphere", rulesLevel: "fan-made", checked: "text", tons: 1, slots: 1, units: ["mech", "industrialmech"], yearsInferred: true, cite: ONE_SHOT_THUNDERBOLT_CITE },
    items: [
      {
        id: "thunderbolt-5-one-shot-is", name: "Thunderbolt (OS)", aliases: ["Thunderbolt 5 (Disposable)"], type: "M, OS", heat: 3, damage: "5", range: [5, 6, 12, 18], availability: [{ from: 3055 }],
        credit: `The one-shot Thunderbolt is from Lonely Coyote's designs on the old Solaris7 site; ${TEAM}.`,
        printedNote: "Fires once in a game; it carries its missile and takes no ammunition (fan-made).",
      },
    ],
  },
  {
    defaults: { kind: "other", techBase: "inner-sphere", rulesLevel: "fan-made", checked: "text", tons: 0.5, slots: 1, units: ["mech", "industrialmech"], yearsInferred: true, cite: RECON_POD_CITE },
    items: [
      {
        id: "recon-pod-is", name: "Recon Pod", aliases: [], type: "E", availability: [{ from: 2750 }],
        credit: `The Recon Pod is from the armory Kinnetic Impact Weapons Industries of the old Solaris7 site; ${TEAM}.`,
        printedNote: "A camera with a range of 22/44/66 hexes, in any weather and light; works as a Recon Camera (fan-made).",
      },
    ],
  },
];
