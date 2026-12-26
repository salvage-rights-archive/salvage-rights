// The ready-made units an edition's own book prints, on the home screen under that edition: the Fourth Edition box's twenty-four 'Mechs,
// grouped under the year each sheet prints (ruling 29), the Third Edition box's fourteen, grouped the same way, and the Rules of Warfare's
// 'Mechs, OmniMechs and vehicles of its Technical Readout and CityTech, grouped under the book that prints them. Each row is OFFICIAL as
// printed (owner ruling 15) and taken into the player's units as a design of this edition. The list is the edition's own
// (`rules.readyMade`), so no other edition offers it. A design the edition prints outside that list (`rules.otherDesigns`: Battledroids'
// Merlin, the Game News Spider and the TCI box backs) follows in a section of its own, and only one the publisher printed in a book is OFFICIAL.
import type { ReadyMadeDesign } from "../../data/master-rules";
import type { Ruleset } from "../../data/rulesets";
import type { Catalog } from "../../rules/catalog";
import { magazineBuilder, pleiadesBuilder, readyMadeBuilder, sampsonBuilder, teamSamplesBuilder } from "../../rules/ready-made";
import { magazineListFor } from "../../data/battletechnology-designs";
import { pleiadesListFor } from "../../data/pleiades-designs";
import { sampsonListFor } from "../../data/sampson-designs";
import { teamSampleListFor } from "../../data/team-samples";
import type { ReadyMadeUnit } from "../../rules/ready-made";
import { correctionsOfDesign } from "../../rules/ready-made-print-corrections";
import { isPrintCorrection } from "../../data/print-correction";
import { Fragment, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { groupByChassis, massText } from "../fan-tro/chassis-groups";
import type { ChassisGroup } from "../fan-tro/chassis-groups";
import ModelPicker from "../fan-tro/ModelPicker";
import { PagedList } from "../frame/PagedList";
import { PagePart, PageTabs } from "../frame/PageTabs";

export type { ReadyMadeUnit };

/** The sources the list groups by: the heading a design names (`section`), else the sheet's printed year where the book prints one, else the book itself. */
const groupsOf = (designs: readonly ReadyMadeDesign[]): { key: string; label: string; designs: readonly ReadyMadeDesign[] }[] => {
  if (designs.some((design) => design.section !== undefined)) {
    return [...new Set(designs.map((design) => design.section ?? ""))].map((section) => ({ key: `section-${section.replaceAll(/[^A-Za-z0-9]+/g, "-")}`, label: section, designs: designs.filter((design) => (design.section ?? "") === section) }));
  }
  if (designs.some((design) => design.year !== undefined)) {
    return [...new Set(designs.map((design) => design.year))]
      .filter((year): year is number => year !== undefined)
      .sort((a, b) => a - b)
      .map((year) => ({ key: `year-${String(year)}`, label: String(year), designs: designs.filter((design) => design.year === year) }));
  }
  return [...new Set(designs.map((design) => design.book ?? ""))].map((book) => ({ key: `book-${book.replaceAll(/[^A-Za-z0-9]+/g, "-")}`, label: book, designs: designs.filter((design) => (design.book ?? "") === book) }));
};

/** The sheets of the boxes that print a year beside their Technology Base: the Fourth Edition's and the Third Edition's, neither numbering its sheets. */
const BOXES: Readonly<Record<string, { word: string; sheet: (sheet: number) => string }>> = {
  "fourth-edition": { word: "twenty-four", sheet: (sheet) => `sheet S ${String(sheet)}` },
  "third-edition": { word: "fourteen", sheet: (sheet) => `sheet ${String(sheet)}` },
};

/** What a list shows and how it builds a row's unit: an edition's printed designs, the ones it prints outside that list, and its own builder. */
export interface ReadyMadeSource<T> {
  edition: string;
  designs: readonly ReadyMadeDesign[];
  otherDesigns?: readonly ReadyMadeDesign[];
  build: (designId: string, catalog: Catalog) => T;
}

/** The source of a Classic edition's list: its ruleset's designs and its own builder (rules/ready-made.ts), or undefined where it has none (an edition with a list and no builder shows no list, rather than another edition's). */
const sourceOf = (ruleset: Ruleset, editionId: string | undefined, families?: readonly string[]): ReadyMadeSource<ReadyMadeUnit> | undefined => {
  const id = ruleset.edition ?? editionId ?? "";
  const own = readyMadeBuilder(id);
  // The designs BattleTechnology magazine prints: offered by the FASA-era books printed in or after the issue's year (canon) and by the later books (apocryphal).
  const magazine = magazineListFor(id);
  const fromMagazine = magazineBuilder(id);
  // Pleiades Mechworks' r/NormalBattletech designs: offered by the two current Classic editions, never OFFICIAL.
  const pleiades = pleiadesListFor(id);
  const fromPleiades = pleiadesBuilder(id);
  // Sampson Mechanized Industries' designs, rebuilt from the 1998 site (the Archaeology-TRO): the Master Rules books and the two current editions, never OFFICIAL.
  const sampson = sampsonListFor(id);
  const fromSampson = sampsonBuilder(id);
  // The Salvage Rights Archive Team's transformable samples: offered by each edition that supports them (data/team-samples.ts), never OFFICIAL.
  const teamSamples = teamSampleListFor(id);
  const fromTeamSamples = teamSamplesBuilder(id);
  if (own === undefined && fromMagazine === undefined && fromPleiades === undefined && fromSampson === undefined && fromTeamSamples === undefined) return undefined;
  const magazineIds = new Set(magazine.map((design) => design.id));
  const pleiadesIds = new Set(pleiades.map((design) => design.id));
  const sampsonIds = new Set(sampson.map((design) => design.id));
  const teamSampleIds = new Set(teamSamples.map((design) => design.id));
  const build = (designId: string, catalog: Catalog): ReadyMadeUnit => {
    const made = teamSampleIds.has(designId) ? fromTeamSamples : pleiadesIds.has(designId) ? fromPleiades : sampsonIds.has(designId) ? fromSampson : magazineIds.has(designId) ? fromMagazine : own;
    if (made === undefined) throw new Error(`${designId}: no builder in ${id}`);
    return made(designId, catalog);
  };
  // Only the kinds of unit the page is showing: a design of another family is not listed (its page lists it).
  const shown = (design: ReadyMadeDesign) => families === undefined || families.includes(design.family ?? "mech");
  return {
    edition: id,
    designs: (own === undefined ? [] : (ruleset.rules?.readyMade ?? [])).filter(shown),
    otherDesigns: [...(own === undefined ? [] : (ruleset.rules?.otherDesigns ?? [])), ...magazine, ...pleiades, ...sampson, ...teamSamples].filter(shown),
    build,
  };
};

/** A Classic edition's list (the Fourth and Third Edition boxes, the Rules of Warfare, the Second Edition, Battledroids). */
export default function ReadyMadeList({ ruleset, catalog, onAdd, editionId, families }: { ruleset: Ruleset; catalog: Catalog; onAdd: (made: ReadyMadeUnit) => void; editionId?: string; families?: readonly string[] }) {
  const source = sourceOf(ruleset, editionId, families);
  return source === undefined ? null : <ReadyMadeRows source={source} catalog={catalog} onAdd={onAdd} />;
}

/** A note on a figure that was checked and found right (BattleSpace's Aegis NAC dashes): said on its own line, never "kept as printed". */
const isCheckedNote = (slip: string): boolean => slip.startsWith("Not a slip");
/** The slips that keep the printed figure: the corrections and the checked notes have their own lines. */
const kept = (design: ReadyMadeDesign): string[] => (design.slips ?? []).filter((slip) => !isPrintCorrection(slip) && !isCheckedNote(slip));
const checked = (design: ReadyMadeDesign): string[] => (design.slips ?? []).filter(isCheckedNote);

const notesOf = (design: ReadyMadeDesign): string[] => [...(design.note === undefined ? [] : [design.note]), ...(kept(design).length === 0 ? [] : [`Kept as printed: ${kept(design).join(" ")}`]), ...correctionsOfDesign(design)];
/** What is said of a design's print, folded: most readers only want the design. */
function Notes({ lines }: { lines: readonly string[] }) {
  if (lines.length === 0) return null;
  return (
    <details>
      <summary>Notes on the print</summary>
      {lines.map((line) => (
        <p key={line} className="bt-hint">
          {line}
        </p>
      ))}
    </details>
  );
}

/** What a built unit says of its chassis: its name's chassis and model, and its tons, where it has them. */
interface Named {
  name?: { chassis?: string; model?: string };
  tons?: number;
}
/** Each catalog's built designs, so the list builds a design once to read its chassis, not at every render. */
const BUILT = new WeakMap<Catalog, Map<string, Named | null>>();
const namedOf = <T,>(design: ReadyMadeDesign, build: (designId: string, catalog: Catalog) => T, catalog: Catalog): Named | null => {
  const held = BUILT.get(catalog) ?? new Map<string, Named | null>();
  BUILT.set(catalog, held);
  if (!held.has(design.id)) {
    try {
      held.set(design.id, build(design.id, catalog) as Named);
    } catch {
      held.set(design.id, null);
    }
  }
  return held.get(design.id) ?? null;
};

/** The owner's rule for lists of units (ui/fan-tro/chassis-groups.ts): one chassis name, one kind of unit and one tonnage are one entry, and the player
 * picks the model inside it. A design whose unit does not build, or says no chassis or tons, stands alone. */
function useChassisGroups<T>(designs: readonly ReadyMadeDesign[], build: (designId: string, catalog: Catalog) => T, catalog: Catalog): ChassisGroup<ReadyMadeDesign>[] {
  return useMemo(
    () =>
      groupByChassis(designs, (design) => {
        const named = namedOf(design, build, catalog);
        const chassis = named?.name?.chassis?.trim() ?? "";
        return chassis === "" || named?.tons === undefined ? { chassis: design.id, type: "alone", mass: "" } : { chassis, type: design.family ?? "mech", mass: massText(named.tons) };
      }),
    [designs, build, catalog],
  );
}

/** A design's choice in its chassis entry: its model, with its page where two choices would read alike (two printings of one design). */
const choiceLabel = <T,>(design: ReadyMadeDesign, group: ChassisGroup<ReadyMadeDesign>, build: (designId: string, catalog: Catalog) => T, catalog: Catalog, where: (design: ReadyMadeDesign) => string): string => {
  const model = (one: ReadyMadeDesign) => namedOf(one, build, catalog)?.name?.model?.trim() || one.name;
  const label = model(design);
  return group.models.filter((one) => model(one) === label).length > 1 ? `${label}, ${where(design)}` : label;
};

const DESIGNS = ["design", "designs"] as const;
const textOf = (group: ChassisGroup<ReadyMadeDesign>): string => group.models.map((design) => `${design.name} ${design.book ?? ""}`).join(" ");

/** One entry of the list: a chassis with its model chooser where it has more than one, and the row of the model chosen. */
function ChassisEntry<T>({ group, build, catalog, where, row }: { group: ChassisGroup<ReadyMadeDesign>; build: (designId: string, catalog: Catalog) => T; catalog: Catalog; where: (design: ReadyMadeDesign) => string; row: (design: ReadyMadeDesign) => ReactNode }) {
  const [picked, setPicked] = useState(group.models[0].id);
  const design = group.models.find((one) => one.id === picked) ?? group.models[0];
  return (
    <>
      {group.models.length > 1 && <ModelPicker chassis={group.chassis} options={group.models.map((one) => ({ id: one.id, label: choiceLabel(one, group, build, catalog, where) }))} value={design.id} onChange={setPicked} />}
      {row(design)}
    </>
  );
}

/** The list itself, for any family: each row is OFFICIAL as printed with its page, with the slips it keeps said in words, and takes one design into the player's units. */
export function ReadyMadeRows<T extends { id: string }>({ source, catalog, onAdd }: { source: ReadyMadeSource<T>; catalog: Catalog; onAdd: (made: T) => void }) {
  const { designs, build, edition } = source;
  const allOthers = source.otherDesigns ?? [];
  // A reconstruction is our own build from a kit's labels: it is listed apart, never as printed.
  const others = allOthers.filter((design) => design.reconstruction === undefined);
  const reconstructions = allOthers.filter((design) => design.reconstruction !== undefined);
  const groups = groupsOf(designs);
  const othersByChassis = useChassisGroups(others, build, catalog);
  const box = BOXES[edition];
  const byBook = box === undefined;
  if (designs.length === 0 && allOthers.length === 0) return null;
  // Each record is built from the design its row shows, found by id, so a row can never take another sheet's figures.
  const take = (id: string) => {
    onAdd({ ...build(id, catalog), id: crypto.randomUUID() });
  };
  const where = (design: ReadyMadeDesign) => (box === undefined ? `p. ${String(design.sheet)}` : box.sheet(design.sheet));
  const ownRow = (design: ReadyMadeDesign) => (
    <>
      <span className="bt-row__text">
        <strong>{design.name}</strong>, {where(design)}, OFFICIAL
      </span>
      <button type="button" className="bt-button bt-button--secondary" onClick={() => { take(design.id); }}>
        Add {design.name}
      </button>
      <Notes lines={[...notesOf(design), ...checked(design)]} />
    </>
  );
  const otherRow = (design: ReadyMadeDesign) => (
    <>
      <span className="bt-row__text">
        <strong>{design.name}</strong>, {design.book ?? ""}, p. {String(design.sheet)}
        {design.fanMade === true ? ", Fan-made, not OFFICIAL" : design.official === false ? (design.apocryphal === true ? `, ${design.unlimited === true ? "Unlimited" : "Licensed non-canon"} here, not OFFICIAL` : "") : ", OFFICIAL"}
      </span>
      <button type="button" className="bt-button bt-button--secondary" onClick={() => { take(design.id); }}>
        Add {design.name}
      </button>
      <Notes lines={notesOf(design)} />
    </>
  );
  // The sections of the list: a book's designs by kind, then the edition's others and our own reconstructions.
  const sections: { id: string; name: string; node: ReactNode }[] = groups.map((group) => ({
    id: group.key,
    name: group.label,
    node: (
        <section aria-labelledby={`bt-ready-${group.key}`}>
          <h4 id={`bt-ready-${group.key}`}>{group.label}</h4>
          <OwnGroup of={group.label} designs={group.designs} build={build} catalog={catalog} where={where} row={ownRow} />
        </section>
    ),
  }));
  if (others.length > 0)
    sections.push({
      id: "other-designs",
      name: "More designs",
      node: (
        <section aria-labelledby="bt-ready-other-designs">
          <h4 id="bt-ready-other-designs">More designs for this edition</h4>
          <p className="bt-hint">
            Designs the edition prints outside its own list: the book’s worked example, a magazine page, the backs of its kit boxes and a kit booklet. A design the
            publisher printed in one of its own books, or a FASA-licensed magazine in a book of the FASA years, is OFFICIAL as printed; the others are not.
          </p>
          <PagedList
            noun={DESIGNS}
            of={groups.length > 0 ? "more for this edition" : undefined}
            rowClassName="bt-ready__row"
            items={othersByChassis.map((group) => ({
              key: group.key,
              text: textOf(group),
              node: <ChassisEntry group={group} build={build} catalog={catalog} where={(design) => `p. ${String(design.sheet)}`} row={otherRow} />,
            }))}
          />
        </section>
      ),
    });
  if (reconstructions.length > 0)
    sections.push({
      id: "reconstructions",
      name: "Our reconstructions",
      node: (
        <section aria-labelledby="bt-ready-reconstructions">
          <h4 id="bt-ready-reconstructions">Our reconstructions of kit designs</h4>
          <p className="bt-hint">
            Designs the kits only label (an assembly sheet names the droid and its weapons and prints no figure). These are our own builds under this edition{"’"}s
            rules: not printed anywhere, never OFFICIAL. Each says where every figure came from.
          </p>
          <ul className="bt-list">
            {reconstructions.map((design) => (
              <li key={design.id}>
                <span className="bt-row__text">
                  <strong>{design.name}</strong>, our reconstruction: not printed
                </span>
                <button type="button" className="bt-button bt-button--secondary" onClick={() => { take(design.id); }}>
                  Add {design.name}
                </button>
                <details>
                  <summary>Where each figure came from</summary>
                  <ul>
                    {(design.reconstruction?.sources ?? []).map((one) => (
                      <li key={one.figure}>
                        <strong>{one.figure}</strong> ({one.from}): {one.detail}
                      </li>
                    ))}
                    {(design.reconstruction?.dropped ?? []).map((text) => (
                      <li key={text}>Left off: {text}</li>
                    ))}
                  </ul>
                </details>
              </li>
            ))}
          </ul>
        </section>
      ),
    });
  return (
    <div className="bt-ready">
      <h3 id="bt-ready-heading">{designs.length === 0 ? "Ready-made units" : byBook ? "The book\u2019s ready-made units" : "The box\u2019s ready-made 'Mechs"}</h3>
      {designs.length > 0 && (
        <p className="bt-hint">
          {byBook
            ? "The designs the edition\u2019s own books print, each OFFICIAL as printed, grouped under the book it is printed in. One taken is a design of this edition: open it, change it, or copy it to another edition."
            : `The ${box?.word ?? ""} record sheets the box prints, grouped by the year each sheet gives as its Technology Base. One taken is a design of this edition: open it, change it, or copy it to another edition.`}
        </p>
      )}
      {byBook && sections.length > 2 ? (
        // Several long lists: one at a time.
        <PageTabs label="Ready-made designs" local>
          {sections.map((section) => (
            <PagePart key={section.id} id={section.id} name={section.name}>
              {section.node}
            </PagePart>
          ))}
        </PageTabs>
      ) : (
        sections.map((section) => <Fragment key={section.id}>{section.node}</Fragment>)
      )}
    </div>
  );
}

/** A section's designs, each chassis one entry. Hooks cannot run inside the sections' loop, so each section is its own component. */
function OwnGroup<T>({ of, designs, build, catalog, where, row }: { of: string; designs: readonly ReadyMadeDesign[]; build: (designId: string, catalog: Catalog) => T; catalog: Catalog; where: (design: ReadyMadeDesign) => string; row: (design: ReadyMadeDesign) => ReactNode }) {
  const groups = useChassisGroups(designs, build, catalog);
  return (
    <PagedList
      noun={DESIGNS}
      of={of}
      rowClassName="bt-ready__row"
      items={groups.map((group) => ({ key: group.key, text: textOf(group), node: <ChassisEntry group={group} build={build} catalog={catalog} where={where} row={row} /> }))}
    />
  );
}
