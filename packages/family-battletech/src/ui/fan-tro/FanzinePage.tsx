// One magazine: its issues, newest first, each with a link to where it is read and what is in it.
import { EntryPage } from "@salvage-rights/shared";
import { useSearchParams } from "react-router";
import { FANZINES } from "../../data/fanzines";
import type { FanzineIssue } from "../../data/fanzines";
import { FANZINES_PAGE } from "./archaeology";
import NotFound from "./NotFound";
import "../classic.scss";
import "./fan-tro.scss";

const BACK = { to: FANZINES_PAGE, label: "Fanzines" };

function Issue({ issue: { name, date, url, contents } }: { issue: FanzineIssue }) {
  return (
    <section aria-label={name}>
      <h2>{name}</h2>
      {date !== undefined && <p className="ft-entry__meta">{date}</p>}
      <p className="ft-links">
        <a className="bt-button" href={url} target="_blank" rel="noreferrer" aria-label={`Read it at its source: ${name}`}>
          Read it at its source
        </a>
      </p>
      {contents !== undefined && (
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
      )}
    </section>
  );
}

export default function FanzinePage() {
  const [params] = useSearchParams();
  const zine = FANZINES.find((one) => one.id === params.get("id"));
  if (zine === undefined) return <NotFound back={BACK} what="fanzine" />;
  return (
    <EntryPage
      back={BACK}
      title={zine.title}
      by={`By ${zine.by}`}
      line={zine.about}
      source={
        <>
          <p>This magazine is still online, so it is read there. The contents lists are ours, from its public pages; the work belongs to its makers.</p>
          <p className="ft-links">
            <a className="bt-button bt-button--secondary" href={zine.home.url} target="_blank" rel="noreferrer">
              {zine.home.label}
            </a>
          </p>
        </>
      }
    >
      {[...zine.issues].reverse().map((issue) => (
        <Issue key={issue.url} issue={issue} />
      ))}
    </EntryPage>
  );
}
