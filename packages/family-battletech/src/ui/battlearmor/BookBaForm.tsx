// The BattleArmor Record Sheets of the BattleTech Compendium (1990, PDF page 145; the Manual of 1987 prints none): ten point forms of five troopers, each trooper a
// strip of boxes labelled 10 down to 00 with the figure and its number beside it, the two Missile Salvo boxes under every point, and beside them the printed tables for
// BattleArmor missiles and direct fire, leg and swarm attacks and swarm hit locations. The first point is the saved unit's: its own name, and the troopers it lacks crossed
// out. Our own drawing, 1700 by 2200 units like the other Classic sheets. The numbers of the two fire tables come from the edition's suit data (checked against the page
// by the form's test). Pure: it reads nothing but its props. Paper: white, black ink.
import type { BattleArmorFormData } from "../../data/book-forms";
import { TRADEMARK_LINE } from "../sheet/RecordSheet";
import SheetTable from "../sheet/SheetTable";
import { INK, squeeze } from "../sheet/text";
import WrappedText from "../sheet/WrappedText";

const W = 1700;
const H = 2200;
const BLOCK_W = 400;
const BLOCK_H = 370;
const TOP = 250;
const LEFT = 40;
const GAP = 24;

function Figure({ x, y, dead }: { x: number; y: number; dead: boolean }) {
  return (
    <g data-figure="" fill={dead ? "#999" : INK}>
      <circle cx={x + 14} cy={y + 10} r={8} />
      <path d={`M${String(x + 2)} ${String(y + 44)} L${String(x + 5)} ${String(y + 20)} L${String(x + 23)} ${String(y + 20)} L${String(x + 26)} ${String(y + 44)} Z`} />
    </g>
  );
}

export interface BookBaFormProps {
  form: BattleArmorFormData;
  /** The unit's name, the lines under it, and how many of the point's five troopers it has. */
  title: string;
  facts: readonly string[];
  troopers: number;
  /** The suit tables of the edition's data: rows for a 2D6 roll of 2 to 12, by active troopers 1 to 5. */
  missiles: readonly (readonly number[])[];
  direct: readonly (readonly number[])[];
  notes: string;
  source: string;
  aria: string;
}

export default function BookBaForm({ form, title, facts, troopers, missiles, direct, notes, source, aria }: BookBaFormProps) {
  const boxW = (BLOCK_W - 88) / form.boxes.length;
  const tablesX = LEFT + 2 * BLOCK_W + GAP + 36;
  const tablesW = W - 40 - tablesX;
  const T = form.tables;
  const rolls = (rows: readonly (readonly number[])[]): string[][] => rows.map((row, i) => [String(i + 2), ...row.map(String)]);
  const rowH = 30;
  // Each table's room: the caption line, the table, a gap.
  const missilesY = TOP - 8;
  const directY = missilesY + 44 + 12 * rowH + 50;
  const legY = directY + 44 + 12 * rowH + 50;
  const swarmY = legY + 44 + 6 * rowH + 50;
  const hitsY = swarmY + 44 + 4 * rowH + 50;
  return (
    <svg className="bt-sheet bt-book-sheet" viewBox={`0 0 ${String(W)} ${String(H)}`} role="img" aria-label={aria} xmlns="http://www.w3.org/2000/svg" fontFamily="Arial, Helvetica, sans-serif" data-form="battle-armor">
      <rect width={W} height={H} fill="#fff" />
      <rect x={30} y={30} width={W - 60} height={78} fill={INK} />
      <text className="bt-sheet__head" x={60} y={86} fontSize={52} fill="#fff" fontStyle="italic">{form.title}</text>
      <text x={40} y={150} fontSize={34} fontWeight={700} fill={INK} {...squeeze(title, 34, 1100, true)}>{title}</text>
      <text x={40} y={190} fontSize={24} fill={INK} {...squeeze(facts[0] ?? "", 24, 1620)}>{facts[0] ?? ""}</text>
      <text x={40} y={224} fontSize={22} fill={INK} {...squeeze(source, 22, 1620)}>{source}</text>

      {Array.from({ length: form.points }, (_, p) => {
        const x = LEFT + (p % 2) * (BLOCK_W + GAP);
        const y = TOP + Math.floor(p / 2) * BLOCK_H;
        const mine = p === 0;
        return (
          <g key={p} data-point={p + 1} data-unit={mine}>
            <rect x={x} y={y} width={BLOCK_W} height={BLOCK_H - 20} fill="none" stroke={INK} strokeWidth={4} />
            <text x={x + 12} y={y + 34} fontSize={26} fontWeight={700} fontStyle="italic" fill={INK}>{form.pointLabel}</text>
            <line x1={x + 232} y1={y + 36} x2={x + BLOCK_W - 12} y2={y + 36} stroke={INK} strokeWidth={2} />
            {mine && <text x={x + 238} y={y + 30} fontSize={22} fill={INK} {...squeeze(title, 22, BLOCK_W - 256)}>{title}</text>}
            {Array.from({ length: form.troopers }, (_, t) => {
              const ty = y + 46 + t * 52;
              const dead = mine && t >= troopers;
              return (
                <g key={t} data-trooper={t + 1} data-live={!dead}>
                  <Figure x={x + 8} y={ty + 2} dead={dead} />
                  <text x={x + 40} y={ty + 40} fontSize={30} fontWeight={700} fill={INK}>{String(t + 1)}</text>
                  {form.boxes.map((label, b) => (
                    <g key={label}>
                      <rect x={x + 76 + b * boxW} y={ty} width={boxW} height={50} fill={dead ? "#ddd" : "#fff"} stroke={INK} strokeWidth={2} />
                      <text x={x + 76 + b * boxW + boxW / 2} y={ty + 22} fontSize={20} textAnchor="middle" fill={INK}>{label}</text>
                    </g>
                  ))}
                </g>
              );
            })}
            <g data-salvos="">
              <rect x={x + 14} y={y + BLOCK_H - 72} width={26} height={26} fill="#fff" stroke={INK} strokeWidth={3} />
              <text x={x + 48} y={y + BLOCK_H - 50} fontSize={20} fill={INK}>{form.salvos[0]}</text>
              <text x={x + BLOCK_W - 50} y={y + BLOCK_H - 50} fontSize={20} textAnchor="end" fill={INK}>{form.salvos[1]}</text>
              <rect x={x + BLOCK_W - 40} y={y + BLOCK_H - 72} width={26} height={26} fill="#fff" stroke={INK} strokeWidth={3} />
            </g>
          </g>
        );
      })}

      <g data-tables="">
        <SheetTable x={tablesX} y={missilesY} w={tablesW} title={T.missiles.title} head={[T.missiles.lead, ...T.missiles.columns]} rows={rolls(missiles)} rowH={rowH} font={22} />
        <SheetTable x={tablesX} y={directY} w={tablesW} title={T.direct.title} head={[T.direct.lead, ...T.direct.columns]} rows={rolls(direct)} rowH={rowH} font={22} />
        <SheetTable x={tablesX} y={legY} w={tablesW} title={T.leg.title} head={T.leg.head} rows={T.leg.rows} rowH={rowH} font={22} firstW={tablesW / 3} />
        <SheetTable x={tablesX} y={swarmY} w={tablesW} title={T.swarm.title} head={T.swarm.head} rows={T.swarm.rows} rowH={rowH} font={22} firstW={tablesW / 3} />
        <SheetTable x={tablesX} y={hitsY} w={tablesW} title={T.swarmHits.title} head={T.swarmHits.head} rows={T.swarmHits.rows} rowH={rowH} font={22} firstW={90} />
      </g>
      {notes !== "" && <WrappedText x={LEFT} y={TOP + 5 * BLOCK_H + 10} size={22} max={820} lineHeight={28} text={notes} />}
      <text x={40} y={H - 24} fontSize={18} fill={INK} {...squeeze(TRADEMARK_LINE, 18, 1620)}>{TRADEMARK_LINE}</text>
    </svg>
  );
}
