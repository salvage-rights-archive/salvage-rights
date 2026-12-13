/**
 * The full counter set for the added war-pack sides. The pack membership, unit counts and combat edge come from
 * WAR_PACKS; only the short names, crests and notes are kept here. The original game's counters used a colour, a
 * unit crest and a combat value; its tokens marked JumpShips, factories, money and control. The marks are our own.
 */

import {
  GREAT_HOUSES,
  WAR_PACKS,
  type WarPack,
  type WarPackId,
  type WarPackSide,
  type WarPackUnitKind,
} from "../../table/games/war-pack-data";
import { WAR_PACK_HIT_ON } from "../../table/games/war-packs";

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
  | "mountain"
  | "bear"
  | "comstar"
  | "word-of-blake"
  | "amaris"
  | "bull"
  | "chalice"
  | "wing"
  | "rim-star"
  | "adder"
  | "snowflake"
  | "shark";

export type WarPackPieceKind =
  | "mech"
  | "conventional"
  | "militia"
  | "leader"
  | "jumpship"
  | "factory"
  | "resource"
  | "control";

export interface WarPackPieceSpec {
  kind: WarPackPieceKind;
  value: number;
}

export interface WarPackCounterSide {
  /** Unique across packs, because a faction can fight in more than one pack. */
  key: string;
  packTitle: string;
  name: string;
  /** The short name printed on the counter face. */
  short: string;
  crest: WarPackCrestKind;
  note: string;
  counts: Readonly<Record<WarPackUnitKind, number>>;
  /** The 'Mechs the side starts with, when the pack adds more later. */
  startMech?: number;
  pieces: readonly WarPackPieceSpec[];
}

export interface WarPackCounterGroup {
  id: WarPackId;
  title: string;
  years: string;
  sides: readonly WarPackCounterSide[];
}

interface WarPackFactionMark {
  short: string;
  crest: WarPackCrestKind;
  note: string;
}

const JADE_FALCON_MARK: WarPackFactionMark = {
  short: "JADE FALCON",
  crest: "falcon",
  note: "The Falcon touman from Arc-Royal to Terra.",
};

const MARKS: Readonly<Record<string, WarPackFactionMark>> = {
  "star-league": {
    short: "STAR LEAGUE",
    crest: "star",
    note: "The restored Star League of 3059.",
  },
  "smoke-jaguar": {
    short: "SMOKE JAG",
    crest: "claw",
    note: "The Jaguar touman on Huntress.",
  },
  "clan-ghost-bear": {
    short: "GHOST BEAR",
    crest: "bear",
    note: "The Ghost Bear touman in the Combine.",
  },
  comstar: {
    short: "COMSTAR",
    crest: "comstar",
    note: "The Com Guards of Tukayyid.",
  },
  "word-of-blake": {
    short: "WORD OF BLAKE",
    crest: "word-of-blake",
    note: "The Word's Protectorate and the Manei Domini.",
  },
  "amaris-empire": {
    short: "AMARIS",
    crest: "amaris",
    note: "The Amaris Empire on Terra.",
  },
  "taurian-concordat": {
    short: "TAURIANS",
    crest: "bull",
    note: "The Taurian Concordat of Taurus.",
  },
  "magistracy-of-canopus": {
    short: "CANOPUS",
    crest: "chalice",
    note: "The Magistracy of Canopus.",
  },
  "outworlds-alliance": {
    short: "OUTWORLDS",
    crest: "wing",
    note: "The Outworlds Alliance of Alpheratz.",
  },
  "rim-worlds-republic": {
    short: "RIM WORLDS",
    crest: "rim-star",
    note: "The Rim Worlds Republic of Apollo.",
  },
  "star-adder": {
    short: "STAR ADDER",
    crest: "adder",
    note: "The Star Adder touman of Strana Mechty.",
  },
  "ice-hellion": {
    short: "ICE HELLION",
    crest: "snowflake",
    note: "The Ice Hellion touman of Ironhold.",
  },
  "diamond-shark": {
    short: "DIAMOND SHARK",
    crest: "shark",
    note: "The Diamond Shark touman of Tathis.",
  },
  republic: {
    short: "REPUBLIC",
    crest: "sphere",
    note: "The Republic of Terra.",
  },
  "jade-falcon": JADE_FALCON_MARK,
  "clan-jade-falcon": JADE_FALCON_MARK,
  "wolf-empire": {
    short: "WOLF EMPIRE",
    crest: "wolf-empire",
    note: "Alaric Ward's Empire in the west.",
  },
  "wolf-in-exile": {
    short: "WOLF-EXILE",
    crest: "wolf-exile",
    note: "The exiled Wolves of Arc-Royal.",
  },
  "clan-protectorate": {
    short: "PROTECTORATE",
    crest: "shield",
    note: "The Clan in the Free Worlds League.",
  },
  "buena-collective": {
    short: "BUENA",
    crest: "sun",
    note: "The small state on Buena.",
  },
  "clan-wolf": {
    short: "CLAN WOLF",
    crest: "wolf",
    note: "The Wolves of Terra.",
  },
  "isle-of-skye": {
    short: "SKYE",
    crest: "mountain",
    note: "Holds Skye; it fields no units in the pack.",
  },
  "star-league-3152": {
    short: "STAR LEAGUE",
    crest: "star",
    note: "Holds Terra in 3152; it fields no units in the pack.",
  },
  "federated-suns": {
    short: "FED SUNS",
    crest: "sun",
    note: "The Federated Suns in the Jihad.",
  },
  "lyran-commonwealth": {
    short: "LYRANS",
    crest: "mountain",
    note: "The Lyran Commonwealth in the Jihad.",
  },
  "draconis-combine": {
    short: "KURITA",
    crest: "shield",
    note: "The Draconis Combine in the Jihad.",
  },
  "free-worlds-league": {
    short: "MARIK",
    crest: "chalice",
    note: "The Free Worlds League in the Jihad.",
  },
  "capellan-confederation": {
    short: "LIAO",
    crest: "wing",
    note: "The Capellan Confederation in the Jihad.",
  },
};

/** The Smoke Jaguars receive 2 'Mechs in turn 3 of Operation Serpent. */
const REINFORCEMENTS: Readonly<Record<string, number>> = {
  "serpent:smoke-jaguar": 2,
};

/** A faction that owns a region but is not a playable side of that pack. */
const REGION_ONLY: readonly { id: string; name: string; packs: readonly WarPackId[] }[] = [
  { id: "isle-of-skye", name: "Isle of Skye", packs: ["ilclan"] },
  { id: "star-league", name: "Star League", packs: ["ilclan"] },
];

export const WAR_PACK_PIECE_LABEL: Readonly<Record<WarPackPieceKind, string>> = {
  mech: "'Mech counter",
  conventional: "Conventional counter",
  militia: "Militia counter",
  leader: "Leader counter",
  jumpship: "JumpShip transport marker",
  factory: "Manufacturing center token",
  resource: "Resource token",
  control: "Control token",
};

/** The base value of each piece. Unit values add the side's combat edge. */
export const WAR_PACK_PIECE_BASE_VALUE: Readonly<Record<WarPackPieceKind, number>> = {
  mech: WAR_PACK_HIT_ON.mech,
  conventional: WAR_PACK_HIT_ON.conventional,
  militia: WAR_PACK_HIT_ON.militia,
  leader: 1,
  jumpship: 5,
  factory: 3,
  resource: 5,
  control: 1,
};

export function warPackPieceValue(kind: WarPackPieceKind, combat: number): number {
  const base = WAR_PACK_PIECE_BASE_VALUE[kind];
  return kind === "mech" || kind === "conventional" || kind === "militia" ? base + combat : base;
}

function markFor(id: string, name: string): WarPackFactionMark {
  const mark = MARKS[id];
  if (mark === undefined) throw new Error(`no counter mark for ${name}`);
  return mark;
}

/**
 * The JumpShip 5 markers a side needs. All movement uses JumpShips: a 'Mech or militia takes 1 place and a
 * conventional unit takes 2, and one marker carries 5. The counts the war packs give match this rule.
 */
export function warPackTransportMarkers(counts: Readonly<Record<WarPackUnitKind, number>>): number {
  const lift = counts.mech + counts.conventional * 2 + counts.militia;
  return lift === 0 ? 0 : Math.ceil(lift / 5);
}

function piecesFor(counts: Readonly<Record<WarPackUnitKind, number>>, combat: number): WarPackPieceSpec[] {
  const units = (kind: WarPackUnitKind, count: number): WarPackPieceSpec[] =>
    Array.from({ length: count }, () => ({ kind, value: warPackPieceValue(kind, combat) }));
  return [
    ...units("mech", counts.mech),
    ...units("conventional", counts.conventional),
    ...units("militia", counts.militia),
    { kind: "leader", value: warPackPieceValue("leader", combat) },
    ...Array.from({ length: warPackTransportMarkers(counts) }, () => ({
      kind: "jumpship" as const,
      value: warPackPieceValue("jumpship", combat),
    })),
    { kind: "factory", value: warPackPieceValue("factory", combat) },
    { kind: "resource", value: warPackPieceValue("resource", combat) },
    { kind: "control", value: warPackPieceValue("control", combat) },
  ];
}

function makeSide(pack: WarPack, side: WarPackSide): WarPackCounterSide {
  const mark = markFor(side.id, side.name);
  const extraMechs = REINFORCEMENTS[`${pack.id}:${side.id}`] ?? 0;
  const counts = {
    mech: side.mech + extraMechs,
    conventional: side.conventional,
    militia: side.militia,
  };
  return {
    key: `${pack.id}:${side.id}`,
    packTitle: pack.title,
    name: side.name,
    short: mark.short,
    crest: mark.crest,
    note: mark.note,
    counts,
    ...(extraMechs > 0 ? { startMech: side.mech } : {}),
    pieces: piecesFor(counts, side.combat),
  };
}

function makeRegionSide(pack: WarPack, entry: { id: string; name: string }): WarPackCounterSide {
  const mark = markFor(pack.id === "ilclan" && entry.id === "star-league" ? "star-league-3152" : entry.id, entry.name);
  const counts = { mech: 0, conventional: 0, militia: 0 };
  return {
    key: `${pack.id}:${entry.id}`,
    packTitle: pack.title,
    name: entry.name,
    short: mark.short,
    crest: mark.crest,
    note: mark.note,
    counts,
    pieces: piecesFor(counts, 0),
  };
}

function regionOnlyFor(pack: WarPack): WarPackCounterSide[] {
  return REGION_ONLY.filter(
    (entry) =>
      entry.packs.includes(pack.id) &&
      !pack.sides.some((side) => side.id === entry.id) &&
      pack.regions.some((region) => Object.values(region.owners).includes(entry.name)),
  ).map((entry) => makeRegionSide(pack, entry));
}

/**
 * The counter sides of one pack. The counter sheet leaves the Great Houses to their published pieces, so by default
 * they are left out; the printable Jihad set takes them in, because that pack seats the Houses.
 */
export function warPackCounterSides(pack: WarPack, includeGreatHouses = false): WarPackCounterSide[] {
  return [
    ...pack.sides
      .filter((side) => includeGreatHouses || !GREAT_HOUSES.includes(side.name))
      .map((side) => makeSide(pack, side)),
    ...regionOnlyFor(pack),
  ];
}

/** The full set: every added side in every pack, plus the region-only factions. */
export const WAR_PACK_COUNTER_GROUPS: readonly WarPackCounterGroup[] = WAR_PACKS
  .map((pack) => ({
    id: pack.id,
    title: pack.title,
    years: pack.years,
    sides: warPackCounterSides(pack),
  }))
  .filter((group) => group.sides.length > 0);
