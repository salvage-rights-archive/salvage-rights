// One RPG's own page, at /battletech/mechwarrior-rpg/<rpg id>: the book's name, year, publisher and the printing the figures come from, then what
// the page holds: the saved characters and the builder, where the book has one, and the Character to pilot converter.
import { Link, useLocation } from "react-router";
import { RPG_EDITIONS } from "../../rpg/convert";
import { moduleOf } from "../../rpg/engine/registry";
import { PagePart, PageTabs } from "../frame/PageTabs";
import CharacterList from "./CharacterList";
import CharacterToPilot from "./CharacterToPilot";
import NpcSection from "./NpcSection";
import { RPG_HOME } from "./routes";
import { citeText } from "./steps/common";
import { useCharacters } from "./useCharacters";
import "./rpg.scss";

export default function RpgBookPage() {
  const last = useLocation().pathname.replace(/\/+$/, "").split("/").pop();
  const edition = RPG_EDITIONS.find((e) => e.id === last);
  const module = edition ? moduleOf(edition.id) : undefined;
  const characters = useCharacters(module?.id);
  if (!edition) {
    return (
      <div className="sr-page">
        <h1>MechWarrior RPG</h1>
        <p className="bt-problem" role="alert">That is not one of the MechWarrior RPG books.</p>
        <p><Link to={RPG_HOME}>Back to the six books</Link></p>
      </div>
    );
  }
  return (
    <div className="sr-page">
      <p><Link to={RPG_HOME}>All the MechWarrior RPG books</Link></p>
      <h1>{edition.title}</h1>
      <PageTabs label="Book">
        {module && (
          <PagePart id="characters" name="Characters">
            <CharacterList module={module} characters={characters} />
          </PagePart>
        )}
        <PagePart id="pilot" name="Character to pilot">
          <CharacterToPilot edition={edition.id} characters={module ? characters : undefined} />
        </PagePart>
        {module && (
          <PagePart id="npcs" name="NPCs">
            <NpcSection module={module} />
          </PagePart>
        )}
        <PagePart id="about" name="About this book">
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
          {module && module.printNotes.length > 0 && (
            <section className="bt-section" aria-labelledby="rpg-print-notes">
              <h2 id="rpg-print-notes">Where the book needed a ruling</h2>
              <p>Where the print is wrong or the books disagree, this is what the builder does.</p>
              <ul>
                {module.printNotes.map((note) => (
                  <li key={note.text}>
                    {note.text} <span className="bt-hint">{citeText(note.cite)}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </PagePart>
      </PageTabs>
    </div>
  );
}
