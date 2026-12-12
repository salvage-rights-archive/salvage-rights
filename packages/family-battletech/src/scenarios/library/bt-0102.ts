// BattleTechnology issue 0102 (printed 1987): three of its scenarios, read from the page images (pp. 52-57). Figures and rules in our own words; the
// maps are recipes of size and ground, never the page's art. Hex names on the Hide and Seek page run 0114 to 0815: two figures of columns, two of
// rows counted from 11, so `hide` below turns "0114" into column 1, row 4.
import type { HexCoord } from "../../maps/format";
import type { Scenario } from "../types";

const SOURCE = { book: "BattleTechnology Issue 0102", issue: "0102", year: 1987 } as const;

/** A CityTech hex number on the Hide and Seek map ("0114": column 01, row 14, the map's rows being 11 to 15). */
const hide = (code: string): HexCoord => ({ column: Number(code.slice(0, 2)), row: Number(code.slice(2)) - 10 });

/** The building markers on the Hide and Seek page: the hex each covers (the page's art is partly cut off) and the levels its tag prints. */
const BUILDINGS: [codes: string[], levels: number][] = [
  [["0111", "0211"], 3],
  [["0312"], 2],
  [["0411", "0511"], 3],
  [["0513", "0613"], 3],
  [["0113"], 4],
  [["0314"], 2],
  [["0214", "0215"], 2],
  [["0615"], 3],
  [["0811", "0812"], 1],
  [["0814"], 2],
];

export const HIDE_AND_SEEK: Scenario = {
  id: "bt-0102-hide-and-seek",
  name: "Hide and Seek",
  source: { ...SOURCE, pages: [52, 53], inUniverse: "3022-09-27" },
  baseRules: ["advanced", "citytech"],
  map: {
    name: "Hide and Seek: Droman Avenue, Penobscot",
    columns: 8,
    rows: 5,
    basis: "printed",
    reference: "The CityTech map's stretch of Droman Avenue, hexes 0114 to 0815, with the building markers of the page set out on it.",
    base: "pavement",
    paint: BUILDINGS.map(([codes, levels]) => ({ terrain: "building" as const, elevation: levels, hexes: codes.map(hide) })),
    hexNotes: [
      { at: hide("0114"), note: "The Atlas comes on here." },
      { at: hide("0811"), note: "If the Atlas reaches this hex unattacked, the attacker wins." },
    ],
    approximate: true,
    notes:
      "A street of pavement between building markers. The markers on the page are art that is partly cut off, so which hexes each covers is our reading; a building's levels are the figure its tag prints. A 'Mech hides by entering a building; the board cannot yet hide a unit, so the defenders are held off the board and set up by hand.",
  },
  sides: [
    {
      name: "Marik raider",
      role: "Attacker",
      zone: { kind: "hexes", hexes: [hide("0114")] },
      deployment: "The lone Atlas comes onto the board on turn 1 at hex 0114 and walks up Droman Avenue.",
      roster: [
        {
          key: "atlas",
          design: { chassis: "Atlas", model: "AS7-D", printedTons: 100 },
          pilot: { name: "Col. Marcus Galliani", piloting: 3, gunnery: 2 },
          placement: { kind: "hex", at: hide("0114"), facing: 1 },
        },
      ],
    },
    {
      name: "Steiner mercenary (Varrick's Vandals)",
      role: "Defender",
      zone: { kind: "area", from: { column: 1, row: 1 }, to: { column: 8, row: 5 } },
      deployment: "The four lights hide among the buildings. Their hexes are noted in secret; a unit is put on the board only when it attacks or the Atlas has a clear line of sight to it. A unit in the open on Droman Avenue is on the board from the start.",
      roster: [
        { key: "panther", design: { chassis: "Panther" }, pilot: { name: "Lt. David Fletcher", piloting: 4, gunnery: 3 }, placement: { kind: "hold", reason: "hidden", text: "Hidden in a building; put on the board when it attacks or is seen." } },
        { key: "urbanmech", design: { chassis: "UrbanMech" }, pilot: { name: "Brad Finnegan", piloting: 4, gunnery: 3 }, placement: { kind: "hold", reason: "hidden", text: "Hidden in a building; put on the board when it attacks or is seen." } },
        { key: "wasp", design: { chassis: "Wasp" }, pilot: { name: "Paula Mason", piloting: 4, gunnery: 3 }, placement: { kind: "hold", reason: "hidden", text: "Hidden in a building; put on the board when it attacks or is seen." } },
        {
          key: "stinger",
          design: { chassis: "Stinger" },
          pilot: { name: "Fred Jurgen", piloting: 3, gunnery: 3 },
          start: { damage: [{ location: "LA", armor: 3, internal: 2 }, { location: "CT", armor: 4 }] },
          placement: { kind: "hold", reason: "hidden", text: "Hidden in a building; put on the board when it attacks or is seen." },
        },
      ],
    },
  ],
  rules: [
    { option: "scenario.hidden-setup", params: { side: 1 }, text: "The defenders are placed in secret and appear when they attack or the Atlas has a clear line of sight to one. Every defender is assumed to have entered its building undamaged." },
    { option: "scenario.restricted-advance", params: { unit: "atlas", route: "Droman Avenue", maxMovement: 3 }, text: "Until it is attacked the Atlas stays on Droman Avenue and spends at most 3 movement points a turn; it may stop, turn or go slower." },
    { option: "scenario.first-attack-facing", params: { unit: "atlas" }, text: "The first time it is fired on while a defender is still hidden, the Atlas must turn to face its attacker if shot from the rear; against two or more attackers its player chooses which to face. This holds for that first turn only." },
    { option: "scenario.buildings-pre-damaged", params: { dice: "2D6" }, text: "Each building on the map has already taken 2D6 points of damage; a building a 'Mech enters takes more by the CityTech rules." },
  ],
  victory: [
    { label: "Attacker's victory", side: 0, score: 2, all: [{ kind: "destroyed", side: 1, min: 2 }, { kind: "destroyed", side: 0, max: 0 }], text: "At least two defending 'Mechs destroyed and the Atlas not destroyed." },
    { label: "Attacker's victory (unattacked)", side: 0, score: 2, all: [{ kind: "flag", flag: "atlas-reached-exit-unattacked" }], text: "The Atlas reaches the upper right hex without being attacked at all." },
    { label: "Defender's victory", side: 1, score: 2, all: [{ kind: "destroyed", side: 0, units: ["atlas"], min: 1 }], text: "The Atlas is destroyed." },
  ],
  turnLimit: null,
  notes: [
    "Any other result is a draw.",
    "Optional variation: the Atlas may enter anywhere on the map and move as its player likes before the battle starts; the defenders then plan without knowing its route.",
    "Played with the advanced rules and the CityTech rules for cities and buildings.",
  ],
  slips: [
    "The page names the Atlas's goal hex as 0810 and calls it the upper right hex, but the map it prints numbers its rows 11 to 15, so the upper right hex is 0811. We use 0811.",
    "The victory paragraph says the attacker must destroy two of 'the attacking 'Mechs'; the attacker is the lone Atlas and the two must be defenders. We read it so.",
  ],
};

export const TO_SAVE_THE_DRAGON: Scenario = {
  id: "bt-0102-to-save-the-dragon",
  name: "To Save the Dragon",
  source: { ...SOURCE, pages: [54, 55], inUniverse: "3027-07-23" },
  baseRules: ["advanced"],
  map: {
    name: "To Save the Dragon: two BattleTech map sheets",
    columns: 30,
    rows: 17,
    basis: "printed",
    reference: "Two standard BattleTech map sheets side by side, the west sheet on the left and the east sheet on the right, north at the top, as the page lays them out.",
    approximate: true,
    notes:
      "Open ground stands in for the printed sheets' terrain, which is art we do not copy; load a map file of the two sheets to play on real ground. The west sheet is columns 1 to 15 and the east sheet columns 16 to 30.",
  },
  sides: [
    {
      name: "Kurita (Daggers of Death)",
      role: "Defender",
      zone: { kind: "area", from: { column: 1, row: 1 }, to: { column: 15, row: 17 } },
      deployment:
        "Rodgers' damaged Dragon is set up first, on the east map within ten hexes of its east edge. Any three of the other six set up where the player likes on the west map; the last three come on from the west edge of the west map at the start of turn 3.",
      roster: [
        {
          key: "rodgers",
          design: { chassis: "Dragon" },
          pilot: { name: "Capt. George Rodgers", rating: "veteran" },
          start: { damage: [{ location: "RL", armor: 10 }, { location: "CT", armor: 7 }] },
          placement: { kind: "hex", at: { column: 26, row: 9 }, facing: 4 },
          note: "The page lets the player set the Dragon anywhere within ten hexes of the east edge; this is a starting suggestion.",
        },
        ...(
          [
            ["takai", "Crusader", "Tom Takai", "veteran"],
            ["cummings", "Centurion", "Lisa Cummings", "veteran"],
            ["yavin", "Dervish", "Willy Yavin", "regular"],
            ["addison", "Panther", "Lt. Alaya Addison", "veteran"],
            ["fellini", "Phoenix Hawk", "Sgt. Nick Fellini", "veteran"],
            ["rodrigo", "Stinger", "Francis Rodrigo", "regular"],
          ] as const
        ).map(([key, chassis, name, rating]) => ({
          key,
          design: { chassis },
          pilot: { name, rating },
          placement: { kind: "hold" as const, reason: "player-choice" as const, arrival: { edge: "west" as const, turn: 3 }, text: "Three of these six set up anywhere on the west map; the other three enter from the west edge at the start of turn 3." },
        })),
      ],
    },
    {
      name: "Davion (Galtor Defense Legion)",
      role: "Attacker",
      zone: { kind: "area", from: { column: 16, row: 1 }, to: { column: 30, row: 17 } },
      deployment:
        "After the Dragon is placed, any five of the nine set up anywhere on the east map, with no more than one of them within 3 hexes of the Dragon. The other four may enter from the east edge on combat round 2 or after.",
      roster: (
        [
          ["sims", "Marauder", "Capt. Harrison Sims", "veteran"],
          ["white", "Archer", "Dennis White", "regular"],
          ["vane", "Centurion", "Lt. Kelly Vane", "regular"],
          ["trelawny", "Enforcer", "Jorad Trelawny", "regular"],
          ["gallini", "Archer", "Pietro Gallini", "regular"],
          ["cavendish", "Blackjack", "Fredrick Cavendish", "regular"],
          ["gregg", "Valkyrie", "Lt. Janet Gregg", "regular"],
          ["oshay", "Cicada", "Kevin O'Shay", "green"],
          ["gomez", "Wasp", "Bela Gomez", "green"],
        ] as const
      ).map(([key, chassis, name, rating]) => ({
        key,
        design: { chassis },
        pilot: { name, rating },
        placement: { kind: "hold" as const, reason: "player-choice" as const, arrival: { edge: "east" as const, turn: 2 }, text: "Five of these nine set up on the east map; the other four enter from the east edge on combat round 2 or after." },
      })),
    },
  ],
  rules: [
    { option: "scenario.setup-distance", params: { unit: "rodgers", side: 1, maxUnits: 1, hexes: 3 }, text: "At most one Davion 'Mech may start within 3 hexes of Rodgers' Dragon." },
    { option: "scenario.setup-distance", params: { unit: "rodgers", edge: "east", hexes: 10 }, text: "The Dragon starts within ten hexes of the east edge of the east map." },
    { option: "scenario.reinforcements", params: { side: 0, count: 3, edge: "west", turn: 3 }, text: "Three Kurita 'Mechs enter from the west edge of the west map at the start of turn 3." },
    { option: "scenario.reinforcements", params: { side: 1, count: 4, edge: "east", turn: 2 }, text: "Four Davion 'Mechs may enter from the east edge on combat round 2 or after." },
  ],
  victory: [
    { label: "Spectacular victory (Kurita)", side: 0, score: 3, all: [{ kind: "flag", flag: "rodgers-rescued" }, { kind: "destroyed", side: 1, min: 5 }], text: "Rodgers rescued, five or more Davion 'Mechs destroyed." },
    { label: "Decisive victory (Kurita)", side: 0, score: 2, all: [{ kind: "flag", flag: "rodgers-rescued" }, { kind: "destroyed", side: 1, min: 2, max: 4 }], text: "Rodgers rescued, two to four Davion 'Mechs destroyed." },
    { label: "Tactical victory (Kurita)", side: 0, score: 1, all: [{ kind: "flag", flag: "rodgers-rescued" }], text: "Rodgers rescued, whatever the losses." },
    { label: "Spectacular victory (Davion)", side: 1, score: 4, all: [{ kind: "destroyed", side: 0, min: 5 }, { kind: "destroyed", side: 1, max: 2 }], text: "Five or more Kurita 'Mechs destroyed with no more than two Davion 'Mechs lost." },
    { label: "Decisive victory (Davion)", side: 1, score: 3, all: [{ kind: "destroyed", side: 0, min: 5 }, { kind: "destroyed", side: 1, max: 4 }], text: "Five or more Kurita 'Mechs destroyed with no more than four Davion 'Mechs destroyed." },
    { label: "Victory (Davion)", side: 1, score: 2, all: [{ kind: "destroyed-more", side: 1 }], text: "More Kurita 'Mechs destroyed than Davion 'Mechs." },
    { label: "Tactical victory (Davion)", side: 1, score: 1, all: [{ kind: "flag", flag: "kurita-destroyed-or-driven-off-before-turn-15" }], text: "Kurita 'Mechs destroyed or driven off the board before turn 15." },
  ],
  turnLimit: null,
  notes: [
    "The Kurita player must rescue Captain Rodgers and do as much damage as possible; the Davion player must destroy as many Kurita 'Mechs as possible.",
    "Both sides may claim at least a tactical victory.",
    "The page gives each pilot a rating word, not skills; we do not turn a rating into skills, so the card shows the word.",
  ],
};

export const DAGGERS_EDGE: Scenario = {
  id: "bt-0102-daggers-edge",
  name: "Dagger's Edge",
  source: { ...SOURCE, pages: [56, 57], inUniverse: "3027-08-27" },
  baseRules: ["advanced"],
  map: {
    name: "Dagger's Edge: Hill 091",
    columns: 30,
    rows: 17,
    basis: "free",
    reference: "The page's contour sketch of Hill 091, or two standard BattleTech map sheets (or blank hex sheets) with their terrain ignored, as the page allows.",
    notes:
      "The page says terrain played little part in the fight and allows two standard sheets with their features ignored, so this is open ground of two sheets' size (our choice: the page prints no size). The Kurita 'Mech starts near the middle; the Davion 'Mech within three hexes of it.",
  },
  sides: [
    {
      name: "Kurita (Daggers of Death, Company B)",
      role: "Defender",
      zone: { kind: "area", from: { column: 12, row: 6 }, to: { column: 15, row: 12 } },
      deployment: "Captain Addison starts on any hex of the player's choice near the middle of the map. Lieutenant Falk enters the east edge on the first turn the player rolls a 5 or a 6 on 1D6.",
      roster: [
        {
          key: "addison",
          design: { chassis: "Thunderbolt", model: "TDR-5S" },
          pilot: { name: "Capt. Alaya Addison", piloting: 3, gunnery: 3, rating: "veteran" },
          start: { damage: [{ location: "RT", armor: 5 }, { location: "CT", armor: 3 }, { location: "LA", armor: 2 }], inoperative: ["right-arm heavy laser"] },
          placement: { kind: "zone" },
        },
        {
          key: "falk",
          design: { chassis: "Griffin" },
          pilot: { name: "Lt. Morgan Falk", piloting: 3, gunnery: 2, rating: "veteran" },
          start: { damage: [{ location: "CT", armor: 5 }] },
          placement: { kind: "hold", reason: "roll", arrival: { edge: "east", roll: "5 or 6 on 1D6, rolled each turn from turn 1" }, text: "Enters from the east edge on the first turn the Kurita player rolls a 5 or a 6 on 1D6." },
          note: "Carries two tons of LRM ammunition in the right torso that explode for 120 points.",
        },
      ],
    },
    {
      name: "Davion (Major Wendell Jones)",
      role: "Attacker",
      zone: { kind: "area", from: { column: 16, row: 6 }, to: { column: 19, row: 12 } },
      deployment: "Major Jones sets up on any hex within three hexes of Captain Addison's Thunderbolt, and holds the initiative for the first combat round.",
      roster: [
        {
          key: "jones",
          design: { chassis: "Marauder", model: "MAD-3R" },
          pilot: { name: "Maj. Wendell Jones", piloting: 3, gunnery: 3, rating: "veteran" },
          placement: { kind: "zone" },
        },
      ],
    },
  ],
  rules: [
    { option: "scenario.extra-heat", params: { unit: "jones", location: "RA", weapons: "laser,ppc", heat: 2 }, text: "Every time Jones' right-arm laser or PPC fires, the Marauder builds 2 extra heat points." },
    { option: "scenario.arrival-roll", params: { unit: "falk", edge: "east", die: "1D6", needs: "5-6" }, text: "Falk's Griffin enters from the east edge on the first turn its player rolls a 5 or a 6 on 1D6." },
    { option: "scenario.first-initiative", params: { side: 1, rounds: 1 }, text: "Jones has the initiative for the first combat round." },
    {
      option: "scenario.ammo-explosion-transfer",
      params: { unit: "falk", points: 120, grappleShare: 0.5, adjacentDivisor: 6, group: 5 },
      text: "Falk's Griffin holds 120 points of explosive ammunition. If it explodes while the Griffin is grappling the Marauder in a physical attack, the Marauder takes half of the 120 points left after the Griffin's internal structure boxes are filled; if it is only adjacent, each adjacent 'Mech takes the remainder divided by 6. Damage goes in groups of five, placed at random.",
    },
  ],
  victory: [
    { label: "Spectacular victory (Davion)", side: 1, score: 4, all: [{ kind: "destroyed", side: 0, min: 2 }, { kind: "exited", side: 1, units: ["jones"], edge: "east", byTurn: 10 }], text: "Thunderbolt and Griffin destroyed, Marauder off the east edge on turn 10 or before." },
    { label: "Decisive victory (Davion)", side: 1, score: 3, all: [{ kind: "flag", flag: "kurita-both-destroyed-or-off-map" }, { kind: "turn", atLeast: 11, atMost: 20 }], text: "Thunderbolt and Griffin destroyed or forced off the map on turns 11 to 20." },
    { label: "Marginal victory (Davion)", side: 1, score: 2, all: [{ kind: "destroyed", side: 0, min: 1 }, { kind: "operational", side: 1, min: 1 }, { kind: "turn", atLeast: 20 }], text: "Thunderbolt or Griffin destroyed, Marauder still on the map on turn 20." },
    { label: "Defeat (Davion)", side: 1, score: -1, all: [{ kind: "destroyed", side: 1, min: 1 }], text: "Marauder destroyed." },
    { label: "Defeat (Davion)", side: 1, score: -1, all: [{ kind: "flag", flag: "marauder-cannot-move" }], text: "Marauder so badly damaged it cannot move." },
    { label: "Spectacular victory (Kurita)", side: 0, score: 4, all: [{ kind: "destroyed", side: 1, min: 1 }, { kind: "operational", side: 0, min: 2 }], text: "Marauder destroyed, Thunderbolt and Griffin both still working." },
    { label: "Expensive victory (Kurita)", side: 0, score: 3, all: [{ kind: "destroyed", side: 1, min: 1 }, { kind: "destroyed", side: 0, min: 1, max: 1 }, { kind: "operational", side: 0, min: 1 }], text: "Marauder destroyed, one of Thunderbolt and Griffin destroyed, one survivor still working." },
    { label: "Tactical victory (Kurita)", side: 0, score: 2, all: [{ kind: "exited", side: 0, edge: "east", min: 2 }], text: "Thunderbolt and Griffin withdraw off the east edge; at least one joins the retreat farther east." },
    { label: "Marginal tactical victory (Kurita)", side: 0, score: 1, all: [{ kind: "exited", side: 0, edge: "east", min: 1 }, { kind: "destroyed", side: 0, min: 1 }], text: "One withdraws off the east edge and the other is destroyed." },
    { label: "Defeat (Kurita)", side: 0, score: -1, all: [{ kind: "destroyed", side: 0, min: 2 }, { kind: "operational", side: 1, min: 1 }], text: "Both destroyed, Marauder still working." },
  ],
  turnLimit: 20,
  notes: [
    "Both sides may claim a victory (for example Davion marginal and Kurita marginal tactical).",
    "A Kurita tactical victory still loses the battle: the Kurita line retreats.",
    "Played with all the advanced rules. The Griffin explosion rule is the one the page says it describes in the story 'A Dagger's Death'.",
  ],
};

export const BT_0102_SCENARIOS: readonly Scenario[] = [HIDE_AND_SEEK, TO_SAVE_THE_DRAGON, DAGGERS_EDGE];
