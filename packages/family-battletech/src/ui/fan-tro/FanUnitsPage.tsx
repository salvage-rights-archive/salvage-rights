// Every fan-made unit in the app, whoever made it: one row for each chassis, with its models inside (UnitPage.tsx).
import { ListPage, filterOptions } from "@salvage-rights/shared";
import { Link } from "react-router";
import { FAN_TRO_HOME, MORDEL_UNITS_PAGE } from "./archaeology";
import { UNIT_ROWS, UNIT_TYPES, unitRowTo } from "./fan-lists";
import { MarkKey } from "./WiringMark";
import "../classic.scss";
import "./fan-tro.scss";

const FILTERS = [
  { id: "type", label: "Type", all: "All types", options: filterOptions(UNIT_ROWS, "type", UNIT_TYPES) },
  { id: "maker", label: "Maker", all: "All makers", options: filterOptions(UNIT_ROWS, "maker") },
];

export default function FanUnitsPage() {
  return (
    <ListPage
      back={{ to: FAN_TRO_HOME, label: "Fan TROs" }}
      title="Fan units"
      line="Every fan-made unit you can open in the app. None of them is OFFICIAL."
      searchLabel="Search by chassis, model, tonnage or maker"
      noun={["chassis", "chassis"]}
      rows={UNIT_ROWS}
      toOf={unitRowTo}
      filters={FILTERS}
      actions={
        <Link className="bt-button bt-button--secondary" to={MORDEL_UNITS_PAGE}>
          Search mordel.net
        </Link>
      }
      about={
        <>
          <p>
            Units with the same chassis name, type and tonnage share one entry: choose the model inside it. An Omni is one entry too, with its base and
            every pod layout. A link opens a preview: nothing is saved until you press Save.
          </p>
          <MarkKey />
        </>
      }
    />
  );
}
