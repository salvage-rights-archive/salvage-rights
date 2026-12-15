// The back of a large aerospace unit's card (Small Craft, DropShip, JumpShip, WarShip, space station), drawn by us in SVG (3.5 by 2.5 inches, 100 units to the inch) in the
// arrangement of the DropShip card back on ASCE p. 215 (the publisher marks pp. 213-215 for personal copying): a box for each firing arc with the damage at S (+0), M (+2),
// L (+4) and E (+6) for each weapon class, a line for the arc's special abilities and a line for notes. The Companion (pp. 101-103) gives a large craft up to four classes in
// each arc, so the columns are STD, CAP, SCAP and MSL. No logo, no art; black on white whatever the theme.
import { AS_CARD_FOOT } from "../../data/alpha-strike";
import type { PrintArc, PrintCard } from "../../rules/as-print";
import { CARD_HEIGHT, CARD_WIDTH, Fit } from "./AsCardFace";

const PANEL = "#e4e4e4";
const CLASSES = ["STD", "CAP", "SCAP", "MSL"] as const;
const BRACKETS = [
  { key: "s", label: "S (+0)" },
  { key: "m", label: "M (+2)" },
  { key: "l", label: "L (+4)" },
  { key: "e", label: "E (+6)" },
] as const;

const GRID = { left: 10, top: 42, width: 330, height: 172, gap: 6 };

/** What the back says in words, for a reader who does not see the drawing. */
export function backLabel(card: PrintCard): string {
  const arcs = card.arcs.map((a) => `${a.name}: ${a.rows.length === 0 ? "no weapons" : a.rows.map((r) => `${r.cls} ${r.s}/${r.m}/${r.l}/${r.e}`).join(", ")}${a.specials === "" ? "" : `, special ${a.specials}`}`);
  return `${card.title || "Unnamed unit"}${card.unofficial ? ", UNOFFICIAL" : ""}, back of the card, firing arcs. ${arcs.join("; ")}`;
}

function ArcBox({ arc, x, y, width, height, notes }: { arc: PrintArc; x: number; y: number; width: number; height: number; notes: boolean }) {
  const labelWidth = 12;
  const tx = x + labelWidth + 3;
  const rowLabelWidth = 25;
  const colWidth = (width - labelWidth - 3 - rowLabelWidth - 3) / CLASSES.length;
  const header = 11;
  const lines = BRACKETS.length + 1 + (notes ? 1 : 0);
  const pitch = Math.min(11.5, (height - header - 4) / lines);
  const size = Math.min(7.5, pitch * 0.66);
  const top = y + header + 2;
  const byClass = (cls: string) => arc.rows.find((r) => r.cls === cls);
  return (
    <g className="as-cardback__arc" data-arc={arc.name}>
      <rect x={x} y={y} width={width} height={height} rx={7} fill="#fff" stroke="#000" strokeWidth={1.2} />
      <rect x={x} y={y} width={labelWidth} height={height} rx={7} fill={PANEL} stroke="#000" strokeWidth={1.2} />
      <ArcName arcName={arc.name} cx={x + 8.5} cy={y + height / 2} max={height - 6} />
      {CLASSES.map((cls, c) => (
        <text key={cls} x={tx + rowLabelWidth + colWidth * (c + 0.5)} y={y + 9} fontSize={6.2} fontWeight={700} textAnchor="middle">{cls}</text>
      ))}
      {BRACKETS.map((b, i) => (
        <g key={b.key}>
          {i % 2 === 0 && <rect x={tx - 1} y={top + i * pitch} width={width - labelWidth - 3} height={pitch} fill={PANEL} />}
          <text x={tx} y={top + i * pitch + pitch * 0.74} fontSize={size} fontWeight={700}>{b.label}</text>
          {CLASSES.map((cls, c) => {
            const row = byClass(cls);
            return (
              <text key={cls} x={tx + rowLabelWidth + colWidth * (c + 0.5)} y={top + i * pitch + pitch * 0.74} fontSize={size + 0.5} fontWeight={600} textAnchor="middle" className="as-cardback__value">
                {row === undefined ? "—" : row[b.key]}
              </text>
            );
          })}
        </g>
      ))}
      <text x={tx} y={top + BRACKETS.length * pitch + pitch * 0.74} fontSize={size} fontWeight={700}>SPE</text>
      <Fit text={arc.specials} x={tx + rowLabelWidth} y={top + BRACKETS.length * pitch + pitch * 0.74} size={size + 0.5} max={width - labelWidth - 3 - rowLabelWidth - 4} weight={600} />
      <line x1={tx + rowLabelWidth - 2} y1={top + (BRACKETS.length + 1) * pitch - 0.5} x2={x + width - 4} y2={top + (BRACKETS.length + 1) * pitch - 0.5} stroke="#000" strokeWidth={0.5} />
      {notes && (
        <g>
          <text x={tx} y={top + (BRACKETS.length + 1) * pitch + pitch * 0.74} fontSize={size} fontWeight={700}>NOTES</text>
          <line x1={tx + rowLabelWidth - 2} y1={top + (BRACKETS.length + 2) * pitch - 0.5} x2={x + width - 4} y2={top + (BRACKETS.length + 2) * pitch - 0.5} stroke="#000" strokeWidth={0.5} />
        </g>
      )}
    </g>
  );
}

/** The arc's name, turned to read upward along the left strip of its box, shrunk to fit. */
function ArcName({ arcName, cx, cy, max }: { arcName: string; cx: number; cy: number; max: number }) {
  const upper = arcName.toUpperCase();
  const wide = upper.length * 6 * 0.7;
  const size = wide > max ? Math.max(3.6, 6 * (max / wide)) : 6;
  return (
    <text x={cx} y={cy} fontSize={size} fontWeight={700} textAnchor="middle" transform={`rotate(-90 ${String(cx)} ${String(cy)})`}>
      {upper}
    </text>
  );
}

export default function AsCardBack({ card }: { card: PrintCard }) {
  const title = card.title || "Unnamed unit";
  const arcs = card.arcs;
  const rows = Math.max(1, Math.ceil(arcs.length / 2));
  const boxWidth = (GRID.width - GRID.gap) / 2;
  const boxHeight = (GRID.height - (rows - 1) * GRID.gap) / rows;
  const notes = rows <= 2;
  return (
    <svg className="as-cardback" viewBox={`0 0 ${String(CARD_WIDTH)} ${String(CARD_HEIGHT)}`} role="img" aria-label={backLabel(card)} data-unit={card.unitId}>
      <rect x={2} y={2} width={346} height={246} rx={9} fill="#fff" stroke="#000" strokeWidth={3} />
      <text x={13} y={15} fontSize={6.5} fontWeight={700} letterSpacing={0.8}>UNIT NAME</text>
      {card.unofficial && (
        <text x={340} y={15} fontSize={6.2} fontWeight={800} letterSpacing={0.6} textAnchor="end" className="as-cardback__unofficial">UNOFFICIAL</text>
      )}
      <Fit text={title} x={13} y={34} size={16} max={324} weight={800} />
      {arcs.map((arc, i) => (
        <ArcBox key={arc.name} arc={arc} x={GRID.left + (i % 2) * (boxWidth + GRID.gap)} y={GRID.top + Math.floor(i / 2) * (boxHeight + GRID.gap)} width={boxWidth} height={boxHeight} notes={notes} />
      ))}
      <line x1={10} y1={223} x2={180} y2={223} stroke="#000" strokeWidth={2.5} />
      <text x={14} y={238} fontSize={11} fontWeight={800} letterSpacing={0.3}>ALPHA STRIKE STATS</text>
      <text x={340} y={240} fontSize={7} textAnchor="end">{AS_CARD_FOOT}</text>
    </svg>
  );
}
