// The team's write-up of Thunder's six-legged 'Mech (data/hexapod.ts), shown under the thread in Thunder's Solaris7 bay and wherever
// the rules are explained. The credit comes first: the idea is Thunder's, and we only formalize it.
import { HEXAPOD_AS_RULES, HEXAPOD_CLASSIC_RULES, HEXAPOD_CREDIT, type HexapodRule } from "../../data/hexapod";

function RuleList({ rules }: { rules: readonly HexapodRule[] }) {
  return (
    <dl className="ft-rules">
      {rules.map((rule) => (
        <div key={rule.title}>
          <dt>{rule.letter === "" ? rule.title : `${rule.title} (rule ${rule.letter})`}</dt>
          <dd>
            <p>{rule.text}</p>
            {rule.ours !== undefined && <p className="ft-rules__ours">{`Our part: ${rule.ours}`}</p>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export default function HexapodRules() {
  return (
    <section className="ft-house-rule" aria-label="Hexapod rules as the team wrote them out">
      <h4>The rules, written out for play</h4>
      <p>
        <strong>{HEXAPOD_CREDIT}</strong>
      </p>
      <p>
        {
          "In the app the body is called Hexapod (six-legged). It is Fan-made, so every edition offers it on the Custom (Fan-made) rules level, in the 'Mech editor, on the record sheet and on the Classic map board. Alpha Strike and Aces cards converted from it carry the HEX special. Each rule keeps Thunder's letter; \"Our part\" says where we filled a gap or made a choice."
        }
      </p>
      <h5>Classic BattleTech</h5>
      <RuleList rules={HEXAPOD_CLASSIC_RULES} />
      <h5>Alpha Strike and Aces</h5>
      <RuleList rules={HEXAPOD_AS_RULES} />
    </section>
  );
}
