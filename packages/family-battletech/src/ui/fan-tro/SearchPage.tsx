// One search over every Fan TROs list. The lists that are fetched (Solaris7's weapons and stories, and the planets) are searched on their own pages.
import { ListPage, filterOptions } from "@salvage-rights/shared";
import type { ListRow } from "@salvage-rights/shared";
import { FAN_TRO_HOME } from "./archaeology";
import { CREATOR_ROWS, EQUIPMENT_ROWS, FANZINE_ROWS, FICTION_ROWS, RULE_ROWS, SCENARIO_ROWS, SITE_ROWS, UNIT_ROWS, unitRowTo } from "./fan-lists";
import "./fan-tro.scss";

const LISTS: readonly (readonly [name: string, rows: readonly ListRow[]])[] = [
  ["Units", UNIT_ROWS],
  ["Equipment", EQUIPMENT_ROWS],
  ["Rules", RULE_ROWS],
  ["Scenarios", SCENARIO_ROWS],
  ["Fiction", FICTION_ROWS],
  ["Fanzines", FANZINE_ROWS],
  ["Sites", SITE_ROWS],
  ["Creators", CREATOR_ROWS],
];
const ROWS: readonly ListRow[] = LISTS.flatMap(([name, rows]) => rows.map((row) => ({ ...row, id: `${name} ${row.id}`, values: { in: [name] } })));
const FILTERS = [{ id: "in", label: "Look in", all: "Everything", options: filterOptions(ROWS, "in", LISTS.map(([name]) => name)) }];

export default function SearchPage() {
  return (
    <ListPage
      back={{ to: FAN_TRO_HOME, label: "Fan TROs" }}
      title="Search the Fan TROs"
      line="The planets and Solaris7's weapons and stories are not searched here: look in Planets, Equipment and Fiction."
      searchLabel="Search by name, maker or kind"
      noun={["result", "results"]}
      rows={ROWS}
      toOf={unitRowTo}
      filters={FILTERS}
    />
  );
}
