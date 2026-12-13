import { Link } from "react-router";

export const SUCCESSION_HOME = "/battletech/succession-wars/home";
export const SUCCESSION_TABLE = "/battletech/succession-wars/shared-table";
export const SUCCESSION_WAR_PACKS = "/battletech/succession-wars/war-packs";
export const SUCCESSION_WAR_PACK_COUNTERS = "/battletech/succession-wars/war-pack-counters";
export const SUCCESSION_WAR_PACK_TABLE = "/battletech/succession-wars/war-packs/shared-table";
export const SUCCESSION_JIHAD_PRINT = "/battletech/succession-wars/war-packs/jihad/print";

/** The Succession Wars tile's home: what the war-room game is, and the way into a shared table. */
export default function SuccessionHomePage() {
  return (
    <div className="sr-page">
      <h1>BattleTech: Succession Wars</h1>
      <p>
        The Succession Wars are a fight over worlds, not over one battlefield. Two Great Houses take turns: they gather
        resource points, they attack a neighbouring world, and they hold what they take. This is our own small war-room
        game, and its numbers are ours, not a copy of a published board.
      </p>
      <section className="bt-section" aria-labelledby="succession-rules">
        <h2 id="succession-rules">The rules at the table</h2>
        <ul>
          <li>A turn starts with resource points. Each turn gives the side that is about to move more points, up to 12.</li>
          <li>An attack costs 3 points and goes at one neighbouring world you do not hold. Roll 2D6, add 3, and beat 8 plus the world&apos;s defence.</li>
          <li>A captured world falls to defence 1. A failed attack changes nothing.</li>
          <li>An attack from outside the border is refused. A reinforcement costs 2 points and raises a world&apos;s defence by 1, to 6.</li>
          <li>The first House to hold every world wins.</li>
        </ul>
      </section>
      <section className="bt-section" aria-labelledby="succession-table">
        <h2 id="succession-table">Play it with another person</h2>
        <p>
          The shared table is kept on the server. One player starts it, sends the five-character code, and both players
          take their turns from their own device.
        </p>
        <p>
          <Link className="bt-button" to={SUCCESSION_TABLE}>
            Open a shared table
          </Link>
        </p>
        <p className="bt-hint">
          Every game in this family has a shared table: Classic BattleTech, Alpha Strike, the MechWarrior RPG and this one.
        </p>
      </section>
      <section className="bt-section" aria-labelledby="succession-war-packs">
        <h2 id="succession-war-packs">Play a war pack</h2>
        <p>
          The war packs play hot-seat on one device, or on a shared table from the Reunification War to the ilClan
          Trial. At a shared table each side gets a seat, so every pack seats as many people as it has player sides.
        </p>
        <p>
          <Link className="bt-button" to={SUCCESSION_WAR_PACKS}>
            Choose a war pack
          </Link>{" "}
          <Link className="bt-button bt-button--secondary" to={SUCCESSION_WAR_PACK_TABLE}>
            Play a war pack online
          </Link>{" "}
          <Link className="bt-button bt-button--secondary" to={SUCCESSION_WAR_PACK_COUNTERS}>
            Counters and tokens
          </Link>
        </p>
      </section>
    </div>
  );
}
