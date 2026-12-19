// A found site's or armory's titles: one folded group per kind, under a filter box. A filter that matches opens the groups it matches.
import { useState } from "react";

export interface TitleGroupData {
  readonly key: string;
  readonly label: string;
  readonly count: number;
  readonly titles: readonly string[];
}

function TitleGroup({ group, query }: { group: TitleGroupData; query: string }) {
  const needle = query.trim().toLowerCase();
  const shown = needle === "" ? group.titles : group.titles.filter((title) => title.toLowerCase().includes(needle));
  if (needle !== "" && shown.length === 0) return null;
  return (
    <details className="ft-titles" open={needle !== "" ? true : undefined}>
      <summary>{needle === "" ? `${group.label} (${String(group.count)})` : `${group.label} (${String(shown.length)} of ${String(group.count)})`}</summary>
      <ul>
        {shown.map((title, i) => (
          <li key={i}>{title}</li>
        ))}
      </ul>
    </details>
  );
}

export default function TitleGroups({ groups }: { groups: readonly TitleGroupData[] }) {
  const [query, setQuery] = useState("");
  return (
    <>
      <input
        className="ft-leads__filter"
        type="search"
        aria-label="Filter titles"
        placeholder="Filter titles"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {groups.map((group) => (
        <TitleGroup key={group.key} group={group} query={query} />
      ))}
    </>
  );
}
