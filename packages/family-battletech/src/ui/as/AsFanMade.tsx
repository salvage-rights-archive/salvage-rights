// The fan-made designs of the Fan TROs on the Alpha Strike home: each opens as a converted card to check and save (AsUnitPage.tsx). A saved card is an
// ordinary unit of the player's, so a force, the table and an Aces game can take it.
import { useState } from "react";
import { Link } from "react-router";
import { countText } from "../fan-tro/chassis-groups";
import type { ChassisGroup } from "../fan-tro/chassis-groups";
import { FAN_MAKERS, FAN_UNITS, choiceWord, entryName, groupFanUnits, optionLabel } from "../fan-tro/fan-units";
import type { FanUnit } from "../fan-tro/fan-units";
import ModelPicker from "../fan-tro/ModelPicker";

/** Each maker's designs that have a complete card, one row for each chassis. */
const MAKERS = FAN_MAKERS.map((name) => ({ name, groups: groupFanUnits(FAN_UNITS.filter((unit) => unit.maker === name && unit.card !== undefined)) }));

function ChassisRow({ group }: { group: ChassisGroup<FanUnit> }) {
  const [picked, setPicked] = useState(group.models[0].id);
  const unit = group.models.find((one) => one.id === picked) ?? group.models[0];
  return (
    <li className="bt-row">
      <span className="bt-row__text">{entryName(group)}</span>
      {group.models.length > 1 && (
        <ModelPicker
          chassis={group.chassis}
          word={choiceWord(group)}
          options={group.models.map((one) => ({ id: one.id, label: optionLabel(one, group) }))}
          value={unit.id}
          onChange={setPicked}
        />
      )}
      {unit.card !== undefined && (
        <span className="bt-row__actions">
          <Link className="bt-button bt-button--secondary" aria-label={`${unit.name}: open the card`} to={unit.card}>
            Open
          </Link>
        </span>
      )}
    </li>
  );
}

function Maker({ name, groups }: (typeof MAKERS)[number]) {
  const [opened, setOpened] = useState(false);
  return (
    <details onToggle={(event) => setOpened((was) => was || event.currentTarget.open)}>
      <summary>{`${name} (${countText(groups)})`}</summary>
      {opened && (
        <ul className="bt-list">
          {groups.map((group) => (
            <ChassisRow key={group.key} group={group} />
          ))}
        </ul>
      )}
    </details>
  );
}

export default function AsFanMade() {
  return (
    <section className="bt-section" aria-labelledby="as-fan-made">
      <h2 id="as-fan-made">Fan-made designs</h2>
      <p className="bt-hint">
        The designs of the Fan TROs, converted from their Classic or AeroTech records. Where a chassis has several models, choose one. Open it to check its card; it is saved only when you press Save, and then
        your forces and Aces games can use it. Never OFFICIAL.
      </p>
      {MAKERS.map((maker) => (
        <Maker key={maker.name} {...maker} />
      ))}
    </section>
  );
}
