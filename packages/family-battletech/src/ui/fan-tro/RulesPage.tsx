// Fan rules written out in full: the team's readings of players' ideas, and the rules of the team's own unit classes.
import { ListPage, filterOptions } from "@salvage-rights/shared";
import { RULES_AREA_PAGE } from "../frame/areas";
import { RULE_ROWS } from "./fan-lists";

const FILTERS = [{ id: "maker", label: "From", all: "Everyone", options: filterOptions(RULE_ROWS, "maker") }];

export default function RulesPage() {
  return (
    <ListPage
      back={{ to: RULES_AREA_PAGE, label: "Rules" }}
      title="Fan rules"
      line="House rules the app can play, and some to roll at the table, each with who thought of it. None of them is OFFICIAL."
      searchLabel="Search by name or maker"
      noun={["rule", "rules"]}
      rows={RULE_ROWS}
      filters={FILTERS}
    />
  );
}
