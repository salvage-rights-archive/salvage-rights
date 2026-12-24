// Fan units as entries, one for each chassis, with its model to choose and the buttons of the chosen one. A long list shows its first entries only.
import { useState } from "react";
import { Link } from "react-router";
import type { ChassisGroup } from "./chassis-groups";
import { choiceWord, designerOf, entryName, optionLabel } from "./fan-units";
import type { FanUnit } from "./fan-units";
import ModelPicker from "./ModelPicker";
import { WiringMark } from "./WiringMark";
import "../classic.scss";
import "./fan-tro.scss";

const PAGE_SIZE = 60;

export const matchesUnit = (unit: FanUnit, words: readonly string[]): boolean => {
  const text = [unit.name, unit.chassis, unit.model, unit.type, unit.mass, unit.maker, designerOf(unit) ?? ""].join(" ").toLowerCase();
  return words.every((word) => text.includes(word));
};

/** The ways to open one unit. */
export function UnitLinks({ unit }: { unit: FanUnit }) {
  return (
    <p className="ft-links">
      <Link className="bt-button bt-button--secondary" aria-label={`${unit.name}: ${unit.mordel === undefined ? "Open" : "Import from Mordel"}`} to={unit.editor}>
        {unit.mordel === undefined ? "Open" : "Import from Mordel"}
      </Link>
      {unit.mordel !== undefined && (
        <a className="bt-button bt-button--secondary" aria-label={`${unit.name}: Mordel page`} href={unit.mordel} target="_blank" rel="noreferrer">
          Mordel page
        </a>
      )}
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
  );
}

/** One chassis. Until the player picks a model, it shows the first one the search asks for, and an Omni's base only when nothing else fits. */
function ChassisRow({ group, words }: { group: ChassisGroup<FanUnit>; words: readonly string[] }) {
  const [picked, setPicked] = useState<string>();
  const asked = group.models.filter((one) => matchesUnit(one, words));
  const unit = group.models.find((one) => one.id === picked) ?? asked.find((one) => one.base !== true) ?? asked[0] ?? group.models[0];
  const designer = designerOf(unit);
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
          {unit.also !== undefined && (
            <>
              {" and "}
              <Link to={unit.also.about}>{unit.also.maker}</Link>
            </>
          )}
          {designer !== undefined && `. Designer: ${designer}`}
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
      <UnitLinks unit={unit} />
    </li>
  );
}

export default function ChassisList({ groups, words = [], noun }: { groups: readonly ChassisGroup<FanUnit>[]; words?: readonly string[]; noun: string }) {
  const [limit, setLimit] = useState(PAGE_SIZE);
  return (
    <>
      <ul className="ft-entries">
        {groups.slice(0, limit).map((group) => (
          <ChassisRow key={group.key} group={group} words={words} />
        ))}
      </ul>
      {groups.length > limit && (
        <button type="button" className="bt-button bt-button--secondary" onClick={() => setLimit(limit + PAGE_SIZE)}>
          {`Show more ${noun} (${String(groups.length - limit)} left)`}
        </button>
      )}
    </>
  );
}
