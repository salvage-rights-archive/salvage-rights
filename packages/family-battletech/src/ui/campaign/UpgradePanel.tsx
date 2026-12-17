// The Upgrade Sub-Phase (Alpha Strike Companion pp. 178-179): units bought, crews hired, and Skill improved by one step.
import { useState } from "react";
import { CREWS } from "../../data/as-campaign";
import type { CrewKind } from "../../data/as-campaign";
import { advanceCost, advanceSkill, buyUnit, campaignable, hireCost, hireCrew, purchaseCost } from "../../rules/as-campaign";
import type { AsCampaign } from "../../rules/as-campaign";
import { unitTitle } from "../../rules/as-unit";
import type { AsUnit } from "../../rules/as-unit";

const KINDS = (Object.keys(CREWS) as CrewKind[]).filter((k) => k !== "ci");

export default function UpgradePanel({ c, roster, change }: { c: AsCampaign; roster: AsUnit[]; change: (next: AsCampaign) => void }) {
  const choices = roster.filter(campaignable);
  const [pick, setPick] = useState(choices[0]?.id ?? "");
  const [kind, setKind] = useState<CrewKind>("pilot");
  const [regular, setRegular] = useState(false);
  const unit = choices.find((u) => u.id === pick) ?? choices[0];
  const price = unit ? purchaseCost(c, unit) : 0;
  const hire = hireCost(kind, regular);
  const trainees = c.units.filter((u) => u.crew);

  return (
    <section className="bt-section" aria-labelledby="camp-upgrade">
      <h3 id="camp-upgrade">Replacements and training</h3>
      <p className="bt-hint">What you order arrives after two missions, unless a defeat turns it back. A unit comes without a crew, apart from conventional infantry; hire or move one (pp. 178-179).</p>
      {unit ? (
        <div className="bt-field">
          <label htmlFor="camp-buy">Buy a unit you have saved</label>
          <select id="camp-buy" value={unit.id} onChange={(event) => { setPick(event.target.value); }}>
            {choices.map((u) => (
              <option key={u.id} value={u.id}>
                {`${unitTitle(u) || "Unnamed unit"}, ${String(purchaseCost(c, u))} SP`}
              </option>
            ))}
          </select>
          <button type="button" className="bt-button bt-button--secondary" disabled={c.sp < price} onClick={() => { change(buyUnit(c, unit, () => crypto.randomUUID())); }}>
            {`Buy for ${String(price)} SP`}
          </button>
        </div>
      ) : (
        <p>Save the units you want to buy in Alpha Strike first.</p>
      )}
      <div className="bt-field">
        <label htmlFor="camp-hire">Hire a crew</label>
        <select id="camp-hire" value={kind} onChange={(event) => { setKind(event.target.value as CrewKind); }}>
          {KINDS.map((k) => (
            <option key={k} value={k}>
              {CREWS[k].name}
            </option>
          ))}
        </select>
        <button type="button" className="bt-button bt-button--secondary" disabled={c.sp < hire} onClick={() => { change(hireCrew(c, kind, regular, () => crypto.randomUUID())); }}>
          {`Hire for ${String(hire)} SP`}
        </button>
      </div>
      <label className="bt-check" htmlFor="camp-regular">
        <input id="camp-regular" type="checkbox" checked={regular} onChange={(event) => { setRegular(event.target.checked); }} /> Trained to Skill 4 at once, not Skill 5
      </label>
      <h4>Training: one step of Skill for each unit</h4>
      {trainees.length === 0 && <p>No crew to train.</p>}
      <ul className="camp-jobs">
        {trainees.map((u) => {
          const cost = advanceCost(u);
          const skill = u.crew?.skill ?? 0;
          const done = u.advanced === true || skill <= 0;
          return (
            <li key={u.id}>
              <span>{`${u.name}, Skill ${String(skill)}: ${u.advanced ? "trained this time" : skill <= 0 ? "as good as it gets" : `${String(cost)} SP${u.fought ? "" : ", three times the price because it sat out the last scenario"}`}`}</span>
              <button type="button" className="bt-button bt-button--secondary" aria-label={`Train ${u.name}`} disabled={done || c.sp < cost} onClick={() => { change(advanceSkill(c, u.id)); }}>
                Train
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
