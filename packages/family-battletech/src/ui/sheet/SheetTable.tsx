// A small ruled table for the record sheets of the fixed book entries (the attack, missile, leg, swarm and swarm hit tables): a bold title, a header row and equal columns, drawn black on white.
import { INK } from "./text";

export default function SheetTable({ x, y, w, title, head, rows, rowH = 34, font = 24 }: { x: number; y: number; w: number; title: string; head: readonly string[]; rows: readonly (readonly string[])[]; rowH?: number; font?: number }) {
  const cols = head.length;
  const cw = w / cols;
  const top = y + 44;
  return (
    <g data-table={title}>
      <text x={x} y={y + 30} fontSize={font + 2} fontWeight={700} fill={INK}>{title}</text>
      {[head, ...rows].map((row, r) => (
        <g key={r}>
          {row.map((cell, c) => (
            <g key={c}>
              <rect x={x + c * cw} y={top + r * rowH} width={cw} height={rowH} fill={r === 0 ? "#e8e8e8" : "#fff"} stroke={INK} strokeWidth={2} />
              <text x={x + c * cw + cw / 2} y={top + r * rowH + rowH - 9} fontSize={font} fontWeight={r === 0 ? 700 : 400} textAnchor="middle" fill={INK}>{cell}</text>
            </g>
          ))}
        </g>
      ))}
    </g>
  );
}

/** The height a table takes: its title, its header and each row. */
export const tableHeight = (rows: number, rowH = 34): number => 44 + (rows + 1) * rowH;
