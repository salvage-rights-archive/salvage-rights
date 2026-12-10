// A DropShip record sheet as The BattleTech Manual (1987, PDF pages 95-97) prints it: the class name over thrust, overthrust and structural integrity with the
// row of integrity boxes, the total heat sinks with their grid, the hull with the grids of armor boxes where the sheet puts them, and a block of weapons and fire
// factors for each firing arc, where the sheet puts it. Our own drawing, 1700 by 2200 units like the other Classic sheets: no page image, no illustration, no logo;
// the hull is drawn round the box grids. The sheet is paper: white, black ink. Pure: it reads nothing but its props. The text copy is `DropShipText`.
import type { DropShipArea, FixedDropShip } from "../../../data/master-rules";
import { armorBoxesByArea } from "../../../data/manual-1987-dropships";
import { TRADEMARK_LINE } from "../../sheet/RecordSheet";
import { INK, squeeze } from "../../sheet/text";

const W = 1700;
const H = 2200;
const AREAS: readonly DropShipArea[] = ["nose", "left side", "right side", "fuselage", "engine", "unplaced"];

/** "2 Medium lasers": the count and the name, with an s where there is more than one (the way the sheet words its lists). */
export const weaponText = (weapon: { count: number; name: string }): string => `${String(weapon.count)} ${weapon.name}${weapon.count > 1 ? "s" : ""}`;

/** The cells of one grid, as offsets from its centre. A grid fills its rows from the top, the last row part full. */
function gridCells(boxes: number, cols: number, cell: number): { x: number; y: number }[] {
  const rows = Math.ceil(boxes / cols);
  return Array.from({ length: boxes }, (_, i) => ({ x: ((i % cols) - (cols - 1) / 2) * cell, y: (Math.floor(i / cols) - (rows - 1) / 2) * cell }));
}

/** The convex hull of points (Andrew's chain), for the hull outline. */
function hullOf(points: readonly [number, number][]): [number, number][] {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: [number, number], a: [number, number], b: [number, number]): number => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const build = (list: readonly [number, number][]): [number, number][] => {
    const out: [number, number][] = [];
    for (const p of list) {
      while (out.length >= 2 && cross(out[out.length - 2] as [number, number], out[out.length - 1] as [number, number], p) <= 0) out.pop();
      out.push(p);
    }
    out.pop();
    return out;
  };
  return [...build(sorted), ...build([...sorted].reverse())];
}

export default function BookDropShipSheet({ ship, book }: { ship: FixedDropShip; book: string }) {
  const totals = armorBoxesByArea(ship);
  const half = ship.structuralIntegrity > 11 ? Math.ceil(ship.structuralIntegrity / 2) : ship.structuralIntegrity;
  const siRows = ship.structuralIntegrity > 11 ? 2 : 1;
  // Each grid's corners, turned about its centre, so the hull can be drawn round all of them.
  const corners = ship.armor.flatMap((g): [number, number][] => {
    const rows = Math.ceil(g.boxes / g.cols);
    const hw = (g.cols * ship.cell) / 2;
    const hh = (rows * ship.cell) / 2;
    const a = ((g.rot ?? 0) * Math.PI) / 180;
    return ([[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]] as const).map(([dx, dy]): [number, number] => [g.x + dx * Math.cos(a) - dy * Math.sin(a), g.y + dx * Math.sin(a) + dy * Math.cos(a)]);
  });
  const pad = 40;
  // Grow the hull outward from its centre by the padding, so the grids sit inside it.
  const hull = hullOf(corners);
  const cx = hull.reduce((s, p) => s + p[0], 0) / hull.length;
  const cy = hull.reduce((s, p) => s + p[1], 0) / hull.length;
  const outline = hull.map(([x, y]): [number, number] => {
    const d = Math.hypot(x - cx, y - cy) || 1;
    return [x + ((x - cx) / d) * pad, y + ((y - cy) / d) * pad];
  });
  const label = `${ship.name} class DropShip record sheet. Thrust ${String(ship.thrust)}, overthrust ${String(ship.overthrust)}, structural integrity ${String(ship.structuralIntegrity)}, total heat sinks ${String(ship.heatSinks)}.`;
  return (
    <svg className="bt-sheet bt-book-sheet" viewBox={`0 0 ${String(W)} ${String(H)}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label={label} xmlns="http://www.w3.org/2000/svg" fontFamily="Arial, Helvetica, sans-serif" data-form="dropship" data-ship={ship.id}>
      <rect width={W} height={H} fill="#fff" />
      <rect x={30} y={30} width={W - 60} height={2080} fill="none" stroke={INK} strokeWidth={5} />

      <g data-block="header">
        <rect x={60} y={60} width={740} height={470} fill="#fff" stroke={INK} strokeWidth={5} />
        <text className="bt-sheet__head" x={84} y={124} fontSize={46} fill={INK} {...squeeze(`${ship.name.toUpperCase()} CLASS DROPSHIP`, 46, 440)}>{`${ship.name.toUpperCase()} CLASS DROPSHIP`}</text>
        <line x1={84} y1={136} x2={520} y2={136} stroke={INK} strokeWidth={3} />
        <text x={84} y={190} fontSize={34} fontWeight={700} fill={INK}>{`Thrust: ${String(ship.thrust)}`}</text>
        <text x={84} y={234} fontSize={34} fontWeight={700} fill={INK}>{`Overthrust: ${String(ship.overthrust)}`}</text>
        <text x={84} y={278} fontSize={34} fontWeight={700} fill={INK}>{`Structural Integrity: ${String(ship.structuralIntegrity)}`}</text>
        {Array.from({ length: ship.structuralIntegrity }, (_, i) => (
          <rect key={i} data-si-box={i + 1} x={84 + (i % half) * 40} y={296 + Math.floor(i / half) * 40} width={40} height={40} fill="#fff" stroke={INK} strokeWidth={3} />
        ))}
        <text x={84} y={siRows === 2 ? 444 : 404} fontSize={34} fontWeight={700} fill={INK}>{`Total Heat Sinks ${String(ship.heatSinks)}`}</text>
        {Array.from({ length: ship.heatSinks }, (_, i) => (
          <rect key={i} data-heat-box={i + 1} x={540 + (i % 10) * 22} y={84 + Math.floor(i / 10) * 22} width={22} height={22} fill="#fff" stroke={INK} strokeWidth={1.5} />
        ))}
      </g>

      <g data-block="hull">
        <polygon points={outline.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ")} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {ship.armor.map((group) => (
          <g key={group.id} data-armor-group={group.id} data-area={group.area} data-boxes={group.boxes} transform={`translate(${String(group.x)} ${String(group.y)}) rotate(${String(group.rot ?? 0)})`}>
            {gridCells(group.boxes, group.cols, ship.cell).map((c, i) => (
              <rect key={i} x={c.x - ship.cell / 2} y={c.y - ship.cell / 2} width={ship.cell} height={ship.cell} fill="#fff" stroke={INK} strokeWidth={1.5} />
            ))}
          </g>
        ))}
      </g>

      {ship.arcs.map((arc) => (
        <g key={arc.id} data-arc={arc.id} data-fire-factors={arc.fireFactors}>
          <text x={arc.at.x} y={arc.at.y} fontSize={32} fontWeight={700} fill={INK} {...squeeze(`${arc.label} Weapons`, 32, 380, true)}>{`${arc.label} Weapons`}</text>
          <text x={arc.at.x} y={arc.at.y + 38} fontSize={32} fontWeight={700} fill={INK}>{`Fire Factors: ${String(arc.fireFactors)}`}</text>
          {arc.weapons.map((weapon, i) => (
            <text key={weapon.name} x={arc.at.x} y={arc.at.y + 76 + i * 34} fontSize={30} fill={INK} data-weapon="">{weaponText(weapon)}</text>
          ))}
        </g>
      ))}

      <g data-block="key">
        <text x={60} y={1830} fontSize={28} fontWeight={700} fill={INK}>Armor boxes by area (the sheet's own key)</text>
        {AREAS.filter((area) => totals[area] > 0).map((area, i) => (
          <text key={area} x={60} y={1874 + i * 38} fontSize={28} fill={INK} data-key-area={area}>{`${area === "unplaced" ? "Not named by the key" : `${area[0]?.toUpperCase() ?? ""}${area.slice(1)} boxes`}: ${String(totals[area])}`}</text>
        ))}
      </g>
      <text x={60} y={2134} fontSize={22} fill={INK} {...squeeze(`${book}, PDF page ${String(ship.page)}. Our own drawing of the book's sheet; the book gives no tonnage, cargo or cost for it.`, 22, 1580)}>{`${book}, PDF page ${String(ship.page)}. Our own drawing of the book's sheet; the book gives no tonnage, cargo or cost for it.`}</text>
      <text x={W / 2} y={2186} fontSize={20} textAnchor="middle" fill={INK} {...squeeze(TRADEMARK_LINE, 20, 1600)}>{TRADEMARK_LINE}</text>
    </svg>
  );
}

/** The sheet as text, for a screen reader and the page below the sheet: every figure the drawing carries. */
export function DropShipText({ ship, book }: { ship: FixedDropShip; book: string }) {
  const totals = armorBoxesByArea(ship);
  return (
    <section className="sr-visually-hidden bt-sheet-text" aria-labelledby={`dropship-text-${ship.id}`}>
      <h2 id={`dropship-text-${ship.id}`}>The record sheet as text</h2>
      <dl>
        <div><dt>Class</dt><dd>{`${ship.name} class DropShip`}</dd></div>
        <div><dt>Thrust</dt><dd>{String(ship.thrust)}</dd></div>
        <div><dt>Overthrust</dt><dd>{String(ship.overthrust)}</dd></div>
        <div><dt>Structural integrity</dt><dd>{String(ship.structuralIntegrity)}</dd></div>
        <div><dt>Total heat sinks</dt><dd>{String(ship.heatSinks)}</dd></div>
        <div><dt>Source</dt><dd>{`${book}, PDF page ${String(ship.page)}`}</dd></div>
      </dl>
      <table>
        <caption>Firing arcs, fire factors and weapons</caption>
        <thead>
          <tr>
            <th scope="col">Arc</th>
            <th scope="col">Fire factors</th>
            <th scope="col">Weapons</th>
          </tr>
        </thead>
        <tbody>
          {ship.arcs.map((arc) => (
            <tr key={arc.id}>
              <th scope="row">{arc.label}</th>
              <td>{String(arc.fireFactors)}</td>
              <td>{arc.weapons.map(weaponText).join(", ")}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h3>Armor boxes</h3>
      <ul>
        {AREAS.filter((area) => totals[area] > 0).map((area) => (
          <li key={area}>{`${area === "unplaced" ? "Not named by the sheet's key" : area}: ${String(totals[area])}`}</li>
        ))}
      </ul>
      <h3>Not printed on the sheet</h3>
      <p>{ship.notPrinted.join(", ")}</p>
      {ship.notes.map((note) => (
        <p key={note.text}>{`${note.text} (PDF page ${String(note.page)})`}</p>
      ))}
    </section>
  );
}
