// The Fourth Edition box's ready-made 'Mechs, on the home screen under that edition: the twenty-four sheets the box prints, each OFFICIAL as
// the box marks it (owner ruling 15), grouped under the year its sheet prints (ruling 29), and taken into the player's 'Mechs as a design of
// this edition. The list is the edition's own (`rules.readyMade`), so no other edition offers it (plan fourth-edition, task 8).
import type { Ruleset } from "../../data/rulesets";
import type { Catalog } from "../../rules/catalog";
import { readyMadeOf } from "../../rules/fourth-edition-ready-made";
import type { MechRecord } from "../../rules/mech";

export default function ReadyMadeList({ ruleset, catalog, onAdd }: { ruleset: Ruleset; catalog: Catalog; onAdd: (record: MechRecord) => void }) {
  const designs = ruleset.rules?.readyMade ?? [];
  const years = [...new Set(designs.map((design) => design.year))].sort((a, b) => a - b);
  // Each record is built from the design its row shows, found by id, so a row can never take another sheet's figures.
  const take = (id: string) => {
    onAdd({ ...readyMadeOf(id, catalog), id: crypto.randomUUID() });
  };
  return (
    <div className="bt-ready">
      <h3 id="bt-ready-heading">The box&rsquo;s ready-made 'Mechs</h3>
      <p className="bt-hint">
        The twenty-four record sheets the box prints, grouped by the year each sheet gives as its Technology Base. One taken is a design of this edition:
        open it, change it, or copy it to another edition.
      </p>
      {years.map((year) => (
        <section key={year} aria-labelledby={`bt-ready-${String(year)}`}>
          <h4 id={`bt-ready-${String(year)}`}>{String(year)}</h4>
          <ul className="bt-list">
            {designs
              .filter((design) => design.year === year)
              .map((design) => (
                <li key={design.id}>
                  <span className="bt-row__text">
                    <strong>{design.name}</strong>, sheet S {String(design.sheet)}, OFFICIAL
                  </span>
                  <button type="button" className="sr-action" onClick={() => { take(design.id); }}>
                    Add {design.name}
                  </button>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
