// Every fan-made unit in the app on one page, whoever made it: by type of unit, one entry for each chassis, with its model to choose (chassis-groups.ts).
// After them, mordel.net's designs, found by the same search with the player's own key (MordelUnits).
import { useState } from "react";
import { Link } from "react-router";
import { FAN_TRO_HOME } from "./archaeology";
import ChassisList, { matchesUnit } from "./ChassisList";
import { countText } from "./chassis-groups";
import { FAN_UNITS, groupFanUnits } from "./fan-units";
import { MarkKey } from "./WiringMark";
import MordelUnits from "./MordelUnits";
import "../classic.scss";
import "./fan-tro.scss";

/** The types in the order the page gives them, and their headings. A test holds every unit to one of them. */
const TYPES: readonly (readonly [type: string, heading: string])[] = [
  ["'Mech", "'Mechs"],
  ["Vehicle", "Vehicles"],
  ["Support vehicle", "Support vehicles"],
  ["Infantry", "Infantry"],
  ["Battle armor", "Battle armor"],
  ["ProtoMech", "ProtoMechs"],
  ["Transforming unit", "Transforming units"],
  ["Aerospace fighter", "Aerospace fighters"],
  ["Conventional fighter", "Conventional fighters"],
  ["Small craft", "Small craft"],
  ["DropShip", "DropShips"],
  ["JumpShip", "JumpShips"],
  ["WarShip", "WarShips"],
  ["Space station", "Space stations"],
];
const GROUPS = groupFanUnits(FAN_UNITS).sort((a, b) => a.chassis.localeCompare(b.chassis, "en", { numeric: true }));

export default function FanUnitsPage() {
  const [query, setQuery] = useState("");
  const words = query
    .toLowerCase()
    .split(/\s+/)
    .filter((word) => word !== "");
  const shown = GROUPS.filter((group) => group.models.some((unit) => matchesUnit(unit, words)));
  return (
    <div className="sr-page ft-page">
      <Link className="bt-back" to={FAN_TRO_HOME}>
        <span aria-hidden="true">&larr; </span>Fan TROs
      </Link>
      <h1>All fan units</h1>
      <p className="ft-lead">
        Every fan-made unit you can open in the app, from every maker in the Fan TROs. Units with the same chassis name,
        type and tonnage share one entry: choose the model, then open it. An Omni is one entry too, with its base and every
        pod layout. A link opens a preview: nothing is saved until you press Save. None of these is OFFICIAL. Below them, the same search
        finds designs on mordel.net, read with your own key; those that are official say so.
      </p>
      <MarkKey />
      <div className="bt-field">
        <label htmlFor="ft-units-search">Search by chassis, model, tonnage or maker</label>
        <input
          id="ft-units-search"
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
          }}
        />
      </div>
      <p role="status">{shown.length === 0 ? "No fan unit matches." : `${countText(shown)}.`}</p>
      {TYPES.map(([type, heading]) => {
        const groups = shown.filter((group) => group.type === type);
        if (groups.length === 0) return null;
        const id = `ft-units-${type.replaceAll(/[^A-Za-z]+/g, "-")}`;
        return (
          <section key={type} aria-labelledby={id}>
            <h2 id={id}>{`${heading} (${String(groups.length)})`}</h2>
            <ChassisList groups={groups} words={words} noun={heading} />
          </section>
        );
      })}
      <MordelUnits words={words} />
    </div>
  );
}
