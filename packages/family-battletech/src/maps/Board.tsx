import type { JSX, KeyboardEvent as ReactKeyboardEvent } from "react";
import { DEPLOY_FILL, TERRAIN, boardSize, centreOf, cornersOf, hexAt, neighbours, type HexCoord, type MapFile, type MapHex } from "./format";
import { facingAngle, facingLabel, unitAt, unitLabel, weightRank, type BoardUnit } from "./units";

/**
 * The board: a map drawn as one SVG of flat-topped hexes. It is a drawing and nothing else — no storage, no timers,
 * no network — so a page may show the same map twice, or show a map beside a battle log.
 *
 * Each hex is filled with its ground's colour, carries a small mark for the ground (trees, water lines, a building
 * outline), shows its level when it stands above the map's level, is shaded darker the higher it stands with a contour line where the ground drops, and is tinted when a side deploys there. A
 * pickable hex is a button, so the board works from a keyboard as well as a finger.
 *
 * A unit on the board is drawn as its kind: a 'Mech is a hexagonal base sized by its weight class with a small mark for
 * a quad, a tripod or a LAM; a vehicle is a hull, a VTOL is a rotor disc, artillery is a hull with a barrel, and infantry
 * is a small square. Every token carries an arrow out of the side it faces and the number the list under the board gives
 * it, and the tokens are drawn last, so they sit over the ground.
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
    // The ground away from a temperate field: airless rock, a city's height, a sea floor, a canyon wall and a cave.
    case "crater":
      return (
        <g stroke={INK} strokeWidth={s * 0.06} fill="none" opacity={0.75}>
          <ellipse cx={x} cy={y} rx={s * 0.42} ry={s * 0.3} />
          <ellipse cx={x} cy={y} rx={s * 0.2} ry={s * 0.13} />
        </g>
      );
    case "cliff":
      return (
        <g stroke={INK} strokeWidth={s * 0.07} fill="none" opacity={0.8}>
          <path d={`M ${String(x - s * 0.45)} ${String(y + s * 0.3)} l ${String(s * 0.3)} ${String(-s * 0.6)}`} />
          <path d={`M ${String(x - s * 0.05)} ${String(y + s * 0.35)} l ${String(s * 0.3)} ${String(-s * 0.6)}`} />
          <path d={`M ${String(x + s * 0.3)} ${String(y + s * 0.35)} l ${String(s * 0.6)} ${String(-s * 0.3)}`} />
        </g>
      );
    case "cave":
      return (
        <g stroke={INK} strokeWidth={s * 0.07} fill="none" opacity={0.85}>
          <path d={`M ${String(x - s * 0.34)} ${String(y + s * 0.3)} q ${String(s * 0.34)} ${String(-s * 0.75)} ${String(s * 0.68)} 0`} />
          <path d={`M ${String(x - s * 0.18)} ${String(y + s * 0.3)} q ${String(s * 0.18)} ${String(-s * 0.42)} ${String(s * 0.36)} 0`} />
        </g>
      );
    case "seafloor":
      return (
        <g fill={INK} opacity={0.55}>
          <circle cx={x - s * 0.3} cy={y - s * 0.12} r={s * 0.06} />
          <circle cx={x + s * 0.05} cy={y + s * 0.08} r={s * 0.05} />
          <circle cx={x + s * 0.32} cy={y - s * 0.18} r={s * 0.055} />
          <circle cx={x - s * 0.02} cy={y - s * 0.32} r={s * 0.045} />
        </g>
      );
    case "reef":
      return (
        <g stroke={INK} strokeWidth={s * 0.06} fill="none" opacity={0.75}>
          <path d={`M ${String(x - s * 0.25)} ${String(y + s * 0.3)} l 0 ${String(-s * 0.45)} m ${String(-s * 0.14)} ${String(s * 0.18)} l ${String(s * 0.14)} ${String(-s * 0.18)} l ${String(s * 0.14)} ${String(s * 0.18)}`} />
          <path d={`M ${String(x + s * 0.2)} ${String(y + s * 0.3)} l 0 ${String(-s * 0.35)} m ${String(-s * 0.11)} ${String(s * 0.14)} l ${String(s * 0.11)} ${String(-s * 0.14)} l ${String(s * 0.11)} ${String(s * 0.14)}`} />
        </g>
      );
    default:
      return null;
  }
}

/** The brown of a hill's shading and its contour lines. */
const HILL = "#5b3a17";

/** How dark a hill's shading is: a little more each level, never hiding the ground's colour. */
const hillShade = (elevation: number): number => Math.min(0.08 * elevation, 0.48);

/**
 * The sides of a hex where the ground drops to a lower neighbour, as line ends, so a hill reads by its contours as a
 * printed map's does. Building hexes take no contours: their elevation is the roof's.
 */
function contourSides(map: MapFile, column: number, row: number, size: number): { x1: number; y1: number; x2: number; y2: number }[] {
  const hex = hexAt(map, column, row);
  if (hex === null || hex.elevation === 0 || hex.terrain === "building") return [];
  const middle = centreOf(column, row, size);
  const corners = cornersOf(column, row, size);
  const near = neighbours(map, column, row).map((place) => ({ place, at: centreOf(place.column, place.row, size) }));
  const out: { x1: number; y1: number; x2: number; y2: number }[] = [];
  corners.forEach((a, index) => {
    const b = corners[(index + 1) % corners.length] ?? a;
    const across = { x: a.x + b.x - middle.x, y: a.y + b.y - middle.y };
    const other = near.find((one) => Math.hypot(one.at.x - across.x, one.at.y - across.y) < size * 0.5);
    if (other === undefined) return;
    const next = hexAt(map, other.place.column, other.place.row);
    if (next === null || next.terrain === "building" || next.elevation >= hex.elevation) return;
    out.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y });
  });
  return out;
}

/** What a screen reader hears for one hex, and for the unit that stands there. */
export function hexLabel(column: number, row: number, hex: MapHex, unit?: BoardUnit): string {
  const ground = TERRAIN[hex.terrain].label;
  const height = hex.elevation === 0 ? "" : hex.terrain === "building" ? `, ${String(hex.elevation)} levels high` : `, level ${String(hex.elevation)}`;
  const note = hex.note === undefined ? "" : `, ${hex.note}`;
  const held = unit === undefined ? "" : `, holds ${unit.name} facing ${facingLabel(unit.facing)}`;
  return `Column ${String(column)}, row ${String(row)}: ${ground}${height}${note}${held}`;
}

/** The six corners of a small hexagon token, point up. */
function tokenHex(x: number, y: number, radius: number): string {
  return Array.from({ length: 6 }, (_, corner) => {
    const angle = (Math.PI / 3) * corner - Math.PI / 6;
    return `${(x + radius * Math.cos(angle)).toFixed(2)},${(y + radius * Math.sin(angle)).toFixed(2)}`;
  }).join(" ");
}

/** The pale mark that says how a 'Mech walks: one pair of legs, two, three, or a LAM's wings. */
function BodyMark({ unit, x, y, size }: { unit: BoardUnit; x: number; y: number; size: number }): JSX.Element | null {
  const s = size;
  const stroke = { stroke: UNIT_INK, strokeWidth: s * 0.09, fill: "none", strokeLinecap: "round" as const };
  switch (unit.body) {
    case "quad":
      return (
        <g {...stroke}>
          <path d={`M ${String(x - s * 0.22)} ${String(y + s * 0.2)} l 0 ${String(s * 0.16)}`} />
          <path d={`M ${String(x - s * 0.08)} ${String(y + s * 0.2)} l 0 ${String(s * 0.16)}`} />
          <path d={`M ${String(x + s * 0.08)} ${String(y + s * 0.2)} l 0 ${String(s * 0.16)}`} />
          <path d={`M ${String(x + s * 0.22)} ${String(y + s * 0.2)} l 0 ${String(s * 0.16)}`} />
        </g>
      );
    case "hexapod":
      return (
        <g {...stroke}>
          {[-0.25, -0.15, -0.05, 0.05, 0.15, 0.25].map((dx) => (
            <path key={dx} d={`M ${String(x + s * dx)} ${String(y + s * 0.2)} l 0 ${String(s * 0.16)}`} />
          ))}
        </g>
      );
    case "tripod":
      return (
        <g {...stroke}>
          <path d={`M ${String(x)} ${String(y + s * 0.14)} l ${String(-s * 0.16)} ${String(s * 0.2)}`} />
          <path d={`M ${String(x)} ${String(y + s * 0.14)} l 0 ${String(s * 0.26)}`} />
          <path d={`M ${String(x)} ${String(y + s * 0.14)} l ${String(s * 0.16)} ${String(s * 0.2)}`} />
        </g>
      );
    case "lam":
      return (
        <g {...stroke}>
          <path d={`M ${String(x - s * 0.24)} ${String(y + s * 0.3)} l ${String(s * 0.24)} ${String(-s * 0.2)} l ${String(s * 0.24)} ${String(s * 0.2)}`} />
        </g>
      );
    default:
      return null;
  }
}

/**
 * One unit's token. The shape says what the unit is, a 'Mech's token grows with its weight class, and every token has an
 * arrow out of the side it faces and the number the list under the board gives it.
 */
function UnitToken({ unit, number, sideName, size }: { unit: BoardUnit; number: number; sideName: string; size: number }): JSX.Element {
  const { x, y } = centreOf(unit.column, unit.row, size);
  const fill = UNIT_FILL[unit.side];
  const edge = { fill, stroke: INK, strokeWidth: size * 0.09 };
  const rank = weightRank(unit.weight);
  const radius = size * (0.34 + 0.06 * rank);
  const angle = (Math.PI / 180) * facingAngle(unit.facing);
  const reach = size * 0.95;
  const tip = { x: x + Math.cos(angle) * reach, y: y + Math.sin(angle) * reach };
  const back = { x: x + Math.cos(angle) * size * 0.3, y: y + Math.sin(angle) * size * 0.3 };
  const wing = { x: Math.cos(angle + Math.PI / 2) * size * 0.22, y: Math.sin(angle + Math.PI / 2) * size * 0.22 };
  const arrow = [
    `${tip.x.toFixed(2)},${tip.y.toFixed(2)}`,
    `${(back.x + wing.x).toFixed(2)},${(back.y + wing.y).toFixed(2)}`,
    `${(back.x - wing.x).toFixed(2)},${(back.y - wing.y).toFixed(2)}`,
  ].join(" ");

  const hull = (): JSX.Element => {
    switch (unit.role) {
      case "vehicle":
      case "artillery": {
        const width = size * (0.9 + 0.14 * rank);
        const height = width * 0.66;
        return (
          <g>
            <rect x={x - width / 2} y={y - height / 2} width={width} height={height} rx={size * 0.12} {...edge} />
            {unit.role === "artillery" && (
              // The barrel lies inside the hull, so the arrow alone points out of the hex.
              <path
                d={`M ${String(x)} ${String(y)} L ${String(x + Math.cos(angle) * size * 0.52)} ${String(y + Math.sin(angle) * size * 0.52)}`}
                stroke={UNIT_INK}
                strokeWidth={size * 0.16}
                strokeLinecap="round"
              />
            )}
          </g>
        );
      }
      case "vtol":
        return (
          <g>
            {/* The rotors are drawn first, so the disc covers their middle and the number stays readable. */}
            <g stroke={UNIT_INK} strokeWidth={size * 0.1} strokeLinecap="round" opacity={0.9}>
              <path d={`M ${String(x - size * 0.62)} ${String(y - size * 0.62)} L ${String(x + size * 0.62)} ${String(y + size * 0.62)}`} />
              <path d={`M ${String(x + size * 0.62)} ${String(y - size * 0.62)} L ${String(x - size * 0.62)} ${String(y + size * 0.62)}`} />
            </g>
            <circle cx={x} cy={y} r={radius} {...edge} />
          </g>
        );
      case "infantry": {
        const side = size * 0.62;
        return <rect x={x - side / 2} y={y - side / 2} width={side} height={side} rx={size * 0.06} {...edge} />;
      }
      default:
        return (
          <g>
            <polygon points={tokenHex(x, y, radius)} {...edge} />
            {unit.weight === "assault" && (
              <polygon points={tokenHex(x, y, radius + size * 0.1)} fill="none" stroke={INK} strokeWidth={size * 0.06} />
            )}
            <BodyMark unit={unit} x={x} y={y} size={size} />
            {unit.extTurret !== undefined && unit.turretRaised === true && (
              // A raised extendable turret: a mast with a pod on top, above the token.
              <g data-turret="raised" stroke={INK} strokeWidth={size * 0.07} fill={UNIT_INK}>
                <path d={`M ${String(x)} ${String(y - radius)} l 0 ${String(-size * 0.3)}`} />
                <rect x={x - size * 0.14} y={y - radius - size * 0.44} width={size * 0.28} height={size * 0.16} />
              </g>
            )}
          </g>
        );
    }
  };

  const label = unitLabel(unit, sideName);
  return (
    <g
      data-unit={`${String(unit.column)},${String(unit.row)}`}
      data-facing={facingLabel(unit.facing)}
      data-side={sideName}
      data-role={unit.role}
      data-weight={unit.weight ?? "none"}
      data-body={unit.body ?? "none"}
      aria-label={label}
      // The token sits over its hex. A click belongs to the hex under it, so the page can read the ground and pick the
      // unit on it; the token itself takes no pointer.
      style={{ pointerEvents: "none" }}
    >
      <title>{label}</title>
      {hull()}
      {/* The arrow is pale, so it reads against the token and against the ground beyond it. */}
      <polygon points={arrow} fill={UNIT_INK} stroke={INK} strokeWidth={size * 0.07} />
      <text x={x} y={y + size * 0.16} textAnchor="middle" fontSize={size * 0.4} fontWeight="bold" fill={UNIT_INK} style={{ pointerEvents: "none" }}>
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
          {hex.elevation > 0 && hex.terrain !== "building" && <polygon data-hill={hex.elevation} points={corners} fill={HILL} fillOpacity={hillShade(hex.elevation)} stroke="none" />}
          {deployTint !== undefined && <polygon points={corners} fill={deployTint} stroke={deployEdge} strokeWidth={2} />}
          <GroundMark kind={hex.terrain} x={middle.x} y={middle.y} size={size} />
          {contourSides(map, column, row, size).map((side, index) => (
            <line key={index} data-contour="" {...side} stroke={HILL} strokeWidth={size * 0.09} strokeLinecap="round" style={{ pointerEvents: "none" }} />
          ))}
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
