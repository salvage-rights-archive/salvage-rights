// One magazine or story anthology: its issues, each with a link to where it is read, or a word that we found none online. Issues whose contents we list come first, newest on
// top; the rest are one short list, oldest first, so that a magazine of forty issues still fits on the page.
import { EntryPage } from "@salvage-rights/shared";
import { Link, Navigate, useLocation, useSearchParams } from "react-router";
import { FANZINES } from "../../data/fanzines";
import type { FanzineIssue } from "../../data/fanzines";
import { FANZINES_PAGE, LIVE_FICTION_PAGE, fanzineHref } from "./archaeology";
import NotFound from "./NotFound";
import { translated } from "./translate";
import "../classic.scss";
import "./fan-tro.scss";

/** A run longer than this gets small boxes, so that it fits on a phone. */
const LONG_RUN = 20;

const TO_FANZINES = { to: FANZINES_PAGE, label: "Fanzines" };
const TO_FICTION = { to: LIVE_FICTION_PAGE, label: "Fan fiction" };

function IssueWithContents({ issue: { name, date, url, contents = [] } }: { issue: FanzineIssue }) {
  return (
    <section aria-label={name}>
      <h2>{name}</h2>
      {date !== undefined && <p className="ft-entry__meta">{date}</p>}
      {url !== undefined && (
        <p className="ft-links">
          <a className="bt-button" href={url} target="_blank" rel="noreferrer" aria-label={`Read it at its source: ${name}`}>
            Read it at its source
          </a>
        </p>
      )}
      <details className="sr-about">
        <summary>{`What is in it (${String(contents.length)})`}</summary>
        <ul>
          {contents.map(([title, by, kind]) => (
            <li key={`${kind} ${title}`}>
              {title}
              {by !== "" && `, by ${by}`} <span className="ft-entry__meta">{kind}</span>
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}

function IssueList({ issues }: { issues: readonly FanzineIssue[] }) {
  return (
    <section>
      <h2>Issues</h2>
      <ul className={issues.length > LONG_RUN ? "ft-issues ft-issues--long" : "ft-issues"} aria-label="Issues">
        {issues.map(({ name, date, url }) => {
          const text = (
            <>
              {name}
              {date !== undefined && <span className="ft-entry__meta"> {date}</span>}
            </>
          );
          return (
            <li key={name}>
              {url === undefined ? (
                <span className="ft-issues__none">
                  {text}
                  <span className="ft-entry__meta"> Not found online</span>
                </span>
              ) : (
                <a href={url} target="_blank" rel="noreferrer">
                  {text}
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default function FanzinePage() {
  const [params] = useSearchParams();
  const { pathname } = useLocation();
  const zine = FANZINES.find((one) => one.id === params.get("id"));
  if (zine === undefined) return <NotFound back={pathname.startsWith(LIVE_FICTION_PAGE) ? TO_FICTION : TO_FANZINES} what="fanzine" />;
  // The anthologies were under Fanzines at first: an old link goes on to the new page.
  if (zine.anthology === true && pathname.startsWith(FANZINES_PAGE)) return <Navigate to={fanzineHref(zine)} replace />;
  const { title, by, about, language, home, issues } = zine;
  const listed = issues.filter((issue) => issue.contents !== undefined);
  const plain = issues.filter((issue) => issue.contents === undefined);
  const missing = issues.filter((issue) => issue.url === undefined).length;
  const english = home?.foreign === true ? translated(home.url) : undefined;
  // Issues that are web pages can be read in English straight away; files must be saved first.
  const pages = language === "English" ? [] : issues.flatMap(({ name, url }) => (url?.endsWith(".html") === true ? [{ name, url: translated(url) }] : []));
  return (
    <EntryPage
      back={zine.anthology === true ? TO_FICTION : TO_FANZINES}
      title={title}
      by={`By ${by}`}
      line={about}
      source={
        <>
          <p>
            {missing < issues.length ? "Each issue is read where it is kept. The work belongs to its makers." : "We hold a copy, but found none online to link to."}
            {missing > 0 && " We do not hand out ours."}
          </p>
          {language !== "English" && pages.length === 0 && (
            <p>
              In {language}. For English, save an issue and open it at{" "}
              <a href="https://translate.google.com/?op=docs" target="_blank" rel="noreferrer">
                Google Translate, Documents
              </a>
              .
            </p>
          )}
          {pages.length > 0 && (
            <p>
              In {language}. In English, by Google Translate:{" "}
              {pages.map(({ name, url }, i) => (
                <span key={name}>
                  {i > 0 && ", "}
                  <a href={url} target="_blank" rel="noreferrer">
                    {name}
                  </a>
                </span>
              ))}
              .
            </p>
          )}
          {home !== undefined && (
            <p className="ft-links">
              <a className="bt-button bt-button--secondary" href={home.url} target="_blank" rel="noreferrer">
                {home.label}
              </a>
              {english !== undefined && (
                <a className="bt-button bt-button--secondary" href={english} target="_blank" rel="noreferrer">
                  The same in English
                </a>
              )}
            </p>
          )}
        </>
      }
    >
      {[...listed].reverse().map((issue) => (
        <IssueWithContents key={issue.name} issue={issue} />
      ))}
      {plain.length > 0 && <IssueList issues={plain} />}
      {zine.unitFiles !== undefined && (
        <section className="ft-panel" aria-labelledby="ft-zine-files">
          <h2 id="ft-zine-files">Bring its designs into the app</h2>
          <p>{zine.unitFiles} We keep no copy: get them from the maker.</p>
          <ol>
            <li>Open an issue above and download its bonus files. A .zip must be unpacked first.</li>
            <li>
              Choose a file in the import on the Classic BattleTech home page: <Link to="/battletech/classic/home">&apos;Mechs</Link> for .mtf, <Link to="/battletech/classic/home?type=vehicle">vehicles</Link> for a tank&apos;s
              .blk, <Link to="/battletech/classic/home?type=aero">aerospace</Link> for a ship&apos;s.
            </li>
          </ol>
        </section>
      )}
    </EntryPage>
  );
}
