/**
 * The three late-era war packs: Operation Serpent (3059-3060), The Shattered Fortress (3146-3150) and
 * The ilClan Trial (3151-3152). The regions, owners, values and borders come from the archive's
 * succession-wars notes (07-addons.md, tools/board-addons.json and 06-map.md). The map positions and the
 * small hot-seat rules are ours.
 */

export type WarPackId = "serpent" | "shatteredfortress" | "ilclan";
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
  regions: [
    { id: "Atreus", name: "Atreus", value: 0, capital: null, owners: { "3059": null, "3060": null }, borders: ["Huntress", "Ironhold"], x: 35, y: 52 },
    { id: "Huntress", name: "Huntress", value: 2, capital: null, owners: { "3059": "Smoke Jaguar", "3060": "Star League" }, borders: ["Atreus", "Ironhold", "Marshall", "Strana Mechty", "Tathis"], x: 30, y: 30 },
    { id: "Ironhold", name: "Ironhold", value: 2, capital: "Jade Falcon", owners: { "3059": "Jade Falcon", "3060": "Jade Falcon" }, borders: ["Atreus", "Huntress", "Strana Mechty"], x: 50, y: 10 },
    { id: "Marshall", name: "Marshall", value: 0, capital: null, owners: { "3059": null, "3060": null }, borders: ["Huntress", "Strana Mechty", "Tathis"], x: 65, y: 52 },
    { id: "Strana Mechty", name: "Strana Mechty", value: 4, capital: "Grand Council", owners: { "3059": "Shared", "3060": "Shared" }, borders: ["Huntress", "Ironhold", "Marshall"], x: 50, y: 30 },
    { id: "Tathis", name: "Tathis", value: 1, capital: null, owners: { "3059": "Diamond Shark, Ice Hellion, Star Adder", "3060": "Diamond Shark, Ice Hellion, Star Adder" }, borders: ["Huntress", "Marshall"], x: 72, y: 30 },
  ],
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

export const WAR_PACKS: readonly WarPack[] = [SERPENT, SHATTERED_FORTRESS, ILCLAN];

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
  "Republic of the Sphere": "#c0c0c0",
  "Clan Jade Falcon": "#1e8449",
  "Wolf Empire": "#8b4513",
  "Clan Wolf-in-Exile": "#a0522d",
  "Clan Protectorate": "#16a085",
  "Buena Collective": "#d4ac0d",
  "Star League": "#2c3e50",
  "Smoke Jaguar": "#6e2c00",
  "Clan Wolf": "#8b4513",
  "Isle of Skye": "#5d6d7e",
  "Jade Falcon": "#1e8449",
  Shared: "#9ca3af",
  Neutral: "#6b7280",
};

const LIGHT_OWNERS = new Set([
  "Republic of the Sphere",
  "Buena Collective",
  "Clan Protectorate",
  "Shared",
  "Neutral",
]);

export function warPackColor(owner: string | null): string {
  return owner === null ? "#6b7280" : WAR_PACK_COLORS[owner] ?? "#6b7280";
}

export function warPackTextColor(owner: string | null): string {
  return owner !== null && LIGHT_OWNERS.has(owner) ? "#111827" : "#f8fafc";
}
