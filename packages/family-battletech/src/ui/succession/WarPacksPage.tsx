import { useState } from "react";
import { Link } from "react-router";
import { WAR_PACKS, warPackById, type WarPackId } from "../../table/games/war-pack-data";
import {
  createWarPack,
  warPackAction,
  warPackView,
  type WarPackAction,
  type WarPackState,
} from "../../table/games/war-packs";
import { SUCCESSION_HOME, SUCCESSION_WAR_PACK_COUNTERS, SUCCESSION_WAR_PACK_TABLE } from "./SuccessionHomePage";
import WarPackBoard from "./WarPackBoard";
import { warPackSeatCount } from "../../table/games/war-pack-table";

export const WAR_PACKS_PATH = "/battletech/succession-wars/war-packs";

/** The war packs, from the Reunification War to the ilClan Trial, played hot-seat on one device. */
export default function WarPacksPage() {
  const [packId, setPackId] = useState<WarPackId | null>(null);
  const [state, setState] = useState<WarPackState | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  const start = (id: WarPackId) => {
    setPackId(id);
    setState(createWarPack(id));
    setProblem(null);
  };

  const act = (action: WarPackAction) => {
    if (state === null) return;
    const result = warPackAction(state, action);
    if (result.error !== undefined) {
      setProblem(result.error);
      return;
    }
    setProblem(null);
    if (result.state !== undefined) setState(result.state);
  };

  if (packId === null || state === null) {
    return (
      <div className="sr-page">
        <h1>BattleTech war packs</h1>
        <p>
          The war packs, played hot-seat on this device. Pick a pack to start. Each pack also plays on a shared table,
          with one seat for each side it plays.
        </p>
        <section className="bt-section" aria-labelledby="war-pack-picker">
          <h2 id="war-pack-picker">Choose a pack</h2>
          <ul className="bt-war-packs">
            {WAR_PACKS.map((pack) => (
              <li key={pack.id}>
                <h3>{pack.title}</h3>
                <p>
                  {pack.years} · {String(pack.turns)} turns · {String(pack.regions.length)} named worlds · up to{" "}
                  {String(warPackSeatCount(pack.id))} players
                </p>
                <p>{pack.victory}</p>
                <button className="bt-button" type="button" onClick={() => start(pack.id)}>
                  Start {pack.title}
                </button>
              </li>
            ))}
          </ul>
        </section>
        <p>
          <Link className="bt-button bt-button--secondary" to={SUCCESSION_WAR_PACK_TABLE}>
            Play a war pack online
          </Link>{" "}
          <Link to={SUCCESSION_HOME}>Back to Succession Wars</Link>{" "}
          <Link to={SUCCESSION_WAR_PACK_COUNTERS}>Counters and tokens</Link>
        </p>
      </div>
    );
  }

  const pack = warPackById(packId);
  const view = warPackView(state);

  return (
    <div className="sr-page">
      <p>
        <Link to={SUCCESSION_HOME}>Succession Wars</Link>
      </p>
      <h1>{pack.title}</h1>
      <p>
        {pack.years} · turn {String(state.turn)} of {String(pack.turns)} · {view.activeSideName} to move
      </p>
      <WarPackBoard state={state} canAct onAction={act} problem={problem} />
      <p>
        <button type="button" className="bt-button" onClick={() => start(pack.id)}>
          Start this pack again
        </button>{" "}
        <button
          type="button"
          className="bt-button"
          onClick={() => {
            setPackId(null);
            setState(null);
          }}
        >
          Choose another pack
        </button>{" "}
        <Link className="bt-button bt-button--secondary" to={`${SUCCESSION_WAR_PACK_TABLE}?pack=${pack.id}`}>
          Play this pack online
        </Link>{" "}
        <Link className="bt-button bt-button--secondary" to={SUCCESSION_WAR_PACK_COUNTERS}>
          Counters and tokens
        </Link>
      </p>
    </div>
  );
}
