import { Link } from "react-router";
import { SUCCESSION_HOME, SUCCESSION_WAR_PACKS } from "./SuccessionHomePage";
import {
  warPackTransportMarkers,
  WAR_PACK_COUNTER_GROUPS,
  WAR_PACK_PIECE_BASE_VALUE,
  type WarPackCounterSide,
} from "./war-pack-counters";
import WarPackPiece from "./WarPackPiece";
import "./war-pack-counters.scss";

const TOTAL_PIECES = WAR_PACK_COUNTER_GROUPS.reduce(
  (sum, group) => sum + group.sides.reduce((count, side) => count + side.pieces.length, 0),
  0,
);
const TOTAL_CARDS = WAR_PACK_COUNTER_GROUPS.reduce((sum, group) => sum + group.sides.length, 0);

function countsLine(side: WarPackCounterSide): string {
  const units = side.counts.mech + side.counts.conventional + side.counts.militia;
  if (units === 0) return "No units in this pack · tokens only";
  const mech =
    side.startMech === undefined
      ? `${side.counts.mech} 'Mechs`
      : `${side.counts.mech} 'Mechs (${side.startMech} at start, ${side.counts.mech - side.startMech} in turn 3)`;
  const parts = [mech, `${side.counts.conventional} conventional`];
  if (side.counts.militia > 0) parts.push(`${side.counts.militia} militia`);
  const transports = warPackTransportMarkers(side.counts);
  parts.push(transports === 0 ? "no JumpShip markers" : `${transports} JumpShip marker${transports === 1 ? "" : "s"}`);
  return parts.join(" · ");
}

/**
 * The full counter and token set for the sides added after the original five Great Houses. The pack membership,
 * unit counts and combat edge come from the war-pack data; the marks are our own drawings.
 */
export default function WarPackCountersPage() {
  const base = WAR_PACK_PIECE_BASE_VALUE;
  return (
    <div className="sr-page bt-wp-counters">
      <h1>War pack counters and tokens</h1>
      <p className="bt-wp-counters__hint">
        The full set for the added sides in the war packs, with the transport markers each side needs. The Great Houses
        and the Lyran Alliance keep their published colours and pieces; every mark on this sheet is ours. Print at 100%:
        1-inch unit counters, 3/4-inch leader, JumpShip transport and factory tokens, 1/2-inch control tokens, and
        0.7-inch C-bill hexes.
      </p>
      <div className="bt-wp-counters__bar">
        <button type="button" className="bt-button" onClick={() => { window.print(); }}>
          Print the full set
        </button>
        <Link className="bt-button bt-button--secondary" to={SUCCESSION_WAR_PACKS}>
          War packs
        </Link>
      </div>
      <section className="bt-section" aria-labelledby="war-pack-counter-sheet">
        <h2 id="war-pack-counter-sheet">The full set</h2>
        <p className="bt-hint bt-wp-counters__hint">
          The original counters were coloured squares with a unit crest and a combat value, black conventional
          counters, green leaders, and tokens for JumpShips, factories, money and control. We keep that language here.
        </p>
        <p className="bt-hint bt-wp-counters__legend">
          The full set is {TOTAL_PIECES} pieces on {TOTAL_CARDS} cards. Unit values are the roll the piece hits on:
          &apos;Mech {base.mech}, conventional {base.conventional}, militia {base.militia}, plus the side&apos;s Clan
          bonus (+1). Leader {base.leader}, factory {base.factory}, C-bill {base.resource}, control {base.control}. The
          JumpShip 5 transport marker has no combat value: it carries 5 places. Every side gets the markers its force
          needs, one for each 5 places of lift, where a &apos;Mech or militia takes 1 and a conventional unit takes 2.
          Each card prints the side&apos;s full count for that pack; a faction in two packs gets a card for each.
        </p>
        {WAR_PACK_COUNTER_GROUPS.map((group) => (
          <section key={group.id} className="bt-wp-counters__pack" aria-labelledby={`pack-${group.id}`}>
            <h3 id={`pack-${group.id}`}>{group.title}</h3>
            <p className="bt-wp-counters__packyears">
              {group.years} · {group.sides.length} added sides
            </p>
            <div className="bt-wp-counters__grid">
              {group.sides.map((side) => (
                <article
                  key={side.key}
                  className="bt-wp-counters__faction"
                  aria-labelledby={`side-${side.key}`}
                >
                  <h4 id={`side-${side.key}`}>{side.name}</h4>
                  <p className="bt-wp-counters__counts">{countsLine(side)}</p>
                  <p className="bt-wp-counters__factionnote">{side.note}</p>
                  <div className="bt-wp-counters__pieces">
                    {side.pieces.map((piece, index) => (
                      <WarPackPiece
                        key={`${piece.kind}-${index}`}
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
        ))}
      </section>
      <p className="bt-wp-counters__back">
        <Link to={SUCCESSION_HOME}>Back to Succession Wars</Link>
      </p>
    </div>
  );
}
