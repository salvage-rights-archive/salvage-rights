import { useState } from "react";
import { Board } from "../../maps/Board";
import { SAMPLE_MAPS, haldenCrossing } from "../../maps/sample-maps";
import { TERRAIN, TERRAIN_KINDS, hexAt, validateMap, type HexCoord } from "../../maps/format";

/** Shown if the list of maps is ever empty, so the page always has a board to draw. */
const FALLBACK = haldenCrossing();

/**
 * The first piece of our own online Classic game: a map file, and the board that draws it. The page is a reader — it
 * picks a map, draws it, and tells you what the ground under your finger is. Nothing is saved and nothing is sent.
 */
export default function MapBoardPage() {
  const [which, setWhich] = useState(0);
  const [picked, setPicked] = useState<HexCoord | null>(null);
  const map = SAMPLE_MAPS[which] ?? FALLBACK;
  const hex = picked === null ? null : hexAt(map, picked.column, picked.row);
  const rule = hex === null ? null : TERRAIN[hex.terrain];
  const problems = validateMap(map);

  const choose = (index: number): void => {
    setWhich(index);
    setPicked(null);
  };

  return (
    <div className="sr-page">
      <h1>Classic map board</h1>
      <p className="bt-hint">
        The map file and the board that draws it: the first step of our own online Classic game. Pick a hex to read its
        ground.
      </p>

      <section className="bt-section" aria-labelledby="map-choose">
        <h2 id="map-choose">The map</h2>
        <p>
          <label htmlFor="map-name">Map</label>{" "}
          <select
            id="map-name"
            value={String(which)}
            onChange={(event) => {
              choose(Number(event.target.value));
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
        <Board
          map={map}
          highlight={picked === null ? [] : [picked]}
          onPick={(place) => {
            setPicked({ column: place.column, row: place.row });
          }}
        />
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
