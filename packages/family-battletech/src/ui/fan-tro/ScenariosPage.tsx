// Battles to play from fan sites, each with who wrote it.
import { ListPage, filterOptions } from "@salvage-rights/shared";
import { FAN_TRO_HOME } from "./archaeology";
import { SCENARIO_ROWS } from "./fan-lists";

const FILTERS = [{ id: "maker", label: "From", all: "Everyone", options: filterOptions(SCENARIO_ROWS, "maker") }];

export default function ScenariosPage() {
  return (
    <ListPage
      back={{ to: FAN_TRO_HOME, label: "Fan TROs" }}
      title="Fan scenarios"
      line="Battles to set up at the table, in our words, each with who wrote it and a link to its page. None of them is OFFICIAL."
      searchLabel="Search by name or maker"
      noun={["scenario", "scenarios"]}
      rows={SCENARIO_ROWS}
      filters={FILTERS}
    />
  );
}
