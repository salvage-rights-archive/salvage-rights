// The ready-made units an edition's own book prints, on the home screen under that edition: the Fourth Edition box's twenty-four 'Mechs,
// grouped under the year each sheet prints (ruling 29), and the Rules of Warfare's 'Mechs, OmniMechs and vehicles of its Technical Readout
// and CityTech, grouped under the book that prints them. Each row is OFFICIAL as printed (owner ruling 15) and taken into the player's units as
// a design of this edition. The list is the edition's own (`rules.readyMade`), so no other edition offers it.
import type { ReadyMadeDesign } from "../../data/master-rules";
import type { Ruleset } from "../../data/rulesets";
import type { Catalog } from "../../rules/catalog";
import { readyMadeOf as fourthEditionReadyMadeOf } from "../../rules/fourth-edition-ready-made";
import type { MechRecord } from "../../rules/mech";
import type { OmniChassis } from "../../rules/omni";
import { readyMadeOf as rulesOfWarfareReadyMadeOf } from "../../rules/rules-of-warfare-ready-made";
import type { VehicleRecord } from "../../rules/vehicle/vehicle";

export type ReadyMadeUnit = MechRecord | VehicleRecord | OmniChassis;

/** The sources the list groups by: the sheet's printed year where the book prints one, else the book itself. */
const groupsOf = (designs: readonly ReadyMadeDesign[]): { key: string; label: string; designs: readonly ReadyMadeDesign[] }[] => {
  if (designs.some((design) => design.year !== undefined)) {
    return [...new Set(designs.map((design) => design.year))]
      .filter((year): year is number => year !== undefined)
      .sort((a, b) => a - b)
      .map((year) => ({ key: `year-${String(year)}`, label: String(year), designs: designs.filter((design) => design.year === year) }));
  }
  return [...new Set(designs.map((design) => design.book ?? ""))].map((book) => ({ key: `book-${book}`, label: book, designs: designs.filter((design) => (design.book ?? "") === book) }));
};

export default function ReadyMadeList({ ruleset, catalog, onAdd }: { ruleset: Ruleset; catalog: Catalog; onAdd: (made: ReadyMadeUnit) => void }) {
  const designs = ruleset.rules?.readyMade ?? [];
  const groups = groupsOf(designs);
  const byBook = designs.some((design) => design.book !== undefined);
  // Each record is built from the design its row shows, found by id, so a row can never take another sheet's figures.
  const take = (id: string) => {
    const made = byBook ? rulesOfWarfareReadyMadeOf(id, catalog) : fourthEditionReadyMadeOf(id, catalog);
    onAdd({ ...made, id: crypto.randomUUID() });
  };
  return (
    <div className="bt-ready">
      <h3 id="bt-ready-heading">{byBook ? "The book\u2019s ready-made units" : "The box\u2019s ready-made 'Mechs"}</h3>
      <p className="bt-hint">
        {byBook
          ? "The designs the edition\u2019s own books print, each OFFICIAL as printed, grouped under the book it is printed in. One taken is a design of this edition: open it, change it, or copy it to another edition."
          : "The twenty-four record sheets the box prints, grouped by the year each sheet gives as its Technology Base. One taken is a design of this edition: open it, change it, or copy it to another edition."}
      </p>
      {groups.map((group) => (
        <section key={group.key} aria-labelledby={`bt-ready-${group.key}`}>
          <h4 id={`bt-ready-${group.key}`}>{group.label}</h4>
          <ul className="bt-list">
            {group.designs.map((design) => (
              <li key={design.id}>
                <span className="bt-row__text">
                  <strong>{design.name}</strong>, {byBook ? `p. ${String(design.sheet)}` : `sheet S ${String(design.sheet)}`}, OFFICIAL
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
