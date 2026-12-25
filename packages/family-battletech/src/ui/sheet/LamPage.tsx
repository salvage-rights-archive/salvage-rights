// A Land-Air 'Mech's three modes (rules/lam-modes.ts): the figures each mode works out to, and the book's own play text for them. It is the second sheet of the
// record (a printed page of its own) and, as `LamModesBody`, the editor's panel. A borrowed rule says so: the 'Mech is apocryphal where the book prints none.
import { SPACE_LAM_BOOK } from "../../data/space-lam";
import { lamModes } from "../../rules/lam-modes";
import type { LamModes } from "../../rules/lam-modes";
import type { Catalog } from "../../rules/catalog";
import type { MechRecord } from "../../rules/mech";

/** A heading with its printed page, where it has one. */
const paged = (title: string, page: number | undefined): string => (page === undefined ? title : `${title} (p. ${String(page)})`);
/** The fan-made space one has every rule of its own; the four-legged one changes a book's. */
const ownRules = (modes: LamModes): boolean => modes.book === SPACE_LAM_BOOK;

/** Where the figures come from: the book, or the older book an edition without Land-Air 'Mech rules borrows from. */
export function lamSource(modes: LamModes, editionName: string): string {
  if (ownRules(modes)) return `${modes.book}.`;
  if (modes.houseRules.length > 0) return `A fan-made four-legged Land-Air 'Mech. Its modes use the rules of ${modes.book}, with the changes below.`;
  if (modes.borrowed) return `${editionName} prints no Land-Air 'Mech rules, so this 'Mech is apocryphal here and uses the rules of ${modes.book}.`;
  return `The rules of ${modes.book}.`;
}

export function LamModesBody({ modes, editionName }: { modes: LamModes; editionName: string }) {
  // Under an h2 in both places: the sheet page's title and the editor panel's.
  const Heading = "h3";
  return (
    <>
      <p className="bt-hint" data-lam-source="">
        {lamSource(modes, editionName)}
      </p>
      {modes.houseRules.length > 0 && (
        <section aria-label={ownRules(modes) ? "Fan-made rules" : "Four legs"} data-lam-house="">
          <Heading>{ownRules(modes) ? "The fan-made rules" : "Four legs: the fan-made rules"}</Heading>
          <dl className="bt-lamtext">
            {modes.houseRules.map((rule) => (
              <div key={rule.title}>
                <dt>{rule.title}</dt>
                <dd>{rule.ours === undefined ? rule.text : `${rule.text} Our part: ${rule.ours}`}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      {modes.blocks.map((block) => (
        <section key={block.mode} aria-label={`${block.mode} mode`} data-lam-mode={block.mode}>
          <Heading>{paged(`${block.mode} mode`, block.page)}</Heading>
          <table className="bt-table">
            <tbody>
              {block.figures.map((figure) => (
                <tr key={figure.label}>
                  <th scope="row">{figure.label}</th>
                  <td>{figure.value}</td>
                  <td>{figure.how ?? ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
      {modes.text.length > 0 && <Heading>{`What the book prints for the modes`}</Heading>}
      {modes.text.map((mode) => (
        <section key={mode.mode} aria-label={`${mode.mode}, the book's text`}>
          <Heading>{`${mode.mode} (p. ${String(mode.page)})`}</Heading>
          <dl className="bt-lamtext">
            {mode.figures.map(([what, figure]) => (
              <div key={what}>
                <dt>{what}</dt>
                <dd>{figure}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
      {modes.bays.length > 0 && (
        <section aria-label="Bomb bays" data-lam-bays="">
          <Heading>{"Bomb bays (p. 105)"}</Heading>
          <table className="bt-table">
            <thead>
              <tr>
                <th scope="col">Bay</th>
                <th scope="col">Carries</th>
                <th scope="col">A critical hit to it</th>
              </tr>
            </thead>
            <tbody>
              {modes.bays.map((bay, i) => (
                <tr key={bay.mountId}>
                  <th scope="row">{`Bay ${String(i + 1)}`}</th>
                  <td>{bay.ordnance}</td>
                  <td>{bay.effect}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
      {modes.tables.map((table) => (
        <section key={table.title} aria-label={table.title} data-lam-table={table.title}>
          <Heading>{paged(table.title, table.page)}</Heading>
          <div className="bt-aids__scroll" role="region" aria-label={`${table.title}, the table`} tabIndex={0}>
          <table className="bt-table">
            <thead>
              <tr>
                {table.head.map((cell) => (
                  <th key={cell} scope="col">
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row) => (
                <tr key={row.join("|")}>
                  {row.map((cell, i) =>
                    i === 0 ? (
                      <th key={i} scope="row">
                        {cell}
                      </th>
                    ) : (
                      <td key={i}>{cell}</td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          </div>
          {(table.notes ?? []).map((note) => (
            <p key={note} className="bt-hint">
              {note}
            </p>
          ))}
        </section>
      ))}
      {modes.alpha.length > 0 && (
        <section aria-label="Alpha Strike and BattleForce" data-lam-alpha="">
          <Heading>{"Alpha Strike and BattleForce"}</Heading>
          <dl className="bt-lamtext">
            {modes.alpha.map((rule) => (
              <div key={rule.title}>
                <dt>{`${rule.title} (${rule.cite})`}</dt>
                <dd>{rule.text}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      {modes.notPrinted.length > 0 && (
        <section aria-label="Not printed" data-lam-not-printed="">
          <Heading>{"Not printed in this book"}</Heading>
          <ul>
            {modes.notPrinted.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

/** The record sheet's second page, for a Land-Air 'Mech alone. */
export default function LamPage({ record, catalog, title, editionName }: { record: MechRecord; catalog: Catalog; title: string; editionName: string }) {
  const modes = lamModes(record, catalog);
  if (modes === undefined) return null;
  return (
    <section className="bt-lampage" aria-label={`${title}: Land-Air 'Mech modes`}>
      <h2>{`${title}: Land-Air 'Mech modes`}</h2>
      <LamModesBody modes={modes} editionName={editionName} />
      <p className="bt-quirkpage__source">Not an official record sheet. Made with Salvage Rights, an unofficial fan project.</p>
    </section>
  );
}
