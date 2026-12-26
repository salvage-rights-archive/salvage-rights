// Every fan-made unit in the app, whoever made it: one row for each chassis, with its models inside (UnitPage.tsx), by type (unit-homes.ts), source or creator.
import { Link } from "react-router";
import { FAN_UNITS_PAGE, MORDEL_UNITS_PAGE } from "./archaeology";
import BrowsePage from "./BrowsePage";
import { UNIT_ROWS, unitRowTo } from "./fan-lists";
import type { UnitRow } from "./fan-lists";
import { UNIT_GROUPS } from "./unit-homes";
import { MarkKey } from "./WiringMark";

/** The weight classes a list of BattleMechs is narrowed by, with the most tons of each. */
const WEIGHTS = [
  { value: "light", name: "Light, to 35 t", most: 35 },
  { value: "medium", name: "Medium, 36 to 55 t", most: 55 },
  { value: "heavy", name: "Heavy, 56 to 75 t", most: 75 },
  { value: "assault", name: "Assault, 76 to 100 t", most: 100 },
  { value: "superheavy", name: "Superheavy, over 100 t", most: Infinity },
] as const;
const weightOf = (row: UnitRow): string => {
  const tons = Number(row.figure.replace(/ t$/, "").replaceAll(",", ""));
  return WEIGHTS.find(({ most }) => tons <= most)?.value ?? "";
};

export default function FanUnitsPage() {
  return (
    <BrowsePage
      title="Fan units"
      page={FAN_UNITS_PAGE}
      rows={UNIT_ROWS}
      groups={UNIT_GROUPS}
      noun={["chassis", "chassis"]}
      searchLabel="Search by chassis, model, tonnage or maker"
      filter={{ param: "weight", label: "Weight", all: "All weights", options: WEIGHTS, of: weightOf, kind: "BattleMechs" }}
      toOf={unitRowTo}
      about={
        <>
          <p>
            None of these units is OFFICIAL. Units with the same chassis name, type and tonnage share one entry: choose the model inside it. An Omni is one
            entry too, with its base and every pod layout. A link opens a preview: nothing is saved until you press Save.
          </p>
          <p>
            Vehicles are sorted by how they move. mordel.net does not tell us how its vehicles move, so those wait under Not sorted yet.{" "}
            <Link to={MORDEL_UNITS_PAGE}>Search mordel.net</Link>
          </p>
          <MarkKey />
        </>
      }
    />
  );
}
