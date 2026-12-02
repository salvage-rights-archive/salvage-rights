// The RPG's home. It exists to say one thing clearly: the roleplaying layer starts from a human baseline, and every
// other people is a modifier on that row. The numbers shown here come from the same data the creator uses.
import { Link } from "react-router";
import {
  CHARACTERISTICS,
  characteristicBase,
  HUMAN_BASELINE,
} from "../data/rpg";
import { PILOT_RACES } from "../data/pilots";
import {
  rpgBestiaryHref,
  rpgCampaignHref,
  rpgCharactersHref,
  rpgCodexHref,
  rpgCreateHref,
  rpgHref,
} from "./routes";

export default function RpgHomePage() {
  return (
    <div className="sr-page tkf">
      <h1>Ten Thousand Fleets: Roleplay</h1>
      <p className="tkf-lead">
        The people inside the machines. A character is six characteristics on a
        human baseline of 3, a background, and a handful of skills; every other
        people shifts that baseline rather than replacing it.
      </p>

      <div className="tkf-modes">
        <section className="tkf-card" aria-labelledby="rpg-create">
          <h2 id="rpg-create">Create a character</h2>
          <p>
            Pick a people and a background, spend four points, and read the
            derived figures off the card.
          </p>
          <Link className="tkf-button" to={rpgCreateHref()}>
            Create a character
          </Link>
        </section>
        <section className="tkf-card" aria-labelledby="rpg-roster">
          <h2 id="rpg-roster">Characters</h2>
          <p>
            The saved roster: rank, experience, and a sheet for each one, with
            advancement bought from experience.
          </p>
          <Link
            className="tkf-button tkf-button--quiet"
            to={rpgCharactersHref()}
          >
            Open the roster
          </Link>
        </section>
        <section className="tkf-card" aria-labelledby="rpg-campaign">
          <h2 id="rpg-campaign">Campaign</h2>
          <p>
            Three arcs and ten missions, played a scene at a time, from the
            jungle run to a hearing before the Senate.
          </p>
          <Link className="tkf-button tkf-button--quiet" to={rpgCampaignHref()}>
            Play the campaign
          </Link>
        </section>
        <section className="tkf-card" aria-labelledby="rpg-bestiary">
          <h2 id="rpg-bestiary">Bestiary</h2>
          <p>
            The death root, the spiked terror, the flies and the herds, with a
            stat line and a d6 table for each kind of ground.
          </p>
          <Link className="tkf-button tkf-button--quiet" to={rpgBestiaryHref()}>
            Open the bestiary
          </Link>
        </section>
        <section className="tkf-card" aria-labelledby="rpg-codex">
          <h2 id="rpg-codex">Codex</h2>
          <p>
            The Imperium, its worlds and houses, its honours and ships, each
            entry citing the chapter it comes from.
          </p>
          <Link className="tkf-button tkf-button--quiet" to={rpgCodexHref()}>
            Read the codex
          </Link>
        </section>
        <section className="tkf-card" aria-labelledby="rpg-rules">
          <h2 id="rpg-rules">Rules</h2>
          <p>
            The 2D6 check, the human baseline, the racial modifiers, and what
            each derived figure means.
          </p>
          <Link className="tkf-button tkf-button--quiet" to={rpgHref("rules")}>
            Read the rules
          </Link>
        </section>
      </div>

      <section className="tkf-section" aria-labelledby="rpg-baseline">
        <h2 id="rpg-baseline">The human baseline</h2>
        <p>
          A human starts at 3 in every characteristic. A 2D6 check with no
          training therefore averages 10, which clears a routine task (8) more
          often than not; training and the other peoples move that number.
        </p>
        <div className="tkf-tablewrap" role="group" tabIndex={0} aria-label="Table; scrolls sideways on a narrow screen"><table className="tkf-table">
          <caption>Characteristics</caption>
          <thead>
            <tr>
              <th scope="col">Characteristic</th>
              <th scope="col">Human</th>
              <th scope="col">What it covers</th>
            </tr>
          </thead>
          <tbody>
            {CHARACTERISTICS.map((characteristic) => (
              <tr key={characteristic.id}>
                <th scope="row">{characteristic.name}</th>
                <td>{String(HUMAN_BASELINE[characteristic.id])}</td>
                <td>{characteristic.blurb}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
        <p className="tkf-hint">
          Derived from the baseline: Wounds 12, Composure 10, Initiative 6, Move
          6, Defence 11.
        </p>
      </section>

      <section className="tkf-section" aria-labelledby="rpg-peoples">
        <h2 id="rpg-peoples">The four peoples</h2>
        <p>
          Each people is a modifier on the human row, drawn from how the serial
          writes them. All of these are proposal and await playtest.
        </p>
        <div className="tkf-tablewrap" role="group" tabIndex={0} aria-label="Table; scrolls sideways on a narrow screen"><table className="tkf-table">
          <caption>Racial starting values</caption>
          <thead>
            <tr>
              <th scope="col">People</th>
              {CHARACTERISTICS.map((characteristic) => (
                <th scope="col" key={characteristic.id}>
                  {characteristic.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {PILOT_RACES.map((race) => {
              const base = characteristicBase(race.id);
              return (
                <tr key={race.id}>
                  <th scope="row">{race.name}</th>
                  {CHARACTERISTICS.map((characteristic) => (
                    <td key={characteristic.id}>
                      {String(base[characteristic.id])}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table></div>
        <p className="tkf-hint">
          Humans take no characteristic bonus; they start with one extra skill
          point instead, because they are the generalists who fly everything.
        </p>
      </section>
    </div>
  );
}
