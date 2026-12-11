import { useEffect, useState } from "react";
import { Board } from "../../maps/Board";
import { SAMPLE_MAPS, haldenCrossing } from "../../maps/sample-maps";
import { TERRAIN, TERRAIN_KINDS, hexAt, validateMap, type HexCoord } from "../../maps/format";
import {
  FACINGS,
  addUnit,
  facingLabel,
  normaliseFacing,
  placementProblem,
  turnUnit,
  withoutUnit,
  type BoardUnit,
  type Facing,
} from "../../maps/units";
import { openFamilyStorage, type SavedEntry } from "../storage";
import { openBoardStorage } from "./boardStorage";

/** Shown if the list of maps is ever empty, so the page always has a board to draw. */
const FALLBACK = haldenCrossing();

/** A saved Classic 'Mech the page offers to put on the board. */
interface MechChoice {
  id: string;
  name: string;
  tons: number;
  /** True for an OmniMech chassis, saved under one id with every configuration. */
  omni?: true;
}

/**
 * The player's saved Classic 'Mechs and OmniMech chassis, by name. A chassis is named after its primary configuration,
 * because a unit on the board flies one set of pods. A Gothic or other edition's design is left to its own pages.
 */
function classicMechs(entries: readonly SavedEntry[]): MechChoice[] {
  const choices: MechChoice[] = [];
  for (const entry of entries) {
    if (entry.game !== "classic") continue;
    const record = entry.record;
    if (record !== undefined) {
      choices.push({ id: entry.id, name: `${record.name.chassis} ${record.name.model}`.trim(), tons: record.tons });
      continue;
    }
    const chassis = entry.chassis;
    if (chassis === undefined) continue;
    const prime = chassis.configurations.find((configuration) => configuration.id === chassis.primaryId)?.code;
    const name = [chassis.name.chassis, prime].filter((part): part is string => part !== undefined && part.trim() !== "").join(" ");
    choices.push({ id: entry.id, name, tons: chassis.tons, omni: true });
  }
  return choices.sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Classic phase 2: units on the map board. The player takes a 'Mech from their own library — a saved design or a saved
 * OmniMech chassis — picks a side and a facing, and puts it on one of that side's starting hexes. The board draws each
 * 'Mech with an arrow for its facing, and the list under the board turns or removes it.
 *
 * The board is kept on this device, one entry for each map. Nothing is sent to a server, and nothing is rolled.
 */
export default function MapBoardPage() {
  const [which, setWhich] = useState(0);
  const [picked, setPicked] = useState<HexCoord | null>(null);
  const map = SAMPLE_MAPS[which] ?? FALLBACK;
  const hex = picked === null ? null : hexAt(map, picked.column, picked.row);
  const rule = hex === null ? null : TERRAIN[hex.terrain];
  const problems = validateMap(map);

  const [library, setLibrary] = useState<MechChoice[]>([]);
  const [libraryProblem, setLibraryProblem] = useState<string | null>(null);
  const [chosen, setChosen] = useState("");
  const [side, setSide] = useState<0 | 1>(0);
  const [facing, setFacing] = useState<Facing>(0);
  const [units, setUnits] = useState<BoardUnit[]>([]);
  const [boardProblem, setBoardProblem] = useState<string | null>(null);
  const [boardNotice, setBoardNotice] = useState<string | null>(null);

  const mech = library.find((choice) => choice.id === chosen);
  const sideName = (which: number): string => map.deploy[which]?.name ?? `Side ${String(which + 1)}`;

  // The player's own 'Mechs are read once; the board of each map is read when that map is chosen.
  useEffect(() => {
    let live = true;
    void (async () => {
      try {
        const storage = await openFamilyStorage();
        const entries = await storage.list();
        if (!live) return;
        setLibrary(classicMechs(entries));
        setLibraryProblem(null);
      } catch {
        if (live) setLibraryProblem("We could not read your saved 'Mechs on this device.");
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

  const chooseMap = (index: number): void => {
    setWhich(index);
    setPicked(null);
    setChosen("");
    setUnits([]);
    setBoardProblem(null);
    setBoardNotice(null);
  };

  const pickHex = (place: { column: number; row: number }): void => {
    setPicked({ column: place.column, row: place.row });
    if (mech === undefined) return;
    const problem = placementProblem(map, units, side, place.column, place.row);
    if (problem !== null) {
      setBoardProblem(problem);
      return;
    }
    setBoardProblem(null);
    setBoardNotice(null);
    keep(addUnit(units, { id: mech.id, name: mech.name, tons: mech.tons, side, column: place.column, row: place.row, facing }));
  };

  /** The hexes outlined on the board: the chosen hex, and the starting hexes of the side a 'Mech is chosen for. */
  const outline: HexCoord[] = [
    ...(picked === null ? [] : [picked]),
    ...(mech === undefined ? [] : (map.deploy[side]?.hexes ?? [])),
  ];

  const message =
    boardProblem ??
    boardNotice ??
    (mech === undefined
      ? "Choose a 'Mech, then pick one of its side's starting hexes. A picked hex alone tells you its ground."
      : `Pick a ${sideName(side)} starting hex. They are outlined on the board.`);

  return (
    <div className="sr-page">
      <h1>Classic map board</h1>
      <p className="bt-hint">
        The map file, the board that draws it, and 'Mechs from your own library on it: our own online Classic game, one
        step at a time. Pick a hex to read its ground, or put a 'Mech on a starting hex of its side.
      </p>

      <section className="bt-section" aria-labelledby="map-choose">
        <h2 id="map-choose">The map</h2>
        <p>
          <label htmlFor="map-name">Map</label>{" "}
          <select
            id="map-name"
            value={String(which)}
            onChange={(event) => {
              chooseMap(Number(event.target.value));
            }}
          >
            {SAMPLE_MAPS.map((sample, index) => (
              <option key={sample.name} value={String(index)}>
                {`${sample.name} (${String(sample.columns)} × ${String(sample.rows)})`}
              </option>
            ))}
          </select>
        </p>
        <p>{map.notes}</p>
        <p className="bt-hint">
          {`${String(map.deploy[0].hexes.length)} hexes for ${map.deploy[0].name}, ${String(map.deploy[1].hexes.length)} for ${map.deploy[1].name}.`}
        </p>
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
                  ? "A 'Mech on foot may not enter."
                  : `A 'Mech on foot spends ${String(rule.cost)} movement point${rule.cost === 1 ? "" : "s"}.`
              } Cover ${String(rule.cover)}.${hex.note === undefined ? "" : ` ${hex.note}`}`}
        </p>
      </section>

      <section className="bt-section" aria-labelledby="map-place">
        <h2 id="map-place">Put a 'Mech on the board</h2>
        {libraryProblem !== null && <p className="bt-hint">{libraryProblem}</p>}
        {libraryProblem === null && library.length === 0 && (
          <p className="bt-hint">You have no saved Classic 'Mechs on this device yet. Build one on the Classic home, then come back.</p>
        )}
        <p>
          <label htmlFor="unit-choose">'Mech</label>{" "}
          <select
            id="unit-choose"
            value={chosen}
            onChange={(event) => {
              setChosen(event.target.value);
              setBoardProblem(null);
            }}
          >
            <option value="">No 'Mech: read the ground only</option>
            {library.map((choice) => (
              <option key={choice.id} value={choice.id}>
                {`${choice.name} (${String(choice.tons)} tons${choice.omni === true ? ", OmniMech" : ""})`}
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

        <h3>The 'Mechs on this map</h3>
        {units.length === 0 ? (
          <p>No 'Mech is on the board yet.</p>
        ) : (
          <ol className="bt-list">
            {units.map((unit, index) => {
              const where = `column ${String(unit.column)}, row ${String(unit.row)}`;
              return (
                <li key={`${String(unit.column)},${String(unit.row)}`}>
                  {`${String(index + 1)}. ${unit.name} (${String(unit.tons)} tons), ${sideName(unit.side)}, ${where}, facing ${facingLabel(unit.facing)}.`}{" "}
                  <button
                    type="button"
                    className="bt-button bt-button--secondary"
                    aria-label={`Turn ${unit.name} left`}
                    onClick={() => {
                      keep(turnUnit(units, unit.column, unit.row, -1));
                    }}
                  >
                    Turn left
                  </button>{" "}
                  <button
                    type="button"
                    className="bt-button bt-button--secondary"
                    aria-label={`Turn ${unit.name} right`}
                    onClick={() => {
                      keep(turnUnit(units, unit.column, unit.row, 1));
                    }}
                  >
                    Turn right
                  </button>{" "}
                  <button
                    type="button"
                    className="bt-button bt-button--secondary"
                    aria-label={`Remove ${unit.name}`}
                    onClick={() => {
                      const next = withoutUnit(units, unit.column, unit.row);
                      keep(next);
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
                {`${ground.label}: ${ground.impassable ? "barred to a 'Mech on foot" : `${String(ground.cost)} movement point${ground.cost === 1 ? "" : "s"}`}, cover ${String(ground.cover)}`}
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
