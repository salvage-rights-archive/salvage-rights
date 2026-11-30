// A small SVG battle board. The rules decide what is reachable; this component only draws the map, the units
// and the highlight. Every hex is keyboard-focusable, so the board can be moved on without a mouse.
import type { ReactNode } from "react";
import type { Scenario } from "../data/scenarios";
import { scenarioTerrain } from "../data/scenarios";
import type { TerrainId } from "../data/terrain";
import type { Side } from "../rules/types";
import {
  hexCornersAt,
  hexLabel,
  hexToPixel,
  type Hex,
} from "../rules/hex";
import type { PlayUnit } from "../data/counters";

export interface BoardUnit {
  readonly id: string;
  readonly name: string;
  readonly side: Side;
  readonly position?: Hex;
  readonly track: PlayUnit;
  readonly selected: boolean;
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
  onHex,
  onSelect,
}: {
  readonly scenario: Scenario;
  readonly units: readonly BoardUnit[];
  readonly reachable: ReadonlyMap<string, number>;
  readonly onHex: (hex: Hex) => void;
  readonly onSelect: (id: string) => void;
}): ReactNode {
  const width = SIZE * Math.sqrt(3) * (scenario.mapColumns + 0.5);
  const height = SIZE * 1.5 * scenario.mapRows + SIZE;
  return (
    <div className="tkf-board-wrap">
      <svg
        className="tkf-board"
        viewBox={`0 0 ${String(width)} ${String(height)}`}
        role="group"
        aria-label={`${scenario.name} battle map`}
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
                tabIndex={0}
                aria-label={`Hex ${hexLabel(tile)}, ${terrain.replace("-", " ")}`}
                onClick={() => {
                  onHex(tile);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onHex(tile);
                  }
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
        {units.map((unit) => {
          if (unit.position === undefined) return null;
          const centre = hexToPixel(unit.position, SIZE);
          const destroyed = unit.track.criticals.destroyed;
          return (
            <g
              key={unit.id}
              className={`tkf-token tkf-token--${unit.side}${unit.selected ? " tkf-token--selected" : ""}${destroyed ? " tkf-token--destroyed" : ""}`}
              role="button"
              tabIndex={0}
              aria-label={`${unit.name}, ${unit.side}${destroyed ? ", destroyed" : ""}`}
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
              <circle cx={centre.x} cy={centre.y} r={SIZE * 0.42} />
              <text
                x={centre.x}
                y={centre.y + SIZE * 0.12}
                textAnchor="middle"
                fontSize={SIZE * 0.34}
                fontWeight={700}
                pointerEvents="none"
              >
                {initials(unit.name)}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="tkf-hint">
        {scenario.mapColumns} × {scenario.mapRows} hexes · 1 hex ={" "}
        {scenario.hexKm} km. Click a unit, then a highlighted hex to move it.
      </p>
    </div>
  );
}
