// The force between scenarios: each unit with what is wrong with it, and in the recovery what can be done about it (Alpha Strike Companion
// pp. 174-178). Outside the recovery the same list only shows.
import { useState } from "react";
import { CREWS, HIT_REPAIRS, REARM, REFUEL, REPAIR_CONDITIONS } from "../../data/as-campaign";
import type { HitId } from "../../data/as-campaign";
import { assignCrew, cannotPay, cardNow, correctDamage, grounded, heal, healing, hitsOf, needsHealing, rearm, refuel, releaseCrew, repair, repairConditions, repairJobs, repairTotal, scrap, scrapValue, skillNow, toHitNote } from "../../rules/as-campaign";
import type { AsCampaign, CampaignCrew, CampaignUnit } from "../../rules/as-campaign";
import type { Dice } from "./dice";

interface Props {
  c: AsCampaign;
  change: (next: AsCampaign) => void;
  dice: () => Dice;
  setTyped: (text: string) => void;
}

const health = (crew: CampaignCrew): string => (crew.recovering !== undefined ? `, recovering, ${String(crew.recovering)} days to go` : crew.wounded ? ", wounded" : "");

export default function CampaignUnits({ c, change, dice, setTyped }: Props) {
  const rolled = (step: (value: number) => AsCampaign) => {
    const own = dice();
    const next = step(own.roll());
    if (next === c) return;
    change(next);
    setTyped(own.left());
  };
  return (
    <>
      {c.units.length === 0 && <p>No units are left.</p>}
      <ul className="camp-units">
        {c.units.map((u) => (
          <li key={u.id} aria-label={u.name}>
            <Unit c={c} unit={u} change={change} rolled={rolled} />
          </li>
        ))}
      </ul>
      {c.spare.length > 0 && (
        <section className="bt-section" aria-labelledby="camp-spare">
          <h3 id="camp-spare">Crews without a unit</h3>
          <ul className="camp-units">
            {c.spare.map((crew, i) => (
              <li key={String(i)}>
                <Spare c={c} crew={crew} index={i} change={change} rolled={rolled} />
              </li>
            ))}
          </ul>
        </section>
      )}
      {c.arrivals.length > 0 && (
        <section className="bt-section" aria-labelledby="camp-arrivals">
          <h3 id="camp-arrivals">On the way</h3>
          <ul>
            {c.arrivals.map((a) => (
              <li key={a.id}>{`${a.kind === "unit" ? a.unit.name : `${CREWS[a.crew.kind].name}, Skill ${String(a.crew.skill)}`}: after ${String(a.missions)} more ${a.missions === 1 ? "mission" : "missions"}`}</li>
            ))}
          </ul>
          <p className="bt-hint">A defeat before then turns them back (p. 179).</p>
        </section>
      )}
    </>
  );
}

type Rolled = (step: (value: number) => AsCampaign) => void;

function Unit({ c, unit, change, rolled }: { c: AsCampaign; unit: CampaignUnit; change: (next: AsCampaign) => void; rolled: Rolled }) {
  const [sure, setSure] = useState(false);
  const working = c.stage === "recovery";
  const card = cardNow(unit);
  const why = grounded(unit);
  const jobs = repairJobs(c, unit);
  const on = repairConditions(c, unit);
  const total = repairTotal(c, unit);
  const notes = [
    unit.wreck ? "" : why ? `Cannot fight: ${why}.` : "",
    unit.unarmed ? "Not rearmed: 1 less weapon damage at every range (not for an energy unit), and no ability that uses ammunition." : "",
    unit.alternate ? "Carries alternate munitions into the next scenario." : "",
    toHitNote(unit) ? `${toHitNote(unit) ?? ""}.` : "",
  ].filter(Boolean);

  return (
    <>
      <h3>{unit.name}</h3>
      {unit.wreck ? <p>Destroyed. Only its scrap is worth anything.</p> : <p>{`Armor ${String(unit.damage.armor)} of ${String(card.armor)}, structure ${String(unit.damage.structure)} of ${String(card.structure)}.${unit.crew ? ` ${CREWS[unit.crew.kind].name}${unit.crew.name ? ` ${unit.crew.name}` : ""}, Skill ${String(skillNow(unit.crew))}${health(unit.crew)}.` : ""}`}</p>}
      {notes.map((n) => (
        <p key={n} className="bt-hint">
          {n}
        </p>
      ))}
      {!working && jobs.length > 0 && <p className="bt-hint">{`Damage: ${jobs.map((j) => j.label).join("; ")}.`}</p>}
      {working && (
        <>
          <ul className="camp-jobs">
            {jobs.map((j) => {
              const no = cannotPay(c, j.sp, j.hours);
              return (
                <li key={j.id}>
                  <span>{`Repair ${j.label}: ${String(j.sp)} SP, ${String(j.hours)} man-hours, ${String(j.target)}+ on 2D6.${j.tried ? " Tried; it waits for the next scenario." : no ? ` ${no}` : ""}`}</span>
                  <button type="button" className="bt-button bt-button--secondary" aria-label={`Repair ${j.label} of ${unit.name}`} disabled={j.tried || no !== null} onClick={() => { rolled((value) => repair(c, unit.id, j.id, value)); }}>
                    Repair
                  </button>
                </li>
              );
            })}
            {unit.unfueled && (
              <li>
                <span>{`Refuel: ${String(REFUEL.sp)} SP, ${String(REFUEL.hours)} man-hours. It cannot fight without.`}</span>
                <button type="button" className="bt-button bt-button--secondary" aria-label={`Refuel ${unit.name}`} disabled={cannotPay(c, REFUEL.sp, REFUEL.hours) !== null} onClick={() => { change(refuel(c, unit.id)); }}>
                  Refuel
                </button>
              </li>
            )}
            {unit.unarmed &&
              (["standard", "alternate"] as const).map((kind) => (
                <li key={kind}>
                  <span>{`Rearm with ${kind === "standard" ? "standard ammunition" : "alternate munitions"}: ${String(REARM[kind].sp)} SP, ${String(REARM[kind].hours)} man-hours.`}</span>
                  <button type="button" className="bt-button bt-button--secondary" aria-label={`Rearm ${unit.name} with ${kind === "standard" ? "standard ammunition" : "alternate munitions"}`} disabled={cannotPay(c, REARM[kind].sp, REARM[kind].hours) !== null} onClick={() => { change(rearm(c, unit.id, kind)); }}>
                    Rearm
                  </button>
                </li>
              ))}
            {unit.crew && needsHealing(unit.crew, unit) && <HealRow c={c} crew={unit.crew} unit={unit} who={unit.id} name={unit.name} rolled={rolled} />}
          </ul>
          {jobs.length > 0 && <p className="bt-hint">{`All repairs: ${String(total.sp)} SP and ${String(total.hours)} man-hours.${on.length > 0 ? ` Counted in: ${on.map((id) => REPAIR_CONDITIONS[id].name).join(", ")}.` : ""}`}</p>}
          {sure ? (
            <div className="bt-confirm" role="group" aria-label={`Confirm scrapping ${unit.name}`}>
              <p>{`Scrap ${unit.name} for ${String(scrapValue(c, unit))} SP? It will not come back.`}</p>
              <span className="bt-row__actions">
                <button type="button" className="bt-button" onClick={() => { change(scrap(c, unit.id)); }}>
                  Scrap it
                </button>
                <button type="button" className="bt-button bt-button--secondary" onClick={() => { setSure(false); }}>
                  Keep it
                </button>
              </span>
            </div>
          ) : (
            <p className="bt-row__actions">
              <button type="button" className="bt-button bt-button--secondary" aria-label={`Scrap for ${String(scrapValue(c, unit))} SP: ${unit.name}`} onClick={() => { setSure(true); }}>
                {`Scrap for ${String(scrapValue(c, unit))} SP`}
              </button>
              {unit.crew && unit.card.type !== "CI" && (
                <button type="button" className="bt-button bt-button--secondary" aria-label={`Take the crew out: ${unit.name}`} onClick={() => { change(releaseCrew(c, unit.id)); }}>
                  Take the crew out
                </button>
              )}
            </p>
          )}
        </>
      )}
      {c.stage !== "battle" && !unit.wreck && <Correct c={c} unit={unit} change={change} />}
    </>
  );
}

function HealRow({ c, crew, unit, who, name, rolled }: { c: AsCampaign; crew: CampaignCrew; unit?: CampaignUnit; who: string | number; name: string; rolled: Rolled }) {
  const cost = healing(c, crew, unit);
  const no = cannotPay(c, cost.sp, cost.hours);
  return (
    <li>
      <span>{`Heal the ${CREWS[crew.kind].name.toLowerCase()}: ${String(cost.sp)} SP, ${String(cost.hours)} man-hours, ${String(cost.days)} days, ${String(cost.target)}+ on 2D6.${crew.tried ? " Tried; it waits for the next scenario." : no ? ` ${no}` : ""}`}</span>
      <button type="button" className="bt-button bt-button--secondary" aria-label={`Heal the crew of ${name}`} disabled={crew.tried === true || no !== null} onClick={() => { rolled((value) => heal(c, who, value)); }}>
        Heal
      </button>
    </li>
  );
}

function Spare({ c, crew, index, change, rolled }: { c: AsCampaign; crew: CampaignCrew; index: number; change: (next: AsCampaign) => void; rolled: Rolled }) {
  const open = c.units.filter((u) => !u.crew && assignCrew(c, index, u.id) !== c);
  const name = crew.name ?? CREWS[crew.kind].name;
  return (
    <>
      <p>{`${name}, Skill ${String(skillNow(crew))}${health(crew)}`}</p>
      {c.stage === "recovery" && needsHealing(crew) && (
        <ul className="camp-jobs">
          <HealRow c={c} crew={crew} who={index} name={name} rolled={rolled} />
        </ul>
      )}
      {c.stage !== "battle" && (
        <p className="bt-row__actions">
          {open.map((u) => (
            <button key={u.id} type="button" className="bt-button bt-button--secondary" onClick={() => { change(assignCrew(c, index, u.id)); }}>
              {`Take over ${u.name}`}
            </button>
          ))}
        </p>
      )}
    </>
  );
}

/** Damage put right by hand, for a hit the table does not know of. */
function Correct({ c, unit, change }: { c: AsCampaign; unit: CampaignUnit; change: (next: AsCampaign) => void }) {
  const hits = hitsOf(unit);
  const aero = ["SC", "DS", "DA", "JS", "WS", "SS"].includes(unit.card.type);
  const shown = (Object.keys(HIT_REPAIRS) as HitId[]).filter((id) => aero || (!HIT_REPAIRS[id].ships && id !== "thruster"));
  const set = (patch: { armor?: number; structure?: number; hit?: [HitId, number] }) => {
    change(correctDamage(c, unit.id, { armor: patch.armor ?? unit.damage.armor, structure: patch.structure ?? unit.damage.structure, hits: patch.hit ? { ...hits, [patch.hit[0]]: patch.hit[1] } : hits }));
  };
  const field = (key: string) => `camp-fix-${key}-${unit.id}`;
  return (
    <details>
      <summary>Correct its damage by hand</summary>
      <div className="camp-numbers">
        {(["armor", "structure"] as const).map((key) => (
          <div key={key} className="bt-field">
            <label htmlFor={field(key)}>{`${key === "armor" ? "Armor" : "Structure"} left`}</label>
            <input id={field(key)} type="number" min={0} max={cardNow(unit)[key]} value={unit.damage[key]} onChange={(event) => { set({ [key]: Number(event.target.value) }); }} />
          </div>
        ))}
        {shown.map((id) => (
          <div key={id} className="bt-field">
            <label htmlFor={field(id)}>{HIT_REPAIRS[id].name}</label>
            <input id={field(id)} type="number" min={0} max={9} value={hits[id] ?? 0} onChange={(event) => { set({ hit: [id, Number(event.target.value)] }); }} />
          </div>
        ))}
      </div>
    </details>
  );
}
