// Starter scenarios. A scenario is the contract for a session: a map, a scale, a turn limit, two deployment
// zones, objectives, and a small sample force that makes the first click playable. The maps are compact
// odd-r grids; one character is one terrain type.
import type { Hex } from "../rules/hex";
import { asUnitDesign, threatById } from "../rules/threats";
import type { Environment, Side, UnitDesign } from "../rules/types";
import { terrainById, type TerrainId } from "./terrain";

export interface ScenarioHex extends Hex {
  readonly terrainId: TerrainId;
}

export interface ScenarioObjective {
  readonly id: string;
  readonly text: string;
}

export interface Scenario {
  readonly id: string;
  readonly name: string;
  readonly blurb: string;
  readonly environment: Environment;
  /** Kilometres represented by one hex. */
  readonly hexKm: number;
  readonly turnLimit: number;
  readonly budget: number;
  readonly objectives: readonly ScenarioObjective[];
  readonly deployment: string;
  readonly mapColumns: number;
  readonly mapRows: number;
  readonly map: readonly ScenarioHex[];
  /** Sample units that make the scenario playable without a saved force. */
  readonly blue: readonly string[];
  readonly red: readonly string[];
  /**
   * Designs the scenario seeds itself, for enemies the builder cannot make: the Na'xir and the other threats.
   * A starter checks this list before the sample units, so a scenario can field a threat without the library.
   */
  readonly designs?: readonly UnitDesign[];
}

const TERRAIN_CHARS: Readonly<Record<string, TerrainId>> = {
  c: "countryside",
  r: "rural",
  u: "urban",
  i: "industrial",
  h: "hilly",
  w: "woody",
  m: "mountainous",
  s: "shallow-water",
  d: "deep-water",
  o: "open-space",
  b: "debris-field",
  a: "asteroid-field",
  n: "nebula",
  p: "planet-ring",
  g: "gravity-well",
};

const parseMap = (rows: readonly string[]): readonly ScenarioHex[] => {
  const made: ScenarioHex[] = [];
  rows.forEach((row, rowIndex) => {
    for (let col = 0; col < row.length; col += 1) {
      const terrainId = TERRAIN_CHARS[row[col] ?? ""];
      if (terrainId === undefined) continue;
      made.push({ col, row: rowIndex, terrainId });
    }
  });
  return made;
};

const strip = (rows: readonly string[]): readonly string[] => rows;

const ACADEMY_ROWS = strip([
  "ccrrhrrcc",
  "crrrrrrrc",
  "crruwwurc",
  "crruuuurc",
  "crruwwurc",
  "crrrrrrrc",
  "ccrrhrrcc",
]);

const CONVOY_ROWS = strip([
  "rrrrrrrrrrr",
  "rrwwccrrwwr",
  "rrcuuuuucrr",
  "rrcuuuuucrr",
  "rrcuuuuucrr",
  "rrwwccrrwwr",
  "rrrrrrrrrrr",
]);

const LINE_ROWS = strip([
  "uurrrrruu",
  "urruuurru",
  "uruuhhuur",
  "uruuhhuur",
  "uruuhhuur",
  "urruuurru",
  "uurrrrruu",
]);

const HIVE_ROWS = strip([
  "rrrwwwccrrr",
  "rrwwccccwrr",
  "rwwccciiiwr",
  "rwwcciiiihr",
  "rwwccciiiwr",
  "rrwwccccwrr",
  "rrrwwwccrrr",
]);

const FLEET_ROWS = strip([
  "ooooooooo",
  "obboooooo",
  "obaaabooo",
  "ooaaabooo",
  "obbaaaboo",
  "ooobboooo",
  "ooooooooo",
]);

// The hive scenario's enemy stands come from the threat catalogue, not the builder: a Na'xir warrior is a threat,
// not a design a player may save. `asUnitDesign` gives each one the facings and weapons the resolver needs.
const threatDesign = (id: string): UnitDesign | undefined => {
  const threat = threatById(id);
  return threat === undefined ? undefined : asUnitDesign(threat);
};

const HIVE_DESIGNS: readonly UnitDesign[] = [
  "naxir-warrior",
  "naxir-flier",
  "naxir-heavy",
].flatMap((id) => {
  const design = threatDesign(id);
  return design === undefined ? [] : [design];
});

const deploymentHexes = (
  columns: number,
  rows: number,
  side: Side,
): readonly Hex[] => {
  const made: Hex[] = [];
  const cols = side === "blue" ? [0, 1] : [columns - 1, columns - 2];
  for (const col of cols) {
    for (let row = 1; row < rows - 1; row += 2) made.push({ col, row });
  }
  return made;
};

export const SCENARIOS: readonly Scenario[] = [
  {
    id: "academy-duel",
    name: "Academy Duel",
    blurb:
      "Two machines, one ridge, and a lesson neither cadet will forget. The shortest way to learn the turn.",
    environment: "ground",
    hexKm: 1,
    turnLimit: 6,
    budget: 250,
    objectives: [
      { id: "ridge", text: "Hold the central ridge at the end of turn 6." },
      { id: "kill", text: "Destroy or break the opposing unit." },
    ],
    deployment: "Blue deploys in the western two columns; Red in the eastern two.",
    mapColumns: 9,
    mapRows: 7,
    map: parseMap(ACADEMY_ROWS),
    blue: ["t3-tyro"],
    red: ["a3-culverin"],
  },
  {
    id: "convoy-raid",
    name: "Convoy Raid",
    blurb:
      "A Pronghorn and its marines have to cross the industrial road while a Saker hunts them.",
    environment: "ground",
    hexKm: 1,
    turnLimit: 8,
    budget: 300,
    objectives: [
      { id: "cross", text: "Get a blue unit off the eastern map edge." },
      { id: "escort", text: "Keep the Pronghorn alive through turn 8." },
    ],
    deployment: "Blue starts in the west; Red starts in the east.",
    mapColumns: 11,
    mapRows: 7,
    map: parseMap(CONVOY_ROWS),
    blue: ["pronghorn", "marine-squad"],
    red: ["saker"],
  },
  {
    id: "hold-the-line",
    name: "Hold the Line",
    blurb:
      "A marine squad and an APC hold a city block against a lone raider. Cover is the whole battle.",
    environment: "ground",
    hexKm: 1,
    turnLimit: 6,
    budget: 300,
    objectives: [
      { id: "hold", text: "Keep at least one blue unit in the central urban block." },
      { id: "break", text: "Break or destroy the attacker." },
    ],
    deployment: "Blue deploys in the west; Red deploys in the east.",
    mapColumns: 9,
    mapRows: 7,
    map: parseMap(LINE_ROWS),
    blue: ["marine-squad", "pronghorn"],
    red: ["t3-tyro"],
  },
  {
    id: "hive-breach",
    name: "Hive Breach",
    blurb:
      "A Na'xir hive ship has landed in the station yard. A marine squad and a Pronghorn have to burn the incubation chambers before the next generation hatches.",
    environment: "ground",
    hexKm: 1,
    turnLimit: 8,
    budget: 450,
    objectives: [
      {
        id: "chambers",
        text: "Hold the hive mound, the eastern industrial block, at the end of turn 8.",
      },
      { id: "heavy", text: "Destroy the Na'xir Heavy guarding the brood." },
      {
        id: "line",
        text: "Keep at least one blue stand alive through turn 8.",
      },
    ],
    deployment:
      "Blue deploys in the western two columns; the hive holds the eastern industrial block. The Na'xir never check morale.",
    mapColumns: 11,
    mapRows: 7,
    map: parseMap(HIVE_ROWS),
    blue: ["marine-squad", "pronghorn"],
    red: ["threat-naxir-warrior", "threat-naxir-flier", "threat-naxir-heavy"],
    designs: HIVE_DESIGNS,
  },
  {
    id: "fleet-action",
    name: "Fleet Action",
    blurb:
      "An assault shuttle and a zero-G Kestrel fight across a debris field at a hundred kilometres a hex.",
    environment: "space",
    hexKm: 100,
    turnLimit: 8,
    budget: 1200,
    objectives: [
      { id: "break", text: "Break or destroy the opposing spacecraft." },
      { id: "lane", text: "Control the asteroid lane at the end of turn 8." },
    ],
    deployment: "Blue starts in the west; Red starts in the east.",
    mapColumns: 9,
    mapRows: 7,
    map: parseMap(FLEET_ROWS),
    blue: ["assault-shuttle"],
    red: ["fs3-kestrel"],
  },
];

export const scenarioById = (id: string | undefined): Scenario | undefined =>
  id === undefined ? undefined : SCENARIOS.find((scenario) => scenario.id === id);

export const scenarioHex = (
  scenario: Scenario,
  hex: Hex,
): ScenarioHex | undefined =>
  scenario.map.find((tile) => tile.col === hex.col && tile.row === hex.row);

export const scenarioTerrain = (
  scenario: Scenario,
  hex: Hex,
): TerrainId | undefined => scenarioHex(scenario, hex)?.terrainId;

export const scenarioDeployment = (
  scenario: Scenario,
  side: Side,
  count: number,
): readonly Hex[] => {
  const available = deploymentHexes(scenario.mapColumns, scenario.mapRows, side);
  if (available.length >= count) return available.slice(0, count);
  return Array.from({ length: count }, (_, index) => {
    const col = side === "blue" ? 0 : scenario.mapColumns - 1;
    return { col, row: Math.min(scenario.mapRows - 1, index % scenario.mapRows) };
  });
};

export const mapCostAt = (scenario: Scenario, hex: Hex): number =>
  terrainById(scenarioTerrain(scenario, hex) ?? "countryside")?.moveCost ?? 1;

export const mapPassable = (
  scenario: Scenario,
  hex: Hex,
  unitClass: string,
): boolean => {
  const terrain = scenarioTerrain(scenario, hex);
  if (terrain === undefined) return false;
  if (unitClass === "air" || unitClass === "spacecraft") return true;
  return terrain !== "deep-water";
};
