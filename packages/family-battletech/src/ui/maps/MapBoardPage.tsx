import { useEffect, useState } from "react";
import type { ChangeEvent } from "react";
import { Board } from "../../maps/Board";
import { SAMPLE_MAPS, haldenCrossing } from "../../maps/sample-maps";
import { TERRAIN, TERRAIN_KINDS, hexAt, parseMapFile, validateMap, type HexCoord, type MapFile } from "../../maps/format";
import {
  FACINGS,
  addUnit,
  bodyOf,
  facingLabel,
  kindLabel,
  normaliseFacing,
  placementProblem,
  turnUnit,
  weightOf,
  withoutUnit,
  type BoardUnit,
  type Facing,
  type MechBody,
  type UnitRole,
} from "../../maps/units";
import { openInfantryStorage, type InfantryEntry } from "../infantry/storage";
import { openFamilyStorage, type SavedEntry } from "../storage";
import { openVehicleStorage, type VehicleEntry } from "../vehicle/storage";
import { openBoardStorage, openMapStorage } from "./boardStorage";

/** Shown if the list of maps is ever empty, so the page always has a board to draw. */
const FALLBACK = haldenCrossing();

/** What the page needs to name a unit's kind: its role, weight, body and tonnage. */
type UnitKind = Pick<BoardUnit, "role" | "weight" | "body" | "tons">;

/** A saved unit the page offers to put on the board: a unit with its library key and name. */
interface UnitChoice extends UnitKind {
  /** The saved unit's key: "mech:<id>", "omni:<id>", "vehicle:<id>" or "infantry:<id>". */
  key: string;
  name: string;
}

/** A unit's tonnage and kind in words: "75 tons, heavy 'Mech", or "infantry" for a platoon. */
const describe = (unit: UnitKind): string =>
  unit.role === "infantry" ? kindLabel(unit) : `${String(unit.tons)} tons, ${kindLabel(unit)}`;

/** The weapons that make a unit an artillery piece: the four towed pieces, the cannons, the missiles and a battle armor tube. */
const ARTILLERY = /(^arrow-iv|^thumper|^sniper|^long-tom|^cruise-missile|^mortar|-artillery)/;
const isArtillery = (equipmentId: string | null | undefined): boolean => equipmentId !== null && equipmentId !== undefined && ARTILLERY.test(equipmentId);

/** A 'Mech choice: the body is left off a two-legged 'Mech, which is the usual one. */
function mechChoice(key: string, name: string, tons: number, body: MechBody): UnitChoice {
  return { key, name, tons, role: "mech", weight: weightOf(tons), ...(body === "biped" ? {} : { body }) };
}

/** The player's saved 'Mechs and OmniMech chassis, by name. A chassis is named after its primary configuration. */
function mechChoices(entries: readonly SavedEntry[]): UnitChoice[] {
  const choices: UnitChoice[] = [];
  for (const entry of entries) {
    if (entry.game !== "classic") continue;
    const record = entry.record;
    if (record !== undefined) {
      choices.push(mechChoice(`mech:${entry.id}`, `${record.name.chassis} ${record.name.model}`.trim(), record.tons, bodyOf(record.configuration)));
      continue;
    }
    const chassis = entry.chassis;
    if (chassis === undefined) continue;
    const prime = chassis.configurations.find((configuration) => configuration.id === chassis.primaryId)?.code;
    const name = [chassis.name.chassis, prime].filter((part): part is string => part !== undefined && part.trim() !== "").join(" ");
    choices.push(mechChoice(`omni:${entry.id}`, name, chassis.tons, bodyOf(chassis.body)));
  }
  return choices;
}

/** The player's saved combat vehicles: a VTOL is its own token, and a vehicle with artillery is an artillery piece. */
function vehicleChoices(entries: readonly VehicleEntry[]): UnitChoice[] {
  const choices: UnitChoice[] = [];
  for (const entry of entries) {
    const record = entry.record;
    if (record === undefined) continue;
    const role: UnitRole = record.motive === "vtol" ? "vtol" : record.mounts.some((mount) => isArtillery(mount.equipmentId)) ? "artillery" : "vehicle";
    choices.push({ key: `vehicle:${entry.id}`, name: `${record.name.chassis} ${record.name.model}`.trim(), tons: record.tons, role, weight: weightOf(record.tons) });
  }
  return choices;
}

/** The player's saved infantry platoons, and a platoon that carries artillery. */
function infantryChoices(entries: readonly InfantryEntry[]): UnitChoice[] {
  const choices: UnitChoice[] = [];
  for (const entry of entries) {
    const record = entry.record;
    if (record === undefined) continue;
    choices.push({ key: `infantry:${entry.id}`, name: `${record.name.chassis} ${record.name.model}`.trim(), tons: 0, role: isArtillery(record.primary) ? "artillery" : "infantry" });
  }
  return choices;
}

/**
 * Classic phase 2 and 3: units on the map board, and the player's own map files. The player takes a saved 'Mech, vehicle
 * or platoon — a 'Mech may be a quad, a tripod or a LAM — picks a side and a facing, and puts it on one of that side's
 * starting hexes. The board draws each unit as its kind and a 'Mech at its weight class, and the list under the board
 * turns or removes it.
 *
 * The board is kept on this device, one entry for each map. A map file the player loads is kept too, so their own sheets
 * work beside the maps the app ships. Nothing is sent to a server, and nothing is rolled.
 */
export default function MapBoardPage() {
  const [mapName, setMapName] = useState(SAMPLE_MAPS[0]?.name ?? FALLBACK.name);
  const [ownMaps, setOwnMaps] = useState<MapFile[]>([]);
  const [mapProblem, setMapProblem] = useState<string | null>(null);
  const [picked, setPicked] = useState<HexCoord | null>(null);

  const maps = [...SAMPLE_MAPS, ...ownMaps];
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

  const unit = library.find((choice) => choice.key === chosen);
  const sideName = (which: number): string => map.deploy[which]?.name ?? `Side ${String(which + 1)}`;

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
      const [mechs, vehicles, platoons] = await Promise.all([
        read("your saved 'Mechs", openFamilyStorage),
        read("your saved vehicles", openVehicleStorage),
        read("your saved infantry", openInfantryStorage),
      ]);
      if (!live) return;
      const choices = [...mechChoices(mechs), ...vehicleChoices(vehicles), ...infantryChoices(platoons)].sort((a, b) => a.name.localeCompare(b.name));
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
        setUnits(read.units);
        setBoardNotice(read.problem ?? null);
      } catch {
        if (live) setBoardNotice("We could not read the units saved on this device.");
      }
    })();
    return () => {
      live = false;
    };
  }, [map]);

  /** Shows the new list on the board and writes it on the device. */
  const keep = (next: BoardUnit[]): void => {
    setUnits(next);
    void openBoardStorage()
      .then((storage) => storage.save(map, next))
      .catch(() => {
        setBoardNotice("We could not save the units on this device.");
      });
  };

  const chooseMap = (name: string): void => {
    setMapName(name);
    setPicked(null);
    setChosen("");
    setUnits([]);
    setBoardProblem(null);
    setBoardNotice(null);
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

  const pickHex = (place: { column: number; row: number }): void => {
    setPicked({ column: place.column, row: place.row });
    if (unit === undefined) return;
    const problem = placementProblem(map, units, side, place.column, place.row);
    if (problem !== null) {
      setBoardProblem(problem);
      return;
    }
    setBoardProblem(null);
    setBoardNotice(null);
    keep(addUnit(units, { id: unit.key, name: unit.name, tons: unit.tons, side, column: place.column, row: place.row, facing, role: unit.role, ...(unit.weight === undefined ? {} : { weight: unit.weight }), ...(unit.body === undefined ? {} : { body: unit.body }) }));
  };

  /** The hexes outlined on the board: the chosen hex, and the starting hexes of the side a unit is chosen for. */
  const outline: HexCoord[] = [
    ...(picked === null ? [] : [picked]),
    ...(unit === undefined ? [] : (map.deploy[side]?.hexes ?? [])),
  ];

  const message =
    boardProblem ??
    boardNotice ??
    (unit === undefined
      ? "Choose a unit, then pick one of its side's starting hexes. A picked hex alone tells you its ground."
      : `Pick a ${sideName(side)} starting hex. They are outlined on the board.`);

  return (
    <div className="sr-page">
      <h1>Classic map board</h1>
      <p className="bt-hint">
        The map file, the board that draws it, and your own units on it: our own online Classic game, one step at a time.
        Pick a hex to read its ground, put a unit on a starting hex of its side, or load a map file of your own.
      </p>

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
        <Board map={map} units={units} highlight={outline} onPick={pickHex} />
      </section>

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
              setBoardProblem(null);
            }}
          >
            <option value="">No unit: read the ground only</option>
            {library.map((choice) => (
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
            onChange={(event) => {
              setSide(Number(event.target.value) === 1 ? 1 : 0);
              setBoardProblem(null);
            }}
          >
            {map.deploy.map((zone, index) => (
              <option key={zone.name} value={String(index)}>
                {zone.name}
              </option>
            ))}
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

        <h3>The units on this map</h3>
        {units.length === 0 ? (
          <p>No unit is on the board yet.</p>
        ) : (
          <ol className="bt-list">
            {units.map((held, index) => {
              const where = `column ${String(held.column)}, row ${String(held.row)}`;
              return (
                <li key={`${String(held.column)},${String(held.row)}`}>
                  {`${String(index + 1)}. ${held.name} (${describe(held)}), ${sideName(held.side)}, ${where}, facing ${facingLabel(held.facing)}.`}{" "}
                  <button
                    type="button"
                    className="bt-button bt-button--secondary"
                    aria-label={`Turn ${held.name} left`}
                    onClick={() => {
                      keep(turnUnit(units, held.column, held.row, -1));
                    }}
                  >
                    Turn left
                  </button>{" "}
                  <button
                    type="button"
                    className="bt-button bt-button--secondary"
                    aria-label={`Turn ${held.name} right`}
                    onClick={() => {
                      keep(turnUnit(units, held.column, held.row, 1));
                    }}
                  >
                    Turn right
                  </button>{" "}
                  <button
                    type="button"
                    className="bt-button bt-button--secondary"
                    aria-label={`Remove ${held.name}`}
                    onClick={() => {
                      keep(withoutUnit(units, held.column, held.row));
                      setBoardProblem(null);
                    }}
                  >
                    Remove
                  </button>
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
              onClick={() => {
                keep([]);
                setBoardProblem(null);
              }}
            >
              Clear this map
            </button>
          </p>
        )}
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
