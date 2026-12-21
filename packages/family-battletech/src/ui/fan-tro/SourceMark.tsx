// Which part of Solaris7 a work or an armory came from, as a word tag: "Old armory" or "New site". The tag is text, so it is read out as it is shown.
// No data is imported here: the work entries of every bay use it.
import type { Solaris7Work } from "../../data/solaris7-bays";

/** The two places Solaris7 content came from. */
export type Solaris7Source = "old-armory" | "new-site";
export const SOURCE_WORDS: Readonly<Record<Solaris7Source, string>> = {
  "old-armory": "Old armory",
  "new-site": "New site",
};
export const SOURCE_NOTE: Readonly<Record<Solaris7Source, string>> = {
  "old-armory": "From the armories players kept on the old Solaris7 site (pages saved from 2001 to 2014).",
  "new-site": "From the author's bay on the later Solaris7 site: its forum threads and contest books.",
};

/** A work of a bay is from an old armory when its original page was an armory's; everything else is from the new site. */
export const workSource = (work: Pick<Solaris7Work, "originalUrl">): Solaris7Source => (/\/armory\//i.test(work.originalUrl) ? "old-armory" : "new-site");

export function SourceMark({ source }: { source: Solaris7Source }) {
  return (
    <span className={`bt-tag ft-source ft-source--${source}`} title={SOURCE_NOTE[source]}>
      {SOURCE_WORDS[source]}
    </span>
  );
}

/** What the two tags mean. */
export function SourceKey() {
  return (
    <ul className="ft-key" aria-label="Where the content came from">
      {(["new-site", "old-armory"] as const).map((source) => (
        <li key={source}>
          <SourceMark source={source} /> {SOURCE_NOTE[source]}
        </li>
      ))}
    </ul>
  );
}
