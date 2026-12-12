import { editionName } from "../../data/editions";
import { findDesign } from "../../scenarios/designs";
import { availabilityIn } from "../../scenarios/editions";
import type { Placement, RosterEntry, Scenario } from "../../scenarios/types";

/** How the edition the page plays under treats a scenario, in words (never by colour alone). */
export function availabilityLine(scenario: Scenario, edition: string | null): string {
  if (edition === null) return "Reading the edition this device plays under.";
  const name = editionName(edition);
  const status = availabilityIn(scenario, edition);
  if (status === "canon") return `Canon in ${name}: the scenario was printed in or after its year, in a book of the licensed era.`;
  if (status === "apocryphal") return `Apocryphal (Licensed non-canon) in ${name}: printed after the licence ended, so it is never marked OFFICIAL here.`;
  return `${name} was printed before this scenario, so it does not offer it.`;
}

const unitName = (entry: RosterEntry): string =>
  "stock" in entry.design ? entry.design.stock.name : [entry.design.chassis, entry.design.model].filter((part): part is string => part !== undefined).join(" ");

const pilotLine = (entry: RosterEntry): string => {
  const pilot = entry.pilot;
  if (pilot === undefined) return "";
  const skills = pilot.piloting !== undefined && pilot.gunnery !== undefined ? `Piloting ${String(pilot.piloting)}, Gunnery ${String(pilot.gunnery)}` : "";
  const detail = [pilot.rating, skills].filter((part) => part !== undefined && part !== "").join(", ");
  return ` Pilot ${pilot.name}${detail === "" ? "" : ` (${detail})`}.`;
};

const placementLine = (placement: Placement): string => {
  if (placement.kind === "hold") return ` ${placement.text}`;
  if (placement.kind === "hex") return ` Starts on column ${String(placement.at.column)}, row ${String(placement.at.row)}.`;
  return " Starts on its side's ground.";
};

/** The card of a scenario: where it is printed, how the edition treats it, its forces, rules and the ways to win. */
export default function ScenarioCard({ scenario, edition, unresolvedKeys }: { scenario: Scenario; edition: string | null; unresolvedKeys?: readonly string[] }) {
  const { source } = scenario;
  const pages = source.pages[0] === source.pages[1] ? `p. ${String(source.pages[0])}` : `pp. ${String(source.pages[0])}-${String(source.pages[1])}`;
  const missing = new Set(unresolvedKeys ?? scenario.sides.flatMap((side) => side.roster.filter((entry) => "chassis" in entry.design && findDesign(entry.design) === null).map((entry) => entry.key)));
  return (
    <article className="bt-scenario" aria-labelledby={`scn-${scenario.id}`}>
      <h3 id={`scn-${scenario.id}`}>{scenario.name}</h3>
      <p>
        {`${source.book}, ${pages} (${String(source.year)})${source.inUniverse === undefined ? "" : `. Set on ${source.inUniverse}`}.`}
      </p>
      <p role="status">{availabilityLine(scenario, edition)}</p>
      <p className="bt-hint">{`Rules asked for: ${scenario.baseRules.join(", ")}. Turn limit: ${scenario.turnLimit === null ? "none printed" : String(scenario.turnLimit)}.`}</p>
      {missing.size > 0 && (
        <p role="note">
          {`Not complete: ${String(missing.size)} of the units named here are not in the app yet. They are listed below with a flag and are not placed on the board.`}
        </p>
      )}
      {scenario.sides.map((side) => (
        <section key={side.name} aria-label={side.name}>
          <h4>{`${side.name}${side.role === undefined ? "" : ` (${side.role})`}`}</h4>
          <p>{side.deployment}</p>
          <ul className="bt-list">
            {side.roster.map((entry) => (
              <li key={entry.key}>
                {`${unitName(entry)}.${pilotLine(entry)}${placementLine(entry.placement)}`}
                {missing.has(entry.key) && <strong>{" Not in the app yet (unresolved)."}</strong>}
              </li>
            ))}
          </ul>
        </section>
      ))}
      {scenario.rules.length > 0 && (
        <section aria-label="Special rules">
          <h4>Special rules</h4>
          <ul className="bt-list">
            {scenario.rules.map((rule) => (
              <li key={`${rule.option}-${rule.text}`}>{rule.text}</li>
            ))}
          </ul>
        </section>
      )}
      <section aria-label="Victory">
        <h4>Victory and scoring</h4>
        {scenario.sides.map((side, index) => (
          <div key={side.name}>
            <p>{side.name}</p>
            <ul className="bt-list">
              {scenario.victory
                .filter((tier) => tier.side === index)
                .map((tier) => (
                  <li key={`${tier.label}-${tier.text}`}>{`${tier.label}, ${String(tier.score)} point${Math.abs(tier.score) === 1 ? "" : "s"}: ${tier.text}`}</li>
                ))}
            </ul>
          </div>
        ))}
      </section>
      {scenario.notes.map((note) => (
        <p key={note} className="bt-hint">
          {note}
        </p>
      ))}
      {(scenario.slips ?? []).map((slip) => (
        <p key={slip} className="bt-hint">{`Printed slip: ${slip}`}</p>
      ))}
    </article>
  );
}
