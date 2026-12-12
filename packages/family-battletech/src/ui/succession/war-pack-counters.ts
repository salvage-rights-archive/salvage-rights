/**
 * The added war-pack factions, and the pieces the counter sheet makes for each. The original game's counters
 * used a colour, a unit crest and a combat value; its tokens marked JumpShips, factories, money and control.
 * The marks here are our own drawings for the factions the original five Great Houses did not cover.
 */

export type WarPackCrestKind =
  | "star"
  | "claw"
  | "falcon"
  | "wolf"
  | "wolf-empire"
  | "wolf-exile"
  | "shield"
  | "sun"
  | "sphere"
  | "mountain";

export type WarPackPieceKind =
  | "mech"
  | "conventional"
  | "leader"
  | "jumpship"
  | "factory"
  | "resource"
  | "control";

export interface WarPackFactionMark {
  id: string;
  /** The owner name the map and the colour table use. */
  name: string;
  /** The short name printed on the counter face. */
  short: string;
  crest: WarPackCrestKind;
  packs: readonly string[];
  note: string;
}

/** The factions beyond the original five Great Houses, in the order the sheet sets them out. */
export const WAR_PACK_FACTIONS: readonly WarPackFactionMark[] = [
  {
    id: "star-league",
    name: "Star League",
    short: "STAR LEAGUE",
    crest: "star",
    packs: ["Operation Serpent", "The ilClan Trial"],
    note: "The restored Star League of 3059, and the ilClan Star League on Terra.",
  },
  {
    id: "smoke-jaguar",
    name: "Smoke Jaguar",
    short: "SMOKE JAG",
    crest: "claw",
    packs: ["Operation Serpent"],
    note: "The Jaguar touman on Huntress.",
  },
  {
    id: "clan-jade-falcon",
    name: "Clan Jade Falcon",
    short: "JADE FALCON",
    crest: "falcon",
    packs: ["The Shattered Fortress", "The ilClan Trial"],
    note: "The Falcon touman from Arc-Royal to Terra.",
  },
  {
    id: "wolf-empire",
    name: "Wolf Empire",
    short: "WOLF EMPIRE",
    crest: "wolf-empire",
    packs: ["The Shattered Fortress"],
    note: "Alaric Ward's Empire in the west.",
  },
  {
    id: "clan-wolf-in-exile",
    name: "Clan Wolf-in-Exile",
    short: "WOLF-EXILE",
    crest: "wolf-exile",
    packs: ["The Shattered Fortress"],
    note: "The exiled Wolves of Arc-Royal.",
  },
  {
    id: "clan-protectorate",
    name: "Clan Protectorate",
    short: "PROTECTORATE",
    crest: "shield",
    packs: ["The Shattered Fortress"],
    note: "The Clan in the Free Worlds League.",
  },
  {
    id: "buena-collective",
    name: "Buena Collective",
    short: "BUENA",
    crest: "sun",
    packs: ["The Shattered Fortress"],
    note: "The small state on Buena.",
  },
  {
    id: "republic",
    name: "Republic of the Sphere",
    short: "REPUBLIC",
    crest: "sphere",
    packs: ["The Shattered Fortress", "The ilClan Trial"],
    note: "The Republic of Terra.",
  },
  {
    id: "clan-wolf",
    name: "Clan Wolf",
    short: "CLAN WOLF",
    crest: "wolf",
    packs: ["The ilClan Trial"],
    note: "The Wolves of Terra.",
  },
  {
    id: "isle-of-skye",
    name: "Isle of Skye",
    short: "SKYE",
    crest: "mountain",
    packs: ["The ilClan Trial"],
    note: "The region faction on Skye.",
  },
];

export const WAR_PACK_PIECE_ORDER: readonly WarPackPieceKind[] = [
  "mech",
  "conventional",
  "leader",
  "jumpship",
  "factory",
  "resource",
  "control",
];

export const WAR_PACK_PIECE_LABEL: Readonly<Record<WarPackPieceKind, string>> = {
  mech: "'Mech counter",
  conventional: "Conventional counter",
  leader: "Leader counter",
  jumpship: "JumpShip token",
  factory: "Manufacturing center token",
  resource: "Resource token",
  control: "Control token",
};
