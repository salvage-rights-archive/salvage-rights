import { useEffect, useMemo, useRef, useState } from "react";
import { modeChangeProblem } from "../../maps/modes";
import type { ChangeEvent } from "react";
import { TableServerBox, TableServerNotice, readCustomServer, tableJoinAddress } from "@salvage-rights/shared";
import { Board } from "../../maps/Board";
import { playBoard, type BoardOrder, type BoardResult } from "../../maps/board-actions";
import { SAMPLE_MAPS, haldenCrossing } from "../../maps/sample-maps";
import { TERRAIN, TERRAIN_KINDS, hexAt, parseMapFile, validateMap, type HexCoord, type MapFile } from "../../maps/format";
import { isOut, shotsOpen } from "../../maps/fire";
import { jumpAllowance, jumpProblem, legalSteps, moveMode, remaining, runningMP, walkingMP } from "../../maps/move";

import { engineHits, gyroState, hitsOn, legState, legsOf } from "../../maps/critical";

import { initiativeLine, readTurn, startTurn, turnLabel, type BoardTurn } from "../../maps/turn";
import { NO_RULES, NO_SELECTION, allowanceWith, readSelection, sameSelection, type PlayOptionSelection, type PlayRules } from "../../maps/play-options";
import { rulesFor } from "../../maps/play-options-registry";
import PlayOptionsPanel from "./PlayOptionsPanel";

import { loadCatalog, type Catalog } from "../../rules/catalog";

/** What a shot rolls, and the Total Warfare pages it reads. */
const PLAY_LINE =
  "A shot rolls 2D6 against Gunnery + the range (p. 118) + the attacker's and the target's movement (p. 117) + woods, cover and a prone or immobile target (pp. 117-118) + heat (p. 118) + the shooter's damage (pp. 127-128, 195); more than 12 cannot hit (p. 106). An optional rule switched on below adds its own parts to the number, the reach, the movement and the heat, and the line of each shot names them. A launcher rolls its own Cluster Hits Table roll (p. 116), and its damage goes on in groupings of 5 (or 2 for an SRM, p. 120), each on its own roll of the 'Mech Hit Location Table (p. 119) in the column of the attack direction (p. 119). A 'Mech takes damage on armor, then structure, location by location (pp. 121-123), with a critical hit roll for structure struck (p. 124); a vehicle reads its own tables (pp. 192-198), a platoon loses troopers (pp. 215-217). Entering water or rubble, standing up, 20 points in a phase and leg or gyro damage need a piloting skill roll (p. 60). Ending a turn makes the waiting rolls, then heat: shutdown and ammunition explosion rolls (pp. 159-160).";
import { editionName, playCites } from "../../data/editions";
import {
  FACINGS,
  facingLabel,
  normaliseFacing,
  unitAt,
  type BoardUnit,
  type Facing,
} from "../../maps/units";
import { createRoom, joinRoom, readRoom, seatRequest, seatStore, sendAction, tableServerName, type RoomSnapshot } from "../../table/api";
import TableLobby from "../../table/TableLobby";
import { classicTable, type ClassicBoard, type ClassicState } from "../../table/games/classic";
import { openInfantryStorage } from "../infantry/storage";
import { openFamilyStorage } from "../storage";
import { openVehicleStorage } from "../vehicle/storage";
import { openBoardStorage, openMapStorage } from "./boardStorage";
import { SCENARIOS, scenarioById } from "../../scenarios/library";
import { availabilityIn } from "../../scenarios/editions";
import { catalogFigures, loadScenario, scenarioMapOf, type HeldUnit, type LoadedScenario } from "../../scenarios/loader";
import { PagePart, PageTabs } from "../frame/PageTabs";
import ScenarioCard from "./ScenarioCard";
import BoardSetup from "./BoardSetup";
import OptionalOrders, { optionWords, type Aim } from "./OptionalOrders";
import AirStrikes from "./AirStrikes";
import { armourWords, describe, weaponsLine } from "./unitWords";
import { infantryChoices, mechChoices, withModes, unitFromChoice, vehicleChoices, type UnitChoice } from "./unitChoices";

/** Shown if the list of maps is ever empty, so the page always has a board to draw. */
const FALLBACK = haldenCrossing();

/** The edition the board plays under, with the pages its play rules are read from. */
function editionLine(edition: string | null): string {
  if (edition === null) return "Reading the edition this device plays under.";
  const cites = playCites(edition);
  return `Rules: ${editionName(edition)}.${cites === "" ? "" : ` ${cites}`}`;
}

/** A unit's movement in words: "walk 4, run 6, jump 4; walked 3 this turn". The rules in force may add to a run or a jump. */
function movementWords(unit: BoardUnit, rules: PlayRules = NO_RULES): string {
  const run = allowanceWith(unit, "run", runningMP(unit), rules);
  const allowances = [`walk ${String(walkingMP(unit))}`, ...(unit.role === "infantry" ? [] : [`run ${String(run)}`]), ...((unit.jump ?? 0) > 0 ? [`jump ${String(jumpAllowance(unit, rules))}`] : [])];
  const mode = moveMode(unit);
  const done = mode === "stationary" ? "has not moved this turn" : `${mode} ${String(unit.spent)} MP this turn`;
  return `${allowances.join(", ")}; ${done}`;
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

/** An order as the old shared table's action names it. */
function sentAs(order: BoardOrder): { id: string; target?: string; value?: number } {
  const hex = (at: HexCoord): string => `${String(at.column)},${String(at.row)}`;
  if ("from" in order) return { id: order.kind, target: `${hex(order.from)}>${hex(order.to)}` };
  if (!("at" in order)) return { id: order.kind };
  const value = order.kind === "turn" ? order.sides : order.kind === "twist" || order.kind === "turret" ? order.value : undefined;
  return { id: order.kind, target: hex(order.at), ...(value === undefined ? {} : { value }) };
}

/** A shared table this page is at. */
interface Room {
  code: string;
  seat: number;
  token: string;
  version: number;
  /** A table an older page opened: it still takes whole boards from the page, until it expires. */
  legacy: boolean;
}

/** The lines a board's log has gained. The log drops its oldest lines, so the two are matched by their overlap. */
function newLogLines(had: readonly string[], has: readonly string[]): string[] {
  for (let overlap = Math.min(had.length, has.length); overlap > 0; overlap -= 1) {
    if (had.slice(-overlap).every((line, index) => line === has[index])) return has.slice(overlap);
  }
  return [...has];
}

/** The server's answer to a new map board it has no game for: it has not been updated yet. */
const OLD_SERVER = "The shared map board needs the newer table server. You can keep playing on this device.";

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

  /** A map file the shared table carries, which this device may not have, or may have differently. */
  const [tableMap, setTableMap] = useState<MapFile | null>(null);
  const maps = useMemo(() => {
    const listed = [...SAMPLE_MAPS, ...scenarioMaps, ...ownMaps];
    return tableMap === null ? listed : [...listed.filter((one) => one.name !== tableMap.name), tableMap];
  }, [ownMaps, scenarioMaps, tableMap]);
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
  /** False until this map's saved board has been read: a hex picked before then would find no unit. */
  const [localBoardLoaded, setLocalBoardLoaded] = useState(false);
  const [boardProblem, setBoardProblem] = useState<string | null>(null);
  const [boardNotice, setBoardNotice] = useState<string | null>(null);
  const [moving, setMoving] = useState<HexCoord | null>(null);
  /** True when the move being picked is a jump, so its piloting skill roll is a jump's (p. 53). */
  const [jumping, setJumping] = useState(false);
  const [moveProblem, setMoveProblem] = useState<string | null>(null);
  /** The unit picked to fire, and the sentence about the last shot. */
  const [firing, setFiring] = useState<HexCoord | null>(null);
  /** The optional attack the picked unit makes in place of a shot (OptionalOrders.tsx). */
  const [aim, setAim] = useState<Aim | null>(null);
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
  /** How long a new table waits for the other player, in minutes. */
  const [wait, setWait] = useState(5);
  // A join link carries the room code (and its server), so the code is already in the box when the page opens.
  const [joinCode, setJoinCode] = useState(() => (new URLSearchParams(window.location.search).get("code") ?? "").toUpperCase().slice(0, 5));
  const [roomNote, setRoomNote] = useState<string | null>(null);
  /** A shared table holds this board, so the local read is not needed and the table's board is the one drawn. */
  const boardLoaded = localBoardLoaded || (room !== null && !room.legacy);
  /** The table's players and waiting time, as last read. */
  const [lobby, setLobby] = useState<RoomSnapshot | null>(null);
  /** The board the table holds, for its forces, acceptances and log; null while the board is only on this device. */
  const [tableBoard, setTableBoard] = useState<ClassicBoard | null>(null);
  const [setupProblem, setSetupProblem] = useState<string | null>(null);
  /** "setup" while the players at a table are still placing their forces; a board on this device has no phase. */
  const phase = tableBoard?.phase;
  /** The scenario the table's board is from, so a seat that did not set it up gets its units to place. */
  const tableScenario = tableBoard?.scenario;
  const [catalogReady, setCatalogReady] = useState(false);
  /** Counts the returns from a table, each of which reads this device's own board again. */
  const [reload, setReload] = useState(0);

  const atTable = room !== null && !room.legacy;
  /**
   * The loaded scenario's units still off the board. A board on this device starts with the ready units on it; a shared
   * table starts empty, so there each seat places all of its own side.
   */
  const waitingUnits: Pick<HeldUnit, "key" | "side" | "unit">[] =
    loaded === null
      ? []
      : atTable
        ? loaded.scenario.id !== tableScenario
          ? []
          : [...loaded.units.map((unit, index) => ({ key: `ready-${String(index)}`, side: unit.side, unit })), ...loaded.held].filter(
              (one) => one.side === (room.seat === 1 ? 1 : 0) && !units.some((placed) => placed.id === one.unit.id && placed.name === one.unit.name),
            )
        : loaded.held.filter((one) => !placedHeld.includes(one.key));
  /** Those units, offered beside the player's own. */
  const heldChoices: UnitChoice[] = waitingUnits.map((one) => ({
    key: `scenario:${one.key}`,
    name: `${one.unit.name} (${loaded?.scenario.sides[one.side].name ?? "scenario"})`,
    tons: one.unit.tons,
    role: one.unit.role,
    move: one.unit.move,
    held: one as HeldUnit,
    ...(one.unit.weight === undefined ? {} : { weight: one.unit.weight }),
    ...(one.unit.body === undefined ? {} : { body: one.unit.body }),
  }));
  const choices = [...library, ...heldChoices];
  const shownScenario = scenarioById(pickedScenario);
  const unit = choices.find((choice) => choice.key === chosen);
  const mover = moving === null ? undefined : unitAt(units, moving.column, moving.row);
  const shooter = firing === null ? undefined : unitAt(units, firing.column, firing.row);
  const targets = shooter === undefined ? [] : aim === null ? shotsOpen(map, units, shooter, rules) : aim.open(units);
  const sideName = (which: number): string => map.deploy[which]?.name ?? `Side ${String(which + 1)}`;
  /** The side this seat moves, on a shared table. Null when the board is only on this device. */
  const ownSide: 0 | 1 | null = room === null ? null : room.seat === 1 ? 1 : 0;
  /**
   * May this device roll initiative or end the turn? On a shared table only the seat whose side has the turn may, and
   * initiative is rolled once a turn, so neither seat can roll again until it wins. Our reading: the board keeps one
   * side's turn at a time, so the side that has the turn rolls for it.
   */
  const mayAct = phase !== "setup" && (ownSide === null || ownSide === turnState.active);

  // The poll reads the newest board, so it needs the newest map and units without being restarted for each move.
  const unitsRef = useRef(units);
  const mapRef = useRef(map);
  const mapsRef = useRef(maps);
  const roomState = useRef<ClassicState | null>(null);
  /** The table this page is at, for code that runs after a wait. */
  const roomRef = useRef<Room | null>(null);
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
  /** The newest table version this page has read or written: an older read is not taken over a newer write. */
  const versionRef = useRef(0);
  /** The table's board as last drawn, so a read that brings nothing new changes nothing. */
  const drawnRef = useRef<string | null>(null);
  /** The log of the table's board, so the lines an order added can be told apart. */
  const logRef = useRef<readonly string[]>([]);
  /** Orders go to the table one after another, each on the version the one before left. */
  const queueRef = useRef<Promise<unknown>>(Promise.resolve());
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
      setCatalogReady(catalog !== null);
      const choices = withModes([...mechChoices(mechs, catalog), ...vehicleChoices(vehicles, catalog), ...infantryChoices(platoons, catalog)]).sort((a, b) => a.name.localeCompare(b.name));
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
    const tableHasIt = (): boolean => roomRef.current !== null && !roomRef.current.legacy;
    void (async () => {
      if (tableHasIt()) return;
      try {
        const storage = await openBoardStorage();
        const read = await storage.load(map);
        if (!live || tableHasIt()) return;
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
      } finally {
        if (live) setLocalBoardLoaded(true);
      }
    })();
    return () => {
      live = false;
    };
  }, [map, reload]);

  // A seat that did not set a table's scenario up loads it too, to have its own side's units to place.
  useEffect(() => {
    const catalog = catalogRef.current;
    const scenario = tableScenario === undefined ? undefined : scenarioById(tableScenario);
    if (scenario === undefined || catalog === null || loadedRef.current?.scenario.id === scenario.id) return;
    const result = loadScenario(scenario, { edition: editionRef.current, figures: catalogFigures(catalog) });
    loadedRef.current = result;
    setLoaded(result);
    setPickedScenario(scenario.id);
  }, [tableScenario, catalogReady]);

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

  /** A refused order says why, where the move's sentences go. */
  const sayRefusal = (result: BoardResult): void => {
    if ("error" in result) setMoveProblem(result.error);
  };

  /**
   * One order for the board. At a table the server plays it and the board it answers with is drawn; a refused or stale
   * order is not sent again. On this device it is played here, with the rules the server uses (maps/board-actions.ts).
   * `done` gets the outcome: at once on this device, and when the server has answered at a table.
   */
  const order = (ordered: BoardOrder, seat: 0 | 1 = ownSide ?? turnRef.current.active, done: (result: BoardResult) => void = sayRefusal): void => {
    const at = roomRef.current;
    if (at !== null && !at.legacy) {
      // An order still waiting its turn when the player leaves the table is dropped.
      const here = (): boolean => roomRef.current?.token === at.token;
      queueRef.current = queueRef.current
        .then(async () => {
          if (!here()) return;
          const result = await sendOrder(at, ordered);
          if (here()) done(result);
        })
        .catch(() => undefined);
      return;
    }
    const turn = turnRef.current;
    const board: ClassicBoard = { map: mapRef.current.name, mapFile: mapRef.current, units: unitsRef.current, turn, options: optionsRef.current, ...(editionRef.current === null ? {} : { edition: editionRef.current }) };
    const result = playBoard(board, seat, ordered, turn.seed);
    if (!("error" in result)) {
      const next = result.board.turn ?? turn;
      setTurnState(next);
      turnRef.current = next;
      unitsRef.current = result.board.units;
      keep(result.board.units, sentAs(ordered), next);
    }
    done(result);
  };

  /** An order for a unit, from its buttons: the sentence shows where the move's do. */
  const orderFor = (held: BoardUnit, ordered: BoardOrder, then?: (lines: string[]) => void): void => {
    order(ordered, ownSide ?? held.side, (result) => {
      setMoveProblem("error" in result ? result.error : null);
      if (!("error" in result)) then?.(result.lines);
    });
  };

  const sendOrder = async (at: Room, ordered: BoardOrder): Promise<BoardResult> => {
    const result = await sendAction(at.code, at.token, versionRef.current, { seat: at.seat, id: "board", order: ordered });
    if (roomRef.current?.token !== at.token) return { error: "" };
    if (!result.ok) {
      // What the server holds may have moved on; show it.
      await readTable(at);
      return { error: result.error };
    }
    versionRef.current = Math.max(versionRef.current, result.value.version);
    const board = (result.value.state as ClassicState | undefined)?.board;
    if (board === undefined) return { error: OLD_SERVER };
    const lines = newLogLines(logRef.current, board.log ?? []);
    draw(board);
    return { board, lines };
  };

  /** Draws the board a table holds. */
  const draw = (board: ClassicBoard): void => {
    const key = JSON.stringify(board);
    if (key === drawnRef.current) return;
    drawnRef.current = key;
    logRef.current = board.log ?? [];
    const file = board.mapFile;
    if (file !== undefined) {
      setTableMap((held) => (held !== null && JSON.stringify(held) === JSON.stringify(file) ? held : file));
      setMapName(file.name);
    } else {
      setTableMap(null);
      const known = adoptScenarioMap(board.scenario, board.map);
      if (known !== undefined) setMapName(known.name);
    }
    if (board.map !== mapRef.current.name) {
      setPicked(null);
      setMoving(null);
      setFiring(null);
    }
    setUnits(board.units);
    unitsRef.current = board.units;
    const sentOptions = readSelection(board.options);
    if (!sameSelection(sentOptions, optionsRef.current)) {
      setOptions(sentOptions);
      optionsRef.current = sentOptions;
    }
    // A board kept before the table carried a turn keeps this device's turn.
    if (board.turn !== undefined) {
      const turn = readTurn(board.turn);
      setTurnState(turn);
      turnRef.current = turn;
    }
    setTableBoard(board);
    setSetupProblem(null);
    if (typeof board.edition === "string" && board.edition !== editionRef.current) {
      setEdition(board.edition);
      editionRef.current = board.edition;
    }
  };

  /** Reads the table and shows what it holds. */
  const readTable = async (at: Room): Promise<void> => {
    const result = await readRoom(at.code, at.token);
    if (roomRef.current?.token !== at.token) return;
    if (!result.ok) {
      setRoomNote(result.error);
      return;
    }
    const snapshot = result.value;
    setLobby(snapshot);
    // A read that left before this page's own write landed is older than the board on this device: skip it.
    if (snapshot.version < versionRef.current) return;
    versionRef.current = snapshot.version;
    roomState.current = snapshot.state as ClassicState;
    setRoom((held) => (held === null ? held : { ...held, version: snapshot.version }));
    const board = (snapshot.state as ClassicState).board;
    if (board === undefined) return;
    const fresh = JSON.stringify(board) !== drawnRef.current;
    draw(board);
    if (at.legacy && fresh) {
      const onMap = mapsRef.current.find((sample) => sample.name === board.map) ?? mapRef.current;
      void openBoardStorage()
        .then((storage) => storage.save(onMap, { units: board.units, turn: turnRef.current, options: readSelection(board.options) }))
        .catch(() => undefined);
    }
  };
  const readRef = useRef(readTable);
  useEffect(() => {
    readRef.current = readTable;
  });

  /** Sends the board to a table an older page opened, which keeps what it is given. */
  const send = (action: { id: string; target?: string; value?: number }, next: BoardUnit[], turn: BoardTurn = turnRef.current): void => {
    const now = roomRef.current;
    if (now === null) return;
    const state: ClassicState = {
      ...(roomState.current ?? classicTable.create(["Player 1", "Player 2"])),
      board: { map: mapRef.current.name, units: next, turn, options: optionsRef.current, ...(editionRef.current === null ? {} : { edition: editionRef.current }), ...scenarioTag() },
    };
    void sendAction(now.code, now.token, versionRef.current, { seat: now.seat, ...action }, state)
      .then((result) => {
        if (result.ok) {
          roomState.current = state;
          drawnRef.current = JSON.stringify(state.board);
          versionRef.current = Math.max(versionRef.current, result.value.version);
          setRoom((held) => (held === null ? held : { ...held, version: result.value.version }));
        } else {
          // The next read puts the table's board back.
          drawnRef.current = null;
          setRoomNote(`${result.error} That change did not reach the table.`);
        }
      })
      .catch(() => {
        drawnRef.current = null;
        setRoomNote("We could not reach the shared table. That change did not reach the table.");
      });
  };

  /** The scenario id a board carries to the shared table: only while the board is on that scenario's own map. */
  const scenarioTag = (): { scenario?: string } => {
    const now = loadedRef.current;
    return now !== null && now.map.name === mapRef.current.name ? { scenario: now.scenario.id } : {};
  };

  const chooseMap = (name: string, loadedFile?: MapFile): void => {
    if (roomRef.current !== null && !roomRef.current.legacy) {
      const file = loadedFile ?? (SAMPLE_MAPS.some((sample) => sample.name === name) ? undefined : maps.find((sample) => sample.name === name));
      order({ kind: "map", name, ...(file === undefined ? {} : { file }) }, 0, (result) => {
        setMapProblem("error" in result ? result.error : null);
      });
      return;
    }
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
      chooseMap(loaded.name, loaded);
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

  const enterRoom = (next: Room): void => {
    roomRef.current = next;
    drawnRef.current = null;
    logRef.current = [];
    versionRef.current = next.version;
    setRoom(next);
    setSide(next.seat === 1 ? 1 : 0);
    setMoving(null);
    setFiring(null);
    setChosen("");
    setPlacedHeld([]);
  };

  /** Starts a shared table on this map, under these rules. Its board starts empty: each player places their own side. */
  const startRoom = async (): Promise<void> => {
    const name = roomName.trim() === "" ? "Player 1" : roomName.trim();
    const { scenario } = scenarioTag();
    const result = await createRoom("classic-board", name, undefined, {
      map: map.name,
      ...(SAMPLE_MAPS.some((sample) => sample.name === map.name) ? {} : { mapFile: map }),
      ...(editionRef.current === null ? {} : { edition: editionRef.current }),
      options: optionsRef.current,
      ...(scenario === undefined ? {} : { scenario }),
      wait,
    });
    if (!result.ok) {
      setRoomNote(result.status === 400 ? OLD_SERVER : result.error);
      return;
    }
    seatStore.save(result.value.code, result.value.seat, result.value.token);
    setUnits([]);
    unitsRef.current = [];
    setTurnState(startTurn());
    setTableBoard({ map: map.name, units: [], phase: "setup", accepted: [false, false], log: [], ...(scenario === undefined ? {} : { scenario }) });
    const opened: Room = { code: result.value.code, seat: result.value.seat, token: result.value.token, version: 1, legacy: false };
    enterRoom(opened);
    setRoomNote(`Table ${result.value.code} is open. Give the code to the other player. The table's board starts empty: each player places their own side.`);
  };

  /** Sits this page at a table in the seat given, and draws what it holds. */
  const sitDown = (code: string, seat: number, token: string, held: { game: string; state: unknown; version: number }, note: string): void => {
    if (held.game !== "classic" && held.game !== "classic-board") {
      setRoomNote("That code is for another game's table.");
      return;
    }
    seatStore.save(code, seat, token);
    roomState.current = held.state as ClassicState;
    enterRoom({ code, seat, token, version: held.version, legacy: held.game === "classic" });
    const board = (held.state as ClassicState).board;
    if (board !== undefined) draw(board);
    setRoomNote(note);
  };

  /** Takes a seat this device held before, if the table still knows it: a started game takes nobody new. */
  const sitBack = async (code: string, had: { seat: number; token: string } | null): Promise<boolean> => {
    if (had === null) return false;
    const read = await readRoom(code, had.token);
    if (!read.ok) return false;
    sitDown(code, had.seat, had.token, read.value, `Back at table ${code}, seat ${String(had.seat + 1)}.`);
    return true;
  };

  /** Joins the shared table whose code the other player gave. */
  const joinSharedRoom = async (): Promise<void> => {
    const code = joinCode.trim().toUpperCase();
    if (code === "") {
      setRoomNote("Type the five-character room code.");
      return;
    }
    // A seat left on this tab is found again first.
    if (await sitBack(code, seatStore.load(code))) return;
    const name = roomName.trim() === "" ? "Player 2" : roomName.trim();
    const result = await joinRoom(code, name);
    if (!result.ok) {
      // This device may have held a seat in a tab that has since closed.
      if (result.status === 409 && (await sitBack(code, seatStore.kept(code)))) return;
      setRoomNote(result.error);
      return;
    }
    const { seat, token } = result.value;
    sitDown(code, seat, token, result.value, `Joined table ${code}, seat ${String(seat + 1)}.`);
  };

  const leaveRoom = (): void => {
    const left = roomRef.current;
    // The table is told, so the other player sees a departure at once. Its seat stays this device's to come back to.
    if (left !== null) void seatRequest(left.code, left.token, "leave");
    const own = left !== null && !left.legacy;
    roomRef.current = null;
    setRoom(null);
    setLobby(null);
    roomState.current = null;
    versionRef.current = 0;
    drawnRef.current = null;
    setTableBoard(null);
    setSetupProblem(null);
    if (own) {
      // This device's own board was left alone while the table had the page; read it again.
      setTableMap(null);
      setUnits([]);
      setReload((count) => count + 1);
      setRoomNote("Left the shared table. This device's own board is back.");
      return;
    }
    setRoomNote("Left the shared table. The board stays on this device.");
  };

  // While the page is at a shared table, it reads the table every 2.5 seconds and shows the other player's board.
  const roomCode = room?.code ?? null;
  const roomToken = room?.token ?? null;
  useEffect(() => {
    if (roomCode === null || roomToken === null) return;
    const tick = (): void => {
      const at = roomRef.current;
      if (at !== null) void readRef.current(at);
    };
    tick();
    const timer = setInterval(tick, 2500);
    return () => {
      clearInterval(timer);
    };
  }, [roomCode, roomToken]);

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
          setAim(null);
          setFireNote(null);
          return;
        }
        const to = { column: place.column, row: place.row };
        order(aim === null ? { kind: "fire", from: firing, to } : aim.order(firing, to), ownSide ?? gunner.side, (shot) => {
          if ("error" in shot) {
            setFireNote(shot.error);
            return;
          }
          setFireNote(shot.lines.join(" "));
          setFiring(null);
        });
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
        order({ kind: "move", from: moving, to: { column: place.column, row: place.row }, jump: jumping }, ownSide ?? walker.side, (moved) => {
          if ("error" in moved) {
            setMoveProblem(moved.error);
            return;
          }
          setBoardNotice(moved.lines.length === 0 ? null : moved.lines.join(" "));
          setJumping(false);
          setMoving(null);
          setMoveProblem(null);
        });
        return;
      }
      setMoving(null);
    }

    // A unit from the library goes on a starting hex of its side.
    if (unit !== undefined) {
      // While a table is being set up, both players place at once.
      if (phase !== "setup" && side !== turnState.active) {
        setBoardProblem(`It is ${sideName(turnState.active)}'s turn.`);
        return;
      }
      const at = { column: place.column, row: place.row };
      const one = unit.held;
      const fresh = one === undefined ? unitFromChoice(unit, side, at, facing) : { ...one.unit, ...at, facing };
      order({ kind: "place", unit: fresh, at, facing }, fresh.side, (placed) => {
        if ("error" in placed) {
          setBoardProblem(placed.error);
          return;
        }
        setBoardProblem(null);
        setBoardNotice(null);
        if (one !== undefined) {
          setPlacedHeld((now) => [...now, one.key]);
          setChosen("");
        }
      });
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

  /** Turns a unit in its hex one hexside: 1 MP (p. 50), or free once it has jumped (p. 53). */
  const turnInPlace = (held: BoardUnit, sides: -1 | 1): void => {
    orderFor(held, { kind: "turn", at: { column: held.column, row: held.row }, sides });
  };

  /** Flips a 'Mech's arms, or puts them back; the sentence says why a 'Mech may not (p. 106). */
  const flipInPlace = (held: BoardUnit): void => {
    orderFor(held, { kind: "flip", at: { column: held.column, row: held.row } });
  };

  /** A prone 'Mech tries to stand (p. 50), with its piloting skill roll. */
  const standInPlace = (held: BoardUnit): void => {
    orderFor(held, { kind: "stand", at: { column: held.column, row: held.row } }, (lines) => {
      setBoardNotice(lines.join(" "));
    });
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
    if (roomRef.current === null || roomRef.current.legacy) {
      setOptions(next);
      optionsRef.current = next;
    }
    order({ kind: "options", selection: next }, 0);
  };

  const message =
    fireNote ??
    moveProblem ??
    boardProblem ??
    boardNotice ??
    (shooter !== undefined
      ? `${shooter.name} ${aim === null ? "fires" : aim.label}. Pick an outlined enemy unit, or the unit's own hex to hold fire.`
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

      <div className="bt-table-top">
        <section className="bt-section" aria-labelledby="map-board" data-board-ready={boardLoaded ? "yes" : "no"}>
          <h2 id="map-board">The board</h2>
          <p role="status">{turnLabel(turnState, [sideName(0), sideName(1)])}</p>
          <p className="bt-hint">{initiativeLine(turnState, [sideName(0), sideName(1)])}</p>
          {phase === "setup" && <p className="bt-hint">The forces are being set up. Each player places their own side.</p>}
          {phase !== "setup" && !mayAct && <p className="bt-hint">{`Your seat moves ${sideName(ownSide ?? 0)}. Wait for ${sideName(turnState.active)} to end the turn.`}</p>}
          <p>
            <button
              type="button"
              className="bt-button bt-button--secondary"
              disabled={!mayAct || turnState.initiative !== null}
              onClick={() => {
                if (!mayAct || turnState.initiative !== null) return;
                order({ kind: "initiative" });
              }}
            >
              Roll initiative
            </button>
          </p>
          {boardLoaded ? <Board map={map} units={units} highlight={outline} onPick={pickHex} /> : <p role="status">Loading the board.</p>}
          <details>
            <summary>How a turn is played</summary>
            <p className="bt-hint">
              A turn belongs to one side: that side moves and fires, and a unit fires once in a turn. Weapons come from the
              unit's record, and each shot uses the weapon in arc that reaches with the most damage. A unit walks up to its
              Walking MP, runs up to its Running MP, or jumps up to its Jumping MP, never two of them in one turn (p. 53).
            </p>
            <p className="bt-hint">{editionLine(edition)}</p>
            <p className="bt-hint">{PLAY_LINE}</p>
          </details>
        </section>
        <div className="bt-table-top__side">
          {room !== null && !room.legacy && lobby !== null && (
            <TableLobby
              room={lobby}
              seat={room.seat}
              onDo={(what, other) => {
                const at = roomRef.current;
                if (what === "leave" || at === null) return;
                void seatRequest(at.code, at.token, what, other).then((result) => {
                  if (!result.ok) setRoomNote(result.error);
                  return readTable(at);
                });
              }}
            />
          )}
          {atTable && tableBoard !== null && (
            <BoardSetup
              board={tableBoard}
              seat={room.seat === 1 ? 1 : 0}
              sideNames={[sideName(0), sideName(1)]}
              problem={setupProblem}
              onOrder={(ordered) => {
                setSetupProblem(null);
                order(ordered, undefined, (result) => {
                  setSetupProblem("error" in result ? result.error : null);
                });
              }}
            />
          )}
          <PageTabs label="At the board" local start={joinCode === "" ? undefined : "share"}>
            <PagePart id="units" name="Units">
              <section className="bt-section" aria-labelledby="map-hex">
                <h2 id="map-hex">The hex you picked</h2>
                <p role="status">
                  {hex === null || rule === null || picked === null
                    ? "No hex picked yet."
                    : `Column ${String(picked.column)}, row ${String(picked.row)}: ${rule.label}${
                        hex.elevation === 0 ? "" : hex.terrain === "building" ? `, ${String(hex.elevation)} levels high` : `, level ${String(hex.elevation)}`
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

                <details>
                  <summary>When a shot is allowed</summary>
                  <p className="bt-hint">
                    A shot needs an enemy unit that a weapon reaches, in that weapon's firing arc (p. 105), with a clear line of
                    sight: a building, a cliff or three woods hexes on the way stop it (p. 100). A 'Mech placed from its record takes
                    damage on its own armor and structure, and is out of the fight when its head or center torso is destroyed (pp.
                    121-123); other units take it on one pool of armour.
                  </p>
                </details>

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
                          {optionWords(held) !== "" && <span className="bt-hint">{optionWords(held)}</span>}{" "}
                          <OptionalOrders
                            held={held}
                            units={units}
                            map={map}
                            rules={rules}
                            turn={turnState.turn}
                            active={turnState.active}
                            mine={mine}
                            ownSide={ownSide}
                            onOrder={(ordered, side) => {
                              order(ordered, ownSide ?? side, (result) => {
                                setMoveProblem("error" in result ? result.error : null);
                                if (!("error" in result)) setBoardNotice(result.lines.join(" "));
                              });
                            }}
                            onAim={(next) => {
                              setFiring({ column: held.column, row: held.row });
                              setAim(next);
                              setChosen("");
                              setMoving(null);
                              setMoveProblem(null);
                              setFireNote(null);
                            }}
                          />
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
                              setAim(null);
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
                            aria-label={`Turn left: ${held.name}`}
                            onClick={() => {
                              turnInPlace(held, -1);
                            }}
                          >
                            Turn left
                          </button>{" "}
                          <button
                            type="button"
                            className="bt-button bt-button--secondary"
                            aria-label={`Turn right: ${held.name}`}
                            onClick={() => {
                              turnInPlace(held, 1);
                            }}
                          >
                            Turn right
                          </button>{" "}
                          {held.role !== "mech" ? null : (
                            <>
                              <button
                                type="button"
                                className="bt-button bt-button--secondary"
                                aria-label={`Twist left: ${held.name}`}
                                disabled={held.body === "quad"}
                                onClick={() => {
                                  orderFor(held, { kind: "twist", at: { column: held.column, row: held.row }, value: -1 });
                                }}
                              >
                                Twist left
                              </button>{" "}
                              <button
                                type="button"
                                className="bt-button bt-button--secondary"
                                aria-label={`Twist right: ${held.name}`}
                                disabled={held.body === "quad"}
                                onClick={() => {
                                  orderFor(held, { kind: "twist", at: { column: held.column, row: held.row }, value: 1 });
                                }}
                              >
                                Twist right
                              </button>{" "}
                              <button
                                type="button"
                                className="bt-button bt-button--secondary"
                                aria-label={`Torso forward: ${held.name}`}
                                onClick={() => {
                                  orderFor(held, { kind: "twist", at: { column: held.column, row: held.row }, value: 0 });
                                }}
                              >
                                Torso forward
                              </button>{" "}
                            </>
                          )}
                          <button
                            type="button"
                            className="bt-button bt-button--secondary"
                            aria-label={`${held.armsFlipped === true ? "Arms back" : "Flip arms"}: ${held.name}`}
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
                                aria-label={`${jumping ? "Walk this move" : "Jump this move"}: ${held.name}`}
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
                          {held.extTurret === undefined ? null : (
                            <>
                              <button
                                type="button"
                                className="bt-button bt-button--secondary"
                                aria-label={`${held.turretRaised === true ? "Lower turret" : "Raise turret"}: ${held.name}`}
                                onClick={() => {
                                  orderFor(held, { kind: "raise", at: { column: held.column, row: held.row }, up: held.turretRaised !== true }, (lines) => {
                                    setBoardNotice(lines.join(" "));
                                  });
                                }}
                              >
                                {held.turretRaised === true ? "Lower turret" : "Raise turret"}
                              </button>{" "}
                            </>
                          )}
                          {held.turret === undefined ? null : (
                            <>
                              <button
                                type="button"
                                className="bt-button bt-button--secondary"
                                aria-label={`Turret left: ${held.name}`}
                                onClick={() => {
                                  orderFor(held, { kind: "turret", at: { column: held.column, row: held.row }, value: -1 });
                                }}
                              >
                                Turret left
                              </button>{" "}
                              <button
                                type="button"
                                className="bt-button bt-button--secondary"
                                aria-label={`Turret right: ${held.name}`}
                                onClick={() => {
                                  orderFor(held, { kind: "turret", at: { column: held.column, row: held.row }, value: 1 });
                                }}
                              >
                                Turret right
                              </button>{" "}
                            </>
                          )}
                          {held.modes !== undefined && held.modes.sheets.length > 1 && (
                            <ModeChange
                              held={held}
                              onChange={(to) => {
                                setMoving(null);
                                orderFor(held, { kind: "mode", at: { column: held.column, row: held.row }, to }, (lines) => {
                                  setBoardNotice(lines.join(" "));
                                });
                              }}
                            />
                          )}{" "}
                          <button
                            type="button"
                            className="bt-button bt-button--secondary"
                            aria-label={`Remove ${held.name}`}
                            onClick={() => {
                              order({ kind: "remove", at: { column: held.column, row: held.row } });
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
                        order({ kind: "endTurn" }, undefined, (ended) => {
                          if ("error" in ended) {
                            setMoveProblem(ended.error);
                            return;
                          }
                          setJumping(false);
                          setMoveProblem(null);
                          setFireNote(null);
                          setBoardNotice(ended.lines.length === 0 ? null : ended.lines.join(" "));
                        });
                      }}
                    >
                      End turn: pass it to the other side
                    </button>{" "}
                    <button
                      type="button"
                      className="bt-button bt-button--secondary"
                      onClick={() => {
                        order({ kind: "clear" });
                        setBoardProblem(null);
                        setMoving(null);
                      }}
                    >
                      Clear this map
                    </button>
                  </p>
                )}
              </section>
            </PagePart>
            <PagePart id="setup" name="Map and scenario">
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
                    disabled={pickedScenario === "" || atTable}
                    onClick={() => {
                      setUpScenario(pickedScenario);
                    }}
                  >
                    Set up this scenario
                  </button>
                </p>
                {atTable && <p className="bt-hint">Set a scenario up before you start a shared table.</p>}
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
              <section className="bt-section" aria-labelledby="map-check">
                <h2 id="map-check">The map check</h2>
                <p role="status">
                  {problems.length === 0 ? "The map is sound: every hex is on the map and both deployment zones are clear." : problems.join(" ")}
                </p>
              </section>
            </PagePart>
            <PagePart id="share" name="Shared table">
              <section className="bt-section" aria-labelledby="map-share">
                <h2 id="map-share">Share this table</h2>
                <p className="bt-hint">
                  A shared table shows your moves and shots to the other player, and theirs to you. The table server keeps its board; the
                  board you have on this device is left as it was.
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
                      <label htmlFor="room-wait">Wait for the other player</label>{" "}
                      <select
                        id="room-wait"
                        value={wait}
                        onChange={(event) => {
                          setWait(Number(event.target.value));
                        }}
                      >
                        {[2, 5, 10, 30].map((minutes) => (
                          <option key={minutes} value={minutes}>{`${String(minutes)} minutes`}</option>
                        ))}
                      </select>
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
            </PagePart>
            <PagePart id="options" name="Optional rules">
              <PlayOptionsPanel edition={edition} selection={options} onChange={changeOptions} units={units} sideNames={[sideName(0), sideName(1)]} />
            </PagePart>
            {phase !== "setup" && (
              <PagePart id="air" name="Air strikes">
                <AirStrikes
                  rules={rules}
                  units={units}
                  turn={turnState}
                  sideNames={[sideName(0), sideName(1)]}
                  mayAct={mayAct}
                  onOrder={(ordered, done) => {
                    order(ordered, undefined, (result) => {
                      if ("error" in result) done(result.error, []);
                      else done(null, result.lines);
                    });
                  }}
                />
              </PagePart>
            )}
            <PagePart id="ground" name="Ground">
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
            </PagePart>
          </PageTabs>
        </div>
      </div>
    </div>
  );
}

/** A transformable unit's mode change (Transformable Units, section 10.1): pick the mode, then spend the turn on it. */
function ModeChange({ held, onChange }: { held: BoardUnit; onChange: (to: string) => void }) {
  const modes = held.modes;
  const others = (modes?.sheets ?? []).map((s) => s.name).filter((name) => name !== modes?.now);
  const [to, setTo] = useState(others[0] ?? "");
  const rotor = modes?.rotor === undefined ? "" : `Rotor ${String(modes.rotor.armor)} armor, ${String(modes.rotor.structure)} structure (VTOL mode only). `;
  if (modes?.changing !== undefined) return <span className="bt-hint">{`${rotor}Changing to ${modes.changing}: it changes in the End Phase unless a critical hit stops it.`}</span>;
  const pick = others.includes(to) ? to : (others[0] ?? "");
  const problem = modeChangeProblem(held, pick);
  return (
    <>
      {rotor !== "" && <span className="bt-hint">{rotor}</span>}
      {others.length > 1 && (
        <select
          aria-label={`Mode for ${held.name}`}
          value={pick}
          onChange={(e) => {
            setTo(e.target.value);
          }}
        >
          {others.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      )}{" "}
      <button
        type="button"
        className="bt-button bt-button--secondary"
        aria-label={`Change ${held.name} to ${pick}`}
        disabled={problem !== null}
        title={problem ?? undefined}
        onClick={() => {
          onChange(pick);
        }}
      >
        {`Change to ${pick}`}
      </button>
      {problem !== null && <span className="bt-hint">{` ${problem}`}</span>}
    </>
  );
}
