import { Link } from "react-router";
import { warPackById, warPackColor } from "../../table/games/war-pack-data";
import {
  SUCCESSION_HOME,
  SUCCESSION_WAR_PACKS,
  SUCCESSION_WAR_PACK_COUNTERS,
} from "./SuccessionHomePage";
import {
  warPackCounterSides,
  warPackTransportMarkers,
  type WarPackCounterSide,
} from "./war-pack-counters";
import WarPackMap from "./WarPackMap";
import WarPackPiece from "./WarPackPiece";
import "./JihadPackPrintPage.scss";

const PACK = warPackById("jihad");
/** A player side starts the pack with this much money (createWarPack gives every player side 6). */
const START_MONEY = 6;
const SIDES = warPackCounterSides(PACK, true);

function unitsLine(side: WarPackCounterSide): string {
  const transports = warPackTransportMarkers(side.counts);
  const markers = transports === 1 ? "1 JumpShip marker" : `${String(transports)} JumpShip markers`;
  return `${String(side.counts.mech)} 'Mechs · ${String(side.counts.conventional)} conventional · ${String(side.counts.militia)} militia · ${markers}`;
}

/**
 * The printable Jihad set for table play: the 3067 map, the setup of the seven sides, the fronts and their counters.
 * The figures come from the war pack; the marks are our own drawings.
 */
export default function JihadPackPrintPage() {
  const owners = Object.fromEntries(
    PACK.regions.map((region) => [region.id, region.owners[PACK.startYear] ?? null]),
  );
  return (
    <div className="sr-page bt-jihad-print">
      <p>
        <Link className="bt-back" to={SUCCESSION_WAR_PACKS}>
          <span aria-hidden="true">&larr; </span>War packs
        </Link>
      </p>
      <h1>The Jihad — printable set</h1>
      <p className="bt-jihad-print__hint">
        The Jihad, {PACK.years}, as a set for the table: the 3067 map, the setup, the fronts and a card of counters for
        each of the seven sides. The pack and its numbers are our own design; every mark on the counters is ours. Print
        at 100%.
      </p>
      <div className="bt-jihad-print__bar">
        <button type="button" className="bt-button" onClick={() => { window.print(); }}>
          Print the set
        </button>
        <Link className="bt-button bt-button--secondary" to={SUCCESSION_WAR_PACK_COUNTERS}>
          Counters and tokens
        </Link>
        <Link className="bt-button bt-button--secondary" to={SUCCESSION_WAR_PACKS}>
          Choose a war pack
        </Link>
      </div>

      <section className="bt-section" aria-labelledby="jihad-print-map">
        <h2 id="jihad-print-map">The map, {PACK.startYear}</h2>
        <div className="bt-jihad-print__map">
          <WarPackMap
            pack={PACK}
            owners={owners}
            legal={[]}
            selected={null}
            caption={`The Jihad start map, ${PACK.startYear}.`}
            onSelect={() => {}}
            readOnly
          />
        </div>
        <ul className="bt-jihad-print__key" aria-label="The colours on the map">
          {PACK.sides.map((side) => (
            <li key={side.id}>
              <span
                className="bt-jihad-print__swatch"
                style={{ background: warPackColor(side.name) }}
                aria-hidden="true"
              />
              {side.name}
            </li>
          ))}
        </ul>
      </section>

      <section className="bt-section bt-jihad-print__setup" aria-labelledby="jihad-print-setup">
        <h2 id="jihad-print-setup">Setup</h2>
        <p>
          Each side starts with its units and {String(START_MONEY)} money, and with the JumpShip 5 markers its force
          needs: a &apos;Mech or militia takes 1 place of lift, a conventional unit 2, and one marker carries 5.
        </p>
        <ul>
          {SIDES.map((side) => (
            <li key={side.key}>
              <strong>{side.name}</strong> — {unitsLine(side)}. Money {String(START_MONEY)}.
            </li>
          ))}
        </ul>
        <p className="bt-hint">{PACK.victory}</p>
      </section>

      <section className="bt-section" aria-labelledby="jihad-print-fronts">
        <h2 id="jihad-print-fronts">The fronts</h2>
        <ul>
          {PACK.fronts.map((front) => (
            <li key={front.name}>
              <strong>{front.name}</strong> (turn {front.turn}): {front.sides.join(" against ")}. {front.rule}
            </li>
          ))}
        </ul>
      </section>

      <section className="bt-section" aria-labelledby="jihad-print-notes">
        <h2 id="jihad-print-notes">Notes</h2>
        <ul>
          {PACK.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </section>

      <section className="bt-section bt-jihad-print__counters" aria-labelledby="jihad-print-counters">
        <h2 id="jihad-print-counters">The counters</h2>
        <p className="bt-hint">
          One card for each side. The unit values are the roll the piece hits on; the JumpShip transport markers carry
          5 places each and have no combat value.
        </p>
        <div className="bt-wp-counters__grid">
          {SIDES.map((side) => (
            <article
              key={side.key}
              className="bt-wp-counters__faction"
              aria-labelledby={`jihad-side-${side.key}`}
            >
              <h3 id={`jihad-side-${side.key}`}>{side.name}</h3>
              <p className="bt-wp-counters__counts">{unitsLine(side)}</p>
              <p className="bt-wp-counters__factionnote">{side.note}</p>
              <div className="bt-wp-counters__pieces">
                {side.pieces.map((piece, index) => (
                  <WarPackPiece
                    key={`${piece.kind}-${String(index)}`}
                    faction={side}
                    kind={piece.kind}
                    value={piece.value}
                  />
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <p className="bt-jihad-print__back">
        <Link to={SUCCESSION_HOME}>Back to Succession Wars</Link>
      </p>
    </div>
  );
}
