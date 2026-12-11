import type { JSX, KeyboardEvent as ReactKeyboardEvent } from "react";
import { DEPLOY_FILL, TERRAIN, boardSize, centreOf, cornersOf, hexAt, type HexCoord, type MapFile, type MapHex } from "./format";
import { facingAngle, facingLabel, unitAt, unitLabel, type BoardUnit } from "./units";

/**
 * The board: a map drawn as one SVG of flat-topped hexes. It is a drawing and nothing else — no storage, no timers,
 * no network — so a page may show the same map twice, or show a map beside a battle log.
 *
 * Each hex is filled with its ground's colour, carries a small mark for the ground (trees, water lines, a building
 * outline), shows its elevation when it stands above the map's level, and is tinted when a side deploys there. A
 * pickable hex is a button, so the board works from a keyboard as well as a finger.
 *
 * A unit on the board is a token in its side's colour, with an arrow that points out of the hex side it faces and the
 * number the list under the board gives it. The tokens are drawn last, so they sit over the ground.
 */

export interface BoardProps {
  map: MapFile;
  /** The units on the board, in the order the page lists them. */
  units?: readonly BoardUnit[];
  /** The hexes to outline, such as a path or a chosen hex. */
  highlight?: HexCoord[];
  /** Called with the hex that was picked. Without it the board is a picture, not a control. */
  onPick?: (hex: { column: number; row: number; hex: MapHex }) => void;
  /** A hex's radius in drawing units. */
  size?: number;
}

const INK = "#4a443c";
const HIGHLIGHT = "#b8860b";
const DEPLOY_EDGE = ["#b23a26", "#2e58a4"] as const;
/** The token of a unit in each side's colour, and the pale ink that numbers it. */
const UNIT_FILL = ["#c8503a", "#3d6fbf"] as const;
const UNIT_INK = "#fdfbf3";

const key = (column: number, row: number): string => `${String(column)},${String(row)}`;

/** The small strokes that make a kind of ground readable by its shape as well as its colour. */
function GroundMark({ kind, x, y, size }: { kind: MapHex["terrain"]; x: number; y: number; size: number }): JSX.Element | null {
  const s = size;
  switch (kind) {
    case "woods":
      return (
        <g stroke={INK} strokeWidth={s * 0.05} fill="none">
          <path d={`M ${String(x - s * 0.5)} ${String(y + s * 0.25)} l ${String(s * 0.25)} ${String(-s * 0.5)} l ${String(s * 0.25)} ${String(s * 0.5)}`} />
          <path d={`M ${String(x - s * 0.1)} ${String(y + s * 0.45)} l ${String(s * 0.22)} ${String(-s * 0.6)} l ${String(s * 0.22)} ${String(s * 0.6)}`} />
        </g>
      );
    case "water":
    case "depth-1":
    case "depth-2":
      return (
        <g stroke="#f2f7fa" strokeWidth={s * 0.06} fill="none" opacity={0.8}>
          <path d={`M ${String(x - s * 0.45)} ${String(y)} q ${String(s * 0.22)} ${String(-s * 0.2)} ${String(s * 0.45)} 0 q ${String(s * 0.22)} ${String(s * 0.2)} ${String(s * 0.45)} 0`} />
          <path d={`M ${String(x - s * 0.45)} ${String(y + s * 0.3)} q ${String(s * 0.22)} ${String(-s * 0.2)} ${String(s * 0.45)} 0 q ${String(s * 0.22)} ${String(s * 0.2)} ${String(s * 0.45)} 0`} />
        </g>
      );
    case "building":
      return (
        <g stroke={INK} strokeWidth={s * 0.06} fill="none">
          <rect x={x - s * 0.4} y={y - s * 0.35} width={s * 0.8} height={s * 0.7} />
          <path d={`M ${String(x - s * 0.4)} ${String(y - s * 0.35)} l ${String(s * 0.8)} ${String(s * 0.7)}`} />
        </g>
      );
    case "rough":
      return (
        <g stroke={INK} strokeWidth={s * 0.06} fill="none">
          <path d={`M ${String(x - s * 0.35)} ${String(y + s * 0.25)} l ${String(s * 0.3)} ${String(-s * 0.45)}`} />
          <path d={`M ${String(x - s * 0.02)} ${String(y + s * 0.3)} l ${String(s * 0.3)} ${String(-s * 0.5)}`} />
        </g>
      );
    case "rubble":
      return (
        <g fill={INK} opacity={0.7}>
          <circle cx={x - s * 0.25} cy={y - s * 0.1} r={s * 0.07} />
          <circle cx={x + s * 0.2} cy={y + s * 0.05} r={s * 0.06} />
          <circle cx={x + s * 0.02} cy={y + s * 0.3} r={s * 0.05} />
        </g>
      );
    case "road":
    case "bridge":
    case "pavement":
      return (
        <g stroke={INK} strokeWidth={s * 0.07} fill="none" opacity={0.55}>
          <path d={`M ${String(x - s * 0.75)} ${String(y)} L ${String(x + s * 0.75)} ${String(y)}`} />
        </g>
      );
    default:
      return null;
  }
}

/** What a screen reader hears for one hex, and for the unit that stands there. */
export function hexLabel(column: number, row: number, hex: MapHex, unit?: BoardUnit): string {
  const ground = TERRAIN[hex.terrain].label;
  const height = hex.elevation === 0 ? "" : `, elevation ${String(hex.elevation)}`;
  const note = hex.note === undefined ? "" : `, ${hex.note}`;
  const held = unit === undefined ? "" : `, holds ${unit.name} facing ${facingLabel(unit.facing)}`;
  return `Column ${String(column)}, row ${String(row)}: ${ground}${height}${note}${held}`;
}

/** One unit's token: a disc in its side's colour, an arrow out of the side it faces, and the number the list gives it. */
function UnitToken({ unit, number, sideName, size }: { unit: BoardUnit; number: number; sideName: string; size: number }): JSX.Element {
  const { x, y } = centreOf(unit.column, unit.row, size);
  const angle = (Math.PI / 180) * facingAngle(unit.facing);
  const tip = { x: x + Math.cos(angle) * size * 0.98, y: y + Math.sin(angle) * size * 0.98 };
  const back = { x: x + Math.cos(angle) * size * 0.34, y: y + Math.sin(angle) * size * 0.34 };
  const wing = { x: Math.cos(angle + Math.PI / 2) * size * 0.26, y: Math.sin(angle + Math.PI / 2) * size * 0.26 };
  const arrow = [
    `${tip.x.toFixed(2)},${tip.y.toFixed(2)}`,
    `${(back.x + wing.x).toFixed(2)},${(back.y + wing.y).toFixed(2)}`,
    `${(back.x - wing.x).toFixed(2)},${(back.y - wing.y).toFixed(2)}`,
  ].join(" ");
  const label = unitLabel(unit, sideName);
  return (
    <g data-unit={`${String(unit.column)},${String(unit.row)}`} data-facing={facingLabel(unit.facing)} data-side={sideName} aria-label={label}>
      <title>{label}</title>
      <circle cx={x} cy={y} r={size * 0.5} fill={UNIT_FILL[unit.side]} stroke={INK} strokeWidth={size * 0.08} />
      {/* The arrow is pale, so it reads against the token and against the ground beyond it. */}
      <polygon points={arrow} fill={UNIT_INK} stroke={INK} strokeWidth={size * 0.07} />
      <text x={x} y={y + size * 0.16} textAnchor="middle" fontSize={size * 0.42} fontWeight="bold" fill={UNIT_INK} style={{ pointerEvents: "none" }}>
        {String(number)}
      </text>
    </g>
  );
}

export function Board({ map, units = [], highlight = [], onPick, size = 24 }: BoardProps): JSX.Element {
  const { width, height } = boardSize(map, size);
  const outlines = new Set(highlight.map((place) => key(place.column, place.row)));
  const sideName = (side: number): string => map.deploy[side]?.name ?? `Side ${String(side + 1)}`;
  const deployAt = new Map<string, number>();
  map.deploy.forEach((zone, side) => {
    zone.hexes.forEach((place) => deployAt.set(key(place.column, place.row), side));
  });

  const hexes: JSX.Element[] = [];
  for (let row = 1; row <= map.rows; row += 1) {
    for (let column = 1; column <= map.columns; column += 1) {
      const hex = map.hexes[(row - 1) * map.columns + (column - 1)];
      if (hex === undefined) continue;
      const middle = centreOf(column, row, size);
      const corners = cornersOf(column, row, size)
        .map((point) => `${point.x.toFixed(2)},${point.y.toFixed(2)}`)
        .join(" ");
      const sides = deployAt.get(key(column, row));
      const deployTint = sides === undefined ? undefined : DEPLOY_FILL[sides] ?? DEPLOY_FILL[0];
      const deployEdge = sides === undefined ? undefined : DEPLOY_EDGE[sides] ?? DEPLOY_EDGE[0];
      const label = hexLabel(column, row, hex, unitAt(units, column, row));
      const pick: JSX.IntrinsicElements["g"] = onPick === undefined ? {} : {
        role: "button",
        tabIndex: 0,
        "aria-label": label,
        onClick: (): void => { onPick({ column, row, hex }); },
        onKeyDown: (event: ReactKeyboardEvent<SVGGElement>): void => {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          onPick({ column, row, hex });
        },
      };
      hexes.push(
        <g key={key(column, row)} data-hex={key(column, row)} data-ground={hex.terrain} {...pick} style={onPick === undefined ? undefined : { cursor: "pointer" }}>
          <title>{label}</title>
          <polygon points={corners} fill={TERRAIN[hex.terrain].fill} stroke={INK} strokeWidth={1} />
          {deployTint !== undefined && <polygon points={corners} fill={deployTint} stroke={deployEdge} strokeWidth={2} />}
          <GroundMark kind={hex.terrain} x={middle.x} y={middle.y} size={size} />
          {hex.elevation > 0 && (
            <text
              x={middle.x}
              y={middle.y + size * 0.62}
              textAnchor="middle"
              fontSize={size * 0.42}
              fontWeight="bold"
              fill={INK}
              style={{ pointerEvents: "none" }}
            >
              {String(hex.elevation)}
            </text>
          )}
          {outlines.has(key(column, row)) && <polygon points={corners} fill="none" stroke={HIGHLIGHT} strokeWidth={size * 0.16} />}
        </g>,
      );
    }
  }

  const tokens = units.map((unit, index) =>
    hexAt(map, unit.column, unit.row) === null ? null : (
      <UnitToken key={`${String(unit.column)},${String(unit.row)}`} unit={unit} number={index + 1} sideName={sideName(unit.side)} size={size} />
    ),
  );

  const description = `Map of ${map.name}: ${String(map.columns)} columns by ${String(map.rows)} rows.`;
  return (
    <svg
      className="bt-board"
      viewBox={`0 0 ${String(width.toFixed(2))} ${String(height.toFixed(2))}`}
      width="100%"
      role={onPick === undefined ? "img" : "group"}
      aria-label={description}
      preserveAspectRatio="xMidYMin meet"
    >
      {onPick === undefined ? <title>{description}</title> : null}
      {hexes}
      {tokens}
    </svg>
  );
}
