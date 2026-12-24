// Fan fiction, anthologies, comics and lore: works on sites that are still online, each linked where it lives (we keep none of their text: owner ruling
// 2026-12-20, a live site should get the readers), and the stories of the old Solaris7 site that the Internet Archive still has.
import { DigestStatus, ListPage, filterOptions } from "@salvage-rights/shared";
import type { LiveFictionWork } from "../../data/live-fiction";
import { FAN_TRO_HOME } from "./archaeology";
import { FICTION_ROWS, storyRows, useWritings } from "./fan-lists";
import { translated } from "./translate";
import "../classic.scss";
import "./fan-tro.scss";

/** One work, linked on its site. */
export function LiveWork({ work: [title, credit, kind, url], language }: { work: LiveFictionWork; language: string | undefined }) {
  const english = language === undefined ? undefined : translated(url);
  return (
    <li>
      <a href={url} target="_blank" rel="noreferrer">
        {title}
      </a>
      <span className="ft-entry__meta">{[kind, language === undefined ? "" : `in ${language}`, credit].filter((part) => part !== "").join(" · ")}</span>
      {english !== undefined && (
        <a href={english} target="_blank" rel="noreferrer" aria-label={`Read in English (Google Translate): ${title}`}>
          Read in English (Google Translate)
        </a>
      )}
    </li>
  );
}

export default function LiveFictionPage() {
  const { data, problem, retry } = useWritings();
  const rows = [...FICTION_ROWS, ...storyRows(data ?? [])];
  return (
    <ListPage
      back={{ to: FAN_TRO_HOME, label: "Fan TROs" }}
      title="Fan fiction"
      line="Stories, anthologies, comics and lore by BattleTech fans. A work opens where it is kept, in a new tab; an anthology shows its contents first. None is OFFICIAL."
      searchLabel="Search by title, author, kind or site"
      noun={["work", "works"]}
      rows={rows}
      filters={[{ id: "site", label: "Site", all: "All sites", options: filterOptions(rows, "site") }]}
      status={data === undefined ? <DigestStatus what="the old Solaris7 site's stories" problem={problem} retry={retry} /> : undefined}
      about={
        <p>
          A work on a site that is still online is read there: we keep none of its text in the app. Where it is not in English,
          Translate opens the same page through Google Translate, which gets the sense but not the style; it cannot open PDFs this way, and a few sites refuse it. Solaris7 is gone, so its stories open at the Internet
          Archive; some have adult language. Those of which only the title was saved are listed on the Solaris7 page.
        </p>
      }
    />
  );
}
