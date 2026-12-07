// The Fourth Edition box's ready-made 'Mechs, on the home screen under that edition: the twenty-four sheets the box prints, each OFFICIAL as
// the box marks it (owner ruling 15), grouped under the year its sheet prints (ruling 29), and taken into the player's 'Mechs as a design of
// this edition. The list is the edition's own (`rules.readyMade`), so no other edition offers it (plan fourth-edition, task 8).
import { rulesetOf } from "../../data/rulesets";
import { FOURTH_EDITION_READY_MADE } from "../../data/fourth-edition-ready-made";
import type { Catalog } from "../../rules/catalog";
import { readyMadeMech } from "../../rules/fourth-edition-ready-made";
import type { MechRecord } from "../../rules/mech";

export default function ReadyMadeList({ catalog, onAdd }: { catalog: Catalog; onAdd: (record: MechRecord) => void }) {
  const designs = rulesetOf("fourth-edition").rules?.readyMade ?? [];
  // Each design keeps its place in the edition's list, which names its record's figures in `FOURTH_EDITION_READY_MADE`.
  const rows = designs.map((design, index) => ({ design, index }));
  const years = [...new Set(designs.map((design) => design.year))].sort((a, b) => a - b);
  // The record is built from the sheet's figures when it is taken, so the list itself costs nothing to draw. The designs and the records are the
  // same twenty-four in the same order (`FOURTH_EDITION_READY_MADE_LIST` is that list), so the row's place names its record.
  const take = (index: number) => {
    const spec = FOURTH_EDITION_READY_MADE[index];
    if (spec === undefined) throw new Error(`no sheet at ${String(index)}`);
    onAdd({ ...readyMadeMech(spec, catalog), id: crypto.randomUUID() });
  };
  return (
    <div className="bt-ready">
      <h3 id="bt-ready-heading">The box&rsquo;s ready-made 'Mechs</h3>
      <p className="bt-hint">
        The twenty-four record sheets the box prints, with the year and price each sheet carries. One taken is a design of this edition: open it,
        change it, or copy it to another edition.
      </p>
      {years.map((year) => (
        <section key={year} aria-labelledby={`bt-ready-${String(year)}`}>
          <h4 id={`bt-ready-${String(year)}`}>{String(year)}</h4>
          <ul className="bt-list">
            {rows
              .filter(({ design }) => design.year === year)
              .map(({ design, index }) => (
                <li key={design.id}>
                  <span className="bt-row__text">
                    <strong>{design.name}</strong>, sheet S {String(design.sheet)}, OFFICIAL
                  </span>
                  <button type="button" className="sr-action" onClick={() => { take(index); }}>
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
