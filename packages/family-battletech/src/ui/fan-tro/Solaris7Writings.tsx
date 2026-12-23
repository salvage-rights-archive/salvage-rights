// The old Solaris7 site's stories and articles: what its own lists named, by the site's categories, each with a link to the Internet Archive's copy where
// there is one. The list is fetched when it is unfolded.
import { useId, useState } from "react";
import { DigestStatus, useDigest } from "@salvage-rights/shared";
import { SOLARIS7_WRITINGS_DIGEST, SOLARIS7_WRITINGS_TO_READ, SOLARIS7_WRITING_COUNT } from "../../data/solaris7-writings";
import type { Solaris7Writing } from "../../data/solaris7-writings";

const OTHER = "Other";
const KINDS: readonly { kind: string; title: string }[] = [
  { kind: "House Rules", title: "House rules" },
  { kind: "Article", title: "Articles" },
  { kind: "History", title: "History" },
  { kind: "Rant", title: "Rants" },
  { kind: "Novella", title: "Novellas" },
  { kind: "Short Stories", title: "Short stories" },
  { kind: "Story vault", title: "The story vault, before 2002" },
  { kind: OTHER, title: "Without a category" },
];
const NAMED = new Set(KINDS.map((one) => one.kind));

const kindOf = (work: Solaris7Writing): string => (work.kind !== undefined && NAMED.has(work.kind) ? work.kind : OTHER);
const wordsOf = (work: Solaris7Writing): string => [work.title, work.author ?? "", work.blurb ?? ""].join(" ").toLowerCase();

function Work({ work }: { work: Solaris7Writing }) {
  const meta = [...(work.author === undefined ? [] : [`by ${work.author}`]), ...(work.posted === undefined ? [] : [work.posted])].join(", ");
  return (
    <li>
      {work.read === undefined ? (
        <strong>{work.title}</strong>
      ) : (
        <a href={work.read} target="_blank" rel="noreferrer">
          {work.title}
        </a>
      )}
      {meta !== "" && ` (${meta})`}
      {work.read === undefined && " Only the title was saved."}
      {work.blurb !== undefined && <div>{work.blurb}</div>}
    </li>
  );
}

function WritingList({ works }: { works: readonly Solaris7Writing[] }) {
  const [query, setQuery] = useState("");
  const id = useId();
  const words = query.toLowerCase().split(/\s+/).filter((word) => word !== "");
  const searching = words.length > 0;
  const found = searching ? works.filter((work) => words.every((word) => wordsOf(work).includes(word))) : works;
  return (
    <>
      <div className="ft-leads__filters">
        <div className="bt-field">
          <label htmlFor={id}>Find by title, author or words</label>
          <input
            id={id}
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
            }}
          />
        </div>
      </div>
      <p role="status" className="bt-hint">{searching ? `${String(found.length)} found` : `${String(works.length)} works`}</p>
      {KINDS.map(({ kind, title }) => {
        const group = found.filter((work) => kindOf(work) === kind);
        if (group.length === 0) return null;
        return (
          // A search unfolds what it finds; clearing it folds the groups again.
          <details key={`${kind} ${String(searching)}`} className="ft-entry" open={searching}>
            <summary>
              <span className="ft-entry__name">{`${title} (${String(group.length)})`}</span>
            </summary>
            <div className="ft-entry__body">
              <ul className="ft-commands">
                {group.map((work, i) => (
                  <Work key={i} work={work} />
                ))}
              </ul>
            </div>
          </details>
        );
      })}
    </>
  );
}

export default function Solaris7Writings() {
  const [open, setOpen] = useState(false);
  const { data, problem, retry } = useDigest<readonly Solaris7Writing[]>(open ? SOLARIS7_WRITINGS_DIGEST : undefined);
  return (
    <section aria-labelledby="ft-solaris7-writings">
      <h2 id="ft-solaris7-writings">{`Stories and articles from the old site (${String(SOLARIS7_WRITING_COUNT)})`}</h2>
      <p>
        {`Players also posted stories, house rules, histories of their own Clans and nations, and rants. These are the works the site's own lists named. ${String(SOLARIS7_WRITINGS_TO_READ)} of them can still be read in the Internet Archive; of the others only the title was saved. Some stories have adult language.`}
      </p>
      <details
        className="ft-entry"
        onToggle={(event) => {
          if (event.currentTarget.open) setOpen(true);
        }}
      >
        <summary>
          <span className="ft-entry__name">Show the list</span>
        </summary>
        <div className="ft-entry__body">{data === undefined ? open && <DigestStatus what="the list" problem={problem} retry={retry} /> : <WritingList works={data} />}</div>
      </details>
    </section>
  );
}
