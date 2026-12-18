// The team's write-up of Thunder's extendable turret (data/extendable-turret.ts), shown in the 6 Legged mechs entry of Thunder's Solaris7 bay,
// where Thunder posted the idea. The credit comes first: the idea is Thunder's, and we only formalize it.
import { EXTENDABLE_TURRET_AS_RULES, EXTENDABLE_TURRET_CLASSIC_RULES, EXTENDABLE_TURRET_CREDIT, EXTENDABLE_TURRET_FLUFF } from "../../data/extendable-turret";
import { RuleList } from "./HexapodRules";

export default function ExtendableTurretRules() {
  return (
    <section className="ft-house-rule" aria-label="Extendable turret rules as the team wrote them out">
      <h4>The extendable turret, in our words</h4>
      <p>
        <strong>{EXTENDABLE_TURRET_CREDIT}</strong>
      </p>
      <p>
        {
          "In the app the item is called Extendable Turret. It is Fan-made, so every edition offers it at the Custom (Fan-made) rules level in the 'Mech editor: add it to the head or a torso, then open each weapon's Actions and put it in the turret. The record sheet weighs and prices it. On the Classic map board, pick the 'Mech in its turn and press Raise turret or Lower turret. The board's line of sight is flat (a building, cliff, cave or third woods hex blocks it whatever the levels), so we read \"one level higher\" this way: a raised turret sees over any hex whose ground is no higher than the ground its 'Mech stands on. A 'Mech that mounts one cannot be downloaded for MegaMekLab. \"Our part\" says where we filled a gap or made a choice."
        }
      </p>
      {EXTENDABLE_TURRET_FLUFF.map((part) => (
        <div key={part.heading}>
          <h5>{part.heading}</h5>
          <p>{part.text}</p>
        </div>
      ))}
      <h5>Classic BattleTech</h5>
      <RuleList rules={EXTENDABLE_TURRET_CLASSIC_RULES} />
      <h5>Alpha Strike and Aces</h5>
      <RuleList rules={EXTENDABLE_TURRET_AS_RULES} />
    </section>
  );
}
