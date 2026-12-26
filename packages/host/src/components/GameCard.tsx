import { useState } from "react";
import type { PlacedGame } from "@salvage-rights/shared";
import { megabytes } from "../space";
import { GameCopy } from "./GameCopy";

/** One game on the Modules page, or on the front page of a visitor who has added none: what it is, what it costs to keep, and what to do with it. */
export function GameCard({ game, modules, front = false }: { game: PlacedGame; modules: PlacedGame[]; front?: boolean }) {
  const [failed, setFailed] = useState(false);
  const Name = front ? "h3" : "h2";
  return (
    <li className="sr-game" data-testid="game-card">
      {game.pictureFile !== undefined && !failed && (
        <img className="sr-game__art" src={`${import.meta.env.BASE_URL}${game.pictureFile}`} alt={game.picture?.alt ?? ""} width={800} height={450} onError={() => { setFailed(true); }} />
      )}
      <div className="sr-game__text">
        <Name className="sr-game__name">{game.name}</Name>
        <p>{game.blurb}</p>
        <dl className="sr-game__facts">
          <div>
            <dt>Space needed</dt>
            <dd>{megabytes(game.bytes)}</dd>
          </div>
          <div>
            <dt>Version</dt>
            <dd>{game.version}</dd>
          </div>
          <div>
            <dt>License</dt>
            <dd>{game.license}</dd>
          </div>
        </dl>
        <GameCopy game={game} modules={modules} />
      </div>
    </li>
  );
}
