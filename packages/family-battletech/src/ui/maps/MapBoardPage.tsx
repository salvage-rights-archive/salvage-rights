import { useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { TableServerBox, TableServerNotice, readCustomServer, tableJoinAddress } from "@salvage-rights/shared";
import { Board } from "../../maps/Board";
import { SAMPLE_MAPS, haldenCrossing } from "../../maps/sample-maps";
import { TERRAIN, TERRAIN_KINDS, hexAt, parseMapFile, terrainAt, validateMap, type HexCoord, type MapFile } from "../../maps/format";
import { armourLeft, isOut, shoot, shotProblem, shotsOpen } from "../../maps/fire";
import { jumpAllowance, jumpProblem, legalSteps, moveMode, moveUnit, payTurn, remaining, runningMP, stepCost, stuckProblem, turnProblem, walkingMP } from "../../maps/move";
import { fall, groundEvent, movePending, pilotingRoll } from "../../maps/pilot";
import { locationLine, locationsFrom } from "../../maps/damage";
import { engineHits, gyroState, hitsOn, legState, legsOf, binDamage, slotsFrom } from "../../maps/critical";
import { endPhase } from "../../maps/endphase";
import { vehicleLocations } from "../../maps/vehicles";
import { platoonOf } from "../../rules/infantry/platoon";
import { armorLocations, isFusion, structurePoints as vehicleStructure, type VehicleRecord } from "../../rules/vehicle/vehicle";
import { endTurn, initiativeLine, readTurn, rollInitiative, startTurn, turnLabel, type BoardTurn } from "../../maps/turn";
import { NO_RULES, NO_SELECTION, allowanceWith, readSelection, sameSelection, type PlayOptionSelection, type PlayRules } from "../../maps/play-options";
import { rulesFor } from "../../maps/play-options-registry";
import PlayOptionsPanel from "./PlayOptionsPanel";
import { readWeapons, type BoardWeapon, type WeaponMount } from "../../maps/weapons";
import { loadCatalog, type Catalog } from "../../rules/catalog";
import { arcLocation, splitOf, structurePoints, type MechRecord } from "../../rules/mech";
import { resolveConfiguration } from "../../rules/omni";
import { equipmentItems, heatSinkCapacity, jumpMP } from "../../rules/walk";

/** What a shot rolls, and the Total Warfare pages it reads. */
const PLAY_LINE =
  "A shot rolls 2D6 against Gunnery + the range (p. 118) + the attacker's and the target's movement (p. 117) + woods, cover and a prone or immobile target (pp. 117-118) + heat (p. 118) + the shooter's damage (pp. 127-128, 195); more than 12 cannot hit (p. 106). An optional rule switched on below adds its own parts to the number, the reach, the movement and the heat, and the line of each shot names them. A launcher rolls its own Cluster Hits Table roll (p. 116), and its damage goes on in groupings of 5 (or 2 for an SRM, p. 120), each on its own roll of the 'Mech Hit Location Table (p. 119) in the column of the attack direction (p. 119). A 'Mech takes damage on armor, then structure, location by location (pp. 121-123), with a critical hit roll for structure struck (p. 124); a vehicle reads its own tables (pp. 192-198), a platoon loses troopers (pp. 215-217). Entering water or rubble, standing up, 20 points in a phase and leg or gyro damage need a piloting skill roll (p. 60). Ending a turn makes the waiting rolls, then heat: shutdown and ammunition explosion rolls (pp. 159-160).";
import { editionName, playCites } from "../../data/editions";
import {
  FACINGS,
  addUnit,
  armourFor,
  bodyOf,
  facingLabel,
  kindLabel,
  normaliseFacing,
  placementProblem,
  turnUnit,
  twistUnit,
  flipArms,
  flipProblem,
  rotateTurret,
  unitAt,
  weightOf,
  withoutUnit,
  type BoardUnit,
  type Facing,
  type MechBody,
  type UnitRole,
} from "../../maps/units";
import { createRoom, joinRoom, readRoom, seatStore, sendAction, tableServerName } from "../../table/api";
import { classicTable, type ClassicState } from "../../table/games/classic";
import { openInfantryStorage, type InfantryEntry } from "../infantry/storage";
import { openFamilyStorage, type SavedEntry } from "../storage";
import { openVehicleStorage, type VehicleEntry } from "../vehicle/storage";
import { openBoardStorage, openMapStorage } from "./boardStorage";
import { SCENARIOS, scenarioById } from "../../scenarios/library";
import { availabilityIn } from "../../scenarios/editions";
import { catalogFigures, loadScenario, scenarioMapOf, type HeldUnit, type LoadedScenario } from "../../scenarios/loader";
import ScenarioCard from "./ScenarioCard";

/** Shown if the list of maps is ever empty, so the page always has a board to draw. */
const FALLBACK = haldenCrossing();

/** What the page needs to name a unit's kind: its role, weight, body and tonnage. */
type UnitKind = Pick<BoardUnit, "role" | "weight" | "body" | "tons">;

/** A saved unit the page offers to put on the board: a unit with its library key, name and movement points. */
interface UnitChoice extends UnitKind {
  /** The saved unit's key: "mech:<id>", "omni:<id>", "vehicle:<id>" or "infantry:<id>". */
  key: string;
  name: string;
  /** The movement points the unit has for a turn. */
  move: number;
  /** The weapons its record carries, with the range bands of the equipment table. */
  weapons?: BoardWeapon[];
  /** What a 'Mech's record gives the board: Jumping MP, heat sinks, whether it may flip its arms, armor and structure by location, critical slots. */
  mech?: Pick<BoardUnit, "jump" | "sinks" | "canFlip" | "locations" | "slots">;
  /** What a vehicle's or platoon's record gives the board: armor and structure by location, motive and crew state, troopers. */
  extra?: Pick<BoardUnit, "vehicle" | "locations" | "troopers">;
  /** A unit a scenario holds off the board: it brings its pilot, damage and side with it. */
  held?: HeldUnit;
}

/** A unit's tonnage and kind in words: "75 tons, heavy 'Mech", or "infantry" for a platoon. */
const describe = (unit: UnitKind): string =>
  unit.role === "infantry" ? kindLabel(unit) : `${String(unit.tons)} tons, ${kindLabel(unit)}`;

/** The edition the board plays under, with the pages its play rules are read from. */
function editionLine(edition: string | null): string {
  if (edition === null) return "Reading the edition this device plays under.";
  const cites = playCites(edition);
  return `Rules: ${editionName(edition)}.${cites === "" ? "" : ` ${cites}`}`;
}

/** A unit's weapons with their range bands, in a line: "Weapons: Medium Laser (3/6/9), LRM 20 (7/14/21)." */
const weaponsLine = (unit: BoardUnit): string =>
  unit.weapons === undefined || unit.weapons.length === 0
    ? "The board cannot read a weapon on this unit."
    : `Weapons: ${unit.weapons
        .map((weapon) => `${weapon.name} (${String(weapon.short)}/${String(weapon.medium)}/${String(weapon.long)})`)
        .join(", ")}.`;

/** A unit's movement in words: "walk 4, run 6, jump 4; walked 3 this turn". The rules in force may add to a run or a jump. */
function movementWords(unit: BoardUnit, rules: PlayRules = NO_RULES): string {
  const run = allowanceWith(unit, "run", runningMP(unit), rules);
  const allowances = [`walk ${String(walkingMP(unit))}`, ...(unit.role === "infantry" ? [] : [`run ${String(run)}`]), ...((unit.jump ?? 0) > 0 ? [`jump ${String(jumpAllowance(unit, rules))}`] : [])];
  const mode = moveMode(unit);
  const done = mode === "stationary" ? "has not moved this turn" : `${mode} ${String(unit.spent)} MP this turn`;
  return `${allowances.join(", ")}; ${done}`;
}

/** A 'Mech's armor and structure by location, in a line, a platoon's troopers, or its pool of armour. */
function armourWords(unit: BoardUnit): string {
  if (unit.troopers !== undefined) {
    return `Troopers ${String(unit.troopers.left)} of ${String(unit.troopers.full)}${unit.troopers.divisor > 1 ? `, damage divisor ${String(unit.troopers.divisor)}` : ""}${unit.troopers.mechanized ? ", mechanized" : ""}.`;
  }
  if (unit.locations !== undefined) {
    const codes = Object.keys(unit.locations);
    return `Armor and structure: ${codes.map((code) => locationLine(code, unit.locations?.[code])).join("; ")}.`;
  }
  return `Armour ${String(armourLeft(unit))} of ${String(unit.armour ?? armourFor(unit.tons))}.`;
}

/** What damage has done to a unit beyond its armor, in a line: critical hits, the warrior, heat shutdown; empty when none. */
function damageWords(unit: BoardUnit): string {
  const parts: string[] = [];
  if (unit.slots !== undefined) {
    const engine = engineHits(unit);
    if (engine > 0) parts.push(`engine hits ${String(engine)}`);
    const gyro = gyroState(unit);
    if (gyro.hits > 0) parts.push(gyro.destroyed ? "gyro destroyed" : `gyro hits ${String(gyro.hits)}`);
    const sensors = hitsOn(unit, "sensors");
    if (sensors > 0) parts.push(`sensor hits ${String(sensors)}`);
    if (hitsOn(unit, "lifeSupport") > 0) parts.push("life support hit");
    for (const code of legsOf(unit)) {
      const leg = legState(unit, code);
      if (!leg.destroyed && (leg.hip || leg.actuators > 0)) parts.push(`${code} ${leg.hip ? "hip" : `${String(leg.actuators)} actuator`} hit`);
    }
    const lost = Object.values(unit.slots).flatMap((list) => list ?? []).filter((slot) => slot.hit === true && ["weapon", "ammo", "heatSink", "jumpJet", "equipment"].includes(slot.kind));
    if (lost.length > 0) parts.push(`critical hits on ${lost.map((slot) => slot.label).join(", ")}`);
  }
  if (unit.vehicle !== undefined) {
    const crits = [...(unit.vehicle.motiveHits ?? []).map((one) => `${one} motive damage`), ...(unit.vehicle.crits ?? [])];
    if (crits.length > 0) parts.push(crits.join(", "));
    if (unit.vehicle.stunned === true) parts.push("crew stunned");
    if (unit.vehicle.immobile === true) parts.push("immobile");
  }
  if ((unit.pilotHits ?? 0) > 0) parts.push(`warrior hits ${String(unit.pilotHits)}`);
  if (unit.unconscious === true) parts.push("warrior unconscious");
  if (unit.shutdown === true) parts.push("shut down");
  return parts.length === 0 ? "" : ` Damage: ${parts.join("; ")}.`;
}

/** A unit's pilot in a line: the name, the rating word and the skills the scenario printed. */
const pilotWords = (unit: BoardUnit): string => {
  const pilot = unit.pilot;
  if (pilot === undefined) return "";
  const skills = pilot.piloting !== undefined && pilot.gunnery !== undefined ? `Piloting ${String(pilot.piloting)}, Gunnery ${String(pilot.gunnery)}` : "";
  const detail = [pilot.rating, skills].filter((part) => part !== undefined && part !== "").join(", ");
  return `Pilot${pilot.name === undefined ? "" : ` ${pilot.name}`}${detail === "" ? "" : ` (${detail})`}.`;
};

/** The weapons that make a unit an artillery piece: the four towed pieces, the cannons, the missiles and a battle armor tube. */
const ARTILLERY = /(^arrow-iv|^thumper|^sniper|^long-tom|^cruise-missile|^mortar|-artillery)/;
const isArtillery = (equipmentId: string | null | undefined): boolean => equipmentId !== null && equipmentId !== undefined && ARTILLERY.test(equipmentId);

/** A 'Mech walks as many hexes as its engine rating divided by its tonnage, rounded down. */
const walkOf = (rating: number | undefined, tons: number): number =>
  rating !== undefined && Number.isFinite(rating) && tons > 0 ? Math.max(1, Math.floor(rating / tons)) : 4;

/** The engine rating of a saved 'Mech or OmniMech chassis, when the record carries one. */
const engineRating = (record: unknown): number | undefined => {
  const rating = (record as { engine?: { rating?: unknown } } | null | undefined)?.engine?.rating;
  return typeof rating === "number" ? rating : undefined;
};

/** A platoon's movement points by how it gets about. */
const platoonMove = (motive: string): number => (motive === "jump" ? 3 : motive === "motorized" ? 2 : 1);

/** A 'Mech choice: the body is left off a two-legged 'Mech, which is the usual one. */
function mechChoice(key: string, name: string, tons: number, body: MechBody, move: number, weapons: BoardWeapon[], mech?: UnitChoice["mech"]): UnitChoice {
  return {
    key,
    name,
    tons,
    role: "mech",
    weight: weightOf(tons),
    move,
    ...(body === "biped" ? {} : { body }),
    ...(weapons.length === 0 ? {} : { weapons }),
    ...(mech === undefined ? {} : { mech }),
  };
}

/** The weapons a unit's record carries, read from the equipment table. A table that cannot be read leaves none. */
function weaponsFor(mounts: unknown, catalog: Catalog | null): BoardWeapon[] {
  if (catalog === null || !Array.isArray(mounts)) return [];
  return readWeapons(mounts as WeaponMount[], (id) => catalog.byId(id));
}

/** Runs a reading of the record, or gives undefined when the record is not one the rule can read. */
function tryRead<T>(read: () => T): T | undefined {
  try {
    return read();
  } catch {
    return undefined;
  }
}

/**
 * What a 'Mech's record gives the board: Jumping MP (one for each jump jet, p. 53), heat sinks, whether it may flip its
 * arms (p. 106: no hand and no lower arm actuator in either arm, and no weapon split between torso and arm), and its
 * armor and internal structure by location (p. 121). Its weapons fire from the location whose arc they use: a weapon
 * split between an arm and its torso fires as a torso weapon.
 */
function mechFromRecord(record: MechRecord, catalog: Catalog | null): { weapons: BoardWeapon[]; mech: NonNullable<UnitChoice["mech"]> } {
  const mounts = record.mounts.map((mount) => ({ id: mount.id, equipmentId: mount.equipmentId, location: arcLocation(mount), ...(mount.rear === true ? { rear: true } : {}) }));
  const jump = catalog === null ? undefined : tryRead(() => jumpMP(equipmentItems(record, catalog).items));
  const sinks = tryRead(() => heatSinkCapacity(record)) ?? undefined;
  const bare = (arm: "LA" | "RA"): boolean => {
    const actuators = record.arms?.[arm];
    return actuators !== undefined && !actuators.lowerArm && !actuators.hand;
  };
  const armSplit = record.mounts.some((mount) => {
    const split = splitOf(mount);
    return split !== undefined && [mount.location, split.location].some((code) => code === "LA" || code === "RA");
  });
  const canFlip = bodyOf(record.configuration) === "biped" && record.levelThree?.armless !== true && bare("LA") && bare("RA") && !armSplit;
  const locations = tryRead(() => locationsFrom(record.armor, structurePoints(record))) ?? undefined;
  const slots = catalog === null ? undefined : (tryRead(() => slotsFrom(record, catalog)) ?? undefined);
  return {
    weapons: weaponsFor(mounts, catalog),
    mech: {
      ...(jump === undefined || jump <= 0 ? {} : { jump }),
      ...(sinks === undefined ? {} : { sinks }),
      ...(canFlip ? { canFlip } : {}),
      ...(locations === undefined ? {} : { locations }),
      ...(slots === undefined ? {} : { slots }),
    },
  };
}

/** The player's saved 'Mechs and OmniMech chassis, by name. A chassis is named after its primary configuration. */
function mechChoices(entries: readonly SavedEntry[], catalog: Catalog | null): UnitChoice[] {
  const choices: UnitChoice[] = [];
  for (const entry of entries) {
    if (entry.game !== "classic") continue;
    const record = entry.record;
    if (record !== undefined) {
      const name = `${record.name.chassis} ${record.name.model}`.trim();
      const read = tryRead(() => mechFromRecord(record, catalog));
      choices.push(
        mechChoice(
          `mech:${entry.id}`,
          name,
          record.tons,
          bodyOf(record.configuration),
          walkOf(engineRating(record.chassis), record.tons),
          read?.weapons ?? weaponsFor(record.mounts, catalog),
          read?.mech,
        ),
      );
      continue;
    }
    const chassis = entry.chassis;
    if (chassis === undefined) continue;
    const prime = chassis.configurations.find((configuration) => configuration.id === chassis.primaryId)?.code;
    const name = [chassis.name.chassis, prime].filter((part): part is string => part !== undefined && part.trim() !== "").join(" ");
    const base = (chassis as { base?: { chassis?: unknown } }).base;
    const omni = chassis.configurations.find((configuration) => configuration.id === chassis.primaryId);
    const resolved = tryRead(() => resolveConfiguration(chassis, chassis.primaryId));
    const read = resolved === undefined ? undefined : tryRead(() => mechFromRecord(resolved, catalog));
    choices.push(
      mechChoice(
        `omni:${entry.id}`,
        name,
        chassis.tons,
        bodyOf(chassis.body),
        walkOf(engineRating(base?.chassis), chassis.tons),
        read?.weapons ?? weaponsFor(omni?.mounts ?? [], catalog),
        read?.mech,
      ),
    );
  }
  return choices;
}

/**
 * What a vehicle's record gives the board (pp. 192-198): armor by location and a tenth of its tons of structure in each
 * (TechManual p. 98), its motive type and engine, and the damage all its ammunition would do (p. 194). Our reading: every
 * bin is full; Gauss rounds and one-shot weapons do not explode.
 */
function vehicleFromRecord(record: VehicleRecord, catalog: Catalog | null): NonNullable<UnitChoice["extra"]> {
  const codes = armorLocations(record);
  const locations = vehicleLocations(codes, record.armor.points, vehicleStructure(record));
  let ammo = 0;
  for (const mount of record.mounts) {
    const row = mount.equipmentId === null || catalog === null ? undefined : catalog.byId(mount.equipmentId);
    if (row === undefined || catalog === null) continue;
    ammo += binDamage(row, (id) => catalog.byId(id), mount.amount).boom;
  }
  const hasCase = record.mounts.some((mount) => /^case/.test(mount.equipmentId ?? ""));
  return {
    locations,
    vehicle: {
      motive: record.motive,
      fusion: isFusion(record.engine.type),
      cruise: record.cruise,
      ...(ammo > 0 ? { ammo } : {}),
      ...(hasCase ? { case: true } : {}),
    },
  };
}

/** The player's saved combat vehicles: a VTOL is its own token, and a vehicle with artillery is an artillery piece. */
function vehicleChoices(entries: readonly VehicleEntry[], catalog: Catalog | null): UnitChoice[] {
  const choices: UnitChoice[] = [];
  for (const entry of entries) {
    const record = entry.record;
    if (record === undefined) continue;
    const role: UnitRole = record.motive === "vtol" ? "vtol" : record.mounts.some((mount) => isArtillery(mount.equipmentId)) ? "artillery" : "vehicle";
    choices.push({
      key: `vehicle:${entry.id}`,
      name: `${record.name.chassis} ${record.name.model}`.trim(),
      tons: record.tons,
      role,
      weight: weightOf(record.tons),
      move: Math.max(1, Number.isFinite(record.cruise) ? record.cruise : 4),
      ...(weaponsFor(record.mounts, catalog).length === 0 ? {} : { weapons: weaponsFor(record.mounts, catalog) }),
      ...(() => {
        const extra = tryRead(() => vehicleFromRecord(record, catalog));
        return extra === undefined ? {} : { extra };
      })(),
    });
  }
  return choices;
}

/**
 * The player's saved infantry platoons, and a platoon that carries artillery. A platoon carries its troopers (p. 212), its
 * armor kit's damage divisor (TO:AUE p. 129) and whether it is mechanized (p. 216).
 */
function infantryChoices(entries: readonly InfantryEntry[], catalog: Catalog | null): UnitChoice[] {
  const choices: UnitChoice[] = [];
  for (const entry of entries) {
    const record = entry.record;
    if (record === undefined) continue;
    choices.push({
      key: `infantry:${entry.id}`,
      name: `${record.name.chassis} ${record.name.model}`.trim(),
      tons: 0,
      role: isArtillery(record.primary) ? "artillery" : "infantry",
      move: platoonMove(record.motive),
      ...(() => {
        const platoon = catalog === null ? undefined : tryRead(() => platoonOf(record, catalog));
        const troopers = platoon?.troopers ?? record.squads * record.perSquad;
        if (!Number.isFinite(troopers) || troopers <= 0) return {};
        return { extra: { troopers: { left: troopers, full: troopers, divisor: platoon?.divisor ?? 1, mechanized: platoon?.motive?.mechanized === true } } };
      })(),
    });
  }
  return choices;
}

/** The board a shared table holds, as one string: two boards are the same board when their strings are equal. */
const boardKey = (board: { map: string; units: readonly BoardUnit[]; turn?: unknown; options?: unknown } | undefined): string | null =>
  board === undefined ? null : JSON.stringify({ map: board.map, units: board.units, turn: board.turn ?? null, options: readSelection(board.options) });

/** A shared table this page is at. */
interface Room {
  code: string;
  seat: number;
  token: string;
  version: number;
}

/**
 * Classic phase 3: units that move, and a shared table that shows the move to the other player.
 *
 * A player puts a saved unit on a starting hex, then picks it and picks a hex beside it. The move costs the ground's
 * own cost, one point for each level changed and one for each side turned, and the unit faces the way it went. The
 * board is kept on this device, and a shared table carries the same board to the other player.
 */
export default function MapBoardPage() {
  const [mapName, setMapName] = useState(SAMPLE_MAPS[0]?.name ?? FALLBACK.name);
  const [ownMaps, setOwnMaps] = useState<MapFile[]>([]);
  const [mapProblem, setMapProblem] = useState<string | null>(null);
  const [picked, setPicked] = useState<HexCoord | null>(null);

  /** The maps of the scenarios set up on this page, each kept under its own name. */
  const [scenarioMaps, setScenarioMaps] = useState<MapFile[]>([]);
  const [loaded, setLoaded] = useState<LoadedScenario | null>(null);
  const [pickedScenario, setPickedScenario] = useState("");
  const [scenarioNote, setScenarioNote] = useState<string | null>(null);
  /** The held units of the loaded scenario that are on the board now. */
  const [placedHeld, setPlacedHeld] = useState<string[]>([]);
  const scenarioSeed = useRef<{ mapName: string; units: BoardUnit[] } | null>(null);
  const catalogRef = useRef<Catalog | null>(null);
  const loadedRef = useRef<LoadedScenario | null>(null);

  const maps = useMemo(() => [...SAMPLE_MAPS, ...scenarioMaps, ...ownMaps], [ownMaps, scenarioMaps]);
  const map = maps.find((sample) => sample.name === mapName) ?? FALLBACK;
  const own = ownMaps.some((sample) => sample.name === map.name);
  const hex = picked === null ? null : hexAt(map, picked.column, picked.row);
  const rule = hex === null ? null : TERRAIN[hex.terrain];
  const problems = validateMap(map);

  const [library, setLibrary] = useState<UnitChoice[]>([]);
  const [libraryProblem, setLibraryProblem] = useState<string | null>(null);
  const [chosen, setChosen] = useState("");
  const [side, setSide] = useState<0 | 1>(0);
  const [facing, setFacing] = useState<Facing>(0);
  const [units, setUnits] = useState<BoardUnit[]>([]);
  const [boardProblem, setBoardProblem] = useState<string | null>(null);
  const [boardNotice, setBoardNotice] = useState<string | null>(null);
  const [moving, setMoving] = useState<HexCoord | null>(null);
  /** True when the move being picked is a jump, so its piloting skill roll is a jump's (p. 53). */
  const [jumping, setJumping] = useState(false);
  const [moveProblem, setMoveProblem] = useState<string | null>(null);
  /** The unit picked to fire, and the sentence about the last shot. */
  const [firing, setFiring] = useState<HexCoord | null>(null);
  const [fireNote, setFireNote] = useState<string | null>(null);
  /** Whose turn it is, and the seed the dice come from. */
  const [turnState, setTurnState] = useState<BoardTurn>(() => startTurn());
  /** The edition this device plays under (data/editions.ts): the board follows its play rules. */
  const [edition, setEdition] = useState<string | null>(null);
  const editionRef = useRef<string | null>(null);
  /** The optional rules switched on for this table (maps/play-options.ts): kept with the board, on the device and on the shared table. */
  const [options, setOptions] = useState<PlayOptionSelection>(NO_SELECTION);
  const optionsRef = useRef<PlayOptionSelection>(NO_SELECTION);
  /** The rules in force: the options the edition offers that the table switched on. */
  const rules = useMemo(() => rulesFor(options, edition ?? undefined), [options, edition]);

  const [room, setRoom] = useState<Room | null>(null);
  const [roomName, setRoomName] = useState("");
  // A join link carries the room code (and its server), so the code is already in the box when the page opens.
  const [joinCode, setJoinCode] = useState(() => (new URLSearchParams(window.location.search).get("code") ?? "").toUpperCase().slice(0, 5));
  const [roomNote, setRoomNote] = useState<string | null>(null);
  /** True while a change is kept on this device because the table did not take it. */
  const [unsent, setUnsent] = useState(false);

  /** The loaded scenario's held units still off the board, offered beside the player's own units. */
  const heldChoices: UnitChoice[] = (loaded?.held ?? [])
    .filter((one) => !placedHeld.includes(one.key))
    .map((one) => ({
      key: `scenario:${one.key}`,
      name: `${one.unit.name} (${loaded?.scenario.sides[one.side].name ?? "scenario"})`,
      tons: one.unit.tons,
      role: one.unit.role,
      move: one.unit.move,
      held: one,
      ...(one.unit.weight === undefined ? {} : { weight: one.unit.weight }),
      ...(one.unit.body === undefined ? {} : { body: one.unit.body }),
    }));
  const choices = [...library, ...heldChoices];
  const shownScenario = scenarioById(pickedScenario);
  const unit = choices.find((choice) => choice.key === chosen);
  const mover = moving === null ? undefined : unitAt(units, moving.column, moving.row);
  const shooter = firing === null ? undefined : unitAt(units, firing.column, firing.row);
  const targets = shooter === undefined ? [] : shotsOpen(map, units, shooter, rules);
  const sideName = (which: number): string => map.deploy[which]?.name ?? `Side ${String(which + 1)}`;
  /** The side this seat moves, on a shared table. Null when the board is only on this device. */
  const ownSide: 0 | 1 | null = room === null ? null : room.seat === 1 ? 1 : 0;
  /**
   * May this device roll initiative or end the turn? On a shared table only the seat whose side has the turn may, and
   * initiative is rolled once a turn, so neither seat can roll again until it wins. Our reading: the board keeps one
   * side's turn at a time, so the side that has the turn rolls for it.
   */
  const mayAct = ownSide === null || ownSide === turnState.active;

  // The poll reads the newest board, so it needs the newest map and units without being restarted for each move.
  const unitsRef = useRef(units);
  const mapRef = useRef(map);
  const mapsRef = useRef(maps);
  const roomState = useRef<ClassicState | null>(null);
  const turnRef = useRef(turnState);
  useEffect(() => {
    turnRef.current = turnState;
  }, [turnState]);
  // The board follows the edition this device plays under: its play rules, and the ranges and damage of its records.
  useEffect(() => {
    let live = true;
    void openFamilyStorage()
      .then((storage) => storage.getEdition())
      .then((id) => {
        if (!live) return;
        setEdition(id);
        editionRef.current = id;
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, []);
  /** The change the table did not take, so the next read can send it again. */
  const lastAction = useRef<{ id: string; target?: string; value?: number } | null>(null);
  const unsentRef = useRef(false);
  /** The newest table version this page has read or written: an older read is not taken over a newer write. */
  const versionRef = useRef(0);
  /**
   * The board the table held the last time this page and the table agreed. A change kept on the device is sent again
   * only while the table still holds that board: if the other seat wrote in between, the other seat's change stands.
   */
  const agreedBoard = useRef<string | null>(null);
  useEffect(() => {
    unitsRef.current = units;
  }, [units]);
  useEffect(() => {
    mapRef.current = map;
    mapsRef.current = maps;
  }, [map, maps]);

  // The player's own units are read once; the board of each map is read when that map is chosen.
  useEffect(() => {
    let live = true;
    void (async () => {
      const problems: string[] = [];
      const read = async <T,>(what: string, open: () => Promise<{ list: () => Promise<T[]> }>): Promise<T[]> => {
        try {
          return await (await open()).list();
        } catch {
          problems.push(what);
          return [];
        }
      };
      const [mechs, vehicles, platoons, catalog] = await Promise.all([
        read("your saved 'Mechs", openFamilyStorage),
        read("your saved vehicles", openVehicleStorage),
        read("your saved infantry", openInfantryStorage),
        loadCatalog().catch(() => null),
      ]);
      if (!live) return;
      catalogRef.current = catalog;
      const choices = [...mechChoices(mechs, catalog), ...vehicleChoices(vehicles, catalog), ...infantryChoices(platoons, catalog)].sort((a, b) => a.name.localeCompare(b.name));
      setLibrary(choices);
      setLibraryProblem(problems.length === 0 ? null : `We could not read ${problems.join(" or ")} on this device.`);
    })();
    return () => {
      live = false;
    };
  }, []);

  // The map files the player loaded on an earlier visit.
  useEffect(() => {
    let live = true;
    void (async () => {
      try {
        const storage = await openMapStorage();
        const read = await storage.list();
        if (!live) return;
        setOwnMaps(read.maps);
        if (read.dropped > 0) setMapProblem(`We could not read ${String(read.dropped)} of your map files.`);
      } catch {
        if (live) setMapProblem("We could not read your map files on this device.");
      }
    })();
    return () => {
      live = false;
    };
  }, []);

  // Each map's board is read afresh. The state is emptied when the map is chosen, so the effect only fills it.
  useEffect(() => {
    let live = true;
    void (async () => {
      try {
        const storage = await openBoardStorage();
        const read = await storage.load(map);
        if (!live) return;
        // A scenario just set up on this map replaces whatever board was kept for the name.
        const seed = scenarioSeed.current;
        if (seed !== null && seed.mapName === map.name) {
          scenarioSeed.current = null;
          setUnits(seed.units);
          setTurnState(startTurn());
          setBoardNotice(null);
          void storage.save(map, { units: seed.units, turn: startTurn() }).catch(() => undefined);
          return;
        }
        setUnits(read.units);
        setTurnState(read.turn);
        const kept = readSelection(read.options);
        setOptions(kept);
        optionsRef.current = kept;
        setBoardNotice(read.problem ?? null);
      } catch {
        if (live) setBoardNotice("We could not read the units saved on this device.");
      }
    })();
    return () => {
      live = false;
    };
  }, [map]);

  /** Shows the new list on the board, writes it on the device and sends it to the shared table. */
  const keep = (next: BoardUnit[], action: { id: string; target?: string; value?: number }, turn: BoardTurn = turnRef.current): void => {
    setUnits(next);
    void openBoardStorage()
      .then((storage) => storage.save(mapRef.current, { units: next, turn, options: optionsRef.current }))
      .catch(() => {
        setBoardNotice("We could not save the units on this device.");
      });
    send(action, next, turn);
  };

  /** Says a change did not reach the table. The board keeps it, and the next read sends it again. */
  const markUnsent = (why: string): void => {
    unsentRef.current = true;
    setUnsent(true);
    setRoomNote(`${why} That change did not reach the table. It is kept on this device and will be sent again.`);
  };

  /** Says a change that was waiting has reached the table. */
  const markSent = (): void => {
    if (!unsentRef.current) return;
    unsentRef.current = false;
    setUnsent(false);
    setRoomNote("The change reached the table.");
  };

  /** Sends the board to the shared table, so the other player sees what changed. */
  const send = (action: { id: string; target?: string; value?: number }, next: BoardUnit[], turn: BoardTurn = turnRef.current): void => {
    const now = room;
    if (now === null) return;
    lastAction.current = action;
    const state: ClassicState = {
      ...(roomState.current ?? classicTable.create(["Player 1", "Player 2"])),
      board: { map: mapRef.current.name, units: next, turn, options: optionsRef.current, ...(editionRef.current === null ? {} : { edition: editionRef.current }), ...scenarioTag() },
    };
    void sendAction(now.code, now.token, Math.max(now.version, versionRef.current), { seat: now.seat, ...action }, state)
      .then((result) => {
        if (result.ok) {
          roomState.current = state;
          agreedBoard.current = boardKey(state.board);
          versionRef.current = Math.max(versionRef.current, result.value.version);
          setRoom((held) => (held === null ? held : { ...held, version: result.value.version }));
          markSent();
        } else {
          markUnsent(result.error);
        }
      })
      .catch(() => {
        markUnsent("We could not reach the shared table.");
      });
  };

  /** The scenario id a board carries to the shared table: only while the board is on that scenario's own map. */
  const scenarioTag = (): { scenario?: string } => {
    const now = loadedRef.current;
    return now !== null && now.map.name === mapRef.current.name ? { scenario: now.scenario.id } : {};
  };

  const chooseMap = (name: string): void => {
    setMapName(name);
    setPicked(null);
    setChosen("");
    setUnits([]);
    setMoving(null);
    setBoardProblem(null);
    setBoardNotice(null);
    setMoveProblem(null);
  };

  /** Reads a map file the player picked, keeps it on the device, and shows it. */
  const loadMapFile = async (file: File): Promise<void> => {
    try {
      const text = await file.text();
      const loaded = parseMapFile(JSON.parse(text) as unknown);
      const storage = await openMapStorage();
      await storage.save(loaded);
      setOwnMaps((now) => [...now.filter((sample) => sample.name !== loaded.name), loaded].sort((a, b) => a.name.localeCompare(b.name)));
      chooseMap(loaded.name);
      setMapProblem(`Loaded ${loaded.name}: ${String(loaded.columns)} by ${String(loaded.rows)} hexes.`);
    } catch (error) {
      setMapProblem(error instanceof Error ? error.message : "We could not read that file.");
    }
  };

  const removeOwnMap = (): void => {
    void openMapStorage()
      .then((storage) => storage.remove(map.name))
      .catch(() => undefined);
    setOwnMaps((now) => now.filter((sample) => sample.name !== map.name));
    chooseMap(SAMPLE_MAPS[0]?.name ?? FALLBACK.name);
    setMapProblem(`Took ${map.name} off this device.`);
  };

  /** Loads a scenario: its map is added and chosen, its placed units seed the board and its held units are offered to place. */
  const setUpScenario = (id: string): void => {
    const scenario = scenarioById(id);
    if (scenario === undefined) return;
    const catalog = catalogRef.current;
    if (catalog === null) {
      setScenarioNote("The equipment table is not ready, so the units cannot be read. Try again in a moment.");
      return;
    }
    const result = loadScenario(scenario, { edition, figures: catalogFigures(catalog) });
    loadedRef.current = result;
    setLoaded(result);
    setPlacedHeld([]);
    setScenarioMaps((now) => [...now.filter((one) => one.name !== result.map.name), result.map]);
    scenarioSeed.current = { mapName: result.map.name, units: result.units };
    chooseMap(result.map.name);
    setScenarioNote(
      `Set up ${scenario.name}: ${String(result.units.length)} units on the board, ${String(result.held.length)} held for you to place from the unit list${
        result.unresolved.length === 0 ? "" : `, and ${String(result.unresolved.length)} not in the app yet (listed on the card, not placed)`
      }.`,
    );
  };

  /** The map of a scenario a table names, added to this page so a seat that did not set it up can follow. */
  const adoptScenarioMap = (id: string | undefined, name: string): MapFile | undefined => {
    const have = mapsRef.current.find((sample) => sample.name === name);
    if (have !== undefined || id === undefined) return have;
    const scenario = scenarioById(id);
    if (scenario === undefined) return undefined;
    const made = scenarioMapOf(scenario);
    setScenarioMaps((now) => [...now.filter((one) => one.name !== made.name), made]);
    setPickedScenario(id);
    return made;
  };

  /** Starts a shared table with this board on it. */
  const startRoom = async (): Promise<void> => {
    const name = roomName.trim() === "" ? "Player 1" : roomName.trim();
    const state: ClassicState = {
      ...classicTable.create([name, "Player 2"]),
      board: { map: map.name, units, turn: turnRef.current, options, ...(editionRef.current === null ? {} : { edition: editionRef.current }), ...scenarioTag() },
    };
    const result = await createRoom("classic", name, state);
    if (!result.ok) {
      setRoomNote(result.error);
      return;
    }
    seatStore.save(result.value.code, result.value.seat, result.value.token);
    roomState.current = state;
    agreedBoard.current = boardKey(state.board);
    versionRef.current = 1;
    setRoom({ code: result.value.code, seat: result.value.seat, token: result.value.token, version: 1 });
    setSide(result.value.seat === 1 ? 1 : 0);
    setRoomNote(`Table ${result.value.code} is open. Give the code to the other player.`);
  };

  /** Joins the shared table whose code the other player gave. */
  const joinSharedRoom = async (): Promise<void> => {
    const code = joinCode.trim().toUpperCase();
    if (code === "") {
      setRoomNote("Type the five-character room code.");
      return;
    }
    const name = roomName.trim() === "" ? "Player 2" : roomName.trim();
    const result = await joinRoom(code, name);
    if (!result.ok) {
      setRoomNote(result.error);
      return;
    }
    seatStore.save(code, result.value.seat, result.value.token);
    roomState.current = result.value.state as ClassicState;
    setRoom({ code, seat: result.value.seat, token: result.value.token, version: result.value.version });
    setSide(result.value.seat === 1 ? 1 : 0);
    versionRef.current = result.value.version;
    const board = (result.value.state as ClassicState).board;
    agreedBoard.current = boardKey(board);
    if (board !== undefined) {
      const known = adoptScenarioMap(board.scenario, board.map);
      if (known !== undefined) setMapName(known.name);
      setUnits(board.units);
      if (board.turn !== undefined) {
        const turn = readTurn(board.turn);
        setTurnState(turn);
        turnRef.current = turn;
      }
    }
    setRoomNote(`Joined table ${code}, seat ${String(result.value.seat + 1)}.`);
  };

  const leaveRoom = (): void => {
    setRoom(null);
    roomState.current = null;
    lastAction.current = null;
    unsentRef.current = false;
    versionRef.current = 0;
    agreedBoard.current = null;
    setUnsent(false);
    setRoomNote("Left the shared table. The board stays on this device.");
  };

  // While the page is at a shared table, it reads the table every 2.5 seconds and shows the other player's board.
  const roomCode = room?.code ?? null;
  const roomToken = room?.token ?? null;
  const roomSeat = room?.seat ?? null;
  useEffect(() => {
    if (roomCode === null || roomToken === null || roomSeat === null) return;
    let live = true;
    const tick = async (): Promise<void> => {
      const result = await readRoom(roomCode, roomToken);
      if (!live) return;
      if (!result.ok) {
        setRoomNote(result.error);
        return;
      }
      const snapshot = result.value;
      // A read that left before this page's own write landed is older than the board on this device: skip it.
      if (snapshot.version < versionRef.current) return;
      versionRef.current = snapshot.version;
      roomState.current = snapshot.state as ClassicState;
      setRoom((held) => (held === null ? held : { ...held, version: snapshot.version }));
      const board = (snapshot.state as ClassicState).board;

      // A change the table did not take is sent again on the newest version, with the turn it was made in, but only
      // while the table still holds the board this page last agreed with. If the other seat wrote in between, its
      // change stands and this one is dropped: sending ours again would wipe theirs.
      const waiting = lastAction.current;
      if (unsentRef.current && waiting !== null) {
        if (board === undefined || boardKey(board) === agreedBoard.current) {
          const state: ClassicState = {
            ...(snapshot.state as ClassicState),
            board: {
              map: mapRef.current.name,
              units: unitsRef.current,
              turn: turnRef.current,
              options: optionsRef.current,
              ...(editionRef.current === null ? {} : { edition: editionRef.current }),
              ...scenarioTag(),
            },
          };
          const again = await sendAction(roomCode, roomToken, snapshot.version, { seat: roomSeat, ...waiting }, state);
          if (!live) return;
          if (again.ok) {
            roomState.current = state;
            agreedBoard.current = boardKey(state.board);
            versionRef.current = Math.max(versionRef.current, again.value.version);
            setRoom((held) => (held === null ? held : { ...held, version: again.value.version }));
            unsentRef.current = false;
            setUnsent(false);
            setRoomNote("The change reached the table.");
          } else {
            setRoomNote(`${again.error} That change did not reach the table. It is kept on this device and will be sent again.`);
          }
          return;
        }
        unsentRef.current = false;
        lastAction.current = null;
        setUnsent(false);
        setRoomNote("The other player changed the table first, so your change was not kept. The board shows the table.");
      }

      if (board === undefined) return;
      agreedBoard.current = boardKey(board);
      // A board kept before the table carried a turn keeps this device's turn.
      const turn = board.turn === undefined ? turnRef.current : readTurn(board.turn);
      const sentOptions = readSelection(board.options);
      const sameBoard = board.map === mapRef.current.name && JSON.stringify(board.units) === JSON.stringify(unitsRef.current);
      const sameTurn = JSON.stringify(turn) === JSON.stringify(turnRef.current);
      if (sameBoard && sameTurn && sameSelection(sentOptions, optionsRef.current)) return;
      const known = adoptScenarioMap(board.scenario, board.map);
      if (known !== undefined) setMapName(known.name);
      setUnits(board.units);
      unitsRef.current = board.units;
      setOptions(sentOptions);
      optionsRef.current = sentOptions;
      setTurnState(turn);
      turnRef.current = turn;
      if (typeof board.edition === "string" && board.edition !== editionRef.current) {
        setEdition(board.edition);
        editionRef.current = board.edition;
      }
      void openBoardStorage()
        .then((storage) => storage.save(known ?? mapRef.current, { units: board.units, turn, options: sentOptions }))
        .catch(() => undefined);
    };
    void tick();
    const timer = setInterval(() => {
      void tick();
    }, 2500);
    return () => {
      live = false;
      clearInterval(timer);
    };
  }, [roomCode, roomToken, roomSeat]);

  const pickHex = (place: { column: number; row: number }): void => {
    setPicked({ column: place.column, row: place.row });
    const held = unitAt(units, place.column, place.row);

    // A unit that is picked to fire shoots the enemy unit on the hex that was picked.
    if (firing !== null) {
      const gunner = unitAt(units, firing.column, firing.row);
      if (gunner === undefined) {
        setFiring(null);
      } else if (place.column === firing.column && place.row === firing.row) {
        setFiring(null);
        setFireNote(null);
        return;
      } else if (held !== undefined) {
        if (held.side === gunner.side) {
          if (ownSide !== null && held.side !== ownSide) {
            setFireNote(`${held.name} belongs to ${sideName(held.side)}. Your seat moves ${sideName(ownSide)}.`);
            return;
          }
          setFiring({ column: held.column, row: held.row });
          setFireNote(null);
          return;
        }
        const problem = shotProblem(map, units, gunner, held, rules);
        if (problem !== null) {
          setFireNote(problem);
          return;
        }
        if (gunner.side !== turnState.active) {
          setFireNote(`It is ${sideName(turnState.active)}'s turn.`);
          return;
        }
        const shot = shoot(units, gunner, held, turnRef.current.seed, mapRef.current, rules);
        const shotTurn: BoardTurn = { ...turnRef.current, seed: shot.seed };
        setTurnState(shotTurn);
        turnRef.current = shotTurn;
        keep(
          shot.units,
          { id: "fire", target: `${String(gunner.column)},${String(gunner.row)}>${String(held.column)},${String(held.row)}` },
          shotTurn,
        );
        setFireNote(shot.line);
        setFiring(null);
        return;
      } else {
        setFiring(null);
        setFireNote(null);
      }
    }

    // A unit that is picked for a move goes to the hex that was picked, if it may.
    if (moving !== null) {
      if (place.column === moving.column && place.row === moving.row) {
        setMoving(null);
        setMoveProblem(null);
        return;
      }
      const walker = unitAt(units, moving.column, moving.row);
      if (walker !== undefined) {
        if (ownSide !== null && walker.side !== ownSide) {
          setMoving(null);
          setMoveProblem(`${walker.name} belongs to ${sideName(walker.side)}. Your seat moves ${sideName(ownSide)}.`);
          return;
        }
        if (walker.side !== turnState.active) {
          setMoving(null);
          setMoveProblem(`It is ${sideName(turnState.active)}'s turn.`);
          return;
        }
        if (held !== undefined) {
          if (ownSide !== null && held.side !== ownSide) {
            setMoveProblem(`${held.name} belongs to ${sideName(held.side)}. Your seat moves ${sideName(ownSide)}.`);
            return;
          }
          if (held.side !== turnState.active) {
            setMoveProblem(`It is ${sideName(turnState.active)}'s turn.`);
            return;
          }
          setMoving({ column: held.column, row: held.row });
          setMoveProblem(null);
          return;
        }
        // A jump costs 1 MP a hex whatever the ground, and a unit may not mix it with a walk or a run (p. 53).
        const jumpNow = (jumping || walker.jumped === true) && walker.role === "mech";
        const step = stepCost(map, units, walker, place, jumpNow, rules);
        if (!step.ok) {
          setMoveProblem(step.problem);
          return;
        }
        let next = moveUnit(units, walker, place, step, jumpNow).map((held) =>
          held.column === place.column && held.row === place.row ? movePending(walker, held) : held,
        );
        let turnNow = turnRef.current;
        let note: string | null = null;
        // Entering water or rubble on foot needs a piloting skill roll (p. 60); the dice come from the turn's seed.
        const ground = terrainAt(map, place.column, place.row)?.label;
        const event = jumpNow ? null : groundEvent(ground);
        const moved = unitAt(next, place.column, place.row);
        if (moved !== undefined && moved.role === "mech" && event !== null) {
          const check = pilotingRoll(moved, turnNow.seed, event);
          let seed = check.seed;
          note = check.line;
          if (!check.passed) {
            // The 'Mech falls in the hex it entered: 0 levels (p. 68), and under the surface in water (p. 57).
            const dropped = fall(moved, seed, 0, ground !== undefined && /water/i.test(ground));
            seed = dropped.seed;
            next = next.map((held) => (held.column === place.column && held.row === place.row ? dropped.unit : held));
            note = `${check.line} ${dropped.line}`;
          }
          turnNow = { ...turnNow, seed };
          setTurnState(turnNow);
          turnRef.current = turnNow;
        }
        setBoardNotice(note);
        setJumping(false);
        keep(next, { id: "move", target: `${String(moving.column)},${String(moving.row)}>${String(place.column)},${String(place.row)}` }, turnNow);
        setMoving(null);
        setMoveProblem(null);
        return;
      }
      setMoving(null);
    }

    // A unit from the library goes on a starting hex of its side.
    if (unit !== undefined) {
      if (side !== turnState.active) {
        setBoardProblem(`It is ${sideName(turnState.active)}'s turn.`);
        return;
      }
      const problem = placementProblem(map, units, side, place.column, place.row);
      if (problem !== null) {
        setBoardProblem(problem);
        return;
      }
      setBoardProblem(null);
      setBoardNotice(null);
      if (unit.held !== undefined) {
        const one = unit.held;
        setPlacedHeld((now) => [...now, one.key]);
        setChosen("");
        keep(addUnit(units, { ...one.unit, column: place.column, row: place.row, facing }), { id: "place", target: `${String(place.column)},${String(place.row)}` });
        return;
      }
      keep(
        addUnit(units, {
          id: unit.key,
          name: unit.name,
          tons: unit.tons,
          side,
          column: place.column,
          row: place.row,
          facing,
          role: unit.role,
          move: unit.move,
          spent: 0,
          armour: armourFor(unit.tons),
          damage: 0,
          ...(unit.weapons === undefined ? {} : { weapons: unit.weapons }),
          ...(unit.weight === undefined ? {} : { weight: unit.weight }),
          ...(unit.body === undefined ? {} : { body: unit.body }),
          ...(unit.mech ?? {}),
          ...(unit.extra ?? {}),
        }),
        { id: "place", target: `${String(place.column)},${String(place.row)}` },
      );
      return;
    }

    // With nothing chosen, a hex that holds a unit picks it for a move. A seat moves only its own side, and only on that
    // side's turn.
    if (held !== undefined) {
      if (ownSide !== null && held.side !== ownSide) {
        setMoving(null);
        setMoveProblem(`${held.name} belongs to ${sideName(held.side)}. Your seat moves ${sideName(ownSide)}.`);
        return;
      }
      if (held.side !== turnState.active) {
        setMoving(null);
        setMoveProblem(`It is ${sideName(turnState.active)}'s turn.`);
        return;
      }
      setMoving({ column: held.column, row: held.row });
      setMoveProblem(null);
    }
  };

  /** Says why a unit may not act now, or null when it may: only on its own side's turn. */
  const notItsTurn = (held: BoardUnit): string | null => (held.side === turnState.active ? null : `It is ${sideName(turnState.active)}'s turn.`);

  /** Turns a unit in its hex one hexside: 1 MP (p. 50), or free once it has jumped (p. 53). */
  const turnInPlace = (held: BoardUnit, sides: -1 | 1): void => {
    const problem = notItsTurn(held) ?? turnProblem(held, rules);
    if (problem !== null) {
      setMoveProblem(problem);
      return;
    }
    setMoveProblem(null);
    keep(turnUnit(payTurn(units, held), held.column, held.row, sides), { id: "turn", target: `${String(held.column)},${String(held.row)}`, value: sides });
  };

  /** Flips a 'Mech's arms, or puts them back; the sentence says why a 'Mech may not (p. 106). */
  const flipInPlace = (held: BoardUnit): void => {
    const flip = held.armsFlipped !== true;
    const problem = flip ? flipProblem(held) : null;
    if (problem !== null) {
      setMoveProblem(problem);
      return;
    }
    setMoveProblem(null);
    keep(flipArms(units, held.column, held.row, flip), { id: "flip", target: `${String(held.column)},${String(held.row)}` });
  };

  /**
   * A prone 'Mech tries to stand (p. 50): 2 MP and a piloting skill roll (p. 60), and 1 heat point an attempt (p. 159).
   * A four-legged 'Mech stands without the roll. A failed roll is a fall in its own hex (p. 68).
   */
  const standInPlace = (held: BoardUnit): void => {
    const left = remaining(held, rules);
    const problem =
      notItsTurn(held) ??
      stuckProblem(held) ??
      (gyroState(held).destroyed ? `${held.name} has lost its gyro and cannot stand (p. 126).` : null) ??
      (held.jumped === true ? `${held.name} jumped this turn, and a unit may not combine movement modes (p. 53).` : null) ??
      (left < 2 ? `Standing up costs 2 MP (p. 50); ${held.name} has ${String(left)} left.` : null);
    if (problem !== null) {
      setMoveProblem(problem);
      return;
    }
    const paid: BoardUnit = { ...held, spent: held.spent + 2, ...(held.role === "mech" ? { heatBuilt: (held.heatBuilt ?? 0) + 1 } : {}) };
    let after: BoardUnit = { ...paid, prone: false };
    let turnNow = turnRef.current;
    let note = `${held.name} stands up (2 MP, p. 50).`;
    // A four-legged 'Mech stands without a roll only while it has all four legs (p. 122).
    const legLost = legsOf(held).some((code) => legState(held, code).destroyed);
    if (held.body !== "quad" || legLost) {
      const check = pilotingRoll(paid, turnNow.seed, "stand");
      let seed = check.seed;
      note = check.line;
      if (!check.passed) {
        const ground = terrainAt(map, held.column, held.row)?.label;
        const dropped = fall({ ...paid, prone: true }, seed, 0, ground !== undefined && /water/i.test(ground));
        seed = dropped.seed;
        after = dropped.unit;
        note = `${check.line} ${dropped.line}`;
      }
      turnNow = { ...turnNow, seed };
      setTurnState(turnNow);
      turnRef.current = turnNow;
    }
    setMoveProblem(null);
    setBoardNotice(note);
    keep(
      units.map((one) => (one.column === held.column && one.row === held.row ? after : one)),
      { id: "stand", target: `${String(held.column)},${String(held.row)}` },
      turnNow,
    );
  };

  /** The hexes outlined on the board: the chosen hex, the starting hexes of a side, and the steps a picked unit may take. */
  const outline: HexCoord[] = [
    ...(picked === null ? [] : [picked]),
    ...(unit === undefined ? [] : (map.deploy[side]?.hexes ?? [])),
    ...(mover === undefined ? [] : legalSteps(map, units, mover, (jumping || mover.jumped === true) && mover.role === "mech", rules).map((step) => step.place)),
    ...targets.map((target) => ({ column: target.column, row: target.row })),
  ];

  /** Switches an optional rule on or off, or sets its figure: the board keeps it, and the shared table carries it to the other device. */
  const changeOptions = (next: PlayOptionSelection): void => {
    setOptions(next);
    optionsRef.current = next;
    keep(unitsRef.current, { id: "options" });
  };

  const message =
    fireNote ??
    moveProblem ??
    boardProblem ??
    boardNotice ??
    (shooter !== undefined
      ? `${shooter.name} fires. Pick an outlined enemy unit, or the unit's own hex to hold fire.`
      : mover !== undefined
        ? `${mover.name} has ${String(remaining(mover, rules))} movement points left (${movementWords(mover, rules)}). Pick an outlined hex to ${jumping || mover.jumped === true ? "jump" : "move"} there, or the unit's own hex to let it go.`
        : unit === undefined
          ? "Choose a unit to place, or pick a unit on the board to move or fire it. A picked hex alone tells you its ground."
          : `Pick a ${sideName(side)} starting hex. They are outlined on the board.`);

  return (
    <div className="sr-page">
      <h1>Classic map board</h1>
      <p className="bt-hint">
        The map file, the board that draws it, and your own units on it: our own online Classic game, one step at a time.
        Pick a hex to read its ground, put a unit on a starting hex, move a unit one hex at a time, fire at an enemy a
        weapon reaches, or load a map file of your own. A turn belongs to one side, and the initiative decides who acts.
      </p>

      <section className="bt-section" aria-labelledby="scenario-choose">
        <h2 id="scenario-choose">Scenarios</h2>
        <p className="bt-hint">
          A scenario sets up a map and forces from a printed page. Pick one to read its card, then set it up: its map is added
          below, its units that start on the board are placed, and the rest wait in the unit list for you to place.
        </p>
        <p>
          <label htmlFor="scenario-name">Scenario</label>{" "}
          <select
            id="scenario-name"
            value={pickedScenario}
            onChange={(event) => {
              setPickedScenario(event.target.value);
              setScenarioNote(null);
            }}
          >
            <option value="">None chosen</option>
            {SCENARIOS.filter((one) => edition === null || availabilityIn(one, edition) !== "not-offered" || one.id === pickedScenario).map((one) => (
              <option key={one.id} value={one.id}>
                {`${one.name} (${one.source.book}, ${String(one.source.year)})`}
              </option>
            ))}
          </select>{" "}
          <button
            type="button"
            className="bt-button bt-button--secondary"
            disabled={pickedScenario === ""}
            onClick={() => {
              setUpScenario(pickedScenario);
            }}
          >
            Set up this scenario
          </button>
        </p>
        <p role="status">{scenarioNote ?? ""}</p>
        {shownScenario !== undefined && (
          <ScenarioCard scenario={shownScenario} edition={edition} {...(loaded !== null && loaded.scenario.id === shownScenario.id ? { unresolvedKeys: loaded.unresolved.map((one) => one.key) } : {})} />
        )}
      </section>

      <section className="bt-section" aria-labelledby="map-choose">
        <h2 id="map-choose">The map</h2>
        <p>
          <label htmlFor="map-name">Map</label>{" "}
          <select
            id="map-name"
            value={map.name}
            onChange={(event) => {
              chooseMap(event.target.value);
            }}
          >
            {maps.map((sample) => (
              <option key={sample.name} value={sample.name}>
                {`${sample.name} (${String(sample.columns)} × ${String(sample.rows)})`}
              </option>
            ))}
          </select>
        </p>
        <p>{map.notes}</p>
        <p className="bt-hint">
          {`${String(map.deploy[0].hexes.length)} hexes for ${map.deploy[0].name}, ${String(map.deploy[1].hexes.length)} for ${map.deploy[1].name}.`}
        </p>
        <p>
          <label htmlFor="map-file">Load a map file</label>{" "}
          <input
            id="map-file"
            type="file"
            accept=".json,application/json"
            onChange={(event: ChangeEvent<HTMLInputElement>) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file !== undefined) void loadMapFile(file);
            }}
          />
        </p>
        <p className="bt-hint">
          A map file in our own format: a name, its size, one entry for each hex, the two deployment zones and a note. A map
          you load is kept on this device and offered here again.
        </p>
        {own && (
          <p>
            <button type="button" className="bt-button bt-button--secondary" onClick={removeOwnMap}>
              {`Take ${map.name} off this device`}
            </button>
          </p>
        )}
        <p role="status">{mapProblem ?? ""}</p>
      </section>

      <section className="bt-section" aria-labelledby="map-board">
        <h2 id="map-board">The board</h2>
        <p role="status">{turnLabel(turnState, [sideName(0), sideName(1)])}</p>
        <p className="bt-hint">{initiativeLine(turnState, [sideName(0), sideName(1)])}</p>
        <p className="bt-hint">{editionLine(edition)}</p>
        <p className="bt-hint">{PLAY_LINE}</p>
        {!mayAct && <p className="bt-hint">{`Your seat moves ${sideName(ownSide ?? 0)}. Wait for ${sideName(turnState.active)} to end the turn.`}</p>}
        <p>
          <button
            type="button"
            className="bt-button bt-button--secondary"
            disabled={!mayAct || turnState.initiative !== null}
            onClick={() => {
              if (!mayAct || turnState.initiative !== null) return;
              const next = rollInitiative(turnState);
              setTurnState(next);
              turnRef.current = next;
              keep(units, { id: "initiative" }, next);
            }}
          >
            Roll initiative
          </button>
        </p>
        <Board map={map} units={units} highlight={outline} onPick={pickHex} />
        <p className="bt-hint">
          A turn belongs to one side: that side moves and fires, and a unit fires once in a turn. Weapons come from the
          unit's record, and each shot uses the weapon in arc that reaches with the most damage. A unit walks up to its
          Walking MP, runs up to its Running MP, or jumps up to its Jumping MP, never two of them in one turn (p. 53).
        </p>
      </section>

      <PlayOptionsPanel edition={edition} selection={options} onChange={changeOptions} units={units} sideNames={[sideName(0), sideName(1)]} />

      <section className="bt-section" aria-labelledby="map-hex">
        <h2 id="map-hex">The hex you picked</h2>
        <p role="status">
          {hex === null || rule === null || picked === null
            ? "No hex picked yet."
            : `Column ${String(picked.column)}, row ${String(picked.row)}: ${rule.label}${
                hex.elevation === 0 ? "" : `, elevation ${String(hex.elevation)}`
              }. ${
                rule.impassable
                  ? "A unit on foot may not enter."
                  : `A unit on foot spends ${String(rule.cost)} movement point${rule.cost === 1 ? "" : "s"}.`
              } Cover ${String(rule.cover)}.${hex.note === undefined ? "" : ` ${hex.note}`}`}
        </p>
      </section>

      <section className="bt-section" aria-labelledby="map-place">
        <h2 id="map-place">Put a unit on the board</h2>
        {libraryProblem !== null && <p className="bt-hint">{libraryProblem}</p>}
        {libraryProblem === null && library.length === 0 && (
          <p className="bt-hint">
            You have no saved Classic units on this device yet. Build a 'Mech, vehicle or platoon on the Classic home, then
            come back.
          </p>
        )}
        <p>
          <label htmlFor="unit-choose">Unit</label>{" "}
          <select
            id="unit-choose"
            value={chosen}
            onChange={(event) => {
              setChosen(event.target.value);
              const heldOne = heldChoices.find((choice) => choice.key === event.target.value)?.held;
              if (heldOne !== undefined && ownSide === null) setSide(heldOne.side);
              setBoardProblem(null);
              setMoving(null);
            }}
          >
            <option value="">No unit: read the ground only</option>
            {choices.map((choice) => (
              <option key={choice.key} value={choice.key}>
                {`${choice.name} (${describe(choice)})`}
              </option>
            ))}
          </select>
        </p>
        <p>
          <label htmlFor="unit-side">Side</label>{" "}
          <select
            id="unit-side"
            value={String(side)}
            disabled={ownSide !== null}
            onChange={(event) => {
              setSide(Number(event.target.value) === 1 ? 1 : 0);
              setBoardProblem(null);
            }}
          >
            {map.deploy.map((zone, index) =>
              ownSide === null || index === ownSide ? (
                <option key={zone.name} value={String(index)}>
                  {zone.name}
                </option>
              ) : null,
            )}
          </select>
        </p>
        <p>
          <label htmlFor="unit-facing">Facing</label>{" "}
          <select
            id="unit-facing"
            value={String(facing)}
            onChange={(event) => {
              setFacing(normaliseFacing(Number(event.target.value)));
            }}
          >
            {FACINGS.map((label, index) => (
              <option key={label} value={String(index)}>
                {label}
              </option>
            ))}
          </select>
        </p>
        <p role="status">{message}</p>

        <p className="bt-hint">
          A shot needs an enemy unit that a weapon reaches, in that weapon's firing arc (p. 105), with a clear line of
          sight: a building, a cliff or three woods hexes on the way stop it (p. 100). A 'Mech placed from its record takes
          damage on its own armor and structure, and is out of the fight when its head or center torso is destroyed (pp.
          121-123); other units take it on one pool of armour.
        </p>

        <h3>The units on this map</h3>
        {units.length === 0 ? (
          <p>No unit is on the board yet.</p>
        ) : (
          <ol className="bt-list">
            {units.map((held, index) => {
              const where = `column ${String(held.column)}, row ${String(held.row)}`;
              const pickedUnit = moving !== null && moving.column === held.column && moving.row === held.row;
              const mine = ownSide === null || held.side === ownSide;
              return (
                <li key={`${String(held.column)},${String(held.row)}`}>
                  <span>{`${String(index + 1)}. ${held.name} (${describe(held)}), ${sideName(held.side)}, ${where}, facing ${facingLabel(held.facing)}${held.twist === undefined || held.twist === 0 ? "" : `, torso twisted ${held.twist === 1 ? "right" : "left"}`}${held.prone === true ? ", prone" : ""}, movement ${String(remaining(held, rules))} left (${movementWords(held, rules)})${held.role === "mech" ? `, heat ${String(held.heat ?? 0)}` : ""}.`}</span>{" "}
                  <span className="bt-hint">{`${armourWords(held)}${damageWords(held)}${isOut(held) ? " Out of the fight." : ""}`}</span>{" "}
                  <span className="bt-hint">{`${held.fired === true ? "Has fired this turn. " : ""}${weaponsLine(held)}`}</span>{" "}
                  {held.pilot !== undefined && <span className="bt-hint">{pilotWords(held)}</span>}{" "}
                  {held.note !== undefined && <span className="bt-hint">{`Scenario start: ${held.note}`}</span>}{" "}
                  {!mine && <span className="bt-hint">{`The other side's unit: your seat moves ${sideName(ownSide ?? 0)}.`}</span>}
                  {mine && (
                  <>
                  <button
                    type="button"
                    className="bt-button bt-button--secondary"
                    aria-label={`${pickedUnit ? "Stop moving" : "Move"} ${held.name}`}
                    onClick={() => {
                      setMoving(pickedUnit ? null : { column: held.column, row: held.row });
                      setMoveProblem(null);
                      setChosen("");
                    }}
                  >
                    {pickedUnit ? "Stop moving" : "Move"}
                  </button>{" "}
                  <button
                    type="button"
                    className="bt-button bt-button--secondary"
                    aria-label={`Fire ${held.name}`}
                    onClick={() => {
                      setFiring({ column: held.column, row: held.row });
                      setChosen("");
                      setMoving(null);
                      setMoveProblem(null);
                      setFireNote(null);
                    }}
                  >
                    Fire
                  </button>{" "}
                  <button
                    type="button"
                    className="bt-button bt-button--secondary"
                    aria-label={`Turn ${held.name} left`}
                    onClick={() => {
                      turnInPlace(held, -1);
                    }}
                  >
                    Turn left
                  </button>{" "}
                  <button
                    type="button"
                    className="bt-button bt-button--secondary"
                    aria-label={`Turn ${held.name} right`}
                    onClick={() => {
                      turnInPlace(held, 1);
                    }}
                  >
                    Turn right
                  </button>{" "}
                  <button
                    type="button"
                    className="bt-button bt-button--secondary"
                    aria-label={`Twist ${held.name} torso left`}
                    disabled={held.body === "quad"}
                    onClick={() => {
                      keep(twistUnit(units, held.column, held.row, -1), { id: "twist", target: `${String(held.column)},${String(held.row)}`, value: -1 });
                    }}
                  >
                    Twist left
                  </button>{" "}
                  <button
                    type="button"
                    className="bt-button bt-button--secondary"
                    aria-label={`Twist ${held.name} torso right`}
                    disabled={held.body === "quad"}
                    onClick={() => {
                      keep(twistUnit(units, held.column, held.row, 1), { id: "twist", target: `${String(held.column)},${String(held.row)}`, value: 1 });
                    }}
                  >
                    Twist right
                  </button>{" "}
                  <button
                    type="button"
                    className="bt-button bt-button--secondary"
                    aria-label={`Face ${held.name} forward`}
                    onClick={() => {
                      keep(twistUnit(units, held.column, held.row, 0), { id: "twist", target: `${String(held.column)},${String(held.row)}`, value: 0 });
                    }}
                  >
                    Torso forward
                  </button>{" "}
                  <button
                    type="button"
                    className="bt-button bt-button--secondary"
                    aria-label={`${held.armsFlipped === true ? "Put back" : "Flip"} the arms of ${held.name}`}
                    onClick={() => {
                      flipInPlace(held);
                    }}
                  >
                    {held.armsFlipped === true ? "Arms back" : "Flip arms"}
                  </button>{" "}
                  {pickedUnit && held.role === "mech" && held.jumped !== true && jumpProblem(held) === null ? (
                    <>
                      <button
                        type="button"
                        className="bt-button bt-button--secondary"
                        aria-label={`${jumping ? "Walk" : "Jump"} the move of ${held.name}`}
                        onClick={() => {
                          setJumping(!jumping);
                        }}
                      >
                        {jumping ? "Walk this move" : "Jump this move"}
                      </button>{" "}
                    </>
                  ) : null}
                  {held.prone !== true ? null : (
                    <>
                      <button
                        type="button"
                        className="bt-button bt-button--secondary"
                        aria-label={`Stand up ${held.name}`}
                        onClick={() => {
                          standInPlace(held);
                        }}
                      >
                        Stand up
                      </button>{" "}
                    </>
                  )}
                  {held.turret === undefined ? null : (
                    <>
                      <button
                        type="button"
                        className="bt-button bt-button--secondary"
                        aria-label={`Rotate the turret of ${held.name} left`}
                        onClick={() => {
                          keep(rotateTurret(units, held.column, held.row, -1), { id: "turret", target: `${String(held.column)},${String(held.row)}`, value: -1 });
                        }}
                      >
                        Turret left
                      </button>{" "}
                      <button
                        type="button"
                        className="bt-button bt-button--secondary"
                        aria-label={`Rotate the turret of ${held.name} right`}
                        onClick={() => {
                          keep(rotateTurret(units, held.column, held.row, 1), { id: "turret", target: `${String(held.column)},${String(held.row)}`, value: 1 });
                        }}
                      >
                        Turret right
                      </button>{" "}
                    </>
                  )}
                  <button
                    type="button"
                    className="bt-button bt-button--secondary"
                    aria-label={`Remove ${held.name}`}
                    onClick={() => {
                      keep(withoutUnit(units, held.column, held.row), { id: "remove", target: `${String(held.column)},${String(held.row)}` });
                      setBoardProblem(null);
                      setMoving(null);
                    }}
                  >
                    Remove
                  </button>
                  </>
                  )}
                </li>
              );
            })}
          </ol>
        )}
        {units.length > 0 && (
          <p>
            <button
              type="button"
              className="bt-button bt-button--secondary"
              disabled={!mayAct}
              onClick={() => {
                if (!mayAct) return;
                // The waiting piloting skill rolls, the ending side's heat (with what a rule in force adds) and the End Phase
                // (maps/endphase.ts), on the turn's seed; then the starting side moves and fires afresh.
                const ended = endPhase(units, turnState.active, turnRef.current.seed, mapRef.current, rules);
                const next = { ...endTurn(turnRef.current), seed: ended.seed };
                setJumping(false);
                setTurnState(next);
                turnRef.current = next;
                keep(ended.units, { id: "endTurn" }, next);
                setMoveProblem(null);
                setFireNote(null);
                setBoardNotice(ended.lines.length === 0 ? null : ended.lines.join(" "));
              }}
            >
              End turn: pass it to the other side
            </button>{" "}
            <button
              type="button"
              className="bt-button bt-button--secondary"
              onClick={() => {
                keep([], { id: "clear" });
                setBoardProblem(null);
                setMoving(null);
              }}
            >
              Clear this map
            </button>
          </p>
        )}
      </section>

      <section className="bt-section" aria-labelledby="map-share">
        <h2 id="map-share">Share this table</h2>
        <p className="bt-hint">
          A shared table shows your moves and shots to the other player, and theirs to you. The board is kept on this device as well.
        </p>
        {room === null ? (
          <>
            <TableServerNotice />
            <TableServerBox />
            <p>
              <label htmlFor="room-name">Your name</label>{" "}
              <input
                id="room-name"
                value={roomName}
                onChange={(event) => {
                  setRoomName(event.target.value);
                }}
              />
            </p>
            <p>
              <button type="button" className="bt-button" onClick={() => void startRoom()}>
                Start a shared table
              </button>
            </p>
            <p>
              <label htmlFor="room-code">Room code</label>{" "}
              <input
                id="room-code"
                value={joinCode}
                maxLength={5}
                onChange={(event) => {
                  setJoinCode(event.target.value.toUpperCase());
                }}
              />{" "}
              <button type="button" className="bt-button bt-button--secondary" onClick={() => void joinSharedRoom()}>
                Join a table
              </button>
            </p>
          </>
        ) : (
          <>
            <p role="status">{`Table ${room.code}, seat ${String(room.seat + 1)}.`}</p>
            {tableServerName() !== "" && <p className="bt-hint">{`Kept on ${tableServerName()}.`}</p>}
            {unsent && <p className="bt-hint">A change is waiting to reach the table. It is kept on this device.</p>}
            <p>
              <button
                type="button"
                className="bt-button bt-button--secondary"
                onClick={() => {
                  // The link names the server this table is on, so a friend who opens it is brought to the same one.
                  const link = tableJoinAddress(`${window.location.origin}${window.location.pathname}`, room.code, readCustomServer());
                  void navigator.clipboard?.writeText(link).then(
                    () => { setRoomNote("Join link copied. It names this table and its server."); },
                    () => { setRoomNote(`The join link is ${link}`); },
                  );
                }}
              >
                Copy the join link
              </button>{" "}
              <button type="button" className="bt-button bt-button--secondary" onClick={leaveRoom}>
                Leave this table
              </button>
            </p>
          </>
        )}
        <p role="status">{roomNote ?? ""}</p>
      </section>

      <section className="bt-section" aria-labelledby="map-ground">
        <h2 id="map-ground">The ground</h2>
        <ul className="bt-list">
          {TERRAIN_KINDS.map((kind) => {
            const ground = TERRAIN[kind];
            return (
              <li key={kind}>
                <span
                  aria-hidden="true"
                  style={{
                    background: ground.fill,
                    border: "1px solid #4a443c",
                    display: "inline-block",
                    height: "0.9em",
                    marginRight: "0.4em",
                    width: "0.9em",
                  }}
                />
                {`${ground.label}: ${ground.impassable ? "barred to a unit on foot" : `${String(ground.cost)} movement point${ground.cost === 1 ? "" : "s"}`}, cover ${String(ground.cover)}`}
              </li>
            );
          })}
        </ul>
      </section>

      <section className="bt-section" aria-labelledby="map-check">
        <h2 id="map-check">The map check</h2>
        <p role="status">
          {problems.length === 0 ? "The map is sound: every hex is on the map and both deployment zones are clear." : problems.join(" ")}
        </p>
      </section>
    </div>
  );
}
