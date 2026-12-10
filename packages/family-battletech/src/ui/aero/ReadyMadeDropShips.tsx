// The ready-made DropShips an edition's own book prints, on the AeroTech home: The BattleTech Manual (1987) prints three DropShip record sheets and no rules for
// building one, so each is a fixed unit. A row opens the sheet to look at and print; nothing is saved, because nothing can be changed. The list is the edition's own
// (`rules.fixedDropShips`), so no other edition offers it.
import { Link } from "react-router";
import { aeroEditionName } from "../../data/aero";
import { rulesetOf } from "../../data/rulesets";
import { fireFactorsTotal } from "../../data/manual-1987-dropships";
import { dropShipHref } from "./routes";

export default function ReadyMadeDropShips({ editionId }: { editionId: string }) {
  const ruleset = rulesetOf(editionId);
  const ships = ruleset.rules?.fixedDropShips;
  if (ships === undefined || ships.length === 0) return null;
  return (
    <section className="bt-section" aria-labelledby="aero-dropships">
      <h2 id="aero-dropships">{`Ready-made DropShips: ${aeroEditionName(editionId)}`}</h2>
      <p className="bt-hint">
        The book prints these sheets and no rules for building a DropShip, so they are fixed units: open one to look at it and print it. Each shows the figures its sheet prints (thrust,
        overthrust, structural integrity, heat sinks, the weapons and fire factors of each arc, the boxes of its armor drawing) and nothing else: the book gives no tonnage, cargo, crew or cost.
      </p>
      <ul className="bt-list">
        {ships.map((ship) => (
          <li key={ship.id} className="bt-row">
            <span className="bt-row__text">
              <strong>{`${ship.name} class`}</strong>
              {`, thrust ${String(ship.thrust)}, overthrust ${String(ship.overthrust)}, structural integrity ${String(ship.structuralIntegrity)}, ${String(ship.heatSinks)} heat sinks, ${String(fireFactorsTotal(ship))} fire factors, sheet on PDF page ${String(ship.page)}`}
            </span>
            <span className="bt-row__actions">
              <Link className="bt-button bt-button--secondary" to={dropShipHref(ship.id)}>
                {`Open the ${ship.name} sheet`}
              </Link>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
