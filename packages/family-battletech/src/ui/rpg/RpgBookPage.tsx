// One RPG's own page, at /battletech/mechwarrior-rpg/<rpg id>: the book's name, year, publisher and the printing the figures come from, then what
// the page holds. So far that is the Character to pilot converter; a later piece adds the character builder as another section below it.
import { Link, useLocation } from "react-router";
import { RPG_EDITIONS } from "../../rpg/convert";
import CharacterToPilot from "./CharacterToPilot";
import { RPG_HOME } from "./routes";
import "./rpg.scss";

export default function RpgBookPage() {
  const last = useLocation().pathname.replace(/\/+$/, "").split("/").pop();
  const edition = RPG_EDITIONS.find((e) => e.id === last);
  if (!edition) {
    return (
      <div className="sr-page rpg-pilot">
        <h1>MechWarrior RPG</h1>
        <p className="bt-problem" role="alert">That is not one of the MechWarrior RPG books.</p>
        <p><Link to={RPG_HOME}>Back to the six books</Link></p>
      </div>
    );
  }
  return (
    <div className="sr-page rpg-pilot">
      <p><Link to={RPG_HOME}>All the MechWarrior RPG books</Link></p>
      <h1>{edition.title}</h1>
      <section className="bt-section" aria-labelledby="rpg-about">
        <h2 id="rpg-about">About this book</h2>
        <dl className="rpg-about">
          <div>
            <dt>Publisher</dt>
            <dd>{edition.publisher}</dd>
          </div>
          <div>
            <dt>Year</dt>
            <dd>{String(edition.year)}</dd>
          </div>
          <div>
            <dt>Figures come from</dt>
            <dd>
              {edition.printing.map((line) => (
                <span key={line} className="rpg-about__line">{line}</span>
              ))}
            </dd>
          </div>
        </dl>
      </section>
      <CharacterToPilot edition={edition.id} />
    </div>
  );
}
