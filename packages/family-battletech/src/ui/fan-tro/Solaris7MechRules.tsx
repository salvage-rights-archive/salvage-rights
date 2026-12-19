// The house rule and the gear that some players' 'Mechs of the old Solaris7 armories need (data/solaris7-mech-gear.ts), shown on the armories' page. The credit comes first.
import { SOLARIS7_MECH_GEAR_CREDIT, SOLARIS7_MECH_RULES } from "../../data/solaris7-mech-gear";
import { RuleList } from "./HexapodRules";

export default function Solaris7MechRules() {
  return (
    <section className="ft-house-rule" aria-labelledby="ft-armory-mech-rules">
      <h2 id="ft-armory-mech-rules">Rules for the players&apos; &apos;Mechs</h2>
      <p>
        <strong>{SOLARIS7_MECH_GEAR_CREDIT}</strong>
      </p>
      <p>
        Most of the &apos;Mechs need none of this. Each opens under the book it was designed for, and a note on it says which book, and what it keeps under the first rule below. The Land-Air &apos;Mechs were built by the BattleTech Master Rules, Revised, which has no rules for their body, so they take those of the BattleTech Compendium. The current rules do have Land-Air &apos;Mechs, but bar XL engines, Clan parts, and any armor or structure that takes up slots on them.
      </p>
      <RuleList rules={SOLARIS7_MECH_RULES} />
    </section>
  );
}
