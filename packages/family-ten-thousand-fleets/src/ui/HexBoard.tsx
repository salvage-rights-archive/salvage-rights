// A small SVG battle board. The rules decide what is reachable and what can be seen; this component only draws the
// map, the units, the highlight, the sight line and each unit's heading. The map is one tab stop: the arrow keys
// walk from hex to hex and Enter or Space picks the hex, so the board can be moved on without a mouse and without
// tabbing through every hex on it.
import { useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import type { Scenario } from "../data/scenarios";
import { scenarioTerrain } from "../data/scenarios";
import type { TerrainId } from "../data/terrain";
import type { Side, UnitClass } from "../rules/types";
import {
  hexCornersAt,
  hexLabel,
  hexToPixel,
  type Hex,
} from "../rules/hex";
import { headingAngle, headingLabel } from "../rules/los";
import type { PlayUnit } from "../data/counters";

export interface BoardUnit {
  readonly id: string;
  readonly name: string;
  readonly side: Side;
  /** The class picture on the counter; a counter without one shows its initials alone. */
  readonly unitClass?: UnitClass;
  readonly position?: Hex;
  readonly track: PlayUnit;
  readonly selected: boolean;
}

/** The sight line the attack console is using, so the table can see what the app is calling. */
export interface BoardSight {
  readonly from: Hex;
  readonly to: Hex;
  readonly clear: boolean;
}

const TERRAIN_FILL: Readonly<Record<TerrainId, string>> = {
  countryside: "#2d3b32",
  rural: "#33452f",
  urban: "#3d3d46",
  industrial: "#4a3c2e",
  hilly: "#4b4431",
  woody: "#263c2c",
  mountainous: "#4a4540",
  "shallow-water": "#244654",
  "deep-water": "#1d3449",
  "open-space": "#111923",
  "debris-field": "#2b3138",
  "asteroid-field": "#3b342d",
  nebula: "#342a4b",
  "planet-ring": "#3c3a44",
  "gravity-well": "#191d38",
};

const TERRAIN_INK: Readonly<Record<TerrainId, string>> = {
  countryside: "#b8d3b0",
  rural: "#b8d3b0",
  urban: "#d4d4e8",
  industrial: "#e2c9a7",
  hilly: "#d8cea6",
  woody: "#abd3b0",
  mountainous: "#ddd7ce",
  "shallow-water": "#a9d8e8",
  "deep-water": "#9dc4df",
  "open-space": "#c5d2e4",
  "debris-field": "#c1c9d2",
  "asteroid-field": "#d8c4a9",
  nebula: "#d4c2f5",
  "planet-ring": "#d9d5e5",
  "gravity-well": "#b9c2f5",
};

const SIZE = 34;

/** Screen pixels per map unit at the board's smallest size: a hex is 59 units across, so it stays 44 px or more. */
const MIN_SCALE = 0.76;

const STEP: Readonly<Record<string, readonly [number, number]>> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/** The class pictures, seen from above and drawn in a box 20 units across around the counter's centre. */
const GLYPHS: Readonly<Record<UnitClass, string>> = {
  mech: "M-3 -9 h6 v3 h5 v9 h-3 v-5 h-1 v11 h-3 v-6 h-2 v6 h-3 v-11 h-1 v5 h-3 v-9 h5 z",
  vehicle: "M-8 -5 h13 l3 3 v4 l-3 3 h-13 z M-2 -9 h2 v5 h-2 z",
  infantry: "M-6 3 a2.6 2.6 0 1 0 0.1 0 z M0 -6 a2.6 2.6 0 1 0 0.1 0 z M6 3 a2.6 2.6 0 1 0 0.1 0 z",
  air: "M0 -9 l2 6 l8 4 v2 l-8 -1 l-1 5 l3 2 v1 h-8 v-1 l3 -2 l-1 -5 l-8 1 v-2 l8 -4 z",
  spacecraft: "M0 -10 l4 7 v8 l4 4 h-16 l4 -4 v-8 z",
};

const initials = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");

export function HexBoard({
  scenario,
  units,
  reachable,
  sight,
  onHex,
  onSelect,
}: {
  readonly scenario: Scenario;
  readonly units: readonly BoardUnit[];
  readonly reachable: ReadonlyMap<string, number>;
  readonly sight?: BoardSight;
  readonly onHex: (hex: Hex) => void;
  readonly onSelect: (id: string) => void;
}): ReactNode {
  const width = SIZE * Math.sqrt(3) * (scenario.mapColumns + 0.5);
  const height = SIZE * 1.5 * scenario.mapRows + SIZE;
  const sightFrom = sight === undefined ? undefined : hexToPixel(sight.from, SIZE);
  const sightTo = sight === undefined ? undefined : hexToPixel(sight.to, SIZE);
  const board = useRef<SVGSVGElement>(null);
  const first = scenario.map[0];
  const [cursor, setCursor] = useState(
    first === undefined ? "" : `${String(first.col)},${String(first.row)}`,
  );
  const known = new Set(scenario.map.map((tile) => `${String(tile.col)},${String(tile.row)}`));
  const current = known.has(cursor) ? cursor : first === undefined ? "" : `${String(first.col)},${String(first.row)}`;
  const walk = (event: KeyboardEvent<SVGElement>, tile: Hex): void => {
    const step = STEP[event.key];
    if (step === undefined) return;
    const next = `${String(tile.col + step[0])},${String(tile.row + step[1])}`;
    if (!known.has(next)) return;
    event.preventDefault();
    setCursor(next);
    board.current?.querySelector<SVGElement>(`[data-hex="${next}"]`)?.focus();
  };
  return (
    <div className="tkf-board-wrap">
      <svg
        ref={board}
        className="tkf-board"
        viewBox={`0 0 ${String(width)} ${String(height)}`}
        style={{ minWidth: `${String(Math.round(width * MIN_SCALE))}px` }}
        role="group"
        aria-label={`${scenario.name} battle map. Arrow keys move between hexes.`}
      >
        {scenario.map.map((tile) => {
          const key = `${String(tile.col)},${String(tile.row)}`;
          const centre = hexToPixel(tile, SIZE);
          const points = hexCornersAt(tile, SIZE)
            .map((point) => `${point.x.toFixed(1)},${point.y.toFixed(1)}`)
            .join(" ");
          const terrain = scenarioTerrain(scenario, tile) ?? tile.terrainId;
          return (
            <g key={key}>
              <polygon
                className={
                  reachable.has(key) ? "tkf-hex tkf-hex--reachable" : "tkf-hex"
                }
                points={points}
                fill={TERRAIN_FILL[terrain]}
                stroke="#0b1110"
                strokeWidth={1}
                role="button"
                tabIndex={key === current ? 0 : -1}
                data-hex={key}
                aria-label={`Hex ${hexLabel(tile)}, ${terrain.replace("-", " ")}${reachable.has(key) ? ", in reach" : ""}`}
                onFocus={() => {
                  setCursor(key);
                }}
                onClick={() => {
                  onHex(tile);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onHex(tile);
                    return;
                  }
                  walk(event, tile);
                }}
              />
              <text
                x={centre.x}
                y={centre.y - SIZE * 0.63}
                textAnchor="middle"
                fontSize={SIZE * 0.24}
                fill={TERRAIN_INK[terrain]}
                opacity={0.55}
                pointerEvents="none"
              >
                {hexLabel(tile)}
              </text>
            </g>
          );
        })}
        {sightFrom !== undefined && sightTo !== undefined && sight !== undefined && (
          <line
            className={
              sight.clear ? "tkf-sight tkf-sight--clear" : "tkf-sight tkf-sight--blocked"
            }
            x1={sightFrom.x}
            y1={sightFrom.y}
            x2={sightTo.x}
            y2={sightTo.y}
            stroke={sight.clear ? "#9fd6e4" : "#e0736a"}
            strokeWidth={2}
            strokeDasharray={sight.clear ? "7 5" : "3 4"}
            opacity={0.85}
            pointerEvents="none"
            aria-hidden="true"
          />
        )}
        {units.map((unit) => {
          if (unit.position === undefined) return null;
          const centre = hexToPixel(unit.position, SIZE);
          const destroyed = unit.track.criticals.destroyed;
          const heading = unit.track.heading;
          const angle =
            heading === undefined ? undefined : (headingAngle(heading) * Math.PI) / 180;
          const altitude = unit.track.altitude ?? 0;
          return (
            <g
              key={unit.id}
              className={`tkf-token tkf-token--${unit.side}${unit.selected ? " tkf-token--selected" : ""}${destroyed ? " tkf-token--destroyed" : ""}`}
            >
            <g
              className="tkf-token__hit"
              role="button"
              tabIndex={0}
              aria-label={`${unit.name}, ${unit.side}${destroyed ? ", destroyed" : ""}${heading === undefined ? "" : `, facing ${headingLabel(heading)}`}${altitude > 0 ? `, altitude band ${String(altitude)}` : ""}`}
              onClick={(event) => {
                event.stopPropagation();
                onSelect(unit.id);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onSelect(unit.id);
                }
              }}
            >
              <circle className="tkf-token__reach" cx={centre.x} cy={centre.y} r={SIZE * 0.86} />
              <rect
                className="tkf-token__chit"
                x={centre.x - SIZE * 0.4}
                y={centre.y - SIZE * 0.4}
                width={SIZE * 0.8}
                height={SIZE * 0.8}
                rx={SIZE * 0.12}
                transform={unit.side === "red" ? `rotate(45 ${String(centre.x)} ${String(centre.y)})` : undefined}
              />
              {unit.unitClass !== undefined && (
                <path
                  className="tkf-token__glyph"
                  d={GLYPHS[unit.unitClass]}
                  transform={`translate(${String(centre.x)} ${String(centre.y - SIZE * 0.08)}) scale(${String(SIZE / 34)})`}
                  pointerEvents="none"
                />
              )}
              {destroyed && (
                <path
                  className="tkf-token__wreck"
                  d={`M${String(centre.x - SIZE * 0.3)} ${String(centre.y - SIZE * 0.3)} l${String(SIZE * 0.6)} ${String(SIZE * 0.6)} m0 ${String(-SIZE * 0.6)} l${String(-SIZE * 0.6)} ${String(SIZE * 0.6)}`}
                  pointerEvents="none"
                />
              )}
            </g>
              <text
                x={centre.x}
                y={unit.unitClass === undefined ? centre.y + SIZE * 0.12 : centre.y + SIZE * 0.36}
                textAnchor="middle"
                fontSize={unit.unitClass === undefined ? SIZE * 0.34 : SIZE * 0.2}
                fontWeight={700}
                pointerEvents="none"
                aria-hidden="true"
              >
                {initials(unit.name)}
              </text>
              {angle !== undefined && (
                <line
                  x1={centre.x}
                  y1={centre.y}
                  x2={centre.x + Math.cos(angle) * SIZE * 0.6}
                  y2={centre.y + Math.sin(angle) * SIZE * 0.6}
                  stroke="#f6f0d8"
                  strokeWidth={2}
                  strokeLinecap="round"
                  opacity={0.85}
                  pointerEvents="none"
                />
              )}
              {altitude > 0 && (
                <text
                  className="tkf-token__altitude"
                  x={centre.x + SIZE * 0.46}
                  y={centre.y - SIZE * 0.34}
                  textAnchor="middle"
                  fontSize={SIZE * 0.28}
                  fontWeight={700}
                  pointerEvents="none"
                >
                  B{String(altitude)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <p className="tkf-hint">
        {scenario.mapColumns} × {scenario.mapRows} hexes · 1 hex ={" "}
        {scenario.hexKm} km. Click a unit, then a highlighted hex to move it; on a keyboard, Tab to
        the map, walk it with the arrow keys and press Enter. The
        white tick is the unit&apos;s heading; the dashed line is the current
        sight line, red where something blocks it.
      </p>
    </div>
  );
}
