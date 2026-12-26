// The rules a fan unit or item is played by, each a link to its page in the Rules section: the rule is written there once.
import { Link } from "react-router";
import { SALVAGE_RIGHTS_PUBLISHER } from "../../data/fan-tro";
import { SITE_RULES, rulePageOf } from "../../data/site-rules";
import { TEAM_SAMPLES } from "../../data/team-samples";
import { ruleHref, siteHref } from "./archaeology";
import { SOLARIS7_MAKER } from "./fan-units";
import type { FanUnit } from "./fan-units";
import { HOUSE_RULES } from "./house-rules";

interface UsedRule {
  readonly id: string;
  readonly name: string;
  readonly line: string;
}
const houseRule = (id: (typeof HOUSE_RULES)[number]["id"]): readonly UsedRule[] => HOUSE_RULES.filter((one) => one.id === id);
export const siteRulesUsed = (site: string | undefined): readonly UsedRule[] => SITE_RULES.filter((one) => one.id === site).map((one) => ({ id: rulePageOf(one), name: one.name, line: one.line }));

/** A team unit's class, the house rules some Solaris7 designs need, or the table rules of the unit's own site. */
export function rulesOfUnit(unit: FanUnit): readonly UsedRule[] {
  const spec = TEAM_SAMPLES.find((one) => one.id === unit.id);
  const classId = SALVAGE_RIGHTS_PUBLISHER.units.find((one) => one.id === spec?.unitId)?.classId;
  const type = SALVAGE_RIGHTS_PUBLISHER.classes.find((one) => one.id === classId);
  if (type !== undefined) return [{ id: type.id, name: `${type.name}: fluff and rules`, line: "The rules of its class, with who fields them." }];
  if (unit.maker === SOLARIS7_MAKER) return unit.type === "'Mech" ? houseRule("solaris7-mechs") : unit.type === "Vehicle" ? houseRule("solaris7-vehicles") : [];
  return SITE_RULES.filter((one) => siteHref(one.id) === unit.about).flatMap((one) => siteRulesUsed(one.id)).filter((one, i, all) => all.findIndex((other) => other.id === one.id) === i);
}

export default function RulesUsed({ rules }: { rules: readonly UsedRule[] }) {
  if (rules.length === 0) return null;
  return (
    <section className="ft-rules-used" aria-label="Rules it uses">
      <h2>Rules</h2>
      <ul>
        {rules.map(({ id, name, line }) => (
          <li key={id}>
            <Link to={ruleHref(id)}>{name}</Link> <span>{line}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
