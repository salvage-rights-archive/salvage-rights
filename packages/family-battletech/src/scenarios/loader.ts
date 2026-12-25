/**
 * Builds a scenario's map and places its units.
 *
 * The loader is pure: a scenario in, a `LoadedScenario` out. Figures for a design come from a resolver the caller gives
 * (`catalogFigures` below builds the usual one from the equipment catalog), so a test can load with a stub. A roster entry
 * whose design the resolver cannot find is UNRESOLVED: it is listed, never placed, and never guessed at.
 */
import { TERRAIN, emptyMap, inBounds, setHex, validateMap, type DeployZone, type HexCoord, type MapFile } from "../maps/format";
import { armourFor, normaliseFacing, type BoardUnit, type Facing } from "../maps/units";
import type { Catalog } from "../rules/catalog";
import { figuresOf, findDesign, type UnitFigures } from "./designs";
import { availabilityIn, type Availability } from "./editions";
import type { Arrival, DamageLocation, HoldReason, PaintStep, Placement, RosterEntry, Scenario, ScenarioSide, StartState, ZoneRule } from "./types";

/** Figures for a roster entry's design, or null when we hold no such design. `modelTaken` says the page named no model. */
export type FigureResolver = (design: Extract<RosterEntry["design"], { chassis: string }>, edition: string | null) => { figures: UnitFigures; designId: string; modelTaken: boolean } | null;

/** The usual resolver: the app's own designs, with weapons read from the equipment catalog. */
export const catalogFigures =
  (catalog: Catalog): FigureResolver =>
  (design, edition) => {
    const hit = findDesign(design);
    if (hit === null) return null;
    return { figures: figuresOf(hit, edition, catalog), designId: hit.id, modelTaken: hit.modelTaken };
  };

/** A unit that is not on the board yet, and why. */
export interface HeldUnit {
  side: 0 | 1;
  key: string;
  /** What the player sees: the unit's figures, ready to place (it has no hex of its own). */
  unit: Omit<BoardUnit, "column" | "row">;
  reason: HoldReason;
  arrival?: Arrival;
  text: string;
}

/** A roster entry whose design we do not hold: the flag the content slices drive. */
export interface UnresolvedUnit {
  side: 0 | 1;
  key: string;
  chassis: string;
  model?: string;
  /** The words the card shows. */
  flag: string;
}

export interface LoadedScenario {
  scenario: Scenario;
  map: MapFile;
  /** On the board and ready. */
  units: BoardUnit[];
  /** Off the board until the player places them or they arrive. */
  held: HeldUnit[];
  unresolved: UnresolvedUnit[];
  /** What the loader changed or could not do, in a sentence each. */
  warnings: string[];
  /** How the edition the scenario was loaded under treats it, or null when no edition was given. */
  availability: Availability | null;
}

const rect = (from: HexCoord, to: HexCoord): HexCoord[] => {
  const out: HexCoord[] = [];
  for (let column = Math.min(from.column, to.column); column <= Math.max(from.column, to.column); column += 1) {
    for (let row = Math.min(from.row, to.row); row <= Math.max(from.row, to.row); row += 1) out.push({ column, row });
  }
  return out;
};

/** The map a recipe describes, before the sides' zones are set. */
export function paintedMap(scenario: Scenario): MapFile {
  const recipe = scenario.map;
  let map: MapFile = emptyMap(recipe.name, recipe.columns, recipe.rows);
  if (recipe.base !== undefined && recipe.base !== "clear") {
    const base = recipe.base;
    map = { ...map, hexes: map.hexes.map((hex) => ({ ...hex, terrain: base })) };
  }
  const apply = (step: PaintStep): void => {
    const places = [...(step.hexes ?? []), ...(step.area === undefined ? [] : rect(step.area.from, step.area.to))];
    for (const place of places) map = setHex(map, place.column, place.row, { terrain: step.terrain, ...(step.elevation === undefined ? {} : { elevation: step.elevation }) });
  };
  recipe.paint?.forEach(apply);
  for (const { at, note } of recipe.hexNotes ?? []) map = setHex(map, at.column, at.row, { note });
  return { ...map, notes: recipe.notes };
}

/** The hexes of a zone rule on a map: only ground a 'Mech on foot may enter. */
export function zoneHexes(map: MapFile, rules: ZoneRule | ZoneRule[]): HexCoord[] {
  const list = Array.isArray(rules) ? rules : [rules];
  const found: HexCoord[] = [];
  for (const rule of list) {
    let places: HexCoord[];
    if (rule.kind === "hexes") places = rule.hexes;
    else if (rule.kind === "area") places = rect(rule.from, rule.to);
    else if (rule.edge === "west") places = rect({ column: 1, row: 1 }, { column: rule.depth, row: map.rows });
    else if (rule.edge === "east") places = rect({ column: map.columns - rule.depth + 1, row: 1 }, { column: map.columns, row: map.rows });
    else if (rule.edge === "north") places = rect({ column: 1, row: 1 }, { column: map.columns, row: rule.depth });
    else places = rect({ column: 1, row: map.rows - rule.depth + 1 }, { column: map.columns, row: map.rows });
    for (const place of places) {
      if (!inBounds(map, place.column, place.row)) continue;
      const hex = map.hexes[(place.row - 1) * map.columns + (place.column - 1)];
      if (hex === undefined || TERRAIN[hex.terrain].impassable) continue;
      if (!found.some((other) => other.column === place.column && other.row === place.row)) found.push(place);
    }
  }
  return found;
}

const LOCATION_WORDS: Record<DamageLocation, string> = {
  HD: "head",
  CT: "centre torso",
  LT: "left torso",
  RT: "right torso",
  LA: "left arm",
  RA: "right arm",
  LL: "left leg",
  RL: "right leg",
  CTR: "centre torso rear",
  LTR: "left torso rear",
  RTR: "right torso rear",
};

/** The points a start state takes off a unit, and the sentence that says where. */
function startOf(start: StartState | undefined): { lost: number; note: string | undefined } {
  if (start === undefined) return { lost: 0, note: undefined };
  const parts: string[] = [];
  let lost = 0;
  for (const hit of start.damage ?? []) {
    const armor = hit.armor ?? 0;
    const internal = hit.internal ?? 0;
    lost += armor + internal;
    parts.push(`${LOCATION_WORDS[hit.location]}: ${[armor > 0 ? `${String(armor)} armor` : "", internal > 0 ? `${String(internal)} internal` : ""].filter((word) => word !== "").join(" and ")} gone`);
  }
  for (const gear of start.inoperative ?? []) parts.push(`${gear} does not work`);
  return { lost, note: parts.length === 0 ? undefined : `${parts.join("; ")}.` };
}

const isHold = (placement: Placement): placement is Extract<Placement, { kind: "hold" }> => placement.kind === "hold";

/** A scenario's map with its zones set, for a seat that follows a table it did not set up (no units are read). */
export const scenarioMapOf = (scenario: Scenario): MapFile => loadScenario(scenario, { edition: null, figures: () => null }).map;

/** Loads a scenario under an edition (or none): its map, the units on the board, the units held back and the designs we lack. */
export function loadScenario(scenario: Scenario, options: { edition: string | null; figures: FigureResolver }): LoadedScenario {
  const warnings: string[] = [];
  let map = paintedMap(scenario);
  const zones = scenario.sides.map((side: ScenarioSide): DeployZone => ({ name: side.name, hexes: zoneHexes(map, side.zone) }));
  const first = zones[0];
  const second = zones[1];
  if (first === undefined || second === undefined) throw new Error("A scenario has two sides.");
  // The board refuses two zones that share a hex, so a shared hex stays with the first side and the loader says so.
  const taken = new Set(first.hexes.map((one) => `${String(one.column)},${String(one.row)}`));
  const kept = second.hexes.filter((one) => !taken.has(`${String(one.column)},${String(one.row)}`));
  if (kept.length !== second.hexes.length) warnings.push(`${String(second.hexes.length - kept.length)} hexes both sides may start on stay with ${first.name}.`);
  map = { ...map, deploy: [first, { name: second.name, hexes: kept }] };
  for (const problem of validateMap(map)) warnings.push(problem);

  const units: BoardUnit[] = [];
  const held: HeldUnit[] = [];
  const unresolved: UnresolvedUnit[] = [];
  const used = new Set<string>();

  scenario.sides.forEach((side, index) => {
    const which: 0 | 1 = index === 0 ? 0 : 1;
    const zone = map.deploy[which].hexes;
    for (const entry of side.roster) {
      let figures: UnitFigures;
      let men: number | undefined;
      if ("stock" in entry.design) {
        const { troopers, ...stock } = entry.design.stock;
        figures = stock;
        men = troopers;
      } else {
        const found = options.figures(entry.design, options.edition);
        if (found === null) {
          const label = [entry.design.chassis, entry.design.model].filter((part): part is string => part !== undefined).join(" ");
          unresolved.push({ side: which, key: entry.key, chassis: entry.design.chassis, ...(entry.design.model === undefined ? {} : { model: entry.design.model }), flag: `${label} is not in the app yet: it is listed here and not placed (to be completed as a reconstructed record, apocryphal in every edition).` });
          continue;
        }
        figures = found.figures;
        if (found.modelTaken) warnings.push(`${entry.key}: the page names no model, so the app's ${figures.name} stands for it.`);
      }
      const { lost, note } = startOf(entry.start);
      const base: Omit<BoardUnit, "column" | "row"> = {
        id: `scenario:${scenario.id}:${entry.key}`,
        name: entry.pilot === undefined ? figures.name : `${figures.name} (${entry.pilot.name})`,
        tons: figures.tons,
        side: which,
        facing: which === 0 ? 0 : 3,
        role: figures.role,
        move: figures.move,
        spent: 0,
        armour: armourFor(figures.tons),
        damage: lost,
        ...(figures.weight === undefined ? {} : { weight: figures.weight }),
        ...(figures.body === undefined ? {} : { body: figures.body }),
        ...(figures.weapons === undefined ? {} : { weapons: figures.weapons }),
        ...(men === undefined ? {} : { troopers: { left: men, full: men, divisor: 1, mechanized: false } }),
        ...(entry.pilot === undefined ? {} : { pilot: { name: entry.pilot.name, ...(entry.pilot.piloting === undefined ? {} : { piloting: entry.pilot.piloting }), ...(entry.pilot.gunnery === undefined ? {} : { gunnery: entry.pilot.gunnery }), ...(entry.pilot.rating === undefined ? {} : { rating: entry.pilot.rating }) } }),
        ...(note === undefined && entry.note === undefined ? {} : { note: [note, entry.note].filter((part): part is string => part !== undefined).join(" ") }),
      };
      const placement = entry.placement;
      if (isHold(placement)) {
        held.push({ side: which, key: entry.key, unit: base, reason: placement.reason, ...(placement.arrival === undefined ? {} : { arrival: placement.arrival }), text: placement.text });
        continue;
      }
      let at: HexCoord | undefined;
      let facing: Facing = base.facing;
      if (placement.kind === "hex") {
        at = placement.at;
        if (placement.facing !== undefined) facing = normaliseFacing(placement.facing);
      } else {
        at = zone.find((one) => !used.has(`${String(one.column)},${String(one.row)}`));
      }
      if (at === undefined || !inBounds(map, at.column, at.row) || used.has(`${String(at.column)},${String(at.row)}`) || TERRAIN[map.hexes[(at.row - 1) * map.columns + (at.column - 1)]?.terrain ?? "clear"].impassable) {
        warnings.push(`${entry.key} has no free hex to start on, so it is held off the board.`);
        held.push({ side: which, key: entry.key, unit: base, reason: "player-choice", text: "No free starting hex; place it by hand." });
        continue;
      }
      used.add(`${String(at.column)},${String(at.row)}`);
      units.push({ ...base, column: at.column, row: at.row, facing });
    }
  });

  return {
    scenario,
    map,
    units,
    held,
    unresolved,
    warnings,
    availability: options.edition === null ? null : availabilityIn(scenario, options.edition),
  };
}
