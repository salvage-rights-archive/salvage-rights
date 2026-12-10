import type { PrintArc } from "../../rules/as-print";

/**
 * The firing arcs of a large aerospace unit (Small Craft, DropShip, JumpShip, WarShip, space station) as the back of its card prints them: for each arc, a row
 * for each weapon class (standard, capital, sub-capital, missile) with its Short, Medium, Long and Extreme damage (Alpha Strike Companion pp. 100-103, 114).
 */
export default function AsArcsTable({ arcs, title }: { arcs: PrintArc[]; title: string }) {
  if (arcs.length === 0) return null;
  return (
    <table className="as-arcs">
      <caption>{title}</caption>
      <thead>
        <tr>
          <th scope="col">Arc</th>
          <th scope="col">Class</th>
          <th scope="col">S (+0)</th>
          <th scope="col">M (+2)</th>
          <th scope="col">L (+4)</th>
          <th scope="col">E (+6)</th>
        </tr>
      </thead>
      <tbody>
        {arcs.flatMap((arc) => {
          const extra = arc.specials !== "";
          const span = arc.rows.length + (extra ? 1 : 0);
          if (span === 0)
            return [
              <tr key={arc.name}>
                <th scope="row">{arc.name}</th>
                <td colSpan={5}>no weapons</td>
              </tr>,
            ];
          const rows = arc.rows.map((row, i) => (
            <tr key={`${arc.name}-${row.cls}`}>
              {i === 0 && (
                <th scope="row" rowSpan={span}>
                  {arc.name}
                </th>
              )}
              <td>{row.cls}</td>
              <td>{row.s}</td>
              <td>{row.m}</td>
              <td>{row.l}</td>
              <td>{row.e}</td>
            </tr>
          ));
          if (extra)
            rows.push(
              <tr key={`${arc.name}-spe`}>
                {arc.rows.length === 0 && <th scope="row">{arc.name}</th>}
                <td>SPE</td>
                <td colSpan={4}>{arc.specials}</td>
              </tr>,
            );
          return rows;
        })}
      </tbody>
    </table>
  );
}
