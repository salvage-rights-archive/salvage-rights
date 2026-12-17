// The pilot abilities a player uses in play: the ones with a limit as buttons with what is left, an attempt on an enemy's nerve with its
// number and roll, and the answers some abilities ask for (what the unit stands on, a weapon picked up, a chosen enemy). The Alpha Strike
// table and the Aces game both draw it; only Aces knows the enemy units, so there it marks the enemy itself.
import { useState } from "react";
import { asceCite } from "../../data/alpha-strike";
import type { PlayState } from "../../rules/as-play";
import { hasImprovised, HEADHUNTER_MOST, NERVE_ABILITIES, nerveTarget, setHeadhunter, setSlugger, spaActions, spendSpa } from "../../rules/as-spa-table";
import type { NerveAbility } from "../../rules/as-spa-table";
import { spaHas } from "../../rules/as-spa";
import type { AsCard } from "../../rules/as-unit";

export interface SpaEnemy {
  id: string;
  name: string;
  /** It resists intimidation and enraging with +2. */
  resists: boolean;
  /** An aerospace unit: these abilities do nothing to it. */
  aerospace: boolean;
}

interface Props {
  /** Makes the field ids unique on the page. */
  id: string;
  name: string;
  play: PlayState;
  card: AsCard;
  skill: number;
  spas: readonly string[];
  turn: number;
  roll2d6: () => number;
  /** Saves the unit's play state; `text` says what happened, for the log. */
  change: (play: PlayState, text: string, cite: string) => void;
  /** Aces: the enemies in play, and the mark a successful attempt leaves on one. */
  enemies?: readonly SpaEnemy[];
  cow?: (enemyId: string, effect: "intimidated" | "enraged", text: string, cite: string) => void;
}

/** Abilities that ask where the unit stands when it is the target (pp. 100-101). */
const STANDS: readonly { spa: string; id: NonNullable<PlayState["stands"]>; label: string }[] = [
  { spa: "terrain-master-forest-ranger", id: "woods", label: "Woods or jungle" },
  { spa: "terrain-master-sea-monster", id: "water", label: "Water 1\" to 2\" deep" },
  { spa: "terrain-master-swamp-beast", id: "swamp", label: "Mud or swamp" },
  { spa: "urban-guerrilla", id: "urban", label: "A building, rough, rubble or pavement" },
];

export default function AsSpaActions({ id, name, play, card, skill, spas, turn, roll2d6, change, enemies, cow }: Props) {
  const [enemyId, setEnemyId] = useState("");
  const [resists, setResists] = useState(false);
  const [said, setSaid] = useState("");
  const actions = spaActions(play, spas, turn);
  const nerve = NERVE_ABILITIES.filter((n) => spaHas(spas, n.id));
  const stands = enemies === undefined ? [] : STANDS.filter((row) => spaHas(spas, row.spa));
  const paves = spaHas(spas, "sure-footed") || spaHas(spas, "terrain-master-drag-racer");
  const stalks = enemies !== undefined && spaHas(spas, "blood-stalker");
  const slugs = spaHas(spas, "slugger") && !card.specials.some((s) => s.code === "MEL");
  const hunts = spaHas(spas, "headhunter");
  const enemy = enemies?.find((e) => e.id === enemyId) ?? enemies?.[0];

  const attempt = (ability: NerveAbility): void => {
    const row = NERVE_ABILITIES.find((n) => n.id === ability)!;
    const tn = nerveTarget(ability, skill, card.size, { distracting: play.quirks?.includes("distracting") === true, resists: enemy ? enemy.resists : resists });
    const value = roll2d6();
    const works = value >= tn && enemy?.aerospace !== true;
    const text = `${row.name}${enemy ? ` on ${enemy.name}` : ""}: ${String(value)} against ${String(tn)}, ${works ? `the enemy is ${row.effect} from this End Phase through the next` : "no effect"}.`;
    const cite = asceCite(row.page);
    setSaid(text);
    if (works && enemy && cow) cow(enemy.id, row.effect, text, cite);
    else change(play, text, cite);
  };

  if (actions.length === 0 && nerve.length === 0 && stands.length === 0 && !paves && !stalks && !slugs && !hunts) return null;
  return (
    <div className="as-spa-actions" role="group" aria-label={`Pilot abilities of ${name} in play`}>
      {actions.map((a) => (
        <p key={a.id}>
          <button type="button" className="bt-button bt-button--secondary" disabled={!a.ready} onClick={() => { change(spendSpa(play, spas, a.id, turn), `${a.name} used.`, a.cite); }}>
            {`Use ${a.name} (${a.state})`}
          </button>
          <span className="bt-hint">{` ${a.text} (${a.cite})`}</span>
        </p>
      ))}
      {nerve.length > 0 && enemies !== undefined && enemies.length > 0 && (
        <div className="bt-field">
          <label htmlFor={`${id}-nerve`}>{`Enemy whose nerve ${name} works on`}</label>
          <select id={`${id}-nerve`} value={enemy?.id ?? ""} onChange={(e) => { setEnemyId(e.target.value); }}>
            {enemies.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>
        </div>
      )}
      {nerve.length > 0 && enemies === undefined && (
        <label className="bt-check" htmlFor={`${id}-resists`}>
          <input id={`${id}-resists`} type="checkbox" checked={resists} onChange={(e) => { setResists(e.target.checked); }} />
          That enemy resists with +2 (Iron Will, or an ability of this kind of its own)
        </label>
      )}
      {nerve.map((n) => (
        <p key={n.id}>
          <button type="button" className="bt-button bt-button--secondary" disabled={enemies !== undefined && (enemy === undefined || enemy.aerospace)} onClick={() => { attempt(n.id); }}>
            {`Roll ${n.name}`}
          </button>
          <span className="bt-hint">{` One enemy ${n.range}: it is ${n.effect} on ${String(nerveTarget(n.id, skill, card.size, { distracting: play.quirks?.includes("distracting") === true, resists: enemy ? enemy.resists : resists }))} or more. Not aerospace units. (${asceCite(n.page)})`}</span>
        </p>
      ))}
      {said !== "" && <p role="status">{said}</p>}
      {stalks && (
        <div className="bt-field">
          <label htmlFor={`${id}-chosen`}>{`Blood Stalker: the enemy ${name} has chosen`}</label>
          <select
            id={`${id}-chosen`}
            value={play.chosenEnemy ?? ""}
            onChange={(e) => {
              const next: PlayState = { ...play };
              if (e.target.value === "") delete next.chosenEnemy;
              else next.chosenEnemy = e.target.value;
              change(next, e.target.value === "" ? "Blood Stalker: no chosen enemy." : `Blood Stalker: the chosen enemy is ${enemies.find((x) => x.id === e.target.value)?.name ?? "an enemy"}.`, asceCite(93));
            }}
          >
            <option value="">None yet</option>
            {enemies.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>
          <p className="bt-hint">-1 to attack it, +2 to attack any other enemy.</p>
        </div>
      )}
      {stands.length > 0 && (
        <div className="bt-field">
          <label htmlFor={`${id}-stands`}>{`${name} stands in`}</label>
          <select
            id={`${id}-stands`}
            value={play.stands ?? ""}
            onChange={(e) => {
              const next: PlayState = { ...play };
              const row = stands.find((s) => s.id === e.target.value);
              if (row) next.stands = row.id;
              else delete next.stands;
              change(next, `Stands in: ${row ? row.label.toLowerCase() : "other ground"}.`, asceCite("100-101"));
            }}
          >
            <option value="">Other ground</option>
            {stands.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      )}
      {paves && (
        <label className="bt-check" htmlFor={`${id}-paved`}>
          <input
            id={`${id}-paved`}
            type="checkbox"
            checked={play.paved === true}
            onChange={(e) => {
              const next: PlayState = { ...play };
              if (e.target.checked) next.paved = true;
              else delete next.paved;
              change(next, e.target.checked ? "Moves on pavement or ice this whole turn: 2\" more Move, 4\" when sprinting." : "Does not stay on pavement or ice this turn.", asceCite(100));
            }}
          />
          Spends this whole turn&apos;s movement on pavement or ice: 2&quot; more Move, 4&quot; when sprinting. Tick it before it moves.
        </label>
      )}
      {slugs && (
        <label className="bt-check" htmlFor={`${id}-slugger`}>
          <input id={`${id}-slugger`} type="checkbox" checked={hasImprovised(play)} onChange={(e) => { change(setSlugger(play, e.target.checked), e.target.checked ? "Slugger: picks up a weapon for 2\" of Move and fights as if it had MEL." : "Slugger: drops the weapon.", asceCite(99)); }} />
          Slugger: holds a weapon found for 2&quot; of Move in woods, jungle, rubble or a building, and fights as if it had MEL
        </label>
      )}
      {hunts && (
        <div className="bt-field">
          <label htmlFor={`${id}-hunter`}>{`Headhunter: enemy command units ${name} has killed or disabled`}</label>
          <select id={`${id}-hunter`} value={String(play.uses?.headhunter ?? 0)} onChange={(e) => { change(setHeadhunter(play, Number(e.target.value)), `Headhunter: ${e.target.value} command units, +${e.target.value} Initiative.`, asceCite(96)); }}>
            {Array.from({ length: HEADHUNTER_MOST + 1 }, (_, n) => (
              <option key={n} value={String(n)}>
                {n === HEADHUNTER_MOST ? `${String(n)} or more` : String(n)}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}
