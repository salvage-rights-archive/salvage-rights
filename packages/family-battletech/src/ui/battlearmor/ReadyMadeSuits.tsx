// The ready-made battle armor of the current Classic editions, on the home screen under Add: Pleiades Mechworks' suits. Each opens as a preview
// in the editor and is kept only when Save is pressed there.
import { Link } from "react-router";
import { pleiadesDesignId } from "../../data/pleiades-designs";
import { PLEIADES_SUITS } from "../../data/pleiades-suits";
import { editorHref, sheetHref } from "./routes";

export function ReadyMadeSuits() {
  return (
    <div className="bt-ready">
      <h3>Ready-made units</h3>
      <ul className="bt-list">
        {PLEIADES_SUITS.map((spec) => {
          const id = pleiadesDesignId(spec);
          return (
            <li key={id} className="bt-row">
              <span className="bt-row__text">
                <strong>{spec.name}</strong>, {spec.book}, Fan-made, not OFFICIAL
              </span>
              <span className="bt-row__actions">
                <Link className="bt-button bt-button--secondary" aria-label={`Open ${spec.name}`} to={editorHref(id)}>
                  Open
                </Link>
                <Link className="bt-button bt-button--secondary" aria-label={`${spec.name}: Record sheet`} to={sheetHref(id)}>
                  Record sheet
                </Link>
              </span>
              <p className="bt-hint">{spec.note}</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
