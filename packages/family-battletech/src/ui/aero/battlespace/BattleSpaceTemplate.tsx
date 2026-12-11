// The critical damage template of a DropShip's BattleSpace record sheet (data/battlespace-template.ts): the box the Rulebook prints on p. 21, twelve columns, the forward half on
// the left and the aft half on the right, each cell a box to cross out. Only the DropShip's layout is held; the sheet says where the layout is our reading.
import {
  BS_DROPSHIP_TEMPLATE,
  BS_TEMPLATE_PAGE,
} from "../../../data/battlespace-template";

const HALF = [1, 2, 3, 4, 5, 6];

export default function BattleSpaceTemplate() {
  return (
    <div className="bs-template">
      <table className="bs-template__grid">
        <caption>
          {`Critical damage template of a DropShip, as the Rulebook prints it on p. ${String(BS_TEMPLATE_PAGE)}. Roll one die for the half (1 to 3 forward, 4 to 6 aft) and one for the column, then cross out boxes down the column, one for each point of damage.`}
        </caption>
        <colgroup>
          {Array.from({ length: 12 }, (_unused, i) => (
            <col key={i} />
          ))}
        </colgroup>
        <thead>
          <tr>
            <th scope="colgroup" colSpan={6}>
              First die 1 to 3: forward
            </th>
            <th scope="colgroup" colSpan={6}>
              First die 4 to 6: aft
            </th>
          </tr>
          <tr>
            {[...HALF, ...HALF].map((n, i) => (
              <th key={i} scope="col" aria-label={`Column ${String(n)}`}>
                {n}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {BS_DROPSHIP_TEMPLATE.map((row, r) => (
            <tr key={r}>
              {row.map((cell, i) =>
                cell.label === "" ? (
                  <td key={i} colSpan={cell.span} className="bs-template__box">
                    <span className="sr-visually-hidden">Box</span>
                  </td>
                ) : (
                  <td
                    key={i}
                    colSpan={cell.span}
                    className={
                      cell.ourReading === true
                        ? "bs-template__cell bs-template__cell--ours"
                        : "bs-template__cell"
                    }
                  >
                    {cell.label}
                    {cell.ourReading === true && (
                      <span className="bs-template__mark"> (our reading)</span>
                    )}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="bs-template__note">
        {`The layout is the book's printed DropShip box (p. ${String(BS_TEMPLATE_PAGE)}), which has three cargo bays and a CIC; the book gives each class of ship its own layout and the others are not in our copy of the book, so this one is drawn for every DropShip. Labels marked "our reading" are hidden under the example's marking on the page and are read from its text; the cell widths are our reading of the scan.`}
      </p>
    </div>
  );
}
