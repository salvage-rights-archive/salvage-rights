// Set up an Aces game (Aces pp. 10, 31, 38-39): two sides from saved Alpha Strike forces or single roster units, a deck for each
// automated unit, the command deck and its start card, objectives, waypoints, support cards, the rules switches, and the difficulty
// aids shown as suggestions. Saving makes the game record; nothing here plays the game.
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { ACES_LETTERS } from "../../data/aces-vocab";
import type { CommandLetter } from "../../data/aces-vocab";
import type { AcesCard, CommandCard, SupportCard } from "../../rules/aces-card";
import { withoutShadowedSampleUnits, withoutShadowedSamples } from "../../rules/aces-samples";
import { ACES_OPTIONS, DEFAULT_RULES, withOption, difficultyAids, newAcesGame, recordedDecks, shiftSkill } from "../../rules/aces-game";
import type { AcesRules } from "../../rules/aces-game";
import { ATMOSPHERES, isAtmosphere } from "../../rules/atmosphere";
import { AUTOROTATION_CHOICES, type Autorotation } from "../../rules/as-play";
import type { AsForce } from "../../rules/as-force";
import type { AsUnit } from "../../rules/as-unit";
import { PagePart, PageTabs } from "../frame/PageTabs";
import { STORAGE_READ_FAILED, STORAGE_WRITE_FAILED } from "../storage";
import { EnvironmentFields, environmentWords } from "../as/AsEnvironment";
import { openAsStorage } from "../as/storage";
import GameSideEditor from "./GameSideEditor";
import type { SideState } from "./GameSideEditor";
import { openGameStorage } from "./game-storage";
import { ACES_CARDS, ACES_HOME, gameHref } from "./routes";
import { openAcesStorage } from "./storage";
import "./aces.scss";

interface Loaded {
  forces: AsForce[];
  roster: Map<string, AsUnit>;
  cards: AcesCard[];
  commands: CommandCard[];
  supports: SupportCard[];
}

interface WaypointRow {
  key: number;
  letter: string;
  turn: string;
}

export default function NewGamePage() {
  const navigate = useNavigate();
  const [loaded, setLoaded] = useState<Loaded>();
  const [problem, setProblem] = useState("");
  const [name, setName] = useState("New game");
  const [player, setPlayer] = useState<SideState>({ rows: [] });
  const [automated, setAutomated] = useState<SideState>({ rows: [] });
  const [commander, setCommander] = useState("");
  const [letter, setLetter] = useState<CommandLetter>("A");
  const [supportIds, setSupportIds] = useState<string[]>([]);
  const [movement, setMovement] = useState("");
  const [destroy, setDestroy] = useState("");
  const [waypoints, setWaypoints] = useState<WaypointRow[]>([]);
  const [rules, setRules] = useState<AcesRules>(DEFAULT_RULES);
  const [turnLimit, setTurnLimit] = useState("");

  useEffect(() => {
    void (async () => {
      try {
        const as = await openAsStorage();
        const aces = await openAcesStorage();
        const records = withoutShadowedSamples((await aces.list(["aces-card", "aces-command", "aces-support"])).flatMap((e) => (e.record ? [e.record] : [])));
        setLoaded({
          forces: (await as.listForces()).flatMap((e) => (e.force ? [e.force] : [])),
          roster: new Map(withoutShadowedSampleUnits((await as.list()).flatMap((e) => (e.unit ? [e.unit] : []))).map((u) => [u.id, u] as const)),
          cards: records.filter((r): r is AcesCard => r.kind === "aces-card"),
          commands: records.filter((r): r is CommandCard => r.kind === "aces-command"),
          supports: records.filter((r): r is SupportCard => r.kind === "aces-support"),
        });
      } catch {
        setProblem(STORAGE_READ_FAILED);
      }
    })();
  }, []);

  if (!loaded) {
    return (
      <div className="sr-page">
        <h1>New Aces game</h1>
        {problem ? <p role="alert" className="bt-problem">{problem}</p> : <p role="status">Loading.</p>}
      </div>
    );
  }

  const recorded = recordedDecks(loaded.cards);
  const commanders = [...new Set(loaded.commands.map((c) => c.commander))].sort((a, b) => a.localeCompare(b));
  const chosenCards = loaded.commands.filter((c) => c.commander === commander);
  const letters = ACES_LETTERS.filter((l) => chosenCards.some((c) => c.letter === l));
  const playerPv = player.rows.reduce((s, r) => s + r.pv, 0);
  const automatedPv = automated.rows.reduce((s, r) => s + r.pv, 0);
  const aids = difficultyAids(playerPv, automatedPv);
  const shift = (change: "easier" | "harder") => { setAutomated({ ...automated, rows: shiftSkill(automated.rows, change) }); };

  const start = async () => {
    const id = crypto.randomUUID();
    const game = newAcesGame({
      id,
      name: name.trim() || "New game",
      seed: crypto.getRandomValues(new Uint32Array(1))[0] ?? 1,
      at: new Date().toISOString(),
      player: { ...(player.forceId ? { forceId: player.forceId } : {}), units: player.rows, ...(player.commander === undefined ? {} : { commander: player.commander }) },
      automated: { ...(automated.forceId ? { forceId: automated.forceId } : {}), units: automated.rows, ...(automated.commander === undefined ? {} : { commander: automated.commander }) },
      cards: loaded.cards,
      commandCards: chosenCards,
      startLetter: letters.includes(letter) ? letter : letters[0],
      supportIds,
      objectives: {
        ...(movement.trim() ? { movement: movement.trim() } : {}),
        ...(destroy.trim() ? { destroy: destroy.split(",").map((d) => d.trim()).filter(Boolean) } : {}),
      },
      waypoints: waypoints.filter((w) => w.letter.trim()).map((w) => ({ letter: w.letter.trim(), ...(/^\d+$/.test(w.turn.trim()) ? { turn: Number(w.turn) } : {}) })),
      rules,
      ...(/^[1-9]\d*$/.test(turnLimit.trim()) ? { turnLimit: Number(turnLimit) } : {}),
    });
    try {
      await (await openGameStorage()).save(game);
    } catch {
      setProblem(STORAGE_WRITE_FAILED);
      return;
    }
    void navigate(gameHref(id));
  };

  const setRule = <K extends keyof AcesRules>(key: K, value: AcesRules[K]) => { setRules({ ...rules, [key]: value }); };
  /** The rules with the Autorotation house rule set; "off" leaves it out, so a game saved without it stays the plain game. */
  const withRule = (held: AcesRules, pick: Autorotation | "off" | undefined): AcesRules => {
    const next = { ...held };
    if (pick === undefined || pick === "off") delete next.autorotation;
    else next.autorotation = pick;
    return next;
  };
  const ready = player.rows.length > 0 && automated.rows.length > 0;

  return (
    <div className="sr-page">
      <h1>New Aces game</h1>
      <p>
        <Link to={ACES_HOME}>Back to Aces</Link>
      </p>
      <div role="alert" className="bt-problem">
        {problem}
      </div>
      <PageTabs label="New game" local>
        <PagePart id="forces" name="Your force">
          <section className="bt-section" aria-labelledby="ng-name-h">
            <h2 id="ng-name-h">The game</h2>
            <div className="bt-field">
              <label htmlFor="ng-name">Name</label>
              <input id="ng-name" value={name} onChange={(e) => { setName(e.target.value); }} />
            </div>
          </section>
          <GameSideEditor id="ng-player" title="Your force" automated={false} state={player} onChange={setPlayer} forces={loaded.forces} roster={loaded.roster} recorded={recorded} />
        </PagePart>
        <PagePart id="enemy" name="Automated force">
          <GameSideEditor id="ng-auto" title="Automated force" automated state={automated} onChange={setAutomated} forces={loaded.forces} roster={loaded.roster} recorded={recorded} />
          <section className="bt-section" aria-labelledby="ng-diff-h">
            <h2 id="ng-diff-h">Difficulty</h2>
            <p role="status">
              {playerPv === 0
                ? "Add units to both sides to see how the forces compare."
                : `Your force is ${String(playerPv)} PV and the automated force ${String(automatedPv)} PV${aids.ratio === null ? "" : `, ${String(aids.ratio)}% of yours`}.`}
            </p>
            <p className="bt-hint">
              {`Easier: the automated force at about 80% of your PV (${String(aids.easierPv)}), each Skill number up by 1, so a Skill 4 unit becomes Skill 5. Harder: about 120% (${String(aids.harderPv)}), each Skill number down by 1. PV is not recalculated (Aces p. 38).`}
            </p>
            <div className="bt-field">
              <button type="button" className="bt-button bt-button--secondary" disabled={automated.rows.length === 0} onClick={() => { shift("easier"); }}>
                Make the automated force easier: Skill 1 worse
              </button>
              <button type="button" className="bt-button bt-button--secondary" disabled={automated.rows.length === 0} onClick={() => { shift("harder"); }}>
                Make the automated force harder: Skill 1 better
              </button>
            </div>
          </section>
        </PagePart>
        <PagePart id="command" name="Command">
          <section className="bt-section" aria-labelledby="ng-cmd-h">
            <h2 id="ng-cmd-h">Command deck</h2>
            {commanders.length === 0 ? (
              <p>
                You have not recorded any command cards, so the game runs without a command deck. <Link to={ACES_CARDS}>Record them with your cards.</Link>
              </p>
            ) : (
              <>
                <div className="bt-field">
                  <label htmlFor="ng-commander">Commander</label>
                  <select id="ng-commander" value={commander} onChange={(e) => { setCommander(e.target.value); setLetter("A"); }}>
                    <option value="">No command deck</option>
                    {commanders.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                {letters.length > 0 && (
                  <div className="bt-field">
                    <label htmlFor="ng-letter">Start on card</label>
                    <select id="ng-letter" value={letters.includes(letter) ? letter : letters[0]} onChange={(e) => { setLetter(e.target.value as CommandLetter); }}>
                      {letters.map((l) => (
                        <option key={l} value={l}>{l}</option>
                      ))}
                    </select>
                  </div>
                )}
                <p className="bt-hint">Card A is the usual start. Start on another when the sortie says so, or when the automated force begins close to your units (Aces p. 39).</p>
              </>
            )}
          </section>
          {loaded.supports.length > 0 && (
            <section className="bt-section" aria-labelledby="ng-sup-h">
              <h2 id="ng-sup-h">Support cards in play</h2>
              {loaded.supports.map((s) => (
                <label key={s.id} className="bt-check" htmlFor={`ng-sup-${s.id}`}>
                  <input id={`ng-sup-${s.id}`} type="checkbox" checked={supportIds.includes(s.id)} onChange={(e) => { setSupportIds(e.target.checked ? [...supportIds, s.id] : supportIds.filter((x) => x !== s.id)); }} />
                  {`${s.name} (cost ${String(s.cost)})`}
                </label>
              ))}
            </section>
          )}
        </PagePart>
        <PagePart id="objectives" name="Objectives">
          <section className="bt-section" aria-labelledby="ng-obj-h">
            <h2 id="ng-obj-h">Objectives and waypoints</h2>
            <div className="bt-field">
              <label htmlFor="ng-move">Movement objective</label>
              <input id="ng-move" value={movement} onChange={(e) => { setMovement(e.target.value); }} />
            </div>
            <div className="bt-field">
              <label htmlFor="ng-destroy">Destroy objectives, separated by commas</label>
              <input id="ng-destroy" value={destroy} onChange={(e) => { setDestroy(e.target.value); }} />
            </div>
            {waypoints.map((w) => (
              <div key={w.key} className="bt-field">
                <label htmlFor={`ng-wp-${String(w.key)}`}>{`Waypoint ${String(w.key)} letter`}</label>
                <input id={`ng-wp-${String(w.key)}`} value={w.letter} onChange={(e) => { setWaypoints(waypoints.map((x) => (x.key === w.key ? { ...x, letter: e.target.value } : x))); }} />
                <label htmlFor={`ng-wpt-${String(w.key)}`}>{`Waypoint ${String(w.key)} turn on the track`}</label>
                <input id={`ng-wpt-${String(w.key)}`} inputMode="numeric" value={w.turn} onChange={(e) => { setWaypoints(waypoints.map((x) => (x.key === w.key ? { ...x, turn: e.target.value } : x))); }} />
                <button type="button" className="bt-button bt-button--secondary" aria-label={`Remove waypoint ${String(w.key)}`} onClick={() => { setWaypoints(waypoints.filter((x) => x.key !== w.key)); }}>
                  Remove
                </button>
              </div>
            ))}
            <button type="button" className="bt-button bt-button--secondary" onClick={() => { setWaypoints([...waypoints, { key: (waypoints.at(-1)?.key ?? 0) + 1, letter: "", turn: "" }]); }}>
              Add a waypoint
            </button>
          </section>
        </PagePart>
        <PagePart id="rules" name="Rules">
          <section className="bt-section" aria-labelledby="ng-rules-h">
            <h2 id="ng-rules-h">Rules for this game</h2>
            <label className="bt-check" htmlFor="ng-front">
              <input id="ng-front" type="checkbox" checked={rules.frontLoaded} onChange={(e) => { setRule("frontLoaded", e.target.checked); }} />
              Move unequal numbers of units the Aces way (front loaded, p. 6)
            </label>
            <label className="bt-check" htmlFor="ng-last">
              <input id="ng-last" type="checkbox" checked={rules.lastWinnerPenalty} onChange={(e) => { setRule("lastWinnerPenalty", e.target.checked); }} />
              -2 to Initiative for the winner of the last turn (p. 32)
            </label>
            <label className="bt-check" htmlFor="ng-multi">
              <input id="ng-multi" type="checkbox" checked={rules.multipleAttackRolls} onChange={(e) => { setRule("multipleAttackRolls", e.target.checked); }} />
              Multiple attack rolls
            </label>
            <label className="bt-check" htmlFor="ng-critical">
              <input id="ng-critical" type="checkbox" checked={rules.criticalRolls === true} onChange={(e) => { setRule("criticalRolls", e.target.checked); }} />
              Critical success and failure: a natural 12 always hits, a natural 2 always misses (optional, Alpha Strike Companion p. 18)
            </label>
            <label className="bt-check" htmlFor="ng-rear-trade">
              <input id="ng-rear-trade" type="checkbox" checked={rules.rearTrade === true} onChange={(e) => { setRule("rearTrade", e.target.checked); }} />
              REAR and forward in one turn: the forward attack loses the REAR damage (optional, Alpha Strike Companion p. 19; off is the Aces way, no forward attack after REAR)
            </label>
            {ACES_OPTIONS.map((o) => (
              <label key={o.id} className="bt-check" htmlFor={`ng-opt-${o.id}`}>
                <input id={`ng-opt-${o.id}`} type="checkbox" checked={rules[o.id] === true} onChange={(e) => { setRules(withOption(rules, o.id, e.target.checked)); }} />
                {o.label}
              </label>
            ))}
            <label className="bt-check" htmlFor="ng-48">
              <input id="ng-48" type="checkbox" checked={rules.bigTable48} onChange={(e) => { setRule("bigTable48", e.target.checked); }} />
              A 48" table for the ideal colours
            </label>
            <div className="bt-field">
              <label htmlFor="ng-limit">Last turn of the sortie (leave empty for no limit)</label>
              <input id="ng-limit" inputMode="numeric" value={turnLimit} onChange={(e) => { setTurnLimit(e.target.value); }} />
            </div>
            <div className="bt-field">
              <label htmlFor="ng-air">Atmosphere</label>
              <select id="ng-air" value={rules.atmosphere ?? "standard"} aria-describedby="ng-air-hint" onChange={(e) => { if (isAtmosphere(e.target.value)) setRule("atmosphere", e.target.value); }}>
                {ATMOSPHERES.map((air) => (
                  <option key={air.id} value={air.id}>
                    {air.label}
                  </option>
                ))}
              </select>
              <p className="bt-hint" id="ng-air-hint">VTOL, WiGE and hover units cannot move in vacuum or trace air. Thin air takes 4&quot; of Move (2&quot; for a tandem rotor), and a VTOL left under 6&quot; cannot take off. High pressure adds 2&quot;.</p>
            </div>
            <details>
              <summary>{`Battlefield conditions: ${environmentWords(rules.environment)}`}</summary>
              <EnvironmentFields
                id="ng-env"
                value={rules.environment}
                change={(env) => {
                  const { environment: _old, ...rest } = rules;
                  void _old;
                  setRules(env === undefined ? rest : { ...rest, environment: env });
                }}
              />
              <p className="bt-hint">We count these in every Target Number, in Move and in the End Phase, for both sides.</p>
            </details>
            <div className="bt-field">
              <label htmlFor="ng-autorotation">Autorotation (house rule)</label>
              <select id="ng-autorotation" value={rules.autorotation ?? "off"} aria-describedby="ng-autorotation-hint" onChange={(e) => { const pick = AUTOROTATION_CHOICES.find((c) => c.id === e.target.value)?.id; setRules(withRule(rules, pick)); }}>
                {AUTOROTATION_CHOICES.map((choice) => (
                  <option key={choice.id} value={choice.id}>
                    {choice.label}
                  </option>
                ))}
              </select>
              <p className="bt-hint" id="ng-autorotation-hint">A VTOL that loses power autorotates. One knocked to 0&quot; of Move in the air crashes (1 point of damage, immobile); with this rule one that comes down in water ditches and is lost, and the crew of a VTOL shot down rolls 2D6 to walk away (7 on land; 9 after a ditching, 6 with the dunker course). The team&apos;s house rule, off by default.</p>
            </div>
            <div className="bt-field">
              <label htmlFor="ng-withdraw">Forced withdrawal for crippled units</label>
              <select id="ng-withdraw" value={rules.forcedWithdrawal} onChange={(e) => { setRule("forcedWithdrawal", e.target.value as AcesRules["forcedWithdrawal"]); }}>
                <option value="none">Not used</option>
                <option value="automated">Automated force only</option>
                <option value="both">Both sides</option>
              </select>
            </div>
          </section>
        </PagePart>
      </PageTabs>

      <p>
        <button type="button" className="bt-button" disabled={!ready} onClick={() => void start()}>
          Start the game
        </button>
      </p>
      {!ready && <p className="bt-hint">Each side needs at least one unit.</p>}
    </div>
  );
}
