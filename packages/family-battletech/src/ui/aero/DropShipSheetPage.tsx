// The record sheet of a ready-made DropShip: one of the fixed units an edition's own book prints as a sheet with no construction rules (The BattleTech Manual's Leopard,
// Union and Overlord). Nothing is saved or edited: the sheet is drawn from the edition's data, with a short bar above it (not printed). A ship or edition not offered gets a
// plain note and the way back, never an empty page.
import { Link, useSearchParams } from "react-router";
import { rulesetOf } from "../../data/rulesets";
import { aeroEditionName } from "../../data/aero";
import BookDropShipSheet, { DropShipText } from "./sheet/BookDropShipSheet";
import { AERO_HOME, DROPSHIP_EDITION } from "./routes";
import "./aero.scss";

export default function DropShipSheetPage() {
  const [params] = useSearchParams();
  const id = params.get("id") ?? "";
  const edition = DROPSHIP_EDITION;
  const ruleset = rulesetOf(edition);
  const ship = ruleset.rules?.fixedDropShips?.find((one) => one.id === id);
  if (ruleset.rules?.fixedDropShips === undefined || ship === undefined) {
    return (
      <div className="sr-page">
        <h1>DropShip record sheet</h1>
        <p>That DropShip is not offered by this edition.</p>
        <p>
          <Link className="sr-action" to={AERO_HOME}>
            Back to AeroTech
          </Link>
        </p>
      </div>
    );
  }
  const book = ruleset.rules.book;
  return (
    <div className="sr-page bt-sheetpage">
      <div className="bt-sheetpage__bar">
        <h1 tabIndex={-1}>{`${ship.name} class DropShip record sheet`}</h1>
        <div className="bt-actions">
          <Link className="bt-back" to={AERO_HOME}>
            <span aria-hidden="true">&larr; </span>AeroTech
          </Link>
          <button
            type="button"
            className="bt-button"
            onClick={() => {
              window.print();
            }}
          >
            Print
          </button>
        </div>
        <p className="bt-hint">{`A ready-made DropShip of ${aeroEditionName(edition)}: the book prints this sheet and no rules for building a DropShip, so it is a fixed unit, shown and printed as the book gives it. Prints on one page, Letter or A4. In the print dialog, turn off headers and footers.`}</p>
        <p className="bt-hint">{`Not printed on the sheet, so not given here: ${ship.notPrinted.join(", ")}.`}</p>
      </div>
      <BookDropShipSheet ship={ship} book={book} />
      <DropShipText ship={ship} book={book} />
    </div>
  );
}
