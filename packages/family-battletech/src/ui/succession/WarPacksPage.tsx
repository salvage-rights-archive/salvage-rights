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
import { PagedList } from "../frame/PagedList";
import {
  SUCCESSION_HOME,
  SUCCESSION_JIHAD_PRINT,
  SUCCESSION_WAR_PACK_COUNTERS,
  SUCCESSION_WAR_PACK_TABLE,
} from "./SuccessionHomePage";
import WarPackBoard from "./WarPackBoard";
import { warPackPlayerSides, warPackSeatCount } from "../../table/games/war-pack-table";
import { playComputer } from "../../table/games/war-pack-npc";

export const WAR_PACKS_PATH = "/battletech/succession-wars/war-packs";

/** With one player, the computer takes every side but the first; otherwise the people take them all. */
function afterComputer(state: WarPackState, solo: boolean): WarPackState {
  if (!solo) return state;
  const mine = warPackPlayerSides(state.packId)[0]?.id;
  return playComputer(state, (side) => side !== mine);
}

/** The war packs, from the Reunification War to the ilClan Trial, played on one device. */
export default function WarPacksPage() {
  const [packId, setPackId] = useState<WarPackId | null>(null);
  const [state, setState] = useState<WarPackState | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [solo, setSolo] = useState(false);

  const start = (id: WarPackId) => {
    setPackId(id);
    setState(afterComputer(createWarPack(id), solo));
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
    if (result.state !== undefined) setState(afterComputer(result.state, solo));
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
          <p>
            <label>
              <input type="checkbox" checked={solo} onChange={(event) => setSolo(event.target.checked)} /> The computer plays
              the other sides
            </label>
          </p>
          <PagedList
            className="bt-war-packs"
            noun={["pack", "packs"]}
            size={6}
            items={WAR_PACKS.map((pack) => ({
              key: pack.id,
              text: `${pack.title} ${pack.years}`,
              node: (
                <>
                  <h3>{pack.title}</h3>
                  <p>
                    {pack.years} · {String(pack.turns)} turns · {String(pack.regions.length)} named worlds · up to{" "}
                    {String(warPackSeatCount(pack.id))} players
                  </p>
                  <p>{pack.victory}</p>
                  <button className="bt-button" type="button" onClick={() => start(pack.id)}>
                    Start {pack.title}
                  </button>{" "}
                  {pack.id === "jihad" && <Link to={SUCCESSION_JIHAD_PRINT}>Printable set</Link>}
                </>
              ),
            }))}
          />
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
        </Link>{" "}
        {pack.id === "jihad" && (
          <Link className="bt-button bt-button--secondary" to={SUCCESSION_JIHAD_PRINT}>
            Printable set
          </Link>
        )}
      </p>
    </div>
  );
}
