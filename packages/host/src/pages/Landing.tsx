import { Link } from "react-router";
import type { PlacedGame } from "@salvage-rights/shared";
import { GameCard } from "../components/GameCard";
import { GameTile } from "../components/GameTile";
import { useGames } from "../games";

const OPTIONS = [
  { name: "Workshop", text: "Build units under each game's own construction rules, with every step shown and cited." },
  {
    name: "Play",
    text: "Run a game at the table with two or more players, or play solo with the app running the other side.",
  },
  {
    name: "Archive",
    text: "Read the catalogs: units, equipment and rules by era and edition, with canon and homebrew kept apart.",
  },
];

/** The games: a tile for each one on this device. Until one is added, every game is offered here. */
function Games({ modules }: { modules: PlacedGame[] }) {
  const state = useGames();
  if (modules.length === 0) return <p>The first game is on its way. There is nothing to open yet.</p>;
  // Where the browser cannot keep games, all of them open from the site.
  const shown = modules.filter((game) => ["added", "unavailable"].includes(state(game).copy));
  const known = modules.every((game) => state(game).copy !== "unknown");
  if (shown.length === 0) {
    if (!known) return null;
    return (
      <>
        <p>Add the games you play. They stay on this device and open without a connection. You can also try one first.</p>
        <ul className="sr-games">
          {modules.map((game) => (
            <GameCard key={game.id} game={game} modules={modules} front />
          ))}
        </ul>
      </>
    );
  }
  return (
    <>
      <div className="sr-tiles">
        {shown.map((game) => (
          <GameTile key={game.id} game={game} size={shown.length === 1 ? "single" : "grid"} />
        ))}
      </div>
      <p>
        <Link className="sr-action" to="/modules">
          {shown.length < modules.length ? "Add more games" : "Manage your games"}
        </Link>
      </p>
    </>
  );
}

export function Landing({ modules }: { modules: PlacedGame[] }) {
  return (
    <div className="sr-landing">
      <section className="sr-landing__who">
        <p className="sr-landing__tag">WHO WE ARE</p>
        <h1>Battlefield recovery and salvage for mecha tabletop games.</h1>
        <p className="sr-landing__lead">
          We recover and salvage the units, equipment and rules of mecha games, edition by edition, so they are not lost. Then we
          give you the tools to build with them and play them, on whatever you have in your hand.
        </p>
        <p className="sr-landing__note">
          Free, and each game keeps its own license. Your data stays on your device. These tools are built with AI assistance.
        </p>
      </section>

      <section className="sr-landing__section" aria-labelledby="options-heading">
        <h2 id="options-heading">What you can do here</h2>
        <div className="sr-options">
          {OPTIONS.map((option) => (
            <div key={option.name} className="sr-option">
              <h3>{option.name}</h3>
              <p>{option.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="sr-landing__section" aria-labelledby="games-heading">
        <h2 id="games-heading">Games</h2>
        <Games modules={modules} />
      </section>
    </div>
  );
}
