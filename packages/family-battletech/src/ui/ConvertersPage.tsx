// Every program whose files the app reads, with the page each file goes in at and where the program can still be had, and the ones it cannot read yet (data/converters.ts).
import { Fragment } from "react";
import { Link } from "react-router";
import { LIVE_CONVERTERS, OLD_CONVERTERS, UNREAD_PROGRAMS } from "../data/converters";
import type { Converter, ConverterLink } from "../data/converters";
import { PagePart, PageTabs } from "./frame/PageTabs";
import { classicTypeRow, homeHref } from "./classicTypes";

const Out = ({ link, program }: { link: ConverterLink; program: string }) => (
  <a href={link.url} target="_blank" rel="noreferrer" aria-label={`${program}: ${link.text}`}>
    {link.text}
  </a>
);

/** Things side by side, with a comma between them. */
const listed = (items: readonly { key: string; node: React.ReactNode }[]) =>
  items.map(({ key, node }, i) => (
    <Fragment key={key}>
      {i > 0 && ", "}
      {node}
    </Fragment>
  ));

function Table({ id, title, intro, rows }: { id: string; title: string; intro: string; rows: readonly Converter[] }) {
  return (
    <section className="bt-section">
      <h2 id={id}>{title}</h2>
      <p>{intro}</p>
      <div className="bt-aids__scroll" tabIndex={0} role="region" aria-labelledby={id}>
        <table aria-labelledby={id}>
          <thead>
            <tr>
              <th scope="col">Program</th>
              <th scope="col">Files</th>
              <th scope="col">Import under</th>
              <th scope="col">Where to get it</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.program}>
                <th scope="row">{row.program}</th>
                <td>
                  {row.files}
                  {row.note !== undefined && <p className="bt-hint">{row.note}</p>}
                </td>
                <td>
                  {listed([
                    ...row.kinds.map((kind) => ({ key: kind as string, node: <Link to={homeHref(kind)}>{classicTypeRow(kind).label}</Link> })),
                    ...(row.place ? [{ key: row.place.path, node: <Link to={row.place.path}>{row.place.text}</Link> }] : []),
                  ])}
                </td>
                <td>{row.links.length === 0 ? "No page of it that we found" : listed(row.links.map((link) => ({ key: link.url, node: <Out link={link} program={row.program} /> })))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function ConvertersPage() {
  return (
    <div className="sr-page">
      <h1>Converters</h1>
      <p>
        <Link className="bt-back" to={homeHref("mech")}>
          Back to Classic BattleTech
        </Link>
      </p>
      <p>These are the programs whose design files open here. Choose the kind of unit, then the file, under Import on that page. You do not need the program itself.</p>
      <PageTabs label="Programs">
        <PagePart id="today" name="Of today">
          <Table id="bt-converters-live" title="Programs and sites of today" intro="These are still kept up, or still run." rows={LIVE_CONVERTERS} />
        </PagePart>
        <PagePart id="old" name="Old builders">
          <Table id="bt-converters-old" title="Old builders" intro="We worked these formats out from saved files. The import says so when a file holds something we could not place." rows={OLD_CONVERTERS} />
        </PagePart>
        <PagePart id="unread" name="Not read yet">
          <section className="bt-section">
            <h2 id="bt-converters-unread">Not read yet</h2>
            <p>These programs save designs in formats of their own, and the app cannot open them so far. If you have files from one, send us a few: the more there are, the surer the reader.</p>
            <div className="bt-aids__scroll" tabIndex={0} role="region" aria-labelledby="bt-converters-unread">
              <table aria-labelledby="bt-converters-unread">
                <thead>
                  <tr>
                    <th scope="col">Program</th>
                    <th scope="col">What it builds</th>
                    <th scope="col">Where to get it</th>
                  </tr>
                </thead>
                <tbody>
                  {UNREAD_PROGRAMS.map((row) => (
                    <tr key={row.program}>
                      <th scope="row">{row.program}</th>
                      <td>{row.makes}</td>
                      <td>
                        <Out link={row.link} program={row.program} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </PagePart>
      </PageTabs>
    </div>
  );
}
