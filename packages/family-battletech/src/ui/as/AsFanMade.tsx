// The fan-made designs of the Fan TROs on the Alpha Strike home: each opens as a converted card to check and save (AsUnitPage.tsx). A saved card is an
// ordinary unit of the player's, so a force, the table and an Aces game can take it.
import { Link } from "react-router";
import { PLEIADES_WITHOUT_CARD } from "../../data/fan-tro-wiring";
import { PLEIADES_DESIGNS, pleiadesDesignId } from "../../data/pleiades-designs";
import { SAMPSON_FIGHTERS, SAMPSON_LARGE, sampsonFighterId, sampsonLargeId, sampsonLargeName } from "../../data/sampson-aero";
import { SAMPSON_SPECS, sampsonDesignId } from "../../data/sampson-designs";
import { TEAM_SAMPLES } from "../../data/team-samples";

interface FanCard {
  id: string;
  name: string;
}

const MAKERS: readonly { name: string; cards: readonly FanCard[] }[] = [
  {
    name: "Sampson Mechanized Industries",
    cards: [
      ...SAMPSON_SPECS.map((spec) => ({ id: sampsonDesignId(spec), name: spec.name })),
      ...SAMPSON_FIGHTERS.map((spec) => ({ id: sampsonFighterId(spec), name: spec.name })),
      ...SAMPSON_LARGE.map((spec) => ({ id: sampsonLargeId(spec), name: sampsonLargeName(spec) })),
    ],
  },
  { name: "Pleiades Mechworks", cards: PLEIADES_DESIGNS.filter((spec) => !PLEIADES_WITHOUT_CARD.includes(spec.name)).map((spec) => ({ id: pleiadesDesignId(spec), name: spec.name })) },
  { name: "Salvage Rights Archive Team", cards: TEAM_SAMPLES.map((spec) => ({ id: spec.id, name: spec.mode === "" ? spec.name : `${spec.name} (${spec.mode})` })) },
];

export default function AsFanMade() {
  return (
    <section className="bt-section" aria-labelledby="as-fan-made">
      <h2 id="as-fan-made">Fan-made designs</h2>
      <p className="bt-hint">
        The designs of the Fan TROs, converted from their Classic or AeroTech records. Open one to check its card; it is saved only when you press Save, and then
        your forces and Aces games can use it. Never OFFICIAL.
      </p>
      {MAKERS.map((maker) => (
        <details key={maker.name}>
          <summary>{`${maker.name} (${String(maker.cards.length)})`}</summary>
          <ul className="bt-list">
            {maker.cards.map((card) => (
              <li key={card.id} className="bt-row">
                <span className="bt-row__text">{card.name}</span>
                <span className="bt-row__actions">
                  <Link className="bt-button bt-button--secondary" aria-label={`${card.name}: open the card`} to={`/battletech/alpha-strike/unit?id=${encodeURIComponent(card.id)}`}>
                    Open
                  </Link>
                </span>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </section>
  );
}
