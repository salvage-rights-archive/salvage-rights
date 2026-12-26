// The MechWarrior RPG home: one card for each of the six role-playing books, oldest first, each opening that book's own page.
import { Link } from "react-router";
import { RPG_EDITIONS } from "../../rpg/convert";
import { moduleOf } from "../../rpg/engine/registry";
import { rpgBookHref } from "./routes";
import "./rpg.scss";

export default function RpgHomePage() {
  return (
    <div className="sr-page">
      <h1>MechWarrior RPG</h1>
      <p>
        Six role-playing books of the BattleTech universe. Each has a page of its own, with its rules worked to the numbers the wargame uses. Each page turns a character of that book into a pilot for a Classic BattleTech or Alpha Strike unit, and the pages of the First and Second Editions also build characters and print their record sheets.
      </p>
      <section className="bt-section" aria-labelledby="rpg-books">
        <h2 id="rpg-books">The books</h2>
        <ul className="rpg-books">
          {RPG_EDITIONS.map((edition) => (
            <li key={edition.id}>
              <h3>{edition.title}</h3>
              <p className="bt-hint">{`${edition.publisher}, ${String(edition.year)}`}</p>
              <p>{moduleOf(edition.id) ? "Characters, Character to pilot." : "Character to pilot."}</p>
              <Link className="bt-button bt-button--secondary" to={rpgBookHref(edition.id)}>
                {`Open ${edition.title}`}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
