import { useState } from "react";
import { Link } from "react-router";
import type { PlacedGame } from "@salvage-rights/shared";
import { useGames } from "../games";
import { DigDispatches } from "./DigDispatches";

/** A game on the front page. The whole tile is a plain link, since the game is an app of its own; its news sits under it. */
export function GameTile({ game, size }: { game: PlacedGame; size: "single" | "grid" }) {
  const { updateReady } = useGames()(game);
  const [failed, setFailed] = useState(false);
  return (
    <div className="sr-tile-cell">
      {/* No aria-label: the link's name is its own content (WCAG 2.5.3, Label in Name). */}
      <a className="sr-tile" data-testid="game-tile" data-size={size} href={game.base}>
        <div className="sr-tile__panel">
          <div className="sr-tile__text">
            <h3 className="sr-tile__name">{game.name}</h3>
            <p className="sr-tile__blurb">{game.blurb}</p>
          </div>
          <span className="sr-tile__open" aria-hidden="true">
            Open &rarr;
          </span>
        </div>
        {game.pictureFile !== undefined && !failed && (
          <div className="sr-tile__art">
            <img src={`${import.meta.env.BASE_URL}${game.pictureFile}`} alt={game.picture?.alt ?? ""} width={800} height={600} onError={() => { setFailed(true); }} />
          </div>
        )}
      </a>
      {updateReady && (
        <p>
          <Link className="sr-action" to="/modules">{`A new version of ${game.name} is ready`}</Link>
        </p>
      )}
      <DigDispatches gameName={game.name} dispatches={game.dispatches} />
    </div>
  );
}
