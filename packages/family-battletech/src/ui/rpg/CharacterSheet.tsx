// The character record sheet as HTML: the blocks the edition's layout names, in the order and arrangement of the book's printed form,
// drawn in our own look with no logo or art. The same markup is the screen view and what prints. Paper is white with black ink in
// both themes.
import { sheetModel } from "../../rpg/engine/sheet";
import type { SheetBlockModel } from "../../rpg/engine/sheet";
import type { Built } from "../../rpg/engine/build";
import { TRADEMARK_LINE } from "../sheet/RecordSheet";

/** The column headings, by the ids the layouts use. A column with no entry is headed by its own id. */
const HEADINGS: Record<string, string> = {
  score: "Level",
  save: "Saving roll",
  target: "Base target",
  link: "Link",
  min: "Minimum",
  max: "Maximum",
  xp: "XP",
  level: "Skill level",
  "attribute-target": "Attribute target",
  "modified-target": "Modified target",
  roll: "Roll",
  pts: "Points",
  points: "Points",
  status: "Status",
};
const heading = (id: string): string => HEADINGS[id] ?? id;

const PER_ROW = 20;
const CELL = 10;

/** A row of boxes to tick off, drawn small; the count is said in words for a screen reader. */
function Boxes({ count, label, perRow = PER_ROW }: { count: number; label: string; perRow?: number }) {
  const shown = Math.max(0, Math.min(400, Math.trunc(count)));
  const rows = Math.ceil(shown / perRow) || 1;
  const width = perRow * CELL;
  return (
    <svg className="rpg-sheet__boxes" role="img" aria-label={`${label}: ${String(shown)} boxes`} viewBox={`-1 -1 ${String(width + 1)} ${String(rows * CELL + 1)}`} style={{ maxWidth: `${String(width * 1.3)}px` }}>
      {Array.from({ length: shown }, (_, i) => (
        <rect key={i} x={(i % perRow) * CELL} y={Math.floor(i / perRow) * CELL} width={8} height={8} fill="none" stroke="#000" strokeWidth={0.8} />
      ))}
    </svg>
  );
}

function Table({ caption, header, rows }: { caption: string; header: string[]; rows: SheetBlockModel["rows"] }) {
  return (
    <table>
      <caption className="sr-visually-hidden">{caption}</caption>
      <thead>
        <tr>
          {header.map((h, i) => (
            <th key={i} scope="col">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i} className={row.sub ? "rpg-sheet__sub" : undefined}>
            <th scope="row">{row.cells[0]}</th>
            {row.cells.slice(1).map((cell, j) => (
              <td key={j}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Pairs({ rows }: { rows: SheetBlockModel["rows"] }) {
  return (
    <dl>
      {rows.map((row, i) => (
        <div key={i}>
          <dt>{row.cells[0]}</dt>
          <dd>{row.cells[1]}</dd>
        </div>
      ))}
    </dl>
  );
}

function Block({ block }: { block: SheetBlockModel }) {
  const frame = (title: string | undefined, body: React.ReactNode, extra = "") => (
    <div className={`rpg-sheet__block rpg-sheet__${block.kind}${extra}`}>
      {title !== undefined && <h3>{title}</h3>}
      {body}
    </div>
  );
  switch (block.kind) {
    case "identity":
      return frame(undefined, <Pairs rows={block.rows} />);
    case "attributes":
      return frame("Warrior data", <Table caption="Attributes" header={["Attribute", ...(block.header ?? []).slice(1).map(heading)]} rows={block.rows} />);
    case "derived":
      return frame(undefined, <Pairs rows={block.rows} />);
    case "xp":
      return frame("Experience", <Pairs rows={block.rows} />);
    case "locations":
      return frame(
        "Damage by location",
        <ul>
          {block.rows.map((row) => (
            <li key={row.cells[0]}>
              <span>{`${row.cells[0] ?? ""} ${row.cells[1] ?? ""}`}</span>
              <Boxes count={Number(row.cells[1])} label={row.cells[0] ?? ""} perRow={18} />
            </li>
          ))}
        </ul>,
      );
    case "track":
      return frame(block.title, <Boxes count={block.boxes ?? 0} label={block.title ?? "Track"} />);
    case "skills": {
      // The printed form's columns: the rows are cut into as many tables as the layout says, in order.
      const columns = block.split ?? 1;
      const size = Math.ceil(block.rows.length / columns);
      const header = ["Skill", ...(block.header ?? []).slice(1).map(heading)];
      return frame(
        "Skills",
        <div className="rpg-sheet__columns">
          {Array.from({ length: columns }, (_, i) => (
            <Table key={i} caption={columns > 1 ? `Skills, column ${String(i + 1)}` : "Skills"} header={header} rows={block.rows.slice(i * size, (i + 1) * size)} />
          ))}
        </div>,
      );
    }
    case "box":
      return frame(block.title, <p>{block.text}</p>);
    case "traits":
      return frame(block.title ?? "Traits", <Table caption={block.title ?? "Traits"} header={(block.header ?? []).map((h, i) => (i === 0 ? h : heading(h)))} rows={block.rows} />);
    case "weapons":
      return frame("Weapons", <Table caption="Weapons" header={block.header ?? []} rows={block.rows} />);
    case "vehicles":
      return frame("Vehicles", <Pairs rows={block.rows} />);
    case "spas":
      return frame("Special abilities", <Pairs rows={block.rows} />);
  }
}

export default function CharacterSheet({ built }: { built: Built }) {
  const model = sheetModel(built);
  return (
    <>
      {model.pages.map((page, i) => (
        <article key={i} className="rpg-sheet" aria-label={model.title}>
          <header>
            <h2>{model.title}</h2>
            <span>Salvage Rights</span>
          </header>
          <div className="rpg-sheet__grid">
            {page.blocks.map((block, j) => (
              <Block key={j} block={block} />
            ))}
          </div>
          <footer>{`${model.footer} ${TRADEMARK_LINE}`}</footer>
        </article>
      ))}
    </>
  );
}
