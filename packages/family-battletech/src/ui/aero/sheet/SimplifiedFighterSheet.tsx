// BattleTech Compendium: The Rules of Warfare (FASA 1691, third printing 1995), the simplified fighter system's sheet (plan rules-of-warfare,
// task 9). The sheet prints only what the pages print: the classes' figures and the construction's terms from p. 70, the attack to-hit numbers
// of pp. 73 and 75, and the return fire and control figures of p. 75. The system has no engine, thrust, structure or movement, so the sheet has
// no block for them, and no heat: every fighter fires all its weapons each attack (p. 70).
import type { Catalog } from "../../../rules/catalog";
import { fighterClassOf, fighterTons } from "../../../rules/simplified-fighter";
import type { SimplifiedFighterFinding, SimplifiedFighterRecord } from "../../../rules/simplified-fighter";
import "./simplified-fighter-sheet.scss";

const pips = (count: number): number[] => Array.from({ length: count }, (_, index) => index);

/** The book's play figures for the attacks (pp. 73 and 75), as the sheet prints them. */
const ATTACKS: readonly { what: string; number: string; page: number }[] = [
  { what: "Strafing or striking", number: "8", page: 73 },
  { what: "Dive-bombing", number: "6", page: 73 },
  { what: "Ripple bombing", number: "9", page: 75 },
];

export default function SimplifiedFighterSheet({
  record,
  catalog,
  findings = [],
}: {
  record: SimplifiedFighterRecord;
  catalog: Catalog;
  findings?: readonly SimplifiedFighterFinding[];
}) {
  const row = fighterClassOf(record);
  if (row === undefined) return null;
  const tons = fighterTons(record, catalog);
  const name = [record.name.chassis, record.name.model].filter((part) => part !== "").join(" ");
  return (
    <section className="sf-sheet" aria-label={`${name || "Unnamed"} simplified fighter`}>
      <header className="sf-sheet__head">
        <h3 className="sf-sheet__name">{name || "Unnamed fighter"}</h3>
        <p className="sf-sheet__class">
          {row.name} fighter · fuselage armor {row.armor} · up to {row.tons} tons of weapons and equipment · {row.bombs} bombs
        </p>
        <p className="sf-sheet__cite">BattleTech Compendium: The Rules of Warfare, p. 70</p>
      </header>

      <div className="sf-sheet__armor">
        <h4>Fuselage armor</h4>
        <ol className="sf-sheet__pips">
          {pips(row.armor).map((pip) => (
            <li key={pip} aria-hidden="true" />
          ))}
        </ol>
        <p>{row.armor} points</p>
      </div>

      <table className="sf-sheet__items">
        <caption>Weapons and equipment, all firing forward</caption>
        <thead>
          <tr>
            <th scope="col">Item</th>
            <th scope="col">Tons</th>
          </tr>
        </thead>
        <tbody>
          {record.mounts.map((mount) => {
            const item = catalog.byId(mount.equipmentId);
            return (
              <tr key={mount.id}>
                <td>{item?.name ?? mount.name}</td>
                <td>{typeof item?.tons === "number" ? item.tons : "—"}</td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Total of {row.tons}</th>
            <td>{tons === null ? "—" : tons}</td>
          </tr>
        </tfoot>
      </table>

      <p className="sf-sheet__bombs">
        Bombs: {record.bombs} of {row.bombs}
      </p>

      <dl className="sf-sheet__play">
        {ATTACKS.map((attack) => (
          <div key={attack.what}>
            <dt>{attack.what}</dt>
            <dd>{attack.number} to hit (p. {attack.page})</dd>
          </div>
        ))}
        <div>
          <dt>Return fire</dt>
          <dd>+6, and +4 more from the attack line; a fighter ripple-bombing at Long Range 7 or more (p. 75)</dd>
        </div>
        <div>
          <dt>20 points in one turn</dt>
          <dd>Piloting Skill Roll at +1, more with a bomb load, or the fighter is lost (p. 75)</dd>
        </div>
        <div>
          <dt>Fuselage armor at 0</dt>
          <dd>the fighter is destroyed and removed from play (p. 75)</dd>
        </div>
      </dl>

      {findings.length > 0 && (
        <ul className="sf-sheet__findings">
          {findings.map((finding) => (
            <li key={`${finding.check}-${finding.where?.mountId ?? ""}`} className={`sf-sheet__finding sf-sheet__finding--${finding.level}`}>
              {finding.message}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
