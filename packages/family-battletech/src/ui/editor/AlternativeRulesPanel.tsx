// Alternative rules (data/alternative-rules.ts): rules an earlier book printed and the edition's own book does not, one checkbox each, saved with the design and off until the player
// switches one on. Each stands at Licensed non-canon in the edition (owner ruling 2026-12-02), so a unit below that level is not shown it, as other non-canon options are not; one already on stays shown, with the level it needs, so it can be cleared. An edition
// whose book prints a rule builds by it and shows no choice for it. A new rule is one more row of ALTERNATIVE_RULES; this panel needs no change for it.
import { alternativeRulesOf, reachesAlternativeRule } from "../../data/alternative-rules";
import type { AlternativeRule } from "../../data/alternative-rules";
import { rulesetOf } from "../../data/rulesets";
import { levelRow } from "../../rules/levels";
import type { MechRecord } from "../../rules/mech";
import type { OnEdit } from "../EditorPage";

/** The rules the section shows: of the ones the edition offers, those the unit's level reaches, and any already switched on, so it can be switched off. An OmniMech's are its chassis's. */
export const alternativeRuleChoices = (record: Pick<MechRecord, "editionId" | "rulesLevel" | "alternativeRules">): AlternativeRule[] =>
  alternativeRulesOf(rulesetOf(record.editionId)).filter((rule) => reachesAlternativeRule(rule, record.rulesLevel) || record.alternativeRules?.includes(rule.id) === true);

export const alternativeRuleFieldId = (id: string): string => `field-alternativeRules-${id}`;

export default function AlternativeRulesPanel({ record, onEdit, readOnly = false }: { record: MechRecord; onEdit: OnEdit; readOnly?: boolean }) {
  const choices = alternativeRuleChoices(record);
  if (choices.length === 0) return null;
  const ruleset = rulesetOf(record.editionId);
  const isOn = (id: string) => record.alternativeRules?.includes(id) === true;
  return (
    <section className="bt-panel" aria-labelledby="bt-alternative-rules">
      <h2 id="bt-alternative-rules">Alternative rules</h2>
      <p className="bt-hint">Rules an earlier book printed and this edition&apos;s book does not. Each is off unless you switch it on for this design, and the record sheet names the ones in use.</p>
      <div className="bt-grid" id="field-alternativeRules">
        {choices.map((rule) => {
          const level = levelRow(rule.level, ruleset).label;
          const reached = reachesAlternativeRule(rule, record.rulesLevel);
          const id = alternativeRuleFieldId(rule.id);
          return (
            <div key={rule.id} className="bt-grid__wide">
              <label className="bt-check" htmlFor={id}>
                <input
                  id={id}
                  type="checkbox"
                  checked={isOn(rule.id)}
                  disabled={readOnly}
                  aria-describedby={`${id}-hint`}
                  onChange={(event) => {
                    const on = event.target.checked;
                    onEdit((d) => {
                      const rest = (d.alternativeRules ?? []).filter((other) => other !== rule.id);
                      const next = on ? [...rest, rule.id] : rest;
                      if (next.length === 0) delete d.alternativeRules;
                      else d.alternativeRules = next;
                    }, `alternativeRules.${rule.id}`);
                  }}
                />
                {`${rule.label} (${level}; ${rule.book}, p. ${String(rule.page)})`}
              </label>
              <p className="bt-hint" id={`${id}-hint`}>
                {`${rule.note} Printed in ${rule.printedIn}; later books dropped it.${reached ? "" : ` Set the rules level to ${level} or higher to use it.`}`}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
