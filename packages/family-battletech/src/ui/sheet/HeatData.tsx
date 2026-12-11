// The heat data block (heat sinks, and the effects of each heat level) and the heat scale down the sheet's right edge.
import type { SheetHeat, SheetOwn } from "../../data/sheet";
import Frame from "./Frame";
import type { Rect } from "./Frame";
import type { SheetFacts } from "./facts";
import { INK, squeeze } from "./text";

const ROW = 24;
/** The least a heat row may be squeezed to (its type is 21 high), and the height of a note line under the table. */
const MIN_ROW = 21;
const NOTE_LINE = 22;
export const HEAT_NOTE = "* The levels starred on the Heat Scale have an effect.";
/** Most circles in a column of heat sinks. */
const COLUMN = 10;
/** Most heat sink circles drawn, however many the record says (a slip of the keys must not hang the page); the printed line keeps the true count. */
export const MAX_SINKS_DRAWN = 100;

/** The grid of heat sink boxes a book's sheet prints (Battledroids: 30 boxes, ten to a row, three rows) whatever the droid holds; a design with more sinks than the
 * grid has boxes gets further columns. It stands under the sink line, over the heat table. */
function SinkGrid({ x, y, w, grid, count }: { x: number; y: number; w: number; grid: { columns: number; rows: number }; count: number }) {
  const boxes = Math.max(grid.columns * grid.rows, Math.min(count, MAX_SINKS_DRAWN));
  const columns = Math.ceil(boxes / grid.rows);
  const pitch = Math.min(24, (w - 48) / columns);
  return (
    <g data-sink-grid="">
      {Array.from({ length: boxes }, (_, index) => (
        <rect key={index} data-sink-box="" x={x + 24 + (index % columns) * pitch} y={y + Math.floor(index / columns) * 22} width={pitch - 3} height={19} fill="#fff" stroke={INK} strokeWidth={2} />
      ))}
    </g>
  );
}

/** `own`: a book's own sheet (Battledroids), whose heat sinks are a grid of boxes over the heat table rather than circles beside it. */
export function HeatData({ rect, facts, heat, own }: { rect: Rect; facts: SheetFacts; heat: SheetHeat; own?: SheetOwn }) {
  const { x, y } = rect;
  const sinks = facts.heatSinks;
  const drawn = Math.min(sinks.count, MAX_SINKS_DRAWN);
  const columns = Math.max(1, Math.ceil(drawn / COLUMN));
  const pitch = Math.min(28, (rect.w - 340 - 24) / columns);
  const tableTop = y + (own === undefined ? 130 : 196);
  // The notes under the table (the asterisk line, the scale's own note, the engine's) take a line each; a long table with notes squeezes its
  // rows until the last note's baseline stays inside the frame (the Compendium's 17 rows and its level-8 note ran over the border).
  const noteLines = 1 + (heat.note === undefined ? 0 : 1) + (facts.engineHeatNote === undefined ? 0 : 1);
  const fit = Math.floor((rect.y + rect.h - 8 - tableTop - NOTE_LINE * noteLines) / Math.max(1, heat.rows.length));
  const step = Math.min(own === undefined ? ROW : 20, Math.max(MIN_ROW, fit));
  return (
    <Frame rect={rect} title="HEAT DATA">
      <text x={x + 24} y={y + 78} fontSize={25} fontWeight={700} fill={INK} {...squeeze(sinks.line, 25, rect.w - 48, true)}>
        {sinks.line}
      </text>
      <text x={x + 24} y={tableTop - 12} fontSize={20} fontWeight={700} fill={INK}>
        Heat Level*
      </text>
      <text x={x + 150} y={tableTop - 12} fontSize={20} fontWeight={700} fill={INK}>
        Effects
      </text>
      {heat.rows.map((row, index) => (
        <g key={row.level} data-heat={row.level}>
          <text x={x + 100} y={tableTop + step * index + 12} fontSize={21} textAnchor="end" fill={INK}>
            {row.level}
          </text>
          <text x={x + 150} y={tableTop + step * index + 12} fontSize={21} fill={INK} {...squeeze(row.effect, 21, 190)}>
            {row.effect}
          </text>
        </g>
      ))}
      {/* What the asterisk on the heading stands for: the scale down the sheet's edge stars each level the table lists. */}
      <text x={x + 24} y={tableTop + step * heat.rows.length + 22} fontSize={18} fill={INK} {...squeeze(HEAT_NOTE, 18, rect.w - 48)}>
        {HEAT_NOTE}
      </text>
      {heat.note !== undefined && (
        <text x={x + 24} y={tableTop + step * heat.rows.length + (facts.engineHeatNote === undefined ? 44 : 66)} fontSize={16} fill={INK} {...squeeze(heat.note, 16, rect.w - 48)}>
          {heat.note}
        </text>
      )}
      {facts.engineHeatNote !== undefined && (
        <text x={x + 24} y={tableTop + step * heat.rows.length + 44} fontSize={16} fill={INK} {...squeeze(facts.engineHeatNote, 16, rect.w - 48)}>
          {facts.engineHeatNote}
        </text>
      )}
      {own !== undefined && <SinkGrid x={x} y={y + 98} w={rect.w} grid={own.heatSinkGrid} count={sinks.count} />}
      {own === undefined && Array.from({ length: drawn }, (_, index) => (
        <circle
          key={index}
          cx={x + rect.w - 24 - pitch / 2 - Math.floor(index / COLUMN) * pitch}
          cy={tableTop + 12 + (index % COLUMN) * 30}
          r={Math.min(11, pitch / 2 - 2)}
          fill="#fff"
          stroke={INK}
          strokeWidth={2.5}
        />
      ))}
    </Frame>
  );
}

/** The heat scale: the boxes from the top level to 0, with an asterisk on each level that has an effect, and an Overflow box above them where the book's
 * scale has one (the Fourth Edition's stops at 30, r.p32, and draws none). */
export function HeatScale({ rect, heat }: { rect: Rect; heat: SheetHeat }) {
  const effects = new Set(heat.rows.map((row) => row.level));
  const boxes = heat.top + 1;
  const boxesTop = heat.overflow ? rect.y + 96 : rect.y + 56;
  const pitch = (rect.h - (boxesTop - rect.y)) / boxes;
  return (
    <g data-heat-scale="">
      <text x={rect.x + rect.w / 2} y={rect.y + 20} fontSize={20} fontWeight={700} textAnchor="middle" fill={INK}>
        Heat
      </text>
      <text x={rect.x + rect.w / 2} y={rect.y + 44} fontSize={20} fontWeight={700} textAnchor="middle" fill={INK}>
        Scale
      </text>
      {heat.overflow && (
        <>
          <rect x={rect.x} y={rect.y + 56} width={rect.w} height={34} fill="#fff" stroke={INK} strokeWidth={2} />
          <text x={rect.x + rect.w / 2} y={rect.y + 79} fontSize={20} textAnchor="middle" fill={INK} textLength={rect.w - 8} lengthAdjust="spacingAndGlyphs">
            Overflow
          </text>
        </>
      )}
      {Array.from({ length: boxes }, (_, index) => {
        const level = heat.top - index;
        const top = boxesTop + index * pitch;
        return (
          <g key={level} data-level={level}>
            <rect x={rect.x} y={top} width={rect.w} height={pitch} fill="#fff" stroke={INK} strokeWidth={2} />
            <text x={rect.x + rect.w / 2} y={top + pitch / 2 + 7} fontSize={20} textAnchor="middle" fill={INK}>
              {effects.has(level) ? `${String(level)}*` : String(level)}
            </text>
          </g>
        );
      })}
    </g>
  );
}
