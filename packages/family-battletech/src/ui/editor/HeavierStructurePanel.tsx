// Coalition's Heavier Internal Structure (data/heavier-structure.ts), a Fan-made option of the 'Mech editor: shown where the level reaches it, and on a 'Mech that has it.
import { useId } from "react";
import { HEAVIER_STRUCTURE, heavierArmorGain } from "../../data/heavier-structure";
import { customLevel, rulesetOf } from "../../data/rulesets";
import { levelRow } from "../../rules/levels";
import { superheavyOf, type MechRecord } from "../../rules/mech";
import { setHeavierStructure } from "../../rules/part-mounts";
import type { OnEdit } from "../EditorPage";

const CHOICES = Array.from({ length: HEAVIER_STRUCTURE.most }, (_, i) => i + 1);

export default function HeavierStructurePanel({ record, onEdit, readOnly }: { record: MechRecord; onEdit: OnEdit; readOnly: boolean }) {
  const id = useId();
  const ruleset = rulesetOf(record.editionId);
  const open = customLevel(ruleset, record.rulesLevel) && record.frankenmech === undefined && superheavyOf(record) === undefined;
  if (record.heavierStructure === undefined && !open) return null;
  return (
    <section className="bt-panel" aria-labelledby={`${id}-heading`}>
      <h2 id={`${id}-heading`}>Heavier Internal Structure</h2>
      <p className="bt-hint" id={`${id}-hint`}>
        {`Give more of the tonnage to the structure and every location but the head may carry more armor. The 'Mech adds 1 to its Piloting Skill Rolls, and a structure or armor type that takes critical slots takes 2 more. A house rule by Coalition from the old Solaris7 site, ${levelRow("fan-made", ruleset).label}, never OFFICIAL.`}
      </p>
      <div id="field-heavierStructure" tabIndex={-1}>
        <label htmlFor={`${id}-share`}>Extra structure</label>
        <select id={`${id}-share`} aria-describedby={`${id}-hint`} disabled={readOnly} value={String(record.heavierStructure ?? 0)} onChange={(event) => { const share = Number(event.target.value); onEdit((draft) => { setHeavierStructure(draft, share); }); }}>
          <option value="0">None</option>
          {CHOICES.map((n) => (
            <option key={n} value={String(n)}>{`${String(n)}% of the tonnage: armor maximum ${heavierArmorGain(n)}`}</option>
          ))}
        </select>
      </div>
    </section>
  );
}
