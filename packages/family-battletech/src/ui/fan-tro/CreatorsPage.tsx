// Everyone whose work is here, by name.
import { ListPage, filterOptions } from "@salvage-rights/shared";
import { FAN_TRO_HOME } from "./archaeology";
import { CREATOR_ROWS } from "./fan-lists";
import "./fan-tro.scss";

const FILTERS = [{ id: "from", label: "From", all: "Everywhere", options: filterOptions(CREATOR_ROWS, "from") }];

export default function CreatorsPage() {
  return (
    <ListPage
      back={{ to: FAN_TRO_HOME, label: "Fan TROs" }}
      title="By creator"
      line="Everyone whose work is in the Fan TROs, each with a page of their own."
      searchLabel="Search by creator or armory"
      noun={["creator", "creators"]}
      rows={CREATOR_ROWS}
      filters={FILTERS}
    />
  );
}
