// Every fan-made unit in the app on one page, whoever made it: by type of unit, one entry for each chassis, with its model to choose (chassis-groups.ts).
import { useState } from "react";
import { Link } from "react-router";
import { FAN_TRO_HOME } from "./archaeology";
import { countText } from "./chassis-groups";
import type { ChassisGroup } from "./chassis-groups";
import { FAN_UNITS, choiceWord, entryName, groupFanUnits, optionLabel } from "./fan-units";
import type { FanUnit } from "./fan-units";
import ModelPicker from "./ModelPicker";
import { MarkKey, WiringMark } from "./WiringMark";
import "../classic.scss";
import "./fan-tro.scss";

/** The types in the order the page gives them, and their headings. A test holds every unit to one of them. */
const TYPES: readonly (readonly [type: string, heading: string])[] = [
  ["'Mech", "'Mechs"],
  ["Vehicle", "Vehicles"],
  ["Battle armor", "Battle armor"],
  ["Transforming unit", "Transforming units"],
  ["Aerospace fighter", "Aerospace fighters"],
  ["Small craft", "Small craft"],
  ["DropShip", "DropShips"],
  ["JumpShip", "JumpShips"],
  ["WarShip", "WarShips"],
  ["Space station", "Space stations"],
];
const GROUPS = groupFanUnits(FAN_UNITS).sort((a, b) => a.chassis.localeCompare(b.chassis, "en", { numeric: true }));

const matches = (unit: FanUnit, words: readonly string[]): boolean => {
  const text = [unit.name, unit.chassis, unit.model, unit.type, unit.mass, unit.maker, unit.by ?? ""].join(" ").toLowerCase();
  return words.every((word) => text.includes(word));
};

/** One chassis. Until the player picks a model, it shows the first one the search asks for. */
function ChassisRow({ group, words }: { group: ChassisGroup<FanUnit>; words: readonly string[] }) {
  const [picked, setPicked] = useState<string>();
  const unit = group.models.find((one) => one.id === picked) ?? group.models.find((one) => matches(one, words)) ?? group.models[0];
  return (
    <li className="ft-chassis">
      <div>
        <div className="ft-headed">
          <h3>{entryName(group)}</h3>
          <WiringMark wiring={unit.wiring} />
        </div>
        <p className="ft-entry__meta">
          {`${group.mass}, from `}
          <Link to={unit.about}>{unit.maker}</Link>
          {unit.by !== undefined && `. Designer: ${unit.by}`}
        </p>
      </div>
      {group.models.length > 1 && (
        <ModelPicker
          chassis={group.chassis}
          word={choiceWord(group)}
          options={group.models.map((one) => ({ id: one.id, label: optionLabel(one, group) }))}
          value={unit.id}
          onChange={setPicked}
        />
      )}
      <p className="ft-links">
        <Link className="bt-button bt-button--secondary" aria-label={`${unit.name}: Open`} to={unit.editor}>
          Open
        </Link>
        {unit.sheet !== undefined && (
          <Link className="bt-button bt-button--secondary" aria-label={`${unit.name}: Record sheet`} to={unit.sheet}>
            Record sheet
          </Link>
        )}
        {unit.card !== undefined && (
          <Link className="bt-button bt-button--secondary" aria-label={`${unit.name}: Alpha Strike card`} to={unit.card}>
            Alpha Strike card
          </Link>
        )}
      </p>
    </li>
  );
}

export default function FanUnitsPage() {
  const [query, setQuery] = useState("");
  const words = query
    .toLowerCase()
    .split(/\s+/)
    .filter((word) => word !== "");
  const shown = GROUPS.filter((group) => group.models.some((unit) => matches(unit, words)));
  return (
    <div className="sr-page ft-page">
      <Link className="bt-back" to={FAN_TRO_HOME}>
        <span aria-hidden="true">&larr; </span>Fan TROs
      </Link>
      <h1>All fan units</h1>
      <p className="ft-lead">
        Every fan-made unit you can open in the app, from every maker in the Fan TROs. Units with the same chassis name,
        type and tonnage share one entry: choose the model, then open it. A link opens a preview: nothing is saved until
        you press Save. None of these is OFFICIAL.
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
            <ul className="ft-entries">
              {groups.map((group) => (
                <ChassisRow key={group.key} group={group} words={words} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
