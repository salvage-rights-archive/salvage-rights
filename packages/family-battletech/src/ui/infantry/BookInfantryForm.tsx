// The Infantry Record Form as the BattleTech Manual (1987, PDF page 93) and the BattleTech Compendium (1990, PDF page 144) print it: blocks of three rows, one for
// each platoon, each a strip of boxes numbered 28 down to 1 with a figure under every number and the platoon's damage at that many men left in the rows
// for rifle, machine gun or flamer, and laser or SRM platoons, the mark for where jump platoons start, and the table of to-hit numbers by range. The first
// block is the saved platoon's: its own row is shaded and the boxes beyond its men crossed out; the other blocks are the blank platoons the form has room for.
// Our own drawing, 1700 by 2200 units like the other Classic sheets. Pure: it reads nothing but its props. Paper: white, black ink.
import type { InfantryFormData } from "../../data/book-forms";
import type { DamageColumn } from "../../data/master-rules-units";
import { TRADEMARK_LINE } from "../sheet/RecordSheet";
import SheetTable from "../sheet/SheetTable";
import { INK, squeeze } from "../sheet/text";
import WrappedText from "../sheet/WrappedText";

const W = 1700;
const H = 2200;
const BOX = 43;
const GRID_X = 450;
const ROW_H = 40;

/** A trooper, as a small figure: our own drawing. */
function Figure({ cx, y }: { cx: number; y: number }) {
  return (
    <g data-figure="" fill={INK}>
      <circle cx={cx} cy={y + 10} r={7} />
      <path d={`M${String(cx - 11)} ${String(y + 40)} L${String(cx - 9)} ${String(y + 20)} L${String(cx + 9)} ${String(y + 20)} L${String(cx + 11)} ${String(y + 40)} Z`} />
    </g>
  );
}

export interface BookInfantryFormProps {
  form: InfantryFormData;
  /** The platoon's name, then the lines under it. */
  title: string;
  facts: readonly string[];
  /** The damage row the platoon's weapon reads, and the men it starts with. */
  column: DamageColumn;
  start: number;
  /** The player's own notes. */
  notes: string;
  /** The book and the edition's line under the title. */
  source: string;
  aria: string;
}

export default function BookInfantryForm({ form, title, facts, column, start, notes, source, aria }: BookInfantryFormProps) {
  const pitch = form.strips >= 6 ? 241 : 270;
  const top = 330;
  const end = top + form.strips * pitch;
  const jumpX = GRID_X + (form.men - form.jumpStart) * BOX + BOX / 2;
  return (
    <svg className="bt-sheet bt-infantry-sheet bt-book-sheet" viewBox={`0 0 ${String(W)} ${String(H)}`} role="img" aria-label={aria} xmlns="http://www.w3.org/2000/svg" fontFamily="Arial, Helvetica, sans-serif" data-form="infantry">
      <rect width={W} height={H} fill="#fff" />
      <text className="bt-sheet__head" x={40} y={110} fontSize={92} fill={INK}>{form.title}</text>
      <text x={40} y={170} fontSize={36} fontWeight={700} fill={INK} {...squeeze(title, 36, 1000, true)}>{title}</text>
      <text x={40} y={212} fontSize={26} fill={INK} {...squeeze(facts[0] ?? "", 26, 1620)}>{facts[0] ?? ""}</text>
      <text x={40} y={250} fontSize={26} fill={INK} {...squeeze(facts[1] ?? "", 26, 1620)}>{facts[1] ?? ""}</text>
      <text x={40} y={288} fontSize={24} fill={INK} {...squeeze(source, 24, 1620)}>{source}</text>

      {Array.from({ length: form.strips }, (_, s) => {
        const y = top + s * pitch;
        const mine = s === 0;
        return (
          <g key={s} data-strip={s + 1} data-unit={mine}>
            <rect x={30} y={y} width={W - 60} height={pitch - 12} fill="none" stroke={INK} strokeWidth={4} />
            <text x={40} y={y + 28} fontSize={22} fontWeight={mine ? 700 : 400} fill={INK} {...squeeze(mine ? `Platoon 1: ${title}` : `Platoon ${String(s + 1)}`, 22, 380, mine)}>{mine ? `Platoon 1: ${title}` : `Platoon ${String(s + 1)}`}</text>
            <g data-mark={form.jumpStart}>
              <text x={jumpX} y={y + 28} fontSize={22} textAnchor="middle" fill={INK}>{`↓ ${form.jumpMark}`}</text>
            </g>
            {Array.from({ length: form.men }, (_, i) => {
              const men = form.men - i;
              const x = GRID_X + i * BOX;
              const live = !mine || men <= start;
              return (
                <g key={men} data-box={mine ? men : undefined} data-live={mine ? live : undefined}>
                  <rect x={x} y={y + 38} width={BOX} height={36} fill={live ? "#fff" : "#ddd"} stroke={INK} strokeWidth={2} />
                  <text x={x + BOX / 2} y={y + 65} fontSize={24} fontWeight={700} textAnchor="middle" fill={INK}>{String(men)}</text>
                  <rect x={x} y={y + 74} width={BOX} height={44} fill={live ? "#fff" : "#ddd"} stroke={INK} strokeWidth={2} />
                  {live && <Figure cx={x + BOX / 2} y={y + 77} />}
                </g>
              );
            })}
            {form.rows.map((row, r) => {
              const ry = y + 118 + r * ROW_H;
              const shaded = mine && row.column === column;
              return (
                <g key={row.label} data-row={row.column} data-shaded={shaded}>
                  <text x={GRID_X - 10} y={ry + 29} fontSize={25} fontWeight={shaded ? 700 : 400} textAnchor="end" fill={INK} {...squeeze(row.label, 25, 400, shaded)}>{row.label}</text>
                  {row.damage.map((damage, i) => {
                    const men = form.men - i;
                    const live = !mine || men <= start;
                    return (
                      <g key={men}>
                        <rect x={GRID_X + i * BOX} y={ry} width={BOX} height={ROW_H} fill={!live ? "#ddd" : shaded ? "#e8e8e8" : "#fff"} stroke={INK} strokeWidth={2} />
                        <text x={GRID_X + i * BOX + BOX / 2} y={ry + 29} fontSize={25} fontWeight={shaded ? 700 : 400} textAnchor="middle" fill={INK}>{String(damage)}</text>
                      </g>
                    );
                  })}
                </g>
              );
            })}
          </g>
        );
      })}

      <SheetTable
        x={450} y={end + 4} w={800} firstW={230} title={form.toHit.title}
        head={[form.toHit.weaponHead, ...(form.toHit.weapons[0]?.values.map((_, hex) => String(hex)) ?? [])]}
        rows={form.toHit.weapons.map((w) => [w.label, ...w.values.map((v) => (v === null ? form.toHit.blank : String(v)))])}
        rowH={36} font={24}
      />
      <text x={1270} y={end + 40} fontSize={24} fontWeight={700} fill={INK}>{form.toHit.rangeHead}</text>
      {form.note !== undefined && <WrappedText x={1270} y={end + 76} size={22} max={420} lineHeight={28} text={form.note} />}
      <text x={40} y={end + 40} fontSize={24} fontWeight={700} fill={INK}>Cross off a box for each man lost,</text>
      <text x={40} y={end + 70} fontSize={24} fill={INK}>from the left; the numbers under the</text>
      <text x={40} y={end + 100} fontSize={24} fill={INK}>row of the weapon are its damage.</text>
      {notes !== "" && <WrappedText x={40} y={end + 290} size={24} max={1620} lineHeight={32} text={notes} />}
      <text x={40} y={H - 30} fontSize={18} fill={INK} {...squeeze(TRADEMARK_LINE, 18, 1620)}>{TRADEMARK_LINE}</text>
    </svg>
  );
}
