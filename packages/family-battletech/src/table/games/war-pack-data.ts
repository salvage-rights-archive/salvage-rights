/**
 * The war packs: the Succession Wars from the First War to the ilClan Trial, plus the Clan Invasion, the
 * FedCom Civil War and the Jihad. The regions, owners, values and borders come from the archive's
 * succession-wars notes (07-addons.md, tools/board-addons.json and 06-map.md). The map positions and the
 * small hot-seat rules are ours.
 */

export type WarPackId =
  | "reunification"
  | "amaris-civil-war"
  | "first-succession"
  | "second-succession"
  | "third-succession"
  | "fourth-succession"
  | "war-3039"
  | "clan-invasion"
  | "serpent"
  | "fedcom-civil-war"
  | "jihad"
  | "wars-of-reaving"
  | "shatteredfortress"
  | "ilclan";
export type WarPackUnitKind = "mech" | "conventional" | "militia";

export interface WarPackSide {
  id: string;
  /** The owner name used by the regions and the map. */
  name: string;
  player: boolean;
  mech: number;
  conventional: number;
  militia: number;
  /** The Clan tech edge: +1 on every combat roll. */
  combat: number;
}

export interface WarPackRegion {
  id: string;
  name: string;
  value: number;
  capital: string | null;
  /** The owner at the start and at the end of the pack. */
  owners: Readonly<Record<string, string | null>>;
  /** The other pack regions this one touches. Each border is listed at both ends. */
  borders: readonly string[];
  /** The centre of the region on the 100 x 70 map. */
  x: number;
  y: number;
}

export interface WarPackFront {
  name: string;
  region: string | null;
  sides: readonly [string, string];
  turn: string;
  rule: string;
}

export interface WarPack {
  id: WarPackId;
  title: string;
  years: string;
  startYear: string;
  endYear: string;
  turns: number;
  sides: readonly WarPackSide[];
  regions: readonly WarPackRegion[];
  fronts: readonly WarPackFront[];
  victory: string;
  notes: readonly string[];
}

/** The shared Inner Sphere map for the historical packs: the five capitals, Terra, and the border worlds. */
type InnerSphereRegion = Omit<WarPackRegion, "owners">;

const INNER_SPHERE: readonly InnerSphereRegion[] = [
  { id: "Terra", name: "Terra", value: 5, capital: "House", borders: ["Skye", "Dieron", "Marik", "Sian", "Tukayyid", "Atreus", "Sarna"], x: 50, y: 34 },
  { id: "New Avalon", name: "New Avalon", value: 4, capital: "House", borders: ["Robinson", "Sian", "Marik", "Sarna"], x: 12, y: 32 },
  { id: "Tharkad", name: "Tharkad", value: 4, capital: "House", borders: ["Skye", "Dieron"], x: 30, y: 8 },
  { id: "Luthien", name: "Luthien", value: 4, capital: "House", borders: ["Dieron", "Robinson", "Skye"], x: 72, y: 12 },
  { id: "Atreus", name: "Atreus", value: 4, capital: "House", borders: ["Marik", "Sian", "Terra"], x: 42, y: 58 },
  { id: "Sian", name: "Sian", value: 4, capital: "House", borders: ["Terra", "Atreus", "New Avalon", "Sarna"], x: 22, y: 52 },
  { id: "Sarna", name: "Sarna", value: 3, capital: "regional", borders: ["Sian", "New Avalon", "Terra"], x: 30, y: 42 },
  { id: "Skye", name: "Skye", value: 3, capital: "regional", borders: ["Terra", "Tharkad", "Luthien", "Marik"], x: 62, y: 20 },
  { id: "Robinson", name: "Robinson", value: 3, capital: "regional", borders: ["New Avalon", "Luthien", "Dieron"], x: 42, y: 22 },
  { id: "Marik", name: "Marik", value: 3, capital: "regional", borders: ["Terra", "Atreus", "Skye", "New Avalon", "Tukayyid"], x: 62, y: 46 },
  { id: "Dieron", name: "Dieron", value: 3, capital: "regional", borders: ["Terra", "Luthien", "Tharkad", "Robinson"], x: 50, y: 12 },
  { id: "Tukayyid", name: "Tukayyid", value: 3, capital: "ComStar", borders: ["Terra", "Marik"], x: 40, y: 44 },
];

function sphereRegions(
  startYear: string,
  endYear: string,
  start: Readonly<Record<string, string | null>>,
  end: Readonly<Record<string, string | null>>,
): WarPackRegion[] {
  return INNER_SPHERE.map((region) => ({
    ...region,
    owners: { [startYear]: start[region.id] ?? null, [endYear]: end[region.id] ?? null },
  }));
}

/** The 3025 map: the five House capitals, their border worlds, and ComStar on Terra and Tukayyid. */
const CLASSIC_MAP: Readonly<Record<string, string>> = {
  Terra: "ComStar",
  "New Avalon": "Federated Suns",
  Tharkad: "Lyran Commonwealth",
  Luthien: "Draconis Combine",
  Atreus: "Free Worlds League",
  Sian: "Capellan Confederation",
  Sarna: "Capellan Confederation",
  Skye: "Lyran Commonwealth",
  Robinson: "Federated Suns",
  Marik: "Free Worlds League",
  Dieron: "Draconis Combine",
  Tukayyid: "ComStar",
};

const HOMEWORLDS: readonly InnerSphereRegion[] = [
  { id: "Atreus", name: "Atreus", value: 0, capital: null, borders: ["Huntress", "Ironhold"], x: 35, y: 52 },
  { id: "Huntress", name: "Huntress", value: 2, capital: null, borders: ["Atreus", "Ironhold", "Marshall", "Strana Mechty", "Tathis"], x: 30, y: 30 },
  { id: "Ironhold", name: "Ironhold", value: 2, capital: "Jade Falcon", borders: ["Atreus", "Huntress", "Strana Mechty"], x: 50, y: 10 },
  { id: "Marshall", name: "Marshall", value: 0, capital: null, borders: ["Huntress", "Strana Mechty", "Tathis"], x: 65, y: 52 },
  { id: "Strana Mechty", name: "Strana Mechty", value: 4, capital: "Grand Council", borders: ["Huntress", "Ironhold", "Marshall"], x: 50, y: 30 },
  { id: "Tathis", name: "Tathis", value: 1, capital: null, borders: ["Huntress", "Marshall"], x: 72, y: 30 },
];

function homeworldRegions(
  startYear: string,
  endYear: string,
  start: Readonly<Record<string, string | null>>,
  end: Readonly<Record<string, string | null>>,
): WarPackRegion[] {
  return HOMEWORLDS.map((region) => ({
    ...region,
    owners: { [startYear]: start[region.id] ?? null, [endYear]: end[region.id] ?? null },
  }));
}

const CLAN_INVASION_REGIONS: readonly WarPackRegion[] = [
  { id: "Terra", name: "Terra", value: 5, capital: "House", owners: { "3049": "ComStar", "3052": "ComStar" }, borders: ["Tharkad", "Luthien", "New Avalon"], x: 50, y: 34 },
  { id: "Tharkad", name: "Tharkad", value: 4, capital: "House", owners: { "3049": "Lyran Commonwealth", "3052": "Lyran Commonwealth" }, borders: ["Terra", "Tamar", "Sudeten"], x: 30, y: 8 },
  { id: "Luthien", name: "Luthien", value: 4, capital: "House", owners: { "3049": "Draconis Combine", "3052": "Draconis Combine" }, borders: ["Terra", "Rasalhague", "Turtle Bay", "Twycross", "Alshain"], x: 72, y: 12 },
  { id: "New Avalon", name: "New Avalon", value: 4, capital: "House", owners: { "3049": "Federated Suns", "3052": "Federated Suns" }, borders: ["Terra"], x: 12, y: 32 },
  { id: "Tamar", name: "Tamar", value: 3, capital: "regional", owners: { "3049": "Lyran Commonwealth", "3052": "Clan Wolf" }, borders: ["Tharkad", "Rasalhague", "Tukayyid"], x: 30, y: 22 },
  { id: "Rasalhague", name: "Rasalhague", value: 3, capital: "regional", owners: { "3049": "Draconis Combine", "3052": "Clan Wolf" }, borders: ["Tamar", "Luthien", "Tukayyid"], x: 50, y: 20 },
  { id: "Sudeten", name: "Sudeten", value: 3, capital: "regional", owners: { "3049": "Lyran Commonwealth", "3052": "Clan Jade Falcon" }, borders: ["Tharkad", "Twycross", "Tukayyid"], x: 70, y: 22 },
  { id: "Twycross", name: "Twycross", value: 3, capital: "regional", owners: { "3049": "Lyran Commonwealth", "3052": "Clan Jade Falcon" }, borders: ["Sudeten", "Luthien"], x: 82, y: 32 },
  { id: "Alshain", name: "Alshain", value: 3, capital: "regional", owners: { "3049": "Draconis Combine", "3052": "Clan Ghost Bear" }, borders: ["Luthien", "Turtle Bay"], x: 82, y: 52 },
  { id: "Turtle Bay", name: "Turtle Bay", value: 3, capital: "regional", owners: { "3049": "Draconis Combine", "3052": "Smoke Jaguar" }, borders: ["Luthien", "Alshain", "Tukayyid"], x: 62, y: 52 },
  { id: "Tukayyid", name: "Tukayyid", value: 3, capital: "ComStar", owners: { "3049": "ComStar", "3052": "ComStar" }, borders: ["Tamar", "Rasalhague", "Sudeten", "Turtle Bay"], x: 46, y: 47 },
];

const JIHAD_REGIONS: readonly WarPackRegion[] = [
  { id: "Terra", name: "Terra", value: 5, capital: "House", owners: { "3067": "Word of Blake", "3081": "Republic of the Sphere" }, borders: ["Gibson", "Circinus", "Tukayyid", "Skye", "Sian", "Atreus"], x: 50, y: 34 },
  { id: "Gibson", name: "Gibson", value: 3, capital: "regional", owners: { "3067": "Word of Blake", "3081": "Republic of the Sphere" }, borders: ["Terra", "Circinus", "New Avalon"], x: 30, y: 34 },
  { id: "Circinus", name: "Circinus", value: 3, capital: "regional", owners: { "3067": "Word of Blake", "3081": "Republic of the Sphere" }, borders: ["Terra", "Gibson", "Tharkad"], x: 42, y: 12 },
  { id: "Tukayyid", name: "Tukayyid", value: 3, capital: "ComStar", owners: { "3067": "ComStar", "3081": "ComStar" }, borders: ["Terra", "Skye"], x: 40, y: 46 },
  { id: "Skye", name: "Skye", value: 3, capital: "regional", owners: { "3067": "Lyran Commonwealth", "3081": "Lyran Commonwealth" }, borders: ["Terra", "Tukayyid", "Tharkad"], x: 62, y: 22 },
  { id: "Tharkad", name: "Tharkad", value: 4, capital: "House", owners: { "3067": "Lyran Commonwealth", "3081": "Lyran Commonwealth" }, borders: ["Circinus", "Skye"], x: 30, y: 6 },
  { id: "New Avalon", name: "New Avalon", value: 4, capital: "House", owners: { "3067": "Federated Suns", "3081": "Federated Suns" }, borders: ["Gibson", "Sian"], x: 12, y: 32 },
  { id: "Luthien", name: "Luthien", value: 4, capital: "House", owners: { "3067": "Draconis Combine", "3081": "Draconis Combine" }, borders: ["Sian"], x: 72, y: 12 },
  { id: "Atreus", name: "Atreus", value: 4, capital: "House", owners: { "3067": "Free Worlds League", "3081": "Free Worlds League" }, borders: ["Sian", "Terra"], x: 42, y: 58 },
  { id: "Sian", name: "Sian", value: 4, capital: "House", owners: { "3067": "Capellan Confederation", "3081": "Capellan Confederation" }, borders: ["Terra", "New Avalon", "Luthien", "Atreus"], x: 22, y: 52 },
];

const REUNIFICATION_REGIONS: readonly WarPackRegion[] = [
  { id: "Terra", name: "Terra", value: 5, capital: "House", owners: { "2578": "Star League", "2597": "Star League" }, borders: ["Taurus", "Canopus", "Alpheratz", "Apollo"], x: 50, y: 34 },
  { id: "Taurus", name: "Taurus", value: 4, capital: "House", owners: { "2578": "Taurian Concordat", "2597": "Star League" }, borders: ["Terra", "Canopus"], x: 22, y: 52 },
  { id: "Canopus", name: "Canopus", value: 3, capital: "House", owners: { "2578": "Magistracy of Canopus", "2597": "Star League" }, borders: ["Terra", "Taurus", "Alpheratz"], x: 42, y: 58 },
  { id: "Alpheratz", name: "Alpheratz", value: 3, capital: "House", owners: { "2578": "Outworlds Alliance", "2597": "Star League" }, borders: ["Terra", "Canopus", "Apollo"], x: 72, y: 52 },
  { id: "Apollo", name: "Apollo", value: 3, capital: "House", owners: { "2578": "Rim Worlds Republic", "2597": "Star League" }, borders: ["Terra", "Alpheratz"], x: 72, y: 12 },
];

const FIRST_SUCCESSION: WarPack = {
  id: "first-succession",
  title: "The First Succession War",
  years: "2786-2821",
  startYear: "2786",
  endYear: "2821",
  turns: 5,
  sides: [
    { id: "federated-suns", name: "Federated Suns", player: true, mech: 10, conventional: 8, militia: 4, combat: 0 },
    { id: "lyran-commonwealth", name: "Lyran Commonwealth", player: true, mech: 10, conventional: 8, militia: 4, combat: 0 },
    { id: "draconis-combine", name: "Draconis Combine", player: true, mech: 10, conventional: 8, militia: 4, combat: 0 },
    { id: "free-worlds-league", name: "Free Worlds League", player: true, mech: 10, conventional: 8, militia: 4, combat: 0 },
    { id: "capellan-confederation", name: "Capellan Confederation", player: true, mech: 10, conventional: 8, militia: 4, combat: 0 },
  ],
  regions: sphereRegions(
    "2786",
    "2821",
    { ...CLASSIC_MAP, Terra: "Star League", Tukayyid: "Star League" },
    { ...CLASSIC_MAP, Terra: "Star League", Tukayyid: "Star League", Robinson: "Draconis Combine", Sarna: "Federated Suns" },
  ),
  fronts: [
    { name: "The Combine drive", region: "Robinson", sides: ["Draconis Combine", "Federated Suns"], turn: "1-2", rule: "The Combine attacks Robinson; the FedSuns defends." },
    { name: "The Lyran push", region: "Marik", sides: ["Lyran Commonwealth", "Free Worlds League"], turn: "2-3", rule: "The Lyrans attack Marik; the League holds." },
    { name: "The Capellan front", region: "Sian", sides: ["Federated Suns", "Capellan Confederation"], turn: "3-4", rule: "The FedSuns attacks Sian; the Capellans hold." },
  ],
  victory: "The side with the most named worlds at the end wins. On a tie, the most Resource Values wins.",
  notes: [
    "The five Houses fight over the Star League's remains.",
    "Terra and Tukayyid stay with the Star League; no side may enter them.",
    "The end map is the historical 2821 map.",
  ],
};

const SECOND_SUCCESSION: WarPack = {
  id: "second-succession",
  title: "The Second Succession War",
  years: "2830-2864",
  startYear: "2830",
  endYear: "2864",
  turns: 5,
  sides: [
    { id: "federated-suns", name: "Federated Suns", player: true, mech: 8, conventional: 6, militia: 4, combat: 0 },
    { id: "lyran-commonwealth", name: "Lyran Commonwealth", player: true, mech: 8, conventional: 6, militia: 4, combat: 0 },
    { id: "draconis-combine", name: "Draconis Combine", player: true, mech: 8, conventional: 6, militia: 4, combat: 0 },
    { id: "free-worlds-league", name: "Free Worlds League", player: true, mech: 8, conventional: 6, militia: 4, combat: 0 },
    { id: "capellan-confederation", name: "Capellan Confederation", player: true, mech: 8, conventional: 6, militia: 4, combat: 0 },
  ],
  regions: sphereRegions("2830", "2864", { ...CLASSIC_MAP, Robinson: "Draconis Combine", Sarna: "Federated Suns" }, { ...CLASSIC_MAP, Robinson: "Federated Suns" }),
  fronts: [
    { name: "The Combine drive", region: "Robinson", sides: ["Draconis Combine", "Federated Suns"], turn: "1-2", rule: "The Combine attacks Robinson; the FedSuns holds." },
    { name: "The League push", region: "Marik", sides: ["Free Worlds League", "Lyran Commonwealth"], turn: "2-3", rule: "The League attacks Marik; the Lyrans hold." },
    { name: "The Capellan front", region: "Sian", sides: ["Capellan Confederation", "Federated Suns"], turn: "3-4", rule: "The Capellans attack Sian; the FedSuns holds." },
  ],
  victory: "The side with the most named worlds at the end wins. On a tie, the most Resource Values wins.",
  notes: [
    "The five Houses fight on, with fewer units than in the First War.",
    "Terra and Tukayyid stay with ComStar; no side may enter them.",
    "The end map is the historical 2864 map.",
  ],
};

const THIRD_SUCCESSION: WarPack = {
  id: "third-succession",
  title: "The Third Succession War",
  years: "2866-3025",
  startYear: "2866",
  endYear: "3025",
  turns: 5,
  sides: [
    { id: "federated-suns", name: "Federated Suns", player: true, mech: 8, conventional: 6, militia: 4, combat: 0 },
    { id: "lyran-commonwealth", name: "Lyran Commonwealth", player: true, mech: 8, conventional: 6, militia: 4, combat: 0 },
    { id: "draconis-combine", name: "Draconis Combine", player: true, mech: 8, conventional: 6, militia: 4, combat: 0 },
    { id: "free-worlds-league", name: "Free Worlds League", player: true, mech: 8, conventional: 6, militia: 4, combat: 0 },
    { id: "capellan-confederation", name: "Capellan Confederation", player: true, mech: 8, conventional: 6, militia: 4, combat: 0 },
  ],
  regions: sphereRegions("2866", "3025", { ...CLASSIC_MAP }, { ...CLASSIC_MAP }),
  fronts: [
    { name: "The Combine raid", region: "Robinson", sides: ["Draconis Combine", "Federated Suns"], turn: "1-2", rule: "The Combine raids Robinson; the FedSuns holds." },
    { name: "The Lyran raid", region: "Skye", sides: ["Lyran Commonwealth", "Free Worlds League"], turn: "2-3", rule: "The Lyrans raid Skye; the League holds." },
    { name: "The Capellan raid", region: "Sian", sides: ["Capellan Confederation", "Federated Suns"], turn: "3-4", rule: "The Capellans raid Sian; the FedSuns holds." },
  ],
  victory: "The side with the most named worlds at the end wins. On a tie, the most Resource Values wins.",
  notes: [
    "The long low-intensity war of the late Succession Wars.",
    "Terra and Tukayyid stay with ComStar; no side may enter them.",
    "The end map is the 3025 map.",
  ],
};

const FOURTH_SUCCESSION: WarPack = {
  id: "fourth-succession",
  title: "The Fourth Succession War",
  years: "3028-3030",
  startYear: "3028",
  endYear: "3030",
  turns: 4,
  sides: [
    { id: "federated-suns", name: "Federated Suns", player: true, mech: 12, conventional: 8, militia: 4, combat: 0 },
    { id: "lyran-commonwealth", name: "Lyran Commonwealth", player: true, mech: 10, conventional: 8, militia: 4, combat: 0 },
    { id: "capellan-confederation", name: "Capellan Confederation", player: true, mech: 8, conventional: 6, militia: 4, combat: 0 },
    { id: "draconis-combine", name: "Draconis Combine", player: true, mech: 10, conventional: 8, militia: 4, combat: 0 },
  ],
  regions: sphereRegions("3028", "3030", { ...CLASSIC_MAP }, { ...CLASSIC_MAP, Sarna: "Federated Suns" }),
  fronts: [
    { name: "The FedSuns attack", region: "Sian", sides: ["Federated Suns", "Capellan Confederation"], turn: "1-2", rule: "The FedSuns attacks Sian; the Capellans hold." },
    { name: "The Lyran attack", region: "Skye", sides: ["Lyran Commonwealth", "Free Worlds League"], turn: "2", rule: "The Lyrans attack Skye; the League holds." },
    { name: "The Combine counterattack", region: "Robinson", sides: ["Draconis Combine", "Federated Suns"], turn: "3-4", rule: "The Combine counterattacks Robinson; the FedSuns holds." },
  ],
  victory: "The side with the most named worlds at the end wins. On a tie, the most Resource Values wins.",
  notes: [
    "Hanse Davion's war: the FedSuns and Lyrans attack the Capellans and the Combine.",
    "Terra and Tukayyid stay with ComStar; no side may enter them.",
    "The end map is the historical 3030 map.",
  ],
};

const WAR_3039: WarPack = {
  id: "war-3039",
  title: "The War of 3039",
  years: "3039",
  startYear: "3039",
  endYear: "3039",
  turns: 3,
  sides: [
    { id: "federated-suns", name: "Federated Suns", player: true, mech: 12, conventional: 8, militia: 4, combat: 0 },
    { id: "draconis-combine", name: "Draconis Combine", player: true, mech: 10, conventional: 8, militia: 4, combat: 0 },
  ],
  regions: sphereRegions("3039", "3039", { ...CLASSIC_MAP, Sarna: "Federated Suns" }, { ...CLASSIC_MAP, Sarna: "Federated Suns" }),
  fronts: [
    { name: "The FedSuns attack", region: "Dieron", sides: ["Federated Suns", "Draconis Combine"], turn: "1-2", rule: "The FedSuns attacks Dieron; the Combine holds." },
    { name: "The Combine counterattack", region: "Robinson", sides: ["Draconis Combine", "Federated Suns"], turn: "2-3", rule: "The Combine counterattacks Robinson; the FedSuns holds." },
  ],
  victory: "The side with the most named worlds at the end wins. On a tie, the most Resource Values wins.",
  notes: [
    "The FedSuns attacks the Combine and fails to hold its gains.",
    "Terra and Tukayyid stay with ComStar; no side may enter them.",
    "The end map is the 3039 map.",
  ],
};

const CLAN_INVASION: WarPack = {
  id: "clan-invasion",
  title: "The Clan Invasion",
  years: "3049-3052",
  startYear: "3049",
  endYear: "3052",
  turns: 5,
  sides: [
    { id: "clan-wolf", name: "Clan Wolf", player: true, mech: 6, conventional: 4, militia: 0, combat: 1 },
    { id: "clan-jade-falcon", name: "Clan Jade Falcon", player: true, mech: 6, conventional: 4, militia: 0, combat: 1 },
    { id: "clan-ghost-bear", name: "Clan Ghost Bear", player: true, mech: 6, conventional: 4, militia: 0, combat: 1 },
    { id: "smoke-jaguar", name: "Smoke Jaguar", player: true, mech: 6, conventional: 4, militia: 0, combat: 1 },
    { id: "federated-suns", name: "Federated Suns", player: true, mech: 10, conventional: 8, militia: 4, combat: 0 },
    { id: "lyran-commonwealth", name: "Lyran Commonwealth", player: true, mech: 10, conventional: 8, militia: 4, combat: 0 },
    { id: "draconis-combine", name: "Draconis Combine", player: true, mech: 10, conventional: 8, militia: 4, combat: 0 },
  ],
  regions: CLAN_INVASION_REGIONS,
  fronts: [
    { name: "The Wolf corridor", region: "Skye", sides: ["Clan Wolf", "Lyran Commonwealth"], turn: "1-2", rule: "The Wolves attack Skye; the Lyrans hold." },
    { name: "The Falcon corridor", region: "Tharkad", sides: ["Clan Jade Falcon", "Lyran Commonwealth"], turn: "2-3", rule: "The Falcons attack Tharkad; the Lyrans hold." },
    { name: "The Bear corridor", region: "Luthien", sides: ["Clan Ghost Bear", "Draconis Combine"], turn: "3-4", rule: "The Bears attack Luthien; the Combine holds." },
    { name: "The Jaguar corridor", region: "Dieron", sides: ["Smoke Jaguar", "Draconis Combine"], turn: "4-5", rule: "The Jaguars attack Dieron; the Combine holds." },
  ],
  victory: "A Clan wins if it holds Terra at the end. If no Clan holds Terra, the side with the most named worlds wins.",
  notes: [
    "The four Clans invade from their corridors. The Houses hold the line.",
    "The Clans start on their footholds; the 3049 map shows the Houses before the invasion.",
    "The end map is the Truce of Tukayyid line.",
  ],
};

const SERPENT: WarPack = {
  id: "serpent",
  title: "Operation Serpent",
  years: "3059-3060",
  startYear: "3059",
  endYear: "3060",
  turns: 4,
  sides: [
    { id: "star-league", name: "Star League", player: true, mech: 12, conventional: 8, militia: 0, combat: 0 },
    { id: "smoke-jaguar", name: "Smoke Jaguar", player: true, mech: 6, conventional: 6, militia: 0, combat: 1 },
  ],
  regions: homeworldRegions(
    "3059",
    "3060",
    {
      Atreus: null,
      Huntress: "Smoke Jaguar",
      Ironhold: "Jade Falcon",
      Marshall: null,
      "Strana Mechty": "Shared",
      Tathis: "Diamond Shark, Ice Hellion, Star Adder",
    },
    {
      Atreus: null,
      Huntress: "Star League",
      Ironhold: "Jade Falcon",
      Marshall: null,
      "Strana Mechty": "Shared",
      Tathis: "Diamond Shark, Ice Hellion, Star Adder",
    },
  ),
  fronts: [
    { name: "The naval battle", region: null, sides: ["Star League", "Smoke Jaguar"], turn: "1", rule: "Scripted: the Star League wins; the Jaguar fleet loses 1 JumpShip 5." },
    { name: "The landing", region: "Huntress", sides: ["Star League", "Smoke Jaguar"], turn: "2", rule: "The Star League lands on Huntress." },
    { name: "Lootera", region: "Huntress", sides: ["Star League", "Smoke Jaguar"], turn: "3", rule: "The Star League takes the city." },
    { name: "The Great Refusal", region: "Strana Mechty", sides: ["Star League", "Smoke Jaguar"], turn: "4", rule: "The Star League wins the Smoke Jaguar Trial 5-2-1." },
  ],
  victory: "The Star League wins by taking Huntress. The Smoke Jaguars win by holding Huntress at the end of turn 4.",
  notes: [
    "The other Homeworlds are neutral: no unit may enter them.",
    "The turn-1 naval battle is scripted. The Star League starts off the map with its landing force.",
    "The Smoke Jaguars receive 2 'Mechs in turn 3. The Great Refusal is the final Trial.",
  ],
};

const FEDCOM_CIVIL_WAR: WarPack = {
  id: "fedcom-civil-war",
  title: "The FedCom Civil War",
  years: "3062-3067",
  startYear: "3062",
  endYear: "3067",
  turns: 5,
  sides: [
    { id: "lyran-alliance", name: "Lyran Alliance", player: true, mech: 10, conventional: 8, militia: 4, combat: 0 },
    { id: "federated-suns", name: "Federated Suns", player: true, mech: 10, conventional: 8, militia: 4, combat: 0 },
  ],
  regions: sphereRegions(
    "3062",
    "3067",
    { ...CLASSIC_MAP, Sarna: "Federated Suns", Tharkad: "Lyran Alliance", Skye: "Lyran Alliance" },
    { ...CLASSIC_MAP, Sarna: "Federated Suns", Tharkad: "Lyran Alliance", Skye: "Lyran Alliance" },
  ),
  fronts: [
    { name: "The Lyran front", region: "Skye", sides: ["Lyran Alliance", "Federated Suns"], turn: "1-2", rule: "The Lyran Alliance attacks Skye; the FedSuns holds." },
    { name: "The FedSuns front", region: "Robinson", sides: ["Federated Suns", "Lyran Alliance"], turn: "3-4", rule: "The FedSuns attacks Robinson; the Lyran Alliance holds." },
  ],
  victory: "The side with the most named worlds at the end wins. On a tie, the most Resource Values wins.",
  notes: [
    "The Lyran Alliance and the Federated Suns fight for the FedCom.",
    "Terra and Tukayyid stay with ComStar; no side may enter them.",
    "The end map is the 3067 map.",
  ],
};

const JIHAD: WarPack = {
  id: "jihad",
  title: "The Jihad",
  years: "3067-3081",
  startYear: "3067",
  endYear: "3081",
  turns: 5,
  sides: [
    { id: "word-of-blake", name: "Word of Blake", player: true, mech: 12, conventional: 8, militia: 6, combat: 1 },
    { id: "comstar", name: "ComStar", player: true, mech: 10, conventional: 8, militia: 4, combat: 0 },
    { id: "federated-suns", name: "Federated Suns", player: true, mech: 10, conventional: 8, militia: 4, combat: 0 },
    { id: "lyran-commonwealth", name: "Lyran Commonwealth", player: true, mech: 10, conventional: 8, militia: 4, combat: 0 },
    { id: "draconis-combine", name: "Draconis Combine", player: true, mech: 10, conventional: 8, militia: 4, combat: 0 },
    { id: "free-worlds-league", name: "Free Worlds League", player: true, mech: 10, conventional: 8, militia: 4, combat: 0 },
    { id: "capellan-confederation", name: "Capellan Confederation", player: true, mech: 10, conventional: 8, militia: 4, combat: 0 },
  ],
  regions: JIHAD_REGIONS,
  fronts: [
    { name: "The Word attacks Tharkad", region: "Tharkad", sides: ["Word of Blake", "Lyran Commonwealth"], turn: "1-2", rule: "The Word attacks Tharkad; the Lyrans hold." },
    { name: "The Word attacks New Avalon", region: "New Avalon", sides: ["Word of Blake", "Federated Suns"], turn: "1-2", rule: "The Word attacks New Avalon; the FedSuns holds." },
    { name: "The Word attacks Luthien", region: "Luthien", sides: ["Word of Blake", "Draconis Combine"], turn: "2-3", rule: "The Word attacks Luthien; the Combine holds." },
    { name: "The Word attacks Atreus", region: "Atreus", sides: ["Word of Blake", "Free Worlds League"], turn: "2-3", rule: "The Word attacks Atreus; the League holds." },
    { name: "The Word attacks Sian", region: "Sian", sides: ["Word of Blake", "Capellan Confederation"], turn: "3-4", rule: "The Word attacks Sian; the Capellans hold." },
    { name: "The ComStar counterattack", region: "Tukayyid", sides: ["ComStar", "Word of Blake"], turn: "2-3", rule: "ComStar attacks Tukayyid; the Word holds." },
    { name: "The Battle of Terra", region: "Terra", sides: ["ComStar", "Word of Blake"], turn: "4-5", rule: "ComStar attacks Terra; the Word holds." },
  ],
  victory: "A side wins if it holds Terra at the end. If no side holds Terra, the side with the most named worlds wins.",
  notes: [
    "The Word of Blake holds Terra and the Protectorate. ComStar holds Tukayyid.",
    "The five Great Houses fight the Word from their capitals; they are player sides in this pack.",
    "The Word strikes at the House capitals first; ComStar strikes back at Terra in the last two turns.",
    "The end map is the 3081 map, with Terra under the Republic of the Sphere.",
  ],
};

const REUNIFICATION: WarPack = {
  id: "reunification",
  title: "The Reunification War",
  years: "2578-2597",
  startYear: "2578",
  endYear: "2597",
  turns: 5,
  sides: [
    { id: "star-league", name: "Star League", player: true, mech: 12, conventional: 8, militia: 0, combat: 0 },
    { id: "taurian-concordat", name: "Taurian Concordat", player: true, mech: 8, conventional: 6, militia: 4, combat: 0 },
    { id: "magistracy-of-canopus", name: "Magistracy of Canopus", player: true, mech: 6, conventional: 4, militia: 4, combat: 0 },
    { id: "outworlds-alliance", name: "Outworlds Alliance", player: true, mech: 6, conventional: 4, militia: 4, combat: 0 },
    { id: "rim-worlds-republic", name: "Rim Worlds Republic", player: true, mech: 6, conventional: 4, militia: 4, combat: 0 },
  ],
  regions: REUNIFICATION_REGIONS,
  fronts: [
    { name: "The Taurian campaign", region: "Taurus", sides: ["Star League", "Taurian Concordat"], turn: "1-2", rule: "The Star League attacks Taurus; the Taurians hold." },
    { name: "The Canopian campaign", region: "Canopus", sides: ["Star League", "Magistracy of Canopus"], turn: "2-3", rule: "The Star League attacks Canopus; the Magistracy holds." },
    { name: "The Outworlds campaign", region: "Alpheratz", sides: ["Star League", "Outworlds Alliance"], turn: "3-4", rule: "The Star League attacks Alpheratz; the Alliance holds." },
    { name: "The Rim Worlds campaign", region: "Apollo", sides: ["Star League", "Rim Worlds Republic"], turn: "4-5", rule: "The Star League attacks Apollo; the Republic holds." },
  ],
  victory: "The Star League wins if it holds all four Periphery capitals at the end. A Periphery state wins if it holds its capital and the most named worlds.",
  notes: [
    "The Star League fights the four Periphery states. The Star League wins by taking all four capitals.",
    "The Periphery states can attack Terra and each other. Terra is the Star League base.",
    "The end map is the 2597 map, with the four capitals under the Star League.",
  ],
};

const AMARIS_CIVIL_WAR: WarPack = {
  id: "amaris-civil-war",
  title: "The Amaris Civil War",
  years: "2766-2780",
  startYear: "2766",
  endYear: "2780",
  turns: 5,
  sides: [
    { id: "star-league", name: "Star League", player: true, mech: 12, conventional: 8, militia: 0, combat: 0 },
    { id: "amaris-empire", name: "Amaris Empire", player: true, mech: 10, conventional: 8, militia: 6, combat: 0 },
  ],
  regions: sphereRegions(
    "2766",
    "2780",
    {
      ...CLASSIC_MAP,
      Terra: "Amaris Empire",
      Skye: "Amaris Empire",
      Dieron: "Amaris Empire",
      Marik: "Amaris Empire",
      "New Avalon": "Star League",
      Tharkad: "Star League",
      Luthien: "Star League",
      Atreus: "Star League",
      Sian: "Star League",
      Robinson: "Star League",
      Tukayyid: "Star League",
      Sarna: "Star League",
    },
    {
      ...CLASSIC_MAP,
      Terra: "Star League",
      Skye: "Star League",
      Dieron: "Star League",
      Marik: "Star League",
      "New Avalon": "Star League",
      Tharkad: "Star League",
      Luthien: "Star League",
      Atreus: "Star League",
      Sian: "Star League",
      Robinson: "Star League",
      Tukayyid: "Star League",
      Sarna: "Star League",
    },
  ),
  fronts: [
    { name: "The Hegemony campaign", region: "Skye", sides: ["Star League", "Amaris Empire"], turn: "1-2", rule: "The Star League attacks Skye; the Amaris Empire holds." },
    { name: "The Marik campaign", region: "Marik", sides: ["Star League", "Amaris Empire"], turn: "2-3", rule: "The Star League attacks Marik; the Amaris Empire holds." },
    { name: "The Dieron campaign", region: "Dieron", sides: ["Star League", "Amaris Empire"], turn: "3-4", rule: "The Star League attacks Dieron; the Amaris Empire holds." },
    { name: "The Battle of Terra", region: "Terra", sides: ["Star League", "Amaris Empire"], turn: "4-5", rule: "The Star League attacks Terra; the Amaris Empire holds." },
  ],
  victory: "The Star League wins if it holds Terra at the end. The Amaris Empire wins if it holds Terra. If neither holds Terra, the side with the most named worlds wins.",
  notes: [
    "The Amaris Empire holds Terra and the Hegemony. The Star League holds the House capitals.",
    "The Star League wins by retaking Terra; the Amaris Empire wins by holding it.",
    "The end map is the 2780 map, with Terra under the Star League.",
  ],
};

const WARS_OF_REAVING: WarPack = {
  id: "wars-of-reaving",
  title: "The Wars of Reaving",
  years: "3068-3085",
  startYear: "3068",
  endYear: "3085",
  turns: 5,
  sides: [
    { id: "star-adder", name: "Star Adder", player: true, mech: 10, conventional: 8, militia: 4, combat: 1 },
    { id: "ice-hellion", name: "Ice Hellion", player: true, mech: 6, conventional: 4, militia: 4, combat: 1 },
    { id: "diamond-shark", name: "Diamond Shark", player: true, mech: 6, conventional: 4, militia: 4, combat: 1 },
  ],
  regions: homeworldRegions(
    "3068",
    "3085",
    {
      Atreus: "Star Adder",
      Huntress: "Star Adder",
      Ironhold: "Ice Hellion",
      Marshall: "Star Adder",
      "Strana Mechty": "Star Adder",
      Tathis: "Diamond Shark",
    },
    {
      Atreus: "Star Adder",
      Huntress: "Star Adder",
      Ironhold: "Ice Hellion",
      Marshall: "Star Adder",
      "Strana Mechty": "Star Adder",
      Tathis: "Diamond Shark",
    },
  ),
  fronts: [
    { name: "The Star Adder drive", region: "Strana Mechty", sides: ["Ice Hellion", "Star Adder"], turn: "1-2", rule: "The Ice Hellions attack Strana Mechty; the Star Adders hold." },
    { name: "The Ice Hellion raid", region: "Ironhold", sides: ["Star Adder", "Ice Hellion"], turn: "2-3", rule: "The Star Adders attack Ironhold; the Ice Hellions hold." },
    { name: "The Diamond Shark holding", region: "Tathis", sides: ["Star Adder", "Diamond Shark"], turn: "3-4", rule: "The Star Adders attack Tathis; the Diamond Sharks hold." },
  ],
  victory: "The side with the most named worlds at the end wins. On a tie, the most Resource Values wins.",
  notes: [
    "The Homeworlds Clans fight for Strana Mechty. The Star Adders hold the Grand Council.",
    "The Star Adders start with four worlds; the Ice Hellions and Diamond Sharks hold one each.",
    "The end map is the 3085 map, with the Star Adders on Strana Mechty.",
  ],
};

const SHATTERED_FORTRESS: WarPack = {
  id: "shatteredfortress",
  title: "The Shattered Fortress",
  years: "3146-3150",
  startYear: "3145",
  endYear: "3150",
  turns: 5,
  sides: [
    { id: "federated-suns", name: "Federated Suns", player: true, mech: 8, conventional: 6, militia: 0, combat: 0 },
    { id: "draconis-combine", name: "Draconis Combine", player: true, mech: 8, conventional: 6, militia: 0, combat: 0 },
    { id: "capellan-confederation", name: "Capellan Confederation", player: true, mech: 8, conventional: 6, militia: 0, combat: 0 },
    { id: "lyran-commonwealth", name: "Lyran Commonwealth", player: true, mech: 8, conventional: 6, militia: 0, combat: 0 },
    { id: "free-worlds-league", name: "Free Worlds League", player: true, mech: 8, conventional: 6, militia: 0, combat: 0 },
    { id: "republic", name: "Republic of the Sphere", player: true, mech: 8, conventional: 6, militia: 4, combat: 0 },
    { id: "jade-falcon", name: "Clan Jade Falcon", player: true, mech: 6, conventional: 4, militia: 0, combat: 1 },
    { id: "wolf-empire", name: "Wolf Empire", player: true, mech: 6, conventional: 4, militia: 0, combat: 1 },
    { id: "wolf-in-exile", name: "Clan Wolf-in-Exile", player: true, mech: 4, conventional: 2, militia: 0, combat: 1 },
    { id: "clan-protectorate", name: "Clan Protectorate", player: true, mech: 4, conventional: 2, militia: 0, combat: 1 },
    { id: "buena-collective", name: "Buena Collective", player: true, mech: 4, conventional: 4, militia: 0, combat: 0 },
  ],
  regions: [
    { id: "Deia", name: "Deia", value: 1, capital: null, owners: { "3145": "Lyran Commonwealth", "3150": "Clan Jade Falcon" }, borders: ["Donegal", "Skye", "New Avalon"], x: 12, y: 12 },
    { id: "New Avalon", name: "New Avalon", value: 4, capital: "House", owners: { "3145": "Federated Suns", "3150": "Draconis Combine" }, borders: ["Deia", "New Syrtis", "Remagen", "Robinson"], x: 12, y: 32 },
    { id: "Marik", name: "Marik", value: 3, capital: "regional", owners: { "3145": "Free Worlds League", "3150": "Free Worlds League" }, borders: ["New Syrtis", "Skye", "Kentares"], x: 42, y: 52 },
    { id: "New Syrtis", name: "New Syrtis", value: 3, capital: "regional", owners: { "3145": "Federated Suns", "3150": "Federated Suns" }, borders: ["New Avalon", "Marik"], x: 12, y: 52 },
    { id: "Buena", name: "Buena", value: 1, capital: null, owners: { "3145": "Buena Collective", "3150": "Lyran Commonwealth" }, borders: ["Donegal", "Skye", "Kentares"], x: 82, y: 42 },
    { id: "Remagen", name: "Remagen", value: 1, capital: null, owners: { "3145": "Federated Suns", "3150": "Federated Suns" }, borders: ["New Avalon", "Robinson"], x: 72, y: 32 },
    { id: "Donegal", name: "Donegal", value: 2, capital: "regional", owners: { "3145": "Wolf Empire", "3150": "Republic of the Sphere" }, borders: ["Deia", "Buena", "Skye"], x: 42, y: 8 },
    { id: "Robinson", name: "Robinson", value: 3, capital: "regional", owners: { "3145": "Draconis Combine", "3150": "Republic of the Sphere" }, borders: ["New Avalon", "Remagen", "Kentares"], x: 42, y: 30 },
    { id: "Skye", name: "Skye", value: 3, capital: "regional", owners: { "3145": "Lyran Commonwealth", "3150": "Wolf Empire" }, borders: ["Deia", "Marik", "Buena", "Donegal"], x: 72, y: 12 },
    { id: "Kentares", name: "Kentares", value: 1, capital: null, owners: { "3145": "Republic of the Sphere", "3150": "Republic of the Sphere" }, borders: ["Marik", "Buena", "Robinson"], x: 72, y: 52 },
  ],
  fronts: [
    { name: "Arc-Royal", region: "Deia", sides: ["Clan Jade Falcon", "Clan Wolf-in-Exile"], turn: "1", rule: "The Falcons attack Arc-Royal; if they win, Deia is Jade Falcon." },
    { name: "New Avalon", region: "New Avalon", sides: ["Draconis Combine", "Federated Suns"], turn: "1", rule: "The Combine attacks; the FedSuns defends; the Combine takes it." },
    { name: "New Syrtis", region: "New Syrtis", sides: ["Capellan Confederation", "Federated Suns"], turn: "1-2", rule: "The Capellans attack; the FedSuns counterattacks in turn 2." },
    { name: "Marik", region: "Marik", sides: ["Free Worlds League", "Clan Protectorate"], turn: "2-3", rule: "The Regulan Hussars attack; the Clan Protectorate defends." },
    { name: "Buena", region: "Buena", sides: ["Lyran Commonwealth", "Buena Collective"], turn: "3", rule: "The Lyrans liberate Buena." },
    { name: "Remagen", region: "Remagen", sides: ["Draconis Combine", "Federated Suns"], turn: "3", rule: "The Combine attacks; the FedSuns hold." },
    { name: "Castor", region: "Donegal", sides: ["Republic of the Sphere", "Wolf Empire"], turn: "4", rule: "The Republic retakes Castor; Donegal becomes Republic." },
    { name: "Robinson", region: "Robinson", sides: ["Republic of the Sphere", "Draconis Combine"], turn: "4", rule: "The Republic retakes Robinson." },
    { name: "Skye", region: "Skye", sides: ["Clan Jade Falcon", "Wolf Empire"], turn: "5", rule: "The Wolves take Skye; the Falcons counterattack; the Wolves hold." },
    { name: "Northwind", region: "Kentares", sides: ["Capellan Confederation", "Republic of the Sphere"], turn: "5", rule: "The Capellans attack; the Republic holds." },
  ],
  victory: "The side with the most of the ten named worlds at the end wins. On a tie, the most Resource Values, then the Republic.",
  notes: [
    "The ten named worlds are the only fronts. The other worlds are not on this map.",
    "The Fortress Wall: no other unit may enter a Republic region in turns 1-3.",
    "All eleven sides are played hot-seat. The 3150 map shows the historical end.",
  ],
};

const ILCLAN: WarPack = {
  id: "ilclan",
  title: "The ilClan Trial",
  years: "3151-3152",
  startYear: "3151",
  endYear: "3152",
  turns: 3,
  sides: [
    { id: "clan-wolf", name: "Clan Wolf", player: true, mech: 18, conventional: 6, militia: 0, combat: 1 },
    { id: "clan-jade-falcon", name: "Clan Jade Falcon", player: true, mech: 18, conventional: 6, militia: 0, combat: 1 },
    { id: "republic", name: "Republic of the Sphere", player: true, mech: 12, conventional: 8, militia: 6, combat: 0 },
  ],
  regions: [
    { id: "Dieron", name: "Dieron", value: 2, capital: null, owners: { "3151": "Draconis Combine", "3152": "Draconis Combine" }, borders: ["Liao", "Terra"], x: 50, y: 10 },
    { id: "Liao", name: "Liao", value: 2, capital: null, owners: { "3151": "Capellan Confederation", "3152": "Capellan Confederation" }, borders: ["Dieron", "Marik", "Terra"], x: 22, y: 34 },
    { id: "Marik", name: "Marik", value: 3, capital: "regional", owners: { "3151": "Free Worlds League", "3152": "Free Worlds League" }, borders: ["Liao", "Skye", "Terra"], x: 50, y: 58 },
    { id: "Skye", name: "Skye", value: 3, capital: "regional", owners: { "3151": "Isle of Skye", "3152": "Isle of Skye" }, borders: ["Marik", "Terra"], x: 78, y: 34 },
    { id: "Terra", name: "Terra", value: 4, capital: "House", owners: { "3151": "Republic of the Sphere", "3152": "Star League" }, borders: ["Dieron", "Liao", "Marik", "Skye"], x: 50, y: 34 },
  ],
  fronts: [
    { name: "The Battle of Terra", region: "Terra", sides: ["Clan Wolf", "Republic of the Sphere"], turn: "1-2", rule: "The Wolves and the Falcons attack Terra; the Republic defends." },
    { name: "The ilClan Trial", region: "Terra", sides: ["Clan Wolf", "Clan Jade Falcon"], turn: "3", rule: "The Wolves defend; the Falcons attack; the winner takes Terra." },
  ],
  victory: "The Republic wins if it holds Terra at the end of turn 2. If a Clan holds Terra, the Wolves and Falcons fight the Trial in turn 3; the winner takes Terra and wins.",
  notes: [
    "The other regions are neutral: no unit may enter them.",
    "The Clans keep their non-aggression agreement until the Trial.",
    "The Trial uses up to 18 units a side for three rounds. The Wolves defend; a tie goes to the Wolves.",
  ],
};

export const WAR_PACKS: readonly WarPack[] = [
  REUNIFICATION,
  AMARIS_CIVIL_WAR,
  FIRST_SUCCESSION,
  SECOND_SUCCESSION,
  THIRD_SUCCESSION,
  FOURTH_SUCCESSION,
  WAR_3039,
  CLAN_INVASION,
  SERPENT,
  FEDCOM_CIVIL_WAR,
  JIHAD,
  WARS_OF_REAVING,
  SHATTERED_FORTRESS,
  ILCLAN,
];

/** The Great Houses; the counter sheet leaves them to their published pieces. */
export const GREAT_HOUSES: readonly string[] = [
  "Federated Suns",
  "Lyran Commonwealth",
  "Draconis Combine",
  "Free Worlds League",
  "Capellan Confederation",
  "Lyran Alliance",
];

export function warPackById(id: WarPackId): WarPack {
  const pack = WAR_PACKS.find((row) => row.id === id);
  if (pack === undefined) throw new Error(`no such war pack: ${id}`);
  return pack;
}

/** The colours of the map. A name the map does not know is neutral grey. */
export const WAR_PACK_COLORS: Readonly<Record<string, string>> = {
  "Federated Suns": "#d9a441",
  "Draconis Combine": "#b03a2e",
  "Capellan Confederation": "#2e8b57",
  "Lyran Commonwealth": "#3a6ea5",
  "Free Worlds League": "#7d3c98",
  "Lyran Alliance": "#5b8bc9",
  "Republic of the Sphere": "#c0c0c0",
  "Clan Jade Falcon": "#1e8449",
  "Wolf Empire": "#a16207",
  "Clan Wolf-in-Exile": "#a0522d",
  "Clan Protectorate": "#16a085",
  "Buena Collective": "#d4ac0d",
  "Star League": "#2c3e50",
  "Smoke Jaguar": "#6e2c00",
  "Clan Wolf": "#8b4513",
  "Clan Ghost Bear": "#64748b",
  "ComStar": "#e5e7eb",
  "Word of Blake": "#e11d48",
  "Taurian Concordat": "#b45309",
  "Magistracy of Canopus": "#be185d",
  "Outworlds Alliance": "#0e7490",
  "Rim Worlds Republic": "#4c1d95",
  "Amaris Empire": "#7f1d1d",
  "Star Adder": "#166534",
  "Ice Hellion": "#0ea5e9",
  "Diamond Shark": "#0f766e",
  "Isle of Skye": "#5d6d7e",
  "Jade Falcon": "#1e8449",
  Shared: "#9ca3af",
  Neutral: "#6b7280",
};

const LIGHT_OWNERS = new Set([
  "Republic of the Sphere",
  "Buena Collective",
  "Clan Protectorate",
  "Lyran Alliance",
  "ComStar",
  "Shared",
  "Neutral",
]);

export function warPackColor(owner: string | null): string {
  return owner === null ? "#6b7280" : WAR_PACK_COLORS[owner] ?? "#6b7280";
}

export function warPackTextColor(owner: string | null): string {
  return owner !== null && LIGHT_OWNERS.has(owner) ? "#111827" : "#f8fafc";
}
