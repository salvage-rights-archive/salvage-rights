import type { PlacedGame } from "@salvage-rights/shared";
import { GameCard } from "../components/GameCard";

/** Every game on the site: add one to keep it on the device, try it first, update it or take it off again. */
export function Modules({ modules }: { modules: PlacedGame[] }) {
  return (
    <div className="sr-page">
      <h1>Modules</h1>
      <p>
        Each game is a module of its own. Add the ones you play: they stay on this device, open without a connection and get a place on the front
        page. You can try a game first without adding it.
      </p>
      {modules.length === 0 ? (
        <p>There are no games to add yet.</p>
      ) : (
        <ul className="sr-games">
          {modules.map((game) => (
            <GameCard key={game.id} game={game} modules={modules} />
          ))}
        </ul>
      )}
    </div>
  );
}
