import { Link } from "react-router";
import { SUCCESSION_HOME, SUCCESSION_WAR_PACKS } from "./SuccessionHomePage";
import { WAR_PACK_FACTIONS, WAR_PACK_PIECE_ORDER } from "./war-pack-counters";
import WarPackPiece from "./WarPackPiece";
import "./war-pack-counters.scss";

/**
 * The counter and token sheet for the factions added after the original five Great Houses. The original game's
 * counters carried a colour, a crest and a combat value, and its tokens marked JumpShips, factories, money and
 * control; this sheet keeps that language with our own marks.
 */
export default function WarPackCountersPage() {
  return (
    <div className="sr-page bt-wp-counters">
      <h1>War pack counters and tokens</h1>
      <p className="bt-wp-counters__hint">
        Our own counters and tokens for the factions added in the late-era war packs. The five Great Houses keep their
        published colours and pieces; every mark on this sheet is ours. Print at 100%: 1-inch unit counters,
        3/4-inch leader, JumpShip and factory tokens, 1/2-inch control tokens, and 0.7-inch C-bill hexes.
      </p>
      <div className="bt-wp-counters__bar">
        <button type="button" className="bt-button" onClick={() => { window.print(); }}>
          Print this sheet
        </button>
        <Link className="bt-button bt-button--secondary" to={SUCCESSION_WAR_PACKS}>
          War packs
        </Link>
      </div>
      <section className="bt-section" aria-labelledby="war-pack-counter-sheet">
        <h2 id="war-pack-counter-sheet">The sheet</h2>
        <p className="bt-hint bt-wp-counters__hint">
          The original counters were coloured squares with a unit crest and a combat value, black conventional
          counters, green leaders, and tokens for JumpShips, factories, money and control. We keep that language here.
        </p>
        <p className="bt-hint bt-wp-counters__legend">
          One of each kind per faction. 4 is the &apos;Mech combat value, 3 the conventional value, 1 the JumpShip,
          and 5 the C-bill value. This is a sample sheet, not a full order of battle.
        </p>
        <div className="bt-wp-counters__grid">
          {WAR_PACK_FACTIONS.map((faction) => (
            <article
              key={faction.id}
              className="bt-wp-counters__faction"
              aria-labelledby={`faction-${faction.id}`}
            >
              <h3 id={`faction-${faction.id}`}>{faction.name}</h3>
              <p className="bt-wp-counters__packs">{faction.packs.join(" · ")}</p>
              <p className="bt-wp-counters__factionnote">{faction.note}</p>
              <div className="bt-wp-counters__pieces">
                {WAR_PACK_PIECE_ORDER.map((kind) => (
                  <WarPackPiece key={kind} faction={faction} kind={kind} />
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>
      <p className="bt-wp-counters__back">
        <Link to={SUCCESSION_HOME}>Back to Succession Wars</Link>
      </p>
    </div>
  );
}
