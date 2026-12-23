// Fan fiction, fanzines, comics and lore: works on sites that are still online, each linked where it lives (we keep none of their text: owner ruling
// 2026-12-20, a live site should get the readers), and the stories of the old Solaris7 site that the Internet Archive still has.
import { DigestStatus, ListPage, filterOptions } from "@salvage-rights/shared";
import type { LiveFictionWork } from "../../data/live-fiction";
import { FAN_TRO_HOME } from "./archaeology";
import { FICTION_ROWS, storyRows, useWritings } from "./fan-lists";
import "../classic.scss";
import "./fan-tro.scss";

/** One work, linked on its site. */
export function LiveWork({ work: [title, credit, kind, url] }: { work: LiveFictionWork }) {
  return (
    <li>
      <a href={url} target="_blank" rel="noreferrer">
        {title}
      </a>
      <span className="ft-entry__meta">{[kind, credit].filter((part) => part !== "").join(" · ")}</span>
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
      line="Stories, fanzines, comics and lore by BattleTech fans. Each opens where it is kept, in a new tab. None is OFFICIAL."
      searchLabel="Search by title, author, kind or site"
      noun={["work", "works"]}
      rows={rows}
      filters={[{ id: "site", label: "Site", all: "All sites", options: filterOptions(rows, "site") }]}
      status={data === undefined ? <DigestStatus what="the old Solaris7 site's stories" problem={problem} retry={retry} /> : undefined}
      about={
        <p>
          A work on a site that is still online is read there: we keep none of its text in the app. Solaris7 is gone, so its stories open at the Internet
          Archive; some have adult language. Those of which only the title was saved are listed on the Solaris7 page.
        </p>
      }
    />
  );
}
