import { useState } from "react";
import { GAME_ART } from "../artwork/games";

/** A game's picture for the top of its home page. Its alt text is made from its entry in artwork/images.ts. It drops out if it cannot load. */
export default function GamePicture({ game }: { game: string }) {
  const [failed, setFailed] = useState(false);
  const art = GAME_ART[game]?.artwork;
  if (!art || failed) return null;
  return (
    <figure className="bt-game-art">
      <img
        src={art.src}
        alt={art.alt}
        width={800}
        height={600}
        onError={() => {
          setFailed(true);
        }}
      />
    </figure>
  );
}
