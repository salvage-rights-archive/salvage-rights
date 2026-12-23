// The team's write-up of Thunder's six-legged 'Mech (data/hexapod.ts), shown in the 6 Legged mechs entry of Thunder's Solaris7 bay and wherever
// the rules are explained. The credit comes first: the idea is Thunder's, and we only formalize it.
import { HEXAPOD_AS_RULES, HEXAPOD_CLASSIC_RULES, HEXAPOD_CREDIT, HEXAPOD_FLUFF, type HexapodRule } from "../../data/hexapod";

export function RuleList({ rules }: { rules: readonly HexapodRule[] }) {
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

export default function HexapodRules({ top = false }: { top?: boolean }) {
  const Title = top ? "h2" : "h4";
  const Part = top ? "h3" : "h5";
  return (
    <section className="ft-house-rule" aria-label="Hexapod rules as the team wrote them out">
      <Title>The hexapod, in our words</Title>
      <p>
        <strong>{HEXAPOD_CREDIT}</strong>
      </p>
      <p>
        {
          "In the app the body is called Hexapod (six-legged). It is Fan-made, so every edition offers it on the Custom (Fan-made) rules level, in the 'Mech editor, on the record sheet and on the Classic map board. Alpha Strike and Aces cards converted from it carry the HEX special. Each rule keeps Thunder's letter; \"Our part\" says where we filled a gap or made a choice."
        }
      </p>
      {HEXAPOD_FLUFF.map((part) => (
        <div key={part.heading}>
          <Part>{part.heading}</Part>
          <p>{part.text}</p>
        </div>
      ))}
      <Part>Classic BattleTech</Part>
      <RuleList rules={HEXAPOD_CLASSIC_RULES} />
      <Part>Alpha Strike and Aces</Part>
      <RuleList rules={HEXAPOD_AS_RULES} />
    </section>
  );
}
