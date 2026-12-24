// The critical table: each location's slots numbered 1 to 6 as on the published sheets, the hit boxes under the center torso
// and the damage transfer diagram. Slot labels are the editor's own, from `layout`. A label too long for its column wraps onto
// more lines and pushes the slots under it down; a column that then runs past the frame is drawn a little smaller. When the
// middle column leaves the damage transfer diagram too little room, the diagram moves under another column: to the right first,
// nearer the diagrams, then to the left.
import { HULL_GROUP_MARKS } from "../../data/narrow-hull";
import { criticalBoxes, EMPTY_SLOT, lamCriticalBoxes, SHEET_COLUMNS } from "../../data/sheet";
import type { SheetOwn } from "../../data/sheet";
import { QUAD_LAM } from "../../data/quad-lam";
import { bodyOf, locationName } from "../../rules/mech";
import type { LocationCode, Layout, MechRecord } from "../../rules/mech";
import { dollUnitFromRecord } from "../doll/layouts";
import { fitDoll } from "../doll/box";
import MechDoll from "../doll/mech-doll";
import Frame from "./Frame";
import type { Rect } from "./Frame";
import type { SheetFacts } from "./facts";
import { FAINT, INK, squeeze, wrap } from "./text";

const PITCH = 24;
const SLOT_TYPE = 21;
/** The step between the wrapped lines of one slot's label. */
const LINE = 20;
const COLUMN_GAP = 6;
/** How far past the width estimate a label may run before it wraps (the estimate is generous for bold type). */
const WRAP_SLACK = 1.2;
/** Below this height the damage transfer diagram looks for a column with more room. */
export const DIAGRAM_MIN_ROOM = 220;
/** The shade behind fixed equipment: light enough that the black type stays plain on a printout. */
export const FIXED_SHADE = "#d9d9d9";

/** One location: its name, then its slots in groups of six, a 12-slot location marked 1-3 and 4-6 at the left. */
interface SlotRow {
  text: string;
  empty: boolean;
  kind: string;
  isFixed: boolean;
  lines: string[];
  height: number;
}

/** A location's slots in groups of six, each slot with its label's lines and the height they take. */
function rowsOf(code: LocationCode, layout: Layout, labels: ReadonlyMap<string, string>, fixed: ReadonlySet<string>, width: number): SlotRow[][] {
  const cells = layout.slots[code] ?? [];
  const groups = Math.max(1, Math.ceil(cells.length / 6));
  const room = width - 84;
  return Array.from({ length: groups }, (_, group) =>
    cells.slice(group * 6, group * 6 + 6).map((cell) => {
      const empty = cell.kind === "empty";
      const text = empty ? EMPTY_SLOT : ((cell.mountId === undefined ? undefined : labels.get(cell.mountId)) ?? cell.label);
      // The width estimate runs about a fifth wide for bold type: wrap only past that, and squeeze what is left a little.
      const lines = empty ? [text] : wrap(text, SLOT_TYPE, room * WRAP_SLACK, true);
      return { text, empty, kind: cell.kind, isFixed: cell.mountId !== undefined && fixed.has(cell.mountId), lines, height: PITCH + (lines.length - 1) * LINE };
    }),
  );
}

const groupHeight = (rows: readonly SlotRow[]): number => Math.max(6 * PITCH, rows.reduce((sum, row) => sum + row.height, 0));

function Location({ code, layout, labels, fixed, x, y, width, marks }: { code: LocationCode; layout: Layout; labels: ReadonlyMap<string, string>; fixed: ReadonlySet<string>; x: number; y: number; width: number; marks?: readonly string[] }) {
  const grouped = rowsOf(code, layout, labels, fixed, width);
  const groups = grouped.length;
  const label = width - 84;
  const tops = grouped.reduce<number[]>((acc, rows, i) => [...acc, i === 0 ? y + 40 : (acc[i - 1] ?? 0) + groupHeight(grouped[i - 1] ?? []) + 12], []);
  return (
    <g data-location={code}>
      <text x={x + width / 2} y={y + 22} fontSize={24} fontWeight={700} textAnchor="middle" fill={INK}>
        {locationName(code)}
      </text>
      {grouped.map((rows, group) => {
        const top = tops[group] ?? y + 40;
        let rowTop = top;
        return (
          <g key={group}>
            {groups > 1 && (
              <text x={x + 24} y={top + groupHeight(rows) / 2 + 4} fontSize={28} fontWeight={700} textAnchor="middle" fill={INK} {...(marks ? { "data-group-mark": "" } : {})}>
                {marks?.[group] ?? HULL_GROUP_MARKS[groups]?.[group] ?? `${String(group * 3 + 1)}-${String(group * 3 + 3)}`}
              </text>
            )}
            {rows.map((row, index) => {
              const at = rowTop;
              rowTop += row.height;
              // Fixed equipment of an OmniMech is shaded: our own aid, which the published sheets do not have.
              return (
                <g key={index} data-slot={row.empty ? "empty" : row.kind} data-fixed={row.isFixed ? "" : undefined}>
                  {row.isFixed && <rect x={x + 44} y={at} width={width - 48} height={row.height} fill={FIXED_SHADE} />}
                  <text x={x + 68} y={at + 14} fontSize={SLOT_TYPE} textAnchor="end" fontWeight={row.empty ? 400 : 700} fill={row.empty ? FAINT : INK}>
                    {`${String(index + 1)}.`}
                  </text>
                  <text x={x + 78} y={at + 14} fontSize={SLOT_TYPE} fontWeight={row.empty ? 400 : 700} fill={row.empty ? FAINT : INK} {...(row.lines.length === 1 ? squeeze(row.text, SLOT_TYPE, label, !row.empty) : {})}>
                    {row.lines.length === 1
                      ? row.text
                      : row.lines.map((line, i) => (
                          <tspan key={i} x={x + 78} dy={i === 0 ? 0 : LINE} {...squeeze(line, SLOT_TYPE, label, true)}>
                            {line}
                          </tspan>
                        ))}
                  </text>
                </g>
              );
            })}
          </g>
        );
      })}
    </g>
  );
}

/** The height a location takes: its name and its groups of six slots, each slot as tall as its wrapped label. */
const heightOf = (code: LocationCode, layout: Layout, labels: ReadonlyMap<string, string>, fixed: ReadonlySet<string>, width: number) =>
  40 + rowsOf(code, layout, labels, fixed, width).reduce((sum, rows) => sum + groupHeight(rows) + 12, 0) + 6;

export default function CriticalTable({ rect, record, layout, labels, fixed, combat, own, lam }: { rect: Rect; own?: SheetOwn; /** A Land-Air Mech under the current rules: its extra boxes and the structural integrity points. */ lam?: { structuralIntegrity: number }; record: MechRecord; layout: Layout; labels: ReadonlyMap<string, string>; fixed: ReadonlySet<string>; combat?: SheetFacts["combat"] }) {
  const body = bodyOf(record.configuration);
  const columns = Object.hasOwn(SHEET_COLUMNS, body) ? SHEET_COLUMNS[body] : undefined;
  if (!layout.supported || !columns) {
    return (
      <Frame rect={rect} title="CRITICAL TABLE">
        <text x={rect.x + 30} y={rect.y + 90} fontSize={24} fill={INK}>
          {`This sheet has no critical table for a ${record.configuration} yet.`}
        </text>
      </Frame>
    );
  }
  const inner = rect.w - 30;
  const width = (inner - (columns.length - 1) * COLUMN_GAP) / columns.length;
  const columnX = (index: number) => rect.x + 15 + index * (width + COLUMN_GAP);
  const top = rect.y + 40;
  const floor = rect.y + rect.h - 20;
  const height = (code: LocationCode): number => (layout.slots[code] ? heightOf(code, layout, labels, fixed, width) + 8 : 0);
  const columnEnd = (codes: readonly LocationCode[]): number => codes.reduce((y, code) => y + height(code), top);
  // A column that runs past the frame is drawn smaller, about its top left corner, so it all stays on the sheet.
  const scaleOf = (index: number): number => {
    const natural = columnEnd(columns[index] ?? []) - top;
    return natural > floor - top ? (floor - top) / natural : 1;
  };
  const stack = (codes: LocationCode[], index: number) => {
    let y = top;
    const scale = scaleOf(index);
    const located = codes
      .filter((code) => layout.slots[code])
      .map((code) => {
        const at = y;
        y += height(code);
        return <Location key={code} code={code} layout={layout} labels={labels} fixed={fixed} x={columnX(index)} y={at} width={width} {...(own ? { marks: own.groupMarks } : {})} />;
      });
    if (scale === 1) return located;
    const x0 = columnX(index);
    return <g data-column-scale={scale.toFixed(3)} transform={`translate(${String(x0)} ${String(top)}) scale(${String(scale)}) translate(${String(-x0)} ${String(-top)})`}>{located}</g>;
  };
  // The middle column: head and center torso, then the hit boxes and the damage transfer diagram.
  const middle = columns[1] ?? [];
  const middleEnd = top + (columnEnd(middle) - top) * scaleOf(1);
  const hitsTop = middleEnd + 6;
  const unit = dollUnitFromRecord(record);
  const hitBoxes = own?.hitBoxes ?? (lam ? lamCriticalBoxes(record.chassis.gyro, record.configuration === QUAD_LAM) : criticalBoxes(record.chassis.gyro));
  // The structural integrity points, in rows of twelve under the hit boxes (IO:AE LAM Record Sheet).
  const siRows = lam ? Math.ceil(lam.structuralIntegrity / 12) : 0;
  const siRoom = lam ? 34 + siRows * 24 : 0;
  // A book whose sheet carries a Combat Value and a Cost line puts them under the hit boxes (the Rules of Warfare, audit C s.7).
  const linesTop = hitsTop + hitBoxes.length * 34 + 4 + siRoom;
  const diagramTop = linesTop + (combat === undefined ? 10 : 76);
  const middleX = columnX(1);
  // Where the diagram goes: under the middle column when it has room, else under the right-hand columns, then the left.
  const bottomOf = (index: number): number => top + (columnEnd(columns[index] ?? []) - top) * scaleOf(index) + 10;
  const spots = [
    { x: middleX, top: diagramTop },
    ...columns.map((_, index) => index).filter((index) => index > 1).map((index) => ({ x: columnX(index), top: bottomOf(index) })),
    { x: columnX(0), top: bottomOf(0) },
  ].map((spot) => ({ ...spot, room: rect.y + rect.h - 40 - spot.top }));
  const spot = spots.find((each) => each.room >= DIAGRAM_MIN_ROOM) ?? spots.reduce((best, each) => (each.room > best.room ? each : best));
  const diagramRoom = { width: width - 40, height: spot.room };
  const fit = unit ? fitDoll(unit, "transfer", diagramRoom.width, diagramRoom.height) : undefined;
  return (
    <Frame rect={rect} title="CRITICAL TABLE">
      {columns.map((codes, index) => (
        <g key={index}>{stack(codes, index)}</g>
      ))}
      {hitBoxes.map(({ label, boxes }, row) => (
        <g key={label} data-hits={label}>
          <text x={middleX + width / 2 + 20} y={hitsTop + row * 34 + 24} fontSize={24} fontWeight={700} textAnchor="end" fill={INK}>
            {label}
          </text>
          {Array.from({ length: boxes }, (_, box) => (
            <circle key={box} cx={middleX + width / 2 + 40 + box * 30} cy={hitsTop + row * 34 + 16} r={11} fill="#fff" stroke={INK} strokeWidth={2.5} />
          ))}
        </g>
      ))}
      {lam && (
        <g data-hits="Structural Integrity">
          <text x={middleX + width / 2} y={hitsTop + hitBoxes.length * 34 + 24} fontSize={22} fontWeight={700} textAnchor="middle" fill={INK}>
            Structural Integrity
          </text>
          {Array.from({ length: lam.structuralIntegrity }, (_, pip) => (
            <circle key={pip} cx={middleX + 24 + (pip % 12) * 24} cy={hitsTop + hitBoxes.length * 34 + 44 + Math.floor(pip / 12) * 24} r={9} fill="#fff" stroke={INK} strokeWidth={2} />
          ))}
        </g>
      )}
      {combat !== undefined && (
        <g data-combat-value="">
          <text x={middleX + 20} y={linesTop + 26} fontSize={22} fill={INK} {...squeeze(`${combat.label}: ${combat.value}`, 22, width - 40)}>
            <tspan data-combat-figure="" fontWeight={700}>{`${combat.label}: `}</tspan>
            {combat.value}
          </text>
          <text x={middleX + 20} y={linesTop + 58} fontSize={22} fill={INK} {...squeeze(`Cost: ${combat.cost}`, 22, width - 40)}>
            <tspan fontWeight={700}>Cost: </tspan>
            {combat.cost}
          </text>
        </g>
      )}
      {unit && fit && (
        <g data-diagram="transfer">
          <g transform={`translate(${String(spot.x + width / 2 - fit.box.width / 2)} ${String(spot.top)})`}>
            <MechDoll unit={unit} use="transfer" frame={{ centerX: -fit.box.left, top: -fit.box.top, scale: fit.scale }} suffix="sheet-transfer" />
          </g>
          <text x={spot.x + width / 2} y={spot.top + fit.box.height + 26} fontSize={22} textAnchor="middle" fill={INK}>
            Damage Transfer Diagram
          </text>
        </g>
      )}
      {!unit && (
        <g data-diagram="transfer-text">
          <rect x={spot.x + 20} y={spot.top} width={width - 40} height={Math.max(60, diagramRoom.height)} rx={12} fill="#fff" stroke={INK} strokeWidth={2.5} />
          {wrap("Damage transfer: no diagram is drawn for this body type yet.", 20, width - 70).map((line, index) => (
            <text key={index} x={spot.x + width / 2} y={spot.top + 34 + index * 24} fontSize={20} textAnchor="middle" fill={INK}>
              {line}
            </text>
          ))}
        </g>
      )}
    </Frame>
  );
}
