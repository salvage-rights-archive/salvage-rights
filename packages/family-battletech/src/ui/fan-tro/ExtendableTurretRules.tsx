// The team's write-up of Thunder's extendable turret (data/extendable-turret.ts), shown in the 6 Legged mechs entry of Thunder's Solaris7 bay,
// where Thunder posted the idea. The credit comes first: the idea is Thunder's, and we only formalize it.
import { EXTENDABLE_TURRET_AS_RULES, EXTENDABLE_TURRET_CLASSIC_RULES, EXTENDABLE_TURRET_CREDIT, EXTENDABLE_TURRET_FLUFF } from "../../data/extendable-turret";
import { RuleList } from "./HexapodRules";

export default function ExtendableTurretRules({ top = false }: { top?: boolean }) {
  const Title = top ? "h2" : "h4";
  const Part = top ? "h3" : "h5";
  return (
    <section className="ft-house-rule" aria-label="Extendable turret rules as the team wrote them out">
      <Title>The extendable turret, in our words</Title>
      <p>
        <strong>{EXTENDABLE_TURRET_CREDIT}</strong>
      </p>
      <p>
        {
          "In the app the item is called Extendable Turret. It is Fan-made, so every edition offers it at the Custom (Fan-made) rules level in the 'Mech editor: add it to the head or a torso, then open each weapon's Actions and put it in the turret. The record sheet weighs and prices it. On the Classic map board, pick the 'Mech in its turn and press Raise turret or Lower turret. The board traces line of sight by levels, so a raised turret simply stands one level above its 'Mech's eyes: its guns see over a hill or building that would hide the 'Mech, and an enemy may see the turret alone over the same cover. A 'Mech that mounts one cannot be downloaded for MegaMekLab. \"Our part\" says where we filled a gap or made a choice."
        }
      </p>
      {EXTENDABLE_TURRET_FLUFF.map((part) => (
        <div key={part.heading}>
          <Part>{part.heading}</Part>
          <p>{part.text}</p>
        </div>
      ))}
      <Part>Classic BattleTech</Part>
      <RuleList rules={EXTENDABLE_TURRET_CLASSIC_RULES} />
      <Part>Alpha Strike and Aces</Part>
      <RuleList rules={EXTENDABLE_TURRET_AS_RULES} />
    </section>
  );
}
