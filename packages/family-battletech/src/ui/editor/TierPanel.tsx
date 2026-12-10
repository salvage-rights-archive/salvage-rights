// The play tier of a design (data/battledroids-tiers.ts): under an edition whose book grades its game (Battledroids: Basic, Advanced, Expert), one choice, saved with the
// design and named on its record sheet. Under Basic the book's own statistics table (p. 6) is shown, since that tier plays from its figures alone.
import { BASIC_STATISTICS, tierOf } from "../../data/battledroids-tiers";
import { rulesetOf } from "../../data/rulesets";
import type { MechRecord } from "../../rules/mech";
import type { OnEdit } from "../EditorPage";

export const tierFieldId = (id: string): string => `field-tier-${id}`;

export default function TierPanel({ record, onEdit, readOnly = false }: { record: MechRecord; onEdit: OnEdit; readOnly?: boolean }) {
  const tiers = rulesetOf(record.editionId).rules?.tiers;
  if (tiers === undefined) return null;
  const chosen = tierOf(record, tiers);
  const dash = (value: number | null) => (value === null ? "-" : String(value));
  return (
    <section className="bt-panel" aria-labelledby="bt-tier">
      <h2 id="bt-tier">Play tier</h2>
      <p className="bt-hint">The book grades its game in three tiers. The tier is kept with the design and named on its record sheet; the design rules belong to the Expert tier, so a design with none chosen is an Expert one.</p>
      <div className="bt-grid" id="field-tier" role="radiogroup" aria-label="Play tier">
        {tiers.rows.map((row) => {
          const id = tierFieldId(row.id);
          return (
            <div key={row.id} className="bt-grid__wide">
              <label className="bt-check" htmlFor={id}>
                <input
                  id={id}
                  type="radio"
                  name="bt-tier"
                  value={row.id}
                  checked={chosen === row.id}
                  disabled={readOnly}
                  aria-describedby={`${id}-hint`}
                  onChange={() => {
                    onEdit((d) => {
                      if (row.id === "expert") delete d.tier;
                      else d.tier = row.id;
                    }, "tier");
                  }}
                />
                {`${row.label} (${row.pages})`}
              </label>
              <p className="bt-hint" id={`${id}-hint`}>
                {row.adds}
              </p>
            </div>
          );
        })}
      </div>
      {chosen === "basic" && (
        <table className="bt-table" aria-label={`Basic Game Statistics, p. ${String(tiers.statistics.page)}`}>
          <caption>{`Basic Game Statistics (p. ${String(tiers.statistics.page)}): the figures the Basic tier plays from`}</caption>
          <thead>
            <tr>
              {["Droid", "Move", "Jump", "Armor", "Contact", "Short", "Medium", "Long"].map((heading) => (
                <th key={heading} scope="col">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {BASIC_STATISTICS.map((row) => (
              <tr key={row.droid}>
                <th scope="row">{row.droid}</th>
                <td>{row.move}</td>
                <td>{dash(row.jump)}</td>
                <td>{row.armor}</td>
                <td>{row.contact}</td>
                <td>{row.short}</td>
                <td>{row.medium}</td>
                <td>{dash(row.long)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
