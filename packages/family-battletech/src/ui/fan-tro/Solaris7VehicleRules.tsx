// The house rule and the gear that some players' vehicles of the old Solaris7 armories need (data/solaris7-vehicle-gear.ts), shown on the armories' page. The credit comes first.
import { SOLARIS7_VEHICLE_GEAR_CREDIT, SOLARIS7_VEHICLE_RULES } from "../../data/solaris7-vehicle-gear";
import { RuleList } from "./HexapodRules";

export default function Solaris7VehicleRules() {
  return (
    <section className="ft-house-rule" aria-labelledby="ft-armory-vehicle-rules">
      <h2 id="ft-armory-vehicle-rules">Rules for the players&apos; vehicles</h2>
      <p>
        <strong>{SOLARIS7_VEHICLE_GEAR_CREDIT}</strong>
      </p>
      <p>
        The pages were posted from 2004 to 2014, and most of the vehicles were built by the BattleTech Master Rules, Revised. Each opens under the book it was designed for, and a note on it says which. Everything that is not listed here is in that book.
      </p>
      <RuleList rules={SOLARIS7_VEHICLE_RULES} />
    </section>
  );
}
