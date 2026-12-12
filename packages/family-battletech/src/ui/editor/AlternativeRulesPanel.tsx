// Alternative rules (data/alternative-rules.ts): rules an earlier book printed and the edition's own book does not, one checkbox each, saved with the design and off until the player
// switches one on. Each stands at Licensed non-canon in the edition (owner ruling 2026-12-02), so a unit below that level is not shown it, as other non-canon options are not; one already on stays shown, with the level it needs, so it can be cleared. An edition
// whose book prints a rule builds by it and shows no choice for it. A new rule is one more row of ALTERNATIVE_RULES; this panel needs no change for it.
// The optional rules of the BattleTechnology magazine (data/battletechnology-rules.ts) sit in a section beside them, saved in the same list: canon (Experimental) in the FASA-era books printed in or
// after their issue, Licensed non-canon in every other edition.
import { alternativeRulesOf, reachesAlternativeRule } from "../../data/alternative-rules";
import type { AlternativeRule } from "../../data/alternative-rules";
import { magazineRuleBook, magazineRuleCanon, magazineRuleLevel, magazineRulesOf } from "../../data/battletechnology-rules";
import type { MagazineRule } from "../../data/battletechnology-rules";
import { rulesetOf } from "../../data/rulesets";
import { levelAtLeast, levelRow } from "../../rules/levels";
import type { MechRecord } from "../../rules/mech";
import type { OnEdit } from "../EditorPage";

/** The rules the section shows: of the ones the edition offers, those the unit's level reaches, and any already switched on, so it can be switched off. An OmniMech's are its chassis's. */
export const alternativeRuleChoices = (record: Pick<MechRecord, "editionId" | "rulesLevel" | "alternativeRules">): AlternativeRule[] =>
  alternativeRulesOf(rulesetOf(record.editionId)).filter((rule) => reachesAlternativeRule(rule, record.rulesLevel) || record.alternativeRules?.includes(rule.id) === true);

/** The magazine's optional rules the section shows, by the same test (a rule that needs equipment shows only on a unit that mounts it, or has it on already). */
export const magazineRuleChoices = (record: Pick<MechRecord, "editionId" | "rulesLevel" | "alternativeRules"> & { mounts?: readonly { equipmentId: string | null }[] }): MagazineRule[] => {
  const ruleset = rulesetOf(record.editionId);
  const mounted = (record.mounts ?? []).flatMap((mount) => mount.equipmentId ?? []);
  return magazineRulesOf(ruleset, "mech", mounted).filter((rule) => (record.rulesLevel !== undefined && levelAtLeast(record.rulesLevel, magazineRuleLevel(rule, ruleset))) || record.alternativeRules?.includes(rule.id) === true);
};

export const alternativeRuleFieldId = (id: string): string => `field-alternativeRules-${id}`;

export default function AlternativeRulesPanel({ record, onEdit, readOnly = false }: { record: MechRecord; onEdit: OnEdit; readOnly?: boolean }) {
  const choices = alternativeRuleChoices(record);
  const magazine = magazineRuleChoices(record);
  if (choices.length === 0 && magazine.length === 0) return null;
  const ruleset = rulesetOf(record.editionId);
  const isOn = (id: string) => record.alternativeRules?.includes(id) === true;
  const toggle = (id: string, on: boolean) =>
    onEdit((d) => {
      const rest = (d.alternativeRules ?? []).filter((other) => other !== id);
      const next = on ? [...rest, id] : rest;
      if (next.length === 0) delete d.alternativeRules;
      else d.alternativeRules = next;
    }, `alternativeRules.${id}`);
  return (
    <section className="bt-panel" aria-labelledby="bt-alternative-rules">
      <h2 id="bt-alternative-rules">Alternative rules</h2>
      {choices.length > 0 ? (
        <p className="bt-hint">Rules an earlier book printed and this edition&apos;s book does not. Each is off unless you switch it on for this design, and the record sheet names the ones in use.</p>
      ) : (
        <p className="bt-hint">Optional rules of the BattleTechnology magazine. Each is off unless you switch it on for this design, and the record sheet names the ones in use.</p>
      )}
      <div className="bt-grid" id="field-alternativeRules">
        {choices.map((rule) => {
          const level = levelRow(rule.level, ruleset).label;
          const reached = reachesAlternativeRule(rule, record.rulesLevel);
          const id = alternativeRuleFieldId(rule.id);
          return (
            <div key={rule.id} className="bt-grid__wide">
              <label className="bt-check" htmlFor={id}>
                <input id={id} type="checkbox" checked={isOn(rule.id)} disabled={readOnly} aria-describedby={`${id}-hint`} onChange={(event) => toggle(rule.id, event.target.checked)} />
                {`${rule.label} (${level}; ${rule.book}, p. ${String(rule.page)})`}
              </label>
              <p className="bt-hint" id={`${id}-hint`}>
                {`${rule.note} Printed in ${rule.printedIn}; later books dropped it.${reached ? "" : ` Set the rules level to ${level} or higher to use it.`}`}
              </p>
            </div>
          );
        })}
        {magazine.map((rule) => {
          const ruleLevel = magazineRuleLevel(rule, ruleset);
          const level = levelRow(ruleLevel, ruleset).label;
          const reached = record.rulesLevel !== undefined && levelAtLeast(record.rulesLevel, ruleLevel);
          const id = alternativeRuleFieldId(rule.id);
          return (
            <div key={rule.id} className="bt-grid__wide">
              <label className="bt-check" htmlFor={id}>
                <input id={id} type="checkbox" checked={isOn(rule.id)} disabled={readOnly} aria-describedby={`${id}-hint`} onChange={(event) => toggle(rule.id, event.target.checked)} />
                {`${rule.label} (${level}; ${magazineRuleBook(rule)}, p. ${String(rule.page)})`}
              </label>
              <p className="bt-hint" id={`${id}-hint`}>
                {`${rule.note} ${magazineRuleCanon(rule, ruleset) ? "An optional rule of the magazine, listed by this edition's era." : "An optional rule of the magazine, which this edition's book does not list."}${reached ? "" : ` Set the rules level to ${level} or higher to use it.`}`}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
