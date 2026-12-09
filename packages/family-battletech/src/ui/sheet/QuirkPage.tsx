// Design quirks on a record sheet: the line under the subtitle, the printed page of effects that "Quirks in play" adds,
// and the switch itself.
import type { CustomQuirk, QuirkRow } from "../../data/quirks";
import { quirkOf } from "../../rules/quirks";
import { HEAT_KEY } from "./quirks";
import type { SheetQuirks } from "./quirks";
import { INK, MIN_SIZE, squeeze, wrap } from "./text";

const LINE_SIZE = 24;

/** Where a sheet has room for the quirks: the baseline of a single line, the baselines of two, and each of two lines' widths (a single line, lower down, has the second's). */
export interface QuirkRoom {
  x: number;
  one: number;
  two: [number, number];
  widths: [number, number];
}

/** The quirks by name in the drawing: one line where it fits, else two smaller ones, each squeezed to its width if still long. */
export function QuirkLine({ line, room }: { line: string; room: QuirkRoom }) {
  const [first, second] = room.widths;
  const text = `Quirks: ${line}`;
  const one = wrap(text, LINE_SIZE, second).length === 1;
  const words = text.split(" ");
  // The space nearest each line's share of the width divides the two lines.
  let at = 1;
  const lengthTo = (n: number) => words.slice(0, n).join(" ").length;
  while (at < words.length - 1 && lengthTo(at + 1) <= (text.length * first) / (first + second) + 4) at += 1;
  const lines = one ? [text] : [words.slice(0, at).join(" "), words.slice(at).join(" ")];
  const size = one ? LINE_SIZE : MIN_SIZE;
  return (
    <g data-quirks="">
      {lines.map((part, i) => (
        <text key={i} x={room.x} y={one ? room.one : room.two[i]} fontSize={size} fill={INK} {...squeeze(part, size, one ? second : (room.widths[i] ?? second))}>
          {part}
        </text>
      ))}
    </g>
  );
}

const sourceOf = (row: QuirkRow | CustomQuirk): string => ("units" in row ? `${row.apocryphal ? "Apocryphal, " : ""}${row.cite.book} p. ${String(row.cite.page)}` : "Custom");

function Entry({ id, scope, custom, where }: { id: string; scope: "unit" | "weapon"; custom: CustomQuirk[] | undefined; where?: string | undefined }) {
  const row = quirkOf(id, scope, custom);
  return (
    <li>
      <h3>
        {row?.name ?? id}
        {where === undefined ? "" : ` (${where})`}
      </h3>
      <p>{row?.effect ?? "Not a quirk this tool knows."}</p>
      {row && <p className="bt-quirkpage__source">{`${row.kind === "positive" ? "Positive" : "Negative"}. ${sourceOf(row)}`}</p>}
    </li>
  );
}

/** The effects in play, on a printed page of their own. `adjusted`: the weapon table marks a heat figure. */
export default function QuirkPage({ title, quirks, adjusted }: { title: string; quirks: SheetQuirks; adjusted: boolean }) {
  return (
    <section className="bt-quirkpage" aria-label={`${title}: quirks in play`}>
      <h2>{`${title}: quirks in play`}</h2>
      <ul>
        {quirks.unit.map((q, i) => (
          <Entry key={`unit-${String(i)}`} id={q.id} scope="unit" custom={quirks.custom} where={q.detail} />
        ))}
        {quirks.weapons.flatMap((w) => w.ids.map((id) => <Entry key={`${w.label}-${id}`} id={id} scope="weapon" custom={quirks.custom} where={w.label} />))}
      </ul>
      {adjusted && <p>{`In the weapon table, ${HEAT_KEY}.`}</p>}
      <p className="bt-quirkpage__source">Not an official record sheet. Made with Salvage Rights, an unofficial fan project.</p>
    </section>
  );
}

export function QuirksInPlayBox({ on, onChange }: { on: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className="bt-check">
      <input
        type="checkbox"
        checked={on}
        onChange={(event) => {
          onChange(event.target.checked);
        }}
      />
      Quirks in play
    </label>
  );
}

export const printHint = (quirkPage: boolean): string => `Prints on ${quirkPage ? "two or more pages, Letter or A4: the sheet, then its quirks" : "one page, Letter or A4"}. In the print dialog, turn off headers and footers.`;
