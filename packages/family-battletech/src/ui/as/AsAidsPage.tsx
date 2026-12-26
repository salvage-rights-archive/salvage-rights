import { useEffect, useState } from "react";
import { Link } from "react-router";
import { AS_SPAS } from "../../data/as-abilities";
import { AS_SPA_INFO } from "../../data/as-spa-info";
import { AS_ATTACK_FLAGS, AS_PHYSICAL_TYPES, AS_RANGE_BRACKETS, AS_UNIT_TYPES, AS_WEAPON_ONLY_FLAGS } from "../../data/alpha-strike";
import type { AsAttackFlag, AsPhysicalType } from "../../data/alpha-strike";
import { AS_SITUATIONS, oddsByRange, offersOptional } from "../../rules/as-aids";
import { environmentParts } from "../../rules/as-environment";
import type { Environment } from "../../rules/as-environment";
import { odds2d6, targetNumber } from "../../rules/as-attack";
import type { AttackerMove, AttackSpas, TargetMove } from "../../rules/as-attack";
import { SPA_ATTACK_IDS, spaDamage } from "../../rules/as-spa";
import { AS_QUIRKS } from "../../data/as-companion";
import { ATTACKER_QUIRKS, TARGET_QUIRKS } from "../../rules/as-quirks";
import { inPlay, playLevel } from "../../rules/as-force";
import { formatDamage, parseDamage, unitTitle } from "../../rules/as-unit";
import type { AsDamage, AsUnit } from "../../rules/as-unit";
import { PagePart, PageTabs } from "../frame/PageTabs";
import { CriticalsAid, HeatAid, MovementAid, RangesAid, TurnAid } from "./AsAidsTables";
import AsPlayFilter from "./AsPlayFilter";
import { EnvironmentFields, environmentWords } from "./AsEnvironment";
import { usePlaySettings } from "./playSettings";
import { SpecialsAid } from "./AsSpecials";
import { openAsStorage } from "./storage";

const ATTACKER_MOVES: [AttackerMove, string][] = [
  ["standstill", "Stood still"],
  ["ground", "Moved"],
  ["jump", "Jumped"],
  ["immobile", "Immobile"],
  ["sprint", "Sprinted"],
];
const TARGET_MOVES: [TargetMove, string][] = [
  ["ground", "Moved"],
  ["standstill", "Stood still"],
  ["jump", "Jumped"],
  ["immobile", "Immobile"],
  ["dropped", "Dropped by an airborne unit"],
];
const FLAGS = Object.keys(AS_ATTACK_FLAGS) as AsAttackFlag[];
/** Terms that belong to optional rules (Multiple Attack Rolls, ASCE p. 174): left out below the level that offers them. */
const OPTIONAL_FLAGS: readonly AsAttackFlag[] = ["secondary"];
const ATTACK_SPAS = AS_SPAS.filter((spa) => SPA_ATTACK_IDS.includes(spa.id));
const TARGET_ONLY = ["dodge", "urban-guerrilla", "terrain-master-forest-ranger", "terrain-master-sea-monster", "terrain-master-swamp-beast", "shaky-stick"];
const quirkLabel = (id: string): string => AS_QUIRKS.find((q) => q.id === id)?.name ?? id;
const toggled = (list: string[], id: string, on: boolean): string[] => (on ? [...list, id] : list.filter((x) => x !== id));
const whole = (text: string, min: number, max: number): number => Math.min(max, Math.max(min, Number.parseInt(text, 10) || 0));
const percent = (chance: number) => `${String(Math.round(chance * 100))}% (${String(Math.round(chance * 36))} in 36)`;

/**
 * Play aids for Alpha Strike. The rules level and edition at the top (the one play setting) decide which optional parts show. The
 * to-hit calculator builds the Target Number from the player's answers (each term with its page), the chance of a hit on 2D6 at each
 * range, and, from the damage the player types or takes from a roster unit, the damage to expect. Nothing here is saved.
 */
export default function AsAidsPage() {
  const { filter } = usePlaySettings();
  const level = playLevel(filter);
  const optional = offersOptional(level);
  const [skill, setSkill] = useState("4");
  const [attackerType, setAttackerType] = useState("BM");
  const [attackerMove, setAttackerMove] = useState<AttackerMove>("ground");
  const [distance, setDistance] = useState("8");
  const [targetType, setTargetType] = useState("BM");
  const [targetTmm, setTargetTmm] = useState("2");
  const [targetMove, setTargetMove] = useState<TargetMove>("ground");
  const [heat, setHeat] = useState("0");
  const [fireControl, setFireControl] = useState("0");
  const [physical, setPhysical] = useState<AsPhysicalType | "">("");
  const [picked, setPicked] = useState<AsAttackFlag[]>([]);
  const [extremeOn, setExtremeOn] = useState(false);
  const [horizonOn, setHorizonOn] = useState(false);
  const [situations, setSituations] = useState<string[]>([]);
  const [environment, setEnvironment] = useState<Environment>();
  const [targetLit, setTargetLit] = useState(false);
  const [damage, setDamage] = useState({ S: "", M: "", L: "" });
  const [attackerSpas, setAttackerSpas] = useState<string[]>([]);
  const [targetSpas, setTargetSpas] = useState<string[]>([]);
  const [attackerQuirks, setAttackerQuirks] = useState<string[]>([]);
  const [targetQuirks, setTargetQuirks] = useState<string[]>([]);
  const [rangeMaster, setRangeMaster] = useState<"M" | "L" | "E">("M");
  const [chosenEnemy, setChosenEnemy] = useState(false);
  const [noSpotter, setNoSpotter] = useState(false);
  const [targetTerrain, setTargetTerrain] = useState<"" | "woods" | "water" | "swamp">("");
  const [ammoAttack, setAmmoAttack] = useState(false);
  const [clusterAttack, setClusterAttack] = useState(false);
  const [missedByOne, setMissedByOne] = useState(false);
  const [divided, setDivided] = useState(false);
  const [roster, setRoster] = useState<AsUnit[]>([]);

  useEffect(() => {
    let live = true;
    void (async () => {
      try {
        const entries = await (await openAsStorage()).list();
        if (live) setRoster(entries.flatMap((e) => (e.unit ? [e.unit] : [])));
      } catch {
        // No roster to pick from: the damage can still be typed.
      }
    })();
    return () => {
      live = false;
    };
  }, []);

  const flags = optional ? picked : picked.filter((f) => !OPTIONAL_FLAGS.includes(f));
  const extreme = extremeOn && optional;
  const horizon = extreme && horizonOn;
  const offered = AS_SITUATIONS.filter((s) => optional || s.optional !== true);
  const extra = [
    ...offered.filter((s) => situations.includes(s.id)).map(({ id, label, value, cite }) => ({ id, label, value, cite })),
    ...environmentParts(environment, { type: attackerType, specials: [] }, { targetLit, physical: physical !== "", spas: attackerSpas }),
  ];
  const spas: AttackSpas = {
    attacker: attackerSpas,
    target: targetSpas,
    rangeMaster: attackerSpas.includes("range-master") ? rangeMaster : undefined,
    chosenEnemy,
    noSpotter,
    ...(targetTerrain === "" ? {} : { targetTerrain }),
  };
  const spaSpecials = clusterAttack ? ["LRM"] : ammoAttack ? ["AC"] : [];
  const base = {
    spas,
    quirks: { attacker: attackerQuirks, target: targetQuirks },
    skill: whole(skill, 0, 7),
    attackerType,
    attackerMove,
    targetType,
    targetTmm: whole(targetTmm, -4, 9),
    targetMove,
    heat: whole(heat, 0, 4),
    fireControlHits: whole(fireControl, 0, 4),
    flags,
    extra,
    physical: physical === "" ? undefined : physical,
  };
  const result = targetNumber({ ...base, distance: whole(distance, 0, 999), extreme, horizon });
  const chance = result.blocked ? 0 : odds2d6(result.total);
  const shown = (physical === "" ? FLAGS : FLAGS.filter((f) => !AS_WEAPON_ONLY_FLAGS.includes(f))).filter((f) => optional || !OPTIONAL_FLAGS.includes(f));
  // A box left empty or not readable gives no damage yet; "-" is a range with no attack, "0*" minimal damage.
  const typed = (text: string): AsDamage | undefined => {
    const parsed = parseDamage(text);
    return text.trim() === "" || !parsed.ok ? undefined : parsed.value;
  };
  const invalid = (text: string): boolean => text.trim() !== "" && !parseDamage(text).ok;
  const ranges = physical === "" ? oddsByRange(base, { S: typed(damage.S), M: typed(damage.M), L: typed(damage.L) }, extreme) : [];
  const withSpas = (r: { id: string; damage?: number | undefined }) => {
    if (r.damage === undefined || r.id === "H") return undefined;
    const out = spaDamage({
      attacker: attackerSpas,
      target: targetSpas,
      attack: "weapon",
      range: r.id as "S" | "M" | "L" | "E",
      base: r.damage,
      stoodStill: attackerMove === "standstill",
      specials: spaSpecials,
      divided,
      missedByOne,
      targetInCover: targetTerrain === "woods",
    });
    return out.notes.length === 0 ? undefined : out;
  };
  const toggle = (flag: AsAttackFlag, on: boolean) => { setPicked(on ? [...picked, flag] : picked.filter((f) => f !== flag)); };
  const select = (id: string, label: string, value: string, set: (v: string) => void, options: [string, string][]) => (
    <div className="bt-field">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(event) => { set(event.target.value); }}>
        {options.map(([v, text]) => (
          <option key={v} value={v}>
            {text}
          </option>
        ))}
      </select>
    </div>
  );
  const number = (id: string, label: string, value: string, set: (v: string) => void, min: number, max: number) => (
    <div className="bt-field">
      <label htmlFor={id}>{label}</label>
      <input id={id} type="number" inputMode="numeric" min={min} max={max} value={value} onChange={(event) => { set(event.target.value); }} />
    </div>
  );
  const types: [string, string][] = AS_UNIT_TYPES.map((t) => [t.code, `${t.name} (${t.code})`]);
  const candidates = roster.filter((u) => inPlay(u, filter));
  const fill = (id: string) => {
    const unit = roster.find((u) => u.id === id);
    if (unit) setDamage({ S: formatDamage(unit.card.damage.s), M: formatDamage(unit.card.damage.m), L: formatDamage(unit.card.damage.l) });
  };

  return (
    <div className="sr-page">
      <p className="bt-back">
        <Link to="/battletech/alpha-strike/home">Back to the Alpha Strike page</Link>
      </p>
      <h1>Alpha Strike play aids</h1>

      <details id="as-aids-rules">
        <summary>Play setting</summary>
        <p className="bt-hint">
          The same setting as on the Alpha Strike page. Optional rules (Extreme range, a second target) and the optional special abilities show from Advanced up.
        </p>
        <AsPlayFilter rulesOnly />
      </details>

      <PageTabs label="Topic">
        <PagePart id="to-hit" name="To hit">
          <section className="bt-section" aria-labelledby="as-tohit">
            <h2 id="as-tohit">To-hit calculator</h2>
            <p className="bt-hint">The Target Number is built from the attacker's Skill and the terms below; each term names its page. Nothing here is saved.</p>
            <div className="as-aids__grid">
              {number("aid-skill", "Attacker Skill (0 to 7)", skill, setSkill, 0, 7)}
              {select("aid-atype", "Attacker type", attackerType, setAttackerType, types)}
              {select("aid-amove", "Attacker movement", attackerMove, (v) => { setAttackerMove(v as AttackerMove); }, ATTACKER_MOVES)}
              {select("aid-phys", "Attack", physical, (v) => { setPhysical(v as AsPhysicalType | ""); }, [["", "Weapon attack"], ...Object.entries(AS_PHYSICAL_TYPES).map(([id, row]): [string, string] => [id, row.label])])}
              {physical === "" && number("aid-dist", "Distance in inches", distance, setDistance, 0, 999)}
              {select("aid-ttype", "Target type", targetType, setTargetType, types)}
              {number("aid-ttmm", "Target TMM now", targetTmm, setTargetTmm, -4, 9)}
              {select("aid-tmove", "Target movement", targetMove, (v) => { setTargetMove(v as TargetMove); }, TARGET_MOVES)}
              {physical === "" && number("aid-heat", "Attacker heat (0 to 4)", heat, setHeat, 0, 4)}
              {physical === "" && number("aid-fc", "Fire control hits", fireControl, setFireControl, 0, 4)}
            </div>
            <div role="status" aria-live="polite" className="as-aids__result">
              {result.blocked ? (
                <p>
                  <strong>{result.blocked.id === "sprint" ? "A unit that sprinted cannot attack." : "That distance is out of range."}</strong> {`(${result.blocked.cite})`}
                </p>
              ) : (
                <>
                  <p>
                    <strong>{`Target Number ${String(result.total)}`}</strong>
                    {result.range === "H" ? ", horizon range" : result.range ? `, ${AS_RANGE_BRACKETS.find((b) => b.id === result.range)?.label.toLowerCase() ?? ""}` : ""}
                    {`. Chance to hit ${percent(chance)}.`}
                  </p>
                  <ul>
                    {result.parts.map((p) => (
                      <li key={p.id}>{`${p.label}: ${p.value >= 0 ? "+" : ""}${String(p.value)} (${p.cite})`}</li>
                    ))}
                  </ul>
                </>
              )}
            </div>
            <PageTabs label="What changes the roll" param="more">
              <PagePart id="situation" name="Terrain and situation">
                <fieldset className="as-aids__flags">
                  <legend>Terrain and situation</legend>
                  {shown.map((flag) => (
                    <label key={flag} className="as-aids__flag">
                      <input type="checkbox" checked={flags.includes(flag)} onChange={(event) => { toggle(flag, event.target.checked); }} />
                      {AS_ATTACK_FLAGS[flag].label}
                    </label>
                  ))}
                  {physical === "" && optional && (
                    <label className="as-aids__flag">
                      <input type="checkbox" checked={extremeOn} onChange={(event) => { setExtremeOn(event.target.checked); }} />
                      Extreme range is in play
                    </label>
                  )}
                  {physical === "" && extreme && (
                    <label className="as-aids__flag">
                      <input type="checkbox" checked={horizonOn} onChange={(event) => { setHorizonOn(event.target.checked); }} />
                      Horizon range is in play (beyond 60&quot;, +8)
                    </label>
                  )}
                  {offered.map((s) => (
                    <label key={s.id} className="as-aids__flag">
                      <input type="checkbox" checked={situations.includes(s.id)} onChange={(event) => { setSituations(toggled(situations, s.id, event.target.checked)); }} />
                      {s.label}
                    </label>
                  ))}
                </fieldset>
              </PagePart>
              <PagePart id="abilities" name="Pilot abilities">
                <fieldset className="as-aids__flags">
                  <legend>Pilot abilities (ASCE pp. 92-101)</legend>
                  <p className="bt-hint">Tick the abilities the attacker and the target have; each one that changes the Target Number or the damage shows in the list above and below. The others are listed with a summary.</p>
                  <div className="as-aids__spa-columns">
                    <div role="group" aria-label="Attacker abilities">
                      <strong>Attacker</strong>
                      {ATTACK_SPAS.filter((spa) => !TARGET_ONLY.includes(spa.id)).map((spa) => (
                        <label key={`a-${spa.id}`} className="as-aids__flag">
                          <input type="checkbox" checked={attackerSpas.includes(spa.id)} onChange={(event) => { setAttackerSpas(toggled(attackerSpas, spa.id, event.target.checked)); }} />
                          {`Attacker: ${spa.name}`}
                        </label>
                      ))}
                    </div>
                    <div role="group" aria-label="Target abilities">
                      <strong>Target</strong>
                      {ATTACK_SPAS.filter((spa) => TARGET_ONLY.includes(spa.id)).map((spa) => (
                        <label key={`t-${spa.id}`} className="as-aids__flag">
                          <input type="checkbox" checked={targetSpas.includes(spa.id)} onChange={(event) => { setTargetSpas(toggled(targetSpas, spa.id, event.target.checked)); }} />
                          {`Target: ${spa.name}`}
                        </label>
                      ))}
                    </div>
                  </div>
                  {attackerSpas.includes("range-master") && select("aid-rm", "Range Master band", rangeMaster, (v) => { setRangeMaster(v as "M" | "L" | "E"); }, [["M", "Medium"], ["L", "Long"], ["E", "Extreme"]])}
                  {select("aid-terrain", "Where the target stands", targetTerrain, (v) => { setTargetTerrain(v as "" | "woods" | "water" | "swamp"); }, [["", "Open ground"], ["woods", "Woods or jungle"], ["water", "Water 1 to 2 inches deep"], ["swamp", "Mud or swamp"]])}
                  {attackerSpas.includes("blood-stalker") && (
                    <label className="as-aids__flag"><input type="checkbox" checked={chosenEnemy} onChange={(event) => { setChosenEnemy(event.target.checked); }} />The target is the chosen enemy</label>
                  )}
                  {attackerSpas.includes("oblique-attacker") && (
                    <label className="as-aids__flag"><input type="checkbox" checked={noSpotter} onChange={(event) => { setNoSpotter(event.target.checked); }} />Indirect IF attack with no spotter</label>
                  )}
                  <label className="as-aids__flag"><input type="checkbox" checked={ammoAttack} onChange={(event) => { setAmmoAttack(event.target.checked); }} />The attack uses AC, FLK, IATM, LRM, SRM or TOR</label>
                  <label className="as-aids__flag"><input type="checkbox" checked={clusterAttack} onChange={(event) => { setClusterAttack(event.target.checked); }} />The attack uses FLK, LRM or SRM</label>
                  <label className="as-aids__flag"><input type="checkbox" checked={divided} onChange={(event) => { setDivided(event.target.checked); }} />One of two targets of a divided attack</label>
                  <label className="as-aids__flag"><input type="checkbox" checked={missedByOne} onChange={(event) => { setMissedByOne(event.target.checked); }} />The attack missed by exactly 1</label>
                  {attackerSpas.length > 0 && (
                    <ul>
                      {attackerSpas.map((id) => (
                        <li key={id}>{`${AS_SPAS.find((x) => x.id === id)?.name ?? id}: ${AS_SPA_INFO[id]?.summary ?? ""}`}</li>
                      ))}
                    </ul>
                  )}
                </fieldset>
              </PagePart>
              <PagePart id="quirks" name="Design quirks">
                <p className="bt-hint">Design quirks (Alpha Strike Companion pp. 59-67)</p>
                <div className="as-aids__spa-columns">
                  <div role="group" aria-label="Attacker quirks">
                    <strong>Attacker</strong>
                    {ATTACKER_QUIRKS.map((q) => (
                      <label key={q} className="as-aids__flag">
                        <input type="checkbox" checked={attackerQuirks.includes(q)} onChange={(event) => { setAttackerQuirks(toggled(attackerQuirks, q, event.target.checked)); }} />
                        {`Attacker: ${quirkLabel(q)}`}
                      </label>
                    ))}
                  </div>
                  <div role="group" aria-label="Target quirks">
                    <strong>Target</strong>
                    {TARGET_QUIRKS.map((q) => (
                      <label key={q} className="as-aids__flag">
                        <input type="checkbox" checked={targetQuirks.includes(q)} onChange={(event) => { setTargetQuirks(toggled(targetQuirks, q, event.target.checked)); }} />
                        {`Target: ${quirkLabel(q)}`}
                      </label>
                    ))}
                  </div>
                </div>
              </PagePart>
              <PagePart id="conditions" name="Conditions">
                <p className="bt-hint">{`Battlefield conditions: ${environmentWords(environment)}`}</p>
                <EnvironmentFields id="aid-env" value={environment} change={setEnvironment} attackOnly />
                <label className="as-aids__flag">
                  <input type="checkbox" checked={targetLit} onChange={(event) => { setTargetLit(event.target.checked); }} />
                  A light shows the target up
                </label>
              </PagePart>
              {physical === "" && (
              <PagePart id="damage" name="Expected damage">
                    <h3>Expected damage by range</h3>
                    <p className="bt-hint">Type the damage the card gives at each range, or take it from a unit on your roster. We multiply it by the chance to hit; nothing else is counted. A 0* range counts as half a point on a hit (1D6, 1 on a 4 or more); a dash means no attack at that range.</p>
                    {candidates.length > 0 && (
                      <div className="bt-field">
                        <label htmlFor="aid-unit">Take the damage from a unit</label>
                        <select id="aid-unit" value="" onChange={(event) => { fill(event.target.value); }}>
                          <option value="">Choose a unit</option>
                          {candidates.map((u) => (
                            <option key={u.id} value={u.id}>{unitTitle(u) || "Unnamed unit"}</option>
                          ))}
                        </select>
                      </div>
                    )}
                <p>
                  <Link to="/battletech/alpha-strike/battlefield">Battlefield rules: munitions, terrain, buildings, artillery, aircraft, operations</Link>
                </p>

                    <ul className="as-aids__ranges">
                      {ranges.map((r) => (
                        <li key={r.id} className="as-aids__range">
                          <strong>{`${r.label}: Target Number ${String(r.tn)}, ${percent(r.chance)}`}</strong>
                          {r.id === "E" ? (
                            <span>{r.none ? "No attack at this range." : r.damage === undefined ? "Takes the Long damage less 1." : `Damage ${String(r.damage)}.`}</span>
                          ) : (
                            <div className="bt-field">
                              <label htmlFor={`aid-dmg-${r.id}`}>{`Damage at ${r.label.toLowerCase()} range (from the card)`}</label>
                              <input
                                id={`aid-dmg-${r.id}`}
                                inputMode="text"
                                aria-invalid={invalid(damage[r.id as "S" | "M" | "L"]) || undefined}
                                aria-describedby={invalid(damage[r.id as "S" | "M" | "L"]) ? `aid-dmg-${r.id}-problem` : undefined}
                                value={damage[r.id as "S" | "M" | "L"]}
                                onChange={(event) => { setDamage({ ...damage, [r.id]: event.target.value }); }}
                              />
                            </div>
                          )}
                          {r.id !== "E" && invalid(damage[r.id as "S" | "M" | "L"]) && <span id={`aid-dmg-${r.id}-problem`} className="bt-problem">Use a whole number, 0* or a dash.</span>}
                          {r.none && r.id !== "E" && <span>No attack at this range.</span>}
                          {(() => {
                            const adjusted = withSpas(r);
                            return adjusted ? <span>{`With pilot abilities: damage ${String(adjusted.damage)} (${adjusted.notes.join("; ")}).`}</span> : null;
                          })()}
                          {r.expected !== undefined && <span>{`Expected damage ${r.expected.toFixed(2)} (the chance to hit times ${r.minimal ? "0.5 for 0*" : String(r.damage)}).`}</span>}
                        </li>
                      ))}
                    </ul>
              </PagePart>
              )}
            </PageTabs>
          </section>
        </PagePart>
        <PagePart id="ranges" name="Ranges">
          <RangesAid level={level} />
        </PagePart>
        <PagePart id="heat" name="Heat">
          <HeatAid />
        </PagePart>
        <PagePart id="criticals" name="Critical hits">
          <CriticalsAid />
        </PagePart>
        <PagePart id="turn" name="The turn">
          <TurnAid />
        </PagePart>
        <PagePart id="movement" name="Movement">
          <MovementAid />
        </PagePart>
        <PagePart id="specials" name="Special abilities">
          <SpecialsAid />
        </PagePart>
      </PageTabs>

    </div>
  );
}
