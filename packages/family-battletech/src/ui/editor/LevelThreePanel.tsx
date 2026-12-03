// The construction options Maximum Tech, Revised offers at Level Three under Master Rules, Revised (pp. 62-65): a utility 'Mech, an armless 'Mech, the critical space limits and armored components of the engine and the
// cockpit. Each is one `option:*` part of the edition's list; a choice shows only to a 'Mech whose level reaches the book that lists it (or that already uses it). Very light 'Mechs are a weight, and the low-tech
// internal combustion engine an engine, so the weight and engine pickers offer those.
import { listedLevel, partOffered, reachesListed, rulesetOf } from "../../data/rulesets";
import type { MechRecord } from "../../rules/mech";
import type { OnEdit } from "../EditorPage";

type Choice = "utility" | "armless" | "limits" | "armored-engine" | "armored-cockpit";
const CHOICES: readonly { id: Choice; option: string; label: string; note: string }[] = [
  { id: "utility", option: "utility", label: "Utility 'Mech", note: "A fifth of the tonnage goes to structure, and cargo bays, a combine, lift hoists and a chainsaw may be mounted." },
  { id: "armless", option: "armless", label: "Armless 'Mech", note: "No arm structure, armor or equipment, and no arm actuators bought." },
  { id: "limits", option: "limits", label: "Critical space limits", note: "Slots at the bottom of each location are marked off, by weight class, for a newly built design." },
  { id: "armored-engine", option: "armored", label: "Armored engine", note: "Half a ton for each slot the engine takes." },
  { id: "armored-cockpit", option: "armored", label: "Armored cockpit", note: "One ton." },
];

const isSet = (record: MechRecord, id: Choice): boolean => {
  const l3 = record.levelThree;
  return id === "armored-engine" ? l3?.armored?.engine === true : id === "armored-cockpit" ? l3?.armored?.cockpit === true : l3?.[id] === true;
};

/** The choices a 'Mech may make here: the edition keeps construction options, and the unit reaches the level of the list that holds each (or already has it, so that it stays visible and the checks speak). */
export const levelThreeChoices = (record: MechRecord): typeof CHOICES[number][] => {
  const ruleset = rulesetOf(record.editionId);
  if (ruleset.rules?.levelThree?.options === undefined || record.unitType === "omnimech" || record.omni !== undefined) return [];
  return CHOICES.filter((c) => isSet(record, c.id) || (partOffered("option", c.option, record.editionId, record.rulesLevel) && reachesListed("part", `option:${c.option}`, ruleset, record.rulesLevel)));
};

export default function LevelThreePanel({ record, onEdit, readOnly = false }: { record: MechRecord; onEdit: OnEdit; readOnly?: boolean }) {
  const choices = levelThreeChoices(record);
  if (choices.length === 0) return null;
  const ruleset = rulesetOf(record.editionId);
  const cite = (option: string) => {
    const by = listedLevel("part", `option:${option}`, ruleset);
    return by === undefined ? "" : ` (${by.book}, p. ${String(by.page)})`;
  };
  return (
    <details className="bt-patchwork" open={choices.some((c) => isSet(record, c.id)) || undefined}>
      <summary>Level Three construction options</summary>
      <div className="bt-grid">
        {choices.map((c) => (
          <label key={c.id} className="bt-check bt-grid__wide" htmlFor={`field-l3-${c.id}`}>
            <input
              id={`field-l3-${c.id}`}
              type="checkbox"
              checked={isSet(record, c.id)}
              disabled={readOnly}
              onChange={(event) => {
                const on = event.target.checked;
                onEdit((d) => {
                  const l3 = { ...d.levelThree };
                  if (c.id === "armored-engine" || c.id === "armored-cockpit") {
                    const armored = { ...l3.armored };
                    if (on) armored[c.id === "armored-engine" ? "engine" : "cockpit"] = true;
                    else delete armored[c.id === "armored-engine" ? "engine" : "cockpit"];
                    if (Object.keys(armored).length === 0) delete l3.armored;
                    else l3.armored = armored;
                  } else if (on) l3[c.id] = true;
                  else delete l3[c.id];
                  if (Object.keys(l3).length === 0) delete d.levelThree;
                  else d.levelThree = l3;
                }, `levelThree.${c.id}`);
              }}
            />
            {`${c.label}${cite(c.option)}: ${c.note}`}
          </label>
        ))}
      </div>
    </details>
  );
}
