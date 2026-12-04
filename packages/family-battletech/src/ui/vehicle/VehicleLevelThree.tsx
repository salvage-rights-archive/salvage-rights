// The construction options Maximum Tech, Revised offers a vehicle at Level Three under Master Rules, Revised (pp. 65-66): a second turret, sponson turrets, a VTOL's chin turret and its dual or co-axial rotors.
// Each is a part of the edition's list (`option:*`) and shows only to a vehicle whose level reaches the book that lists it, of a kind the book allows it to (or that already uses it, so it can be taken off and the
// rules check speaks). The special additions of pp. 67-71 are items, offered by the equipment picker.
import { listedLevel, partOffered, reachesListed, rulesetOf } from "../../data/rulesets";
import { levelThreeOf, turretOptions } from "../../rules/vehicle/vehicle";
import type { VehicleLevelThree, VehicleRecord } from "../../rules/vehicle/vehicle";
import { SelectField } from "../aero/fields";
import { syncArmorLocations } from "./edit";
import type { VehicleOnEdit } from "./edit";

type Turret = "second" | "sponsons" | "chin";
const TURRETS: readonly { id: Turret; option: string; label: string; note: string }[] = [
  { id: "second", option: "second-turret", label: "Second turret", note: "In front of the first, each weighing a tenth of its own weapons, with its own armor and structure." },
  { id: "sponsons", option: "sponsons", label: "Sponson turrets", note: "One on each side, holding equal weight; the pair weighs a tenth of both contents and costs 4,000 a ton." },
  { id: "chin", option: "chin-turret", label: "Chin turret", note: "A VTOL's single turret under the cockpit; it cannot fire at a higher level." },
];
const ROTORS: readonly { value: "" | "dual" | "co-axial"; label: string }[] = [
  { value: "", label: "Main and stabilizing rotor" },
  { value: "dual", label: "Dual rotors" },
  { value: "co-axial", label: "Co-axial rotors" },
];

/** The turret choices a vehicle may make here, and whether it may choose a rotor arrangement. */
export function vehicleLevelThreeChoices(record: VehicleRecord): { turrets: (typeof TURRETS)[number][]; rotors: boolean } {
  const book = levelThreeOf(record);
  // An OmniVehicle's turrets and rotors are its chassis': offered on the base, locked on a configuration (the panel's `fixed`).
  if (book === undefined) return { turrets: [], rotors: false };
  const ruleset = rulesetOf(record.editionId);
  const held = turretOptions(record);
  const offered = (option: string) => partOffered("option", option, record.editionId, record.rulesLevel) && reachesListed("part", `option:${option}`, ruleset, record.rulesLevel);
  const fits: Record<Turret, boolean> = {
    second: record.turret && record.motive !== "vtol",
    sponsons: book.turrets.sponsonMotives.includes(record.motive),
    chin: book.turrets.chinMotives.includes(record.motive),
  };
  return {
    turrets: TURRETS.filter((c) => held[c.id] === true || (fits[c.id] && offered(c.option))),
    rotors: record.levelThree?.rotors !== undefined || (book.rotors.motives.includes(record.motive) && offered("rotors")),
  };
}

export default function VehicleLevelThree({ record, onEdit, fixed = false }: { record: VehicleRecord; onEdit: VehicleOnEdit; fixed?: boolean }) {
  const { turrets, rotors } = vehicleLevelThreeChoices(record);
  if (turrets.length === 0 && !rotors) return null;
  const ruleset = rulesetOf(record.editionId);
  const held = turretOptions(record);
  const cite = (option: string) => {
    const by = listedLevel("part", `option:${option}`, ruleset);
    return by === undefined ? "" : ` (${by.book}, p. ${String(by.page)})`;
  };
  const change = (edit: (l3: VehicleLevelThree) => void, field: string) =>
    onEdit((d) => {
      const l3: VehicleLevelThree = { ...d.levelThree, ...(d.levelThree?.turrets === undefined ? {} : { turrets: { ...d.levelThree.turrets } }) };
      edit(l3);
      if (l3.turrets !== undefined && Object.keys(l3.turrets).length === 0) delete l3.turrets;
      if (Object.keys(l3).length === 0) delete d.levelThree;
      else d.levelThree = l3;
      syncArmorLocations(d);
    }, field);
  return (
    <section className="bt-panel" aria-labelledby="vehicle-level-three">
      <h2 id="vehicle-level-three">Level Three construction options</h2>
      <div className="bt-grid">
        {turrets.map((c) => (
          <label key={c.id} className="bt-check bt-grid__wide" htmlFor={`field-l3-${c.id}`}>
            <input
              id={`field-l3-${c.id}`}
              type="checkbox"
              checked={held[c.id] === true}
              disabled={fixed}
              onChange={(event) => {
                const on = event.target.checked;
                change((l3) => {
                  const next = { ...l3.turrets };
                  if (on) next[c.id] = true;
                  else delete next[c.id];
                  l3.turrets = next;
                }, `levelThree.${c.id}`);
              }}
            />
            {`${c.label}${cite(c.option)}: ${c.note}`}
          </label>
        ))}
        {rotors && (
          <SelectField
            id="field-rotors"
            label="Rotor arrangement"
            hint={`Dual and co-axial rotors change the turn modes and Piloting rolls, not the weight${cite("rotors")}.`}
            value={record.levelThree?.rotors ?? ""}
            options={ROTORS.map((r) => ({ value: r.value, label: r.label }))}
            disabled={fixed}
            onChange={(v) => {
              change((l3) => {
                if (v === "dual" || v === "co-axial") l3.rotors = v;
                else delete l3.rotors;
              }, "levelThree.rotors");
            }}
          />
        )}
      </div>
    </section>
  );
}
