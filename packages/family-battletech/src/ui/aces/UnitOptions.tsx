// What an Aces unit can do under the optional rules of Alpha Strike a game was set up with: leave the unit or blow it up, use its pilot's
// abilities, and the design quirks that count. Nothing shows in a game without them.
import { useState } from "react";
import { findSpa } from "../../rules/as-force";
import { AS_SPA_INFO } from "../../data/as-spa-info";
import type { AcesGame, GameUnit } from "../../rules/aces-game";
import { abandonUnit, bumpRollCount, canSelfDestruct, dice2d6, enemiesOf, setUnitPlay, toggleSelfDestruct } from "../../rules/aces-combat";
import { turnStateOf, unitById } from "../../rules/aces-turn";
import { crewStays, ejects } from "../../rules/as-table";
import { isAero } from "../../rules/as-play";
import { ironNerve } from "../../rules/as-spa-table";
import { QuirkList } from "../as/AsQuirks";
import AsSpaActions from "../as/AsSpaActions";
import type { Apply } from "./ActivationCard";

/** A unit's quirks back from the ids play keeps (`quirkIds`): the points come beside the id. */
const quirksOf = (ids: readonly string[]): { id: string; value?: number }[] =>
  ids.filter((id) => !id.includes(":")).map((id) => {
    const points = ids.find((x) => x.startsWith(`${id}:`))?.slice(id.length + 1);
    return points === undefined ? { id } : { id, value: Number(points) };
  });

export default function UnitOptions({ game, u, apply }: { game: AcesGame; u: GameUnit; apply: Apply }) {
  const [leaving, setLeaving] = useState(false);
  const spas = u.play.spas ?? [];
  const quirks = u.play.quirks ?? [];
  const crew = game.rules.ejection === true && u.play.abandoned !== true && u.flags.mountedIn === undefined && crewStays(u.play, u.card) === null;
  const blows = game.rules.ejection === true && canSelfDestruct(u);
  if (spas.length === 0 && quirks.length === 0 && !crew && !blows && u.play.abandoned !== true) return null;
  const enemies = enemiesOf(game, u).map((e) => ({ id: e.id, name: e.name, resists: ironNerve(e.play.spas), aerospace: isAero(e.card) }));
  const roll2d6 = (): number => {
    const value = dice2d6(game, turnStateOf(game).rollCount);
    apply((g) => bumpRollCount(g), { undo: false });
    return value;
  };
  return (
    <details className="aces-hand">
      <summary className="aces-summary">{`Pilot, quirks and crew: ${u.name}`}</summary>
      {u.play.abandoned === true && <p>Its crew has left it: it stands immobile and makes no attacks.</p>}
      {(crew || blows) && (
        <p>
          {crew &&
            (leaving ? (
              <>
                <span role="status">{`${ejects(u.card) ? "Eject" : "Bail out"}? ${u.name} stays on the table, immobile and without attacks. `}</span>
                <button type="button" className="bt-button" onClick={() => { setLeaving(false); apply((g) => abandonUnit(g, u.id)); }}>
                  Yes, the crew leaves
                </button>
                <button type="button" className="bt-button bt-button--secondary" onClick={() => { setLeaving(false); }}>
                  Stay
                </button>
              </>
            ) : (
              <button type="button" className="bt-button bt-button--secondary" aria-label={`${ejects(u.card) ? "Eject" : "Bail out"}: ${u.name}`} onClick={() => { setLeaving(true); }}>
                {ejects(u.card) ? "Eject" : "Bail out"}
              </button>
            ))}
          {blows && (
            <button type="button" className="bt-button bt-button--secondary" aria-label={`${u.selfDestruct === undefined ? "Start a self-destruct" : "Call off the self-destruct"}: ${u.name}`} onClick={() => { apply((g) => toggleSelfDestruct(g, u.id)); }}>
              {u.selfDestruct === undefined ? "Start a self-destruct" : "Call off the self-destruct"}
            </button>
          )}
        </p>
      )}
      {u.selfDestruct === "armed" && <p>The self-destruct goes off in this End Phase.</p>}
      {spas.length > 0 && (
        <>
          <ul>
            {spas.filter((id) => !id.includes(":")).map((id) => (
              <li key={id}>
                <strong>{findSpa(id)?.name ?? id}</strong>
                {`: ${AS_SPA_INFO[id]?.summary ?? ""}`}
              </li>
            ))}
          </ul>
          <AsSpaActions
            id={`aces-spa-${u.id}`}
            name={u.name}
            play={u.play}
            card={u.card}
            skill={u.skill}
            spas={spas}
            turn={game.turn}
            roll2d6={roll2d6}
            change={(play, text, cite) => { apply((g) => setUnitPlay(g, u.id, play, text, cite)); }}
            enemies={enemies}
            cow={(enemyId, effect, text, cite) => {
              apply((g) => {
                const enemy = unitById(g, enemyId);
                return enemy ? setUnitPlay(g, enemyId, { ...enemy.play, cowing: effect, cowingBy: u.id }, text, cite) : g;
              });
            }}
          />
        </>
      )}
      <QuirkList quirks={quirksOf(quirks)} counting />
    </details>
  );
}
