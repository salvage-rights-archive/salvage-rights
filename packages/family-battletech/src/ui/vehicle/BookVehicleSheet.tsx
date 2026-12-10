// The vehicle, VTOL and naval record sheets as the BattleTech Manual (1987, PDF pages 91-92) and the BattleTech Compendium (1990, PDF pages 142-143) print
// them: the ruled data block (unit type, movement type with cruise and flank speed, tonnage, engine, control tonnage, lift equipment, power amplifier,
// heat sinks, internal structure, turret, the armor lines), the driving and gunnery skills, the weapons column (the VTOL and naval sheets carry a Turn
// and an Elevation or Depth track beside it) and the armor diagram. Our own drawing, 1700 by 2200 units like the other Classic sheets; each armor point is a
// circle in its area, the way the books' diagrams are circles to cross off. The sheet is paper: white, black ink. Pure: it reads nothing but its props.
// The caller (VehicleSheet) keeps the sheet text and the page around it: this is only the drawing.
import { ENGINE_TYPES } from "../../data/chassis";
import type { VehicleFormData, VehicleSheetKind } from "../../data/book-forms";
import type { Catalog } from "../../rules/catalog";
import { amplifierTons, armorLocations, controlTons, engineRating, engineWeight, liftTons, motiveRowOf, playMovement, structurePoints, turretTons } from "../../rules/vehicle/vehicle";
import type { VehicleRecord } from "../../rules/vehicle/vehicle";
import { own } from "../../rules/walk";
import { TRADEMARK_LINE } from "../sheet/RecordSheet";
import { INK, squeeze, wrap } from "../sheet/text";

const W = 1700;
const H = 2200;
const TOP = 270;
const ROW = 104;
const COL = { x: 60, w: 580 };
const SIDE = { x: 640, w: 470 };
const DIAGRAM = { x: 1135, y: 270, w: 520, h: ROW * 13 };

/** The figures the book's data block holds, as text, worked out from the record. A figure the unit has no use for reads "none". */
export interface BookVehicleFields {
  unitType: string;
  movementType: string;
  cruise: string;
  flank: string;
  tonnage: string;
  engineRating: string;
  engineTons: string;
  /** Which of the two engine boxes is ticked: the fusion engine's or the internal combustion engine's. */
  engine: "fusion" | "ice" | "other";
  control: string;
  lift: string;
  amplifier: string;
  heatSinks: string;
  structure: string;
  turret: string;
  armorTons: string;
  armorPoints: string;
  front: string;
  left: string;
  right: string;
  back: string;
  turretArmor: string;
}

const tons = (n: number | null): string => (n === null ? "not worked out" : n === 0 ? "none" : `${String(n)} t`);

/** The data block of the sheet, from the record. */
export function bookVehicleFields(record: VehicleRecord, catalog: Catalog, name: string): BookVehicleFields {
  const motive = motiveRowOf(record);
  const move = playMovement(record);
  const rating = engineRating(record);
  const points = record.armor.points;
  const at = (code: string): number => points[code] ?? 0;
  const total = armorLocations(record).reduce((sum, code) => sum + at(code), 0);
  const engineName = own(ENGINE_TYPES.types, record.engine.type) ? (ENGINE_TYPES.types[record.engine.type]?.name ?? "") : "";
  return {
    unitType: name,
    movementType: motive?.label ?? record.motive,
    cruise: String(move.cruise),
    flank: String(move.flank),
    tonnage: String(record.tons),
    engineRating: rating === null ? "-" : String(rating),
    engineTons: tons(engineWeight(record)),
    engine: /internal combustion/i.test(engineName) ? "ice" : /fusion/i.test(engineName) ? "fusion" : "other",
    control: tons(controlTons(record)),
    lift: tons(liftTons(record)),
    amplifier: tons(amplifierTons(record, catalog)),
    heatSinks: String(Math.max(0, record.heatSinks.count)),
    structure: `${String(structurePoints(record))} each location`,
    turret: record.turret && record.motive !== "vtol" ? tons(turretTons(record, catalog)) : "none",
    armorTons: String(record.armor.tons),
    armorPoints: String(total),
    front: String(at("f")),
    left: String(at("l")),
    right: String(at("r")),
    back: String(at("b")),
    turretArmor: record.turret && record.motive !== "vtol" ? String(at("t")) : "none",
  };
}

/** The lines of the weapons column: each weapon with its location, then the ammunition bins. */
export function weaponLines(rows: readonly { qty: string; name: string; location: string }[], ammo: readonly string[]): string[] {
  return [...rows.map((row) => `${row.qty} ${row.name}, ${row.location}`), ...ammo.map((line) => `Ammo: ${line}`)];
}

/** Circles in a rectangle, one for each point: a grid as square as the room allows, never overlapping, the cell no larger than 24 units. */
export function pipGrid(count: number, w: number, h: number): { r: number; at: [number, number][] } {
  if (count <= 0) return { r: 0, at: [] };
  let cell = Math.min(24, Math.floor(Math.sqrt((w * h) / count)));
  // Shrink until the rows fit; a very large count still draws every point.
  for (; cell > 2; cell -= 1) {
    const cols = Math.max(1, Math.floor(w / cell));
    if (Math.ceil(count / cols) * cell <= h) break;
  }
  const cols = Math.max(1, Math.floor(w / cell));
  const rows = Math.ceil(count / cols);
  const left = (w - Math.min(count, cols) * cell) / 2;
  const top = (h - rows * cell) / 2;
  return { r: Math.max(1, cell * 0.4), at: Array.from({ length: count }, (_, i): [number, number] => [left + (i % cols) * cell + cell / 2, top + Math.floor(i / cols) * cell + cell / 2]) };
}

interface Area {
  key: "front" | "left" | "right" | "rear" | "turret" | "rotor";
  /** Position inside the diagram box. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Where the label stands: above, below, or turned along the left or right edge. */
  label: "above" | "below" | "left" | "right" | "inside";
}

const AREAS: Record<VehicleSheetKind, readonly Area[]> = {
  ground: [
    { key: "front", x: 90, y: 60, w: 340, h: 230, label: "above" },
    { key: "left", x: 16, y: 330, w: 120, h: 460, label: "left" },
    { key: "right", x: 380, y: 330, w: 120, h: 460, label: "right" },
    { key: "turret", x: 160, y: 470, w: 200, h: 180, label: "above" },
    { key: "rear", x: 90, y: 860, w: 340, h: 200, label: "below" },
  ],
  vtol: [
    { key: "front", x: 150, y: 60, w: 220, h: 150, label: "above" },
    { key: "left", x: 20, y: 250, w: 90, h: 320, label: "left" },
    { key: "right", x: 410, y: 250, w: 90, h: 320, label: "right" },
    { key: "rotor", x: 20, y: 610, w: 480, h: 80, label: "above" },
    { key: "rear", x: 200, y: 760, w: 120, h: 320, label: "below" },
  ],
  naval: [
    { key: "front", x: 130, y: 60, w: 260, h: 220, label: "above" },
    { key: "left", x: 16, y: 330, w: 120, h: 440, label: "left" },
    { key: "right", x: 380, y: 330, w: 120, h: 440, label: "right" },
    { key: "turret", x: 160, y: 470, w: 200, h: 160, label: "above" },
    { key: "rear", x: 130, y: 830, w: 260, h: 220, label: "below" },
  ],
};

const AREA_POINTS: Record<Area["key"], string> = { front: "f", left: "l", right: "r", rear: "b", turret: "t", rotor: "rot" };

function ArmorAreas({ kind, form, record }: { kind: VehicleSheetKind; form: VehicleFormData; record: VehicleRecord }) {
  const labels = form.areaLabels[kind];
  return (
    <g data-armor-diagram={kind}>
      {AREAS[kind].map((area) => {
        const label = labels[area.key];
        if (label === undefined) return null;
        if (area.key === "turret" && !(record.turret && record.motive !== "vtol")) return null;
        const count = record.armor.points[AREA_POINTS[area.key]] ?? 0;
        const grid = pipGrid(count, area.w - 12, area.h - 12);
        const ax = DIAGRAM.x + area.x;
        const ay = DIAGRAM.y + area.y;
        const cx = ax + area.w / 2;
        const cy = ay + area.h / 2;
        return (
          <g key={area.key} data-area={area.key} data-points={count}>
            <rect x={ax} y={ay} width={area.w} height={area.h} fill="#fff" stroke={INK} strokeWidth={3} />
            {grid.at.map(([px, py], i) => (
              <circle key={i} cx={ax + 6 + px} cy={ay + 6 + py} r={grid.r} fill="none" stroke={INK} strokeWidth={1.5} data-pip="" />
            ))}
            {area.label === "above" && (
              <text x={cx} y={ay - 12} fontSize={26} textAnchor="middle" fill={INK}>{label}</text>
            )}
            {area.label === "below" && (
              <text x={cx} y={ay + area.h + 34} fontSize={26} textAnchor="middle" fill={INK}>{label}</text>
            )}
            {area.label === "left" && (
              <text transform={`translate(${String(ax - 10)} ${String(cy)}) rotate(-90)`} fontSize={26} textAnchor="middle" fill={INK}>{label}</text>
            )}
            {area.label === "right" && (
              <text transform={`translate(${String(ax + area.w + 10)} ${String(cy)}) rotate(90)`} fontSize={26} textAnchor="middle" fill={INK}>{label}</text>
            )}
            <text x={ax + area.w - 6} y={ay + area.h + (area.label === "below" ? -8 : 28)} fontSize={24} fontWeight={700} textAnchor="end" fill={INK} stroke="#fff" strokeWidth={5} paintOrder="stroke">{String(count)}</text>
          </g>
        );
      })}
    </g>
  );
}

/** One ruled cell: a small label at the top left and a value under it. */
function Cell({ x, y, w, h, label, value, bold = false }: { x: number; y: number; w: number; h: number; label?: string; value?: string; bold?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#fff" stroke={INK} strokeWidth={3} />
      {label !== undefined && <text x={x + 10} y={y + 30} fontSize={24} fill={INK} {...squeeze(label, 24, w - 20)}>{label}</text>}
      {value !== undefined && value !== "" && (
        <text x={x + 14} y={y + h - 16} fontSize={32} fontWeight={bold ? 700 : 400} fill={INK} {...squeeze(value, 32, w - 28)}>{value}</text>
      )}
    </g>
  );
}

const rowY = (i: number): number => TOP + i * ROW;

export interface BookVehicleSvgProps {
  record: VehicleRecord;
  catalog: Catalog;
  form: VehicleFormData;
  kind: VehicleSheetKind;
  /** The unit's name, and its OFFICIAL line. */
  name: string;
  mark: string;
  markOfficial: boolean;
  weapons: readonly string[];
  /** Everything the player wrote, and the sheet's own closing lines. */
  notes: readonly string[];
}

export default function BookVehicleSvg({ record, catalog, form, kind, name, mark, markOfficial, weapons, notes }: BookVehicleSvgProps) {
  const f = bookVehicleFields(record, catalog, name);
  const tall = kind === "ground";
  const rows = form.rows[kind];
  const lines = weapons.slice(0, rows);
  const more = weapons.length - lines.length;
  const track = kind === "ground" ? undefined : form.tracks[kind];
  const sideX = SIDE.x;
  // The weapons column starts at row 4 on the vehicle sheet (after the header row 3) and at row 3 on the other two (the header sits level with the tonnage).
  const firstRow = tall ? 4 : 3;
  const headerRow = tall ? 3 : 2;
  const titleSize = 92;
  return (
    <svg className="bt-sheet bt-book-sheet" viewBox={`0 0 ${String(W)} ${String(H)}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label={`${name} ${form.titles[kind].toLowerCase()}`} xmlns="http://www.w3.org/2000/svg" fontFamily="Arial, Helvetica, sans-serif" data-sheet-kind={kind}>
      <rect width={W} height={H} fill="#fff" />
      <rect x={30} y={30} width={W - 60} height={1660} fill="none" stroke={INK} strokeWidth={6} />
      <text className="bt-sheet__head" x={60} y={150} fontSize={titleSize} fill={INK}>{form.titles[kind]}</text>
      <text x={60} y={216} fontSize={34} fontWeight={700} fill={INK} {...squeeze(name, 34, 1000, true)}>{name}</text>
      <text x={W - 60} y={90} fontSize={26} fontWeight={700} textAnchor="end" fill={INK} data-official={markOfficial} {...squeeze(mark, 26, 760, true)}>{mark}</text>
      <text x={W - 60} y={140} fontSize={24} textAnchor="end" letterSpacing={3} fill={INK}>SALVAGE RIGHTS</text>

      <g data-block="data">
        <Cell x={COL.x} y={rowY(0)} w={COL.w} h={ROW} label="Unit Type:" value={f.unitType} bold />
        <Cell x={COL.x} y={rowY(1)} w={330} h={ROW} label="Movement Type:" value={f.movementType} />
        <Cell x={COL.x + 330} y={rowY(1)} w={125} h={ROW * 2} label="Cruise Speed" value={f.cruise} />
        <Cell x={COL.x + 455} y={rowY(1)} w={125} h={ROW * 2} label="Flank Speed" value={f.flank} />
        <Cell x={COL.x} y={rowY(2)} w={330} h={ROW} label="Tonnage:" value={f.tonnage} />
        <Cell x={COL.x} y={rowY(3)} w={190} h={ROW} label="Engine Rating:" value={f.engineRating} />
        <Cell x={COL.x + 190} y={rowY(3)} w={170} h={ROW} label="Tonnage:" value={f.engineTons} />
        <Cell x={COL.x + 360} y={rowY(3)} w={110} h={ROW} label="Fusion" />
        <Cell x={COL.x + 470} y={rowY(3)} w={110} h={ROW} label="I.C.E." />
        <rect x={COL.x + 390} y={rowY(3) + 52} width={34} height={34} fill={f.engine === "fusion" ? INK : "#fff"} stroke={INK} strokeWidth={3} data-engine-box="fusion" />
        <rect x={COL.x + 500} y={rowY(3) + 52} width={34} height={34} fill={f.engine === "ice" ? INK : "#fff"} stroke={INK} strokeWidth={3} data-engine-box="ice" />
        <Cell x={COL.x} y={rowY(4)} w={290} h={ROW} label="Control Tonnage:" value={f.control} />
        <Cell x={COL.x + 290} y={rowY(4)} w={290} h={ROW} label="Lift Equipment:" value={f.lift} />
        <Cell x={COL.x} y={rowY(5)} w={290} h={ROW} label="Power Amplifier:" value={f.amplifier} />
        <Cell x={COL.x + 290} y={rowY(5)} w={290} h={ROW} label="Heat Sinks:" value={f.heatSinks} />
        <Cell x={COL.x} y={rowY(6)} w={COL.w} h={ROW} label="Internal Structure:" value={f.structure} />
        <Cell x={COL.x} y={rowY(7)} w={COL.w} h={ROW} label="Turret:" value={f.turret} />
        <Cell x={COL.x} y={rowY(8)} w={290} h={ROW} label="Armor:  Tons:" value={f.armorTons} />
        <Cell x={COL.x + 290} y={rowY(8)} w={290} h={ROW} label="Points:" value={f.armorPoints} />
        <Cell x={COL.x} y={rowY(9)} w={290} h={ROW} label="Front:" />
        <Cell x={COL.x + 290} y={rowY(9)} w={290} h={ROW} value={f.front} />
        <Cell x={COL.x} y={rowY(10)} w={290} h={ROW} label={form.sideLabel} />
        <Cell x={COL.x + 290} y={rowY(10)} w={290} h={ROW} value={`${f.left}   /   ${f.right}`} />
        <Cell x={COL.x} y={rowY(11)} w={290} h={ROW} label="Back:" />
        <Cell x={COL.x + 290} y={rowY(11)} w={290} h={ROW} value={f.back} />
        <Cell x={COL.x} y={rowY(12)} w={290} h={ROW} label="Turret:" />
        <Cell x={COL.x + 290} y={rowY(12)} w={290} h={ROW} value={f.turretArmor} />
      </g>

      <g data-block="weapons">
        <Cell x={sideX} y={rowY(0)} w={SIDE.w} h={ROW} label="Driving Skill:" />
        <Cell x={sideX} y={rowY(1)} w={SIDE.w} h={ROW} label="Gunnery Skill:" />
        {tall && <Cell x={sideX} y={rowY(2)} w={SIDE.w} h={ROW} />}
        {tall ? (
          <g>
            <rect x={sideX} y={rowY(headerRow)} width={SIDE.w} height={ROW} fill="#fff" stroke={INK} strokeWidth={3} />
            <text className="bt-sheet__head" x={sideX + SIDE.w / 2} y={rowY(headerRow) + 64} fontSize={34} textAnchor="middle" fill={INK}>{form.weaponsHeader.ground}</text>
          </g>
        ) : (
          <g>
            <Cell x={sideX} y={rowY(headerRow)} w={track === undefined ? SIDE.w : 270} h={ROW} label={form.weaponsHeader[kind]} />
            {track && <Cell x={sideX + 270} y={rowY(headerRow)} w={100} h={ROW} label={track.heads[0]} />}
            {track && <Cell x={sideX + 370} y={rowY(headerRow)} w={100} h={ROW} label={track.heads[1]} />}
          </g>
        )}
        {Array.from({ length: rows }, (_, i) => {
          const y = rowY(firstRow + i);
          const text = lines[i];
          return (
            <g key={i} data-weapon-row={i + 1}>
              <rect x={sideX} y={y} width={tall ? SIDE.w : 270} height={ROW} fill="#fff" stroke={INK} strokeWidth={3} />
              {tall && form.numberedRows && <text x={sideX + 16} y={y + 66} fontSize={34} fontWeight={700} fill={INK}>{String(i + 1)}</text>}
              {text !== undefined && (
                <text x={sideX + (tall && form.numberedRows ? 60 : 14)} y={y + 64} fontSize={26} fill={INK} {...squeeze(text, 26, (tall ? SIDE.w : 270) - (tall && form.numberedRows ? 70 : 24))}>{text}</text>
              )}
            </g>
          );
        })}
        {track && (
          <g data-block="track">
            {Array.from({ length: track.rows }, (_, i) => {
              const h = (rows * ROW) / track.rows;
              const y = rowY(firstRow) + i * h;
              return (
                <g key={i}>
                  <rect x={sideX + 270} y={y} width={100} height={h} fill="#fff" stroke={INK} strokeWidth={2} />
                  <rect x={sideX + 370} y={y} width={100} height={h} fill="#fff" stroke={INK} strokeWidth={2} />
                </g>
              );
            })}
          </g>
        )}
        {more > 0 && <text x={sideX} y={rowY(firstRow + rows) + 30} fontSize={22} fill={INK}>{`and ${String(more)} more lines, listed in the text copy`}</text>}
      </g>

      <ArmorAreas kind={kind} form={form} record={record} />

      <rect x={60} y={1730} width={W - 120} height={420} rx={0} fill="#fff" stroke={INK} strokeWidth={3} />
      <text x={80} y={1772} fontSize={26} fontWeight={700} fill={INK}>NOTES</text>
      {notes.flatMap((t) => wrap(t, 24, 1520)).slice(0, 9).map((line, i) => (
        <text key={`${String(i)}-${line}`} x={80} y={1812 + i * 32} fontSize={24} fill={INK}>{line}</text>
      ))}
      <text x={W / 2} y={2186} fontSize={20} textAnchor="middle" fill={INK} {...squeeze(TRADEMARK_LINE, 20, 1600)}>{TRADEMARK_LINE}</text>
    </svg>
  );
}
