// The campaign runner. It shows one scene at a time, rolls the character's own check for the approach the player
// chooses, and moves the two tracks and the experience. It is a play aid, not a virtual table: the table still reads
// the scene aloud, rolls nothing it does not want to, and can stop wherever it likes.
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import {
  DIFFICULTIES,
  characterRank,
  derivedStats,
  raceName,
  difficultyModifier,
  skillById,
  skillRating,
  type SkillId,
} from "../data/rpg";
import { ARCS, missionsOf, npcById } from "../data/campaign";
import { advancementOptions } from "../rules/advancement";
import { awardXp } from "../rules/advancement";
import {
  advanceStory,
  beginFight,
  campaignMission,
  campaignTracks,
  campaignXp,
  currentScene,
  fightRound,
  letThemGo,
  restCampaign,
  resolveScene,
  selectMission,
  startCampaign,
  type CampaignState,
} from "../rules/campaign";
import type { CheckResult } from "../rules/dice";
import { isHoldingBack, REACTION_LABEL } from "../rules/morale";
import { rollEncounterReaction } from "../rules/encounter";
import { rpgCharactersHref, rpgCreateHref, rpgSheetHref } from "./routes";
import { useCharacters } from "./useCharacters";

interface LastRoll {
  readonly check: CheckResult;
  readonly text: string;
  readonly success: boolean;
}

export default function RpgCampaignPage() {
  const { storage, characters, problem, reload } = useCharacters();
  const [params] = useSearchParams();
  const [campaign, setCampaign] = useState<CampaignState>();
  const [last, setLast] = useState<LastRoll>();
  const [status, setStatus] = useState("");
  const [fightText, setFightText] = useState("");
  // Before a run exists there is no campaign record to point the pickers at, so the arc and mission to start live here.
  const [pendingArc, setPendingArc] = useState<string>(ARCS[0]?.id ?? "");
  const [pendingMission, setPendingMission] = useState<string>(
    missionsOf(ARCS[0]?.id ?? "")[0]?.id ?? "",
  );
  const [saveProblem, setSaveProblem] = useState("");
  // Whose saved run has been read. Until it is this character's, a new run must not be started: the read would
  // arrive afterwards and clear it, and the new run would be written over a saved one not yet seen.
  const [readFor, setReadFor] = useState<string>();

  const chosenId = params.get("id") ?? characters[0]?.id;
  const saved = characters.find((entry) => entry.id === chosenId);
  const character = saved?.character;

  useEffect(() => {
    let live = true;
    void (async () => {
      if (storage === undefined || character === undefined) return;
      const found = await storage
        .getCampaign(character.id)
        .catch(() => undefined);
      if (!live) return;
      setCampaign(found);
      setReadFor(character.id);
      setLast(undefined);
    })();
    return () => {
      live = false;
    };
  }, [storage, character]);

  if (character === undefined) {
    return (
      <div className="sr-page tkf">
        <h1>Campaign</h1>
        {problem !== "" && <p className="tkf-problem">{problem}</p>}
        <p>
          The campaign needs a character.{" "}
          <Link to={rpgCreateHref()}>Create one</Link>, or open one from{" "}
          <Link to={rpgCharactersHref()}>the roster</Link>.
        </p>
      </div>
    );
  }

  const persist = (next: CampaignState): void => {
    setCampaign(next);
    if (storage !== undefined) void storage.saveCampaign(next);
  };

  const scene = campaign === undefined ? undefined : currentScene(campaign);
  const mission =
    campaign === undefined ? undefined : campaignMission(campaign);
  const derived = derivedStats(character);
  const tracks =
    campaign === undefined ? undefined : campaignTracks(character, campaign);
  // Asked once per render, not once per line that mentions it.
  const affordableCount = advancementOptions(character).filter(
    (option) => option.affordable,
  ).length;

  const begin = (): void => {
    const started = startCampaign(character.id, pendingArc, pendingMission);
    setLast(undefined);
    persist(started);
  };

  const play = (skillId: SkillId): void => {
    if (campaign === undefined) return;
    const result = resolveScene(character, campaign, skillId);
    if (!result.ok) {
      setStatus(result.reason);
      return;
    }
    setStatus("");
    setLast({
      check: result.check,
      text: result.outcome.text,
      success: result.check.success,
    });
    persist(result.state);
  };

  const carryOn = (): void => {
    if (campaign === undefined) return;
    const result = advanceStory(campaign);
    if (!result.ok) {
      setStatus(result.reason);
      return;
    }
    setStatus("");
    setLast(undefined);
    persist(result.state);
  };

  const bank = async (): Promise<void> => {
    if (campaign === undefined || storage === undefined) return;
    setSaveProblem("");
    try {
      const improved = awardXp(character, campaignXp(campaign));
      await storage.saveCharacter(improved);
      const cleared = { ...campaign, xp: 0 };
      await storage.saveCampaign(cleared);
      setCampaign(cleared);
      await reload();
      setStatus(
        `${String(campaignXp(campaign))} XP banked. ${characterRank(improved).name} now.`,
      );
    } catch {
      setSaveProblem("This browser did not let us save the character.");
    }
  };

  return (
    <div className="sr-page tkf">
      <h1>Campaign</h1>
      <p className="tkf-lead">
        {character.name.trim() === "" ? "Unnamed character" : character.name} ·{" "}
        {characterRank(character).name} · {raceName(character.raceId)}
      </p>
      {problem !== "" && <p className="tkf-problem">{problem}</p>}
      {saveProblem !== "" && <p className="tkf-problem">{saveProblem}</p>}

      <section className="tkf-section" aria-labelledby="rpg-campaign-facts">
        <h2 id="rpg-campaign-facts">Where the character stands</h2>
        <dl className="tkf-facts">
          <div>
            <dt>Wounds</dt>
            <dd>
              {tracks === undefined
                ? String(derived.wounds)
                : `${String(tracks.woundsRemaining)} / ${String(tracks.wounds)}`}
            </dd>
          </div>
          <div>
            <dt>Composure</dt>
            <dd>
              {tracks === undefined
                ? String(derived.composure)
                : `${String(tracks.composureRemaining)} / ${String(tracks.composure)}`}
            </dd>
          </div>
          <div>
            <dt>Run XP</dt>
            <dd>{String(campaign === undefined ? 0 : campaignXp(campaign))}</dd>
          </div>
          <div>
            <dt>Unspent XP</dt>
            <dd>{String(character.xp ?? 0)}</dd>
          </div>
        </dl>
        {tracks?.out === true && (
          <p className="tkf-problem">
            Out of wounds. The character needs a rest, not another scene.
          </p>
        )}
      </section>

      <section className="tkf-section" aria-labelledby="rpg-campaign-pick">
        <h2 id="rpg-campaign-pick">The arc</h2>
        <div className="tkf-grid tkf-noprint">
          <div className="tkf-field">
            <label htmlFor="rpg-arc">Arc</label>
            <select
              id="rpg-arc"
              value={campaign?.arcId ?? pendingArc}
              onChange={(event) => {
                const arcId = event.target.value;
                const first = missionsOf(arcId)[0];
                if (first === undefined) return;
                if (campaign === undefined) {
                  setPendingArc(arcId);
                  setPendingMission(first.id);
                  return;
                }
                setLast(undefined);
                persist(selectMission(campaign, arcId, first.id));
              }}
            >
              {ARCS.map((arc) => (
                <option key={arc.id} value={arc.id}>
                  {arc.name}
                </option>
              ))}
            </select>
          </div>
          <div className="tkf-field">
            <label htmlFor="rpg-mission">Mission</label>
            <select
              id="rpg-mission"
              value={campaign?.missionId ?? pendingMission}
              onChange={(event) => {
                if (campaign === undefined) {
                  setPendingMission(event.target.value);
                  return;
                }
                setLast(undefined);
                persist(
                  selectMission(campaign, campaign.arcId, event.target.value),
                );
              }}
            >
              {missionsOf(campaign?.arcId ?? pendingArc).map((entry) => (
                <option key={entry.id} value={entry.id}>
                  {entry.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <p className="tkf-hint">
          {campaign === undefined
            ? (ARCS.find((arc) => arc.id === pendingArc)?.premise ??
              "Start the first arc when the table is ready.")
            : (ARCS.find((arc) => arc.id === (campaign?.arcId ?? pendingArc))
                ?.premise ?? "")}
        </p>
        {campaign === undefined && (
          <div className="tkf-actions tkf-noprint">
            <button
              type="button"
              className="tkf-button"
              onClick={begin}
              disabled={storage === undefined || readFor !== character.id}
            >
              Start{" "}
              {ARCS.find((arc) => arc.id === pendingArc)?.name ??
                "the campaign"}
            </button>
          </div>
        )}
      </section>

      {campaign !== undefined && mission !== undefined && (
        <section className="tkf-section" aria-labelledby="rpg-campaign-scene">
          <h2 id="rpg-campaign-scene">{mission.name}</h2>
          <p className="tkf-hint">
            {mission.brief} Scene{" "}
            {String(Math.min(campaign.sceneIndex + 1, mission.scenes.length))}{" "}
            of {String(mission.scenes.length)}.
          </p>

          {scene === undefined || campaign.finished ? (
            <>
              <p>
                <strong>Mission complete.</strong> {String(campaign.xp)} XP
                earned in this run.
              </p>
              <div className="tkf-actions tkf-noprint">
                <button
                  type="button"
                  className="tkf-button"
                  onClick={() => {
                    void bank();
                  }}
                  disabled={storage === undefined || campaign.xp === 0}
                >
                  Bank the experience
                </button>
                <button
                  type="button"
                  className="tkf-button tkf-button--quiet"
                  onClick={() => {
                    persist(restCampaign(campaign));
                    setStatus("Patched up: wounds and composure reset.");
                  }}
                >
                  Rest and patch up
                </button>
              </div>
            </>
          ) : (
            <>
              <h3>{scene.title}</h3>
              <p>{scene.narrative}</p>
              {scene.npcs !== undefined && scene.npcs.length > 0 && (
                <ul className="tkf-list">
                  {scene.npcs.map((id) => {
                    const npc = npcById(id);
                    return npc === undefined ? null : (
                      <li key={id}>
                        <strong>{npc.name}</strong> — {npc.role}: &ldquo;
                        {npc.line}&rdquo;
                      </li>
                    );
                  })}
                </ul>
              )}

              {scene.kind === "test" && scene.test !== undefined ? (
                <>
                  <p>
                    <strong>{scene.test.prompt}</strong>{" "}
                    <span className="tkf-hint">
                      {DIFFICULTIES.find(
                        (entry) => entry.id === scene.test?.difficulty,
                      )?.name ?? ""}{" "}
                      — roll 2D6 + characteristic + skill against 8 +{" "}
                      {String(difficultyModifier(scene.test.difficulty))}.
                    </span>
                  </p>
                  <div className="tkf-actions tkf-noprint">
                    {scene.test.skills.map((skillId) => (
                      <button
                        key={skillId}
                        type="button"
                        className="tkf-button"
                        onClick={() => {
                          play(skillId);
                        }}
                      >
                        {skillById(skillId)?.name ?? skillId}{" "}
                        {String(skillRating(character, skillId))}
                      </button>
                    ))}
                  </div>
                </>
              ) : scene.kind === "fight" ? (
                campaign.encounter === undefined ? (
                  <div className="tkf-actions tkf-noprint">
                    <button
                      type="button"
                      className="tkf-button"
                      onClick={() => {
                        const begun = beginFight(character, campaign);
                        if (!begun.ok) {
                          setStatus(begun.reason);
                          return;
                        }
                        setStatus("");
                        setFightText("");
                        persist(begun.state);
                      }}
                    >
                      Begin the fight
                    </button>
                  </div>
                ) : (
                  <>
                    <p className="tkf-hint">
                      Round {String(campaign.encounter.round)} —{" "}
                      {String(
                        campaign.encounter.enemies.filter(
                          (enemy) => enemy.wounds > 0 && !enemy.fled,
                        ).length,
                      )}{" "}
                      still standing. You act first, then everything still
                      standing answers.
                    </p>
                    {campaign.encounter.reaction === undefined ? (
                      <div className="tkf-actions tkf-noprint">
                        <button
                          type="button"
                          className="tkf-button tkf-button--quiet"
                          onClick={() => {
                            persist({
                              ...campaign,
                              encounter: rollEncounterReaction(
                                campaign.encounter!,
                              ),
                            });
                          }}
                        >
                          Roll reaction
                        </button>
                        <span className="tkf-hint">
                          How they open, before the first shot.
                        </span>
                      </div>
                    ) : (
                      <p className="tkf-hint">
                        Reaction {String(campaign.encounter.reaction.total)} —{" "}
                        {REACTION_LABEL[campaign.encounter.reaction.band]}.{" "}
                        {campaign.encounter.reaction.text}{" "}
                        {isHoldingBack(campaign.encounter.reaction.band) && (
                          <button
                            type="button"
                            className="tkf-button tkf-button--quiet tkf-noprint"
                            onClick={() => {
                              const gone = letThemGo(character, campaign);
                              if (!gone.ok) {
                                setStatus(gone.reason);
                                return;
                              }
                              setStatus("");
                              setFightText(gone.text);
                              persist(gone.state);
                            }}
                          >
                            Let them go
                          </button>
                        )}
                      </p>
                    )}
                    <ul className="tkf-list">
                      {campaign.encounter.enemies.map((enemy) => (
                        <li key={enemy.key} className="tkf-list__row">
                          <span>
                            <strong>{enemy.name}</strong>{" "}
                            <span className="tkf-hint">
                              {String(enemy.wounds)} / {String(enemy.maxWounds)}{" "}
                              Wounds · Defence {String(enemy.defence)}
                              {enemy.fled ? " · fled" : ""}
                              {enemy.shaken ? " · shaken" : ""}
                            </span>
                          </span>
                          <button
                            type="button"
                            className="tkf-button tkf-noprint"
                            disabled={enemy.wounds <= 0 || enemy.fled}
                            onClick={() => {
                              const round = fightRound(
                                character,
                                campaign,
                                enemy.key,
                              );
                              if (!round.ok) {
                                setStatus(round.reason);
                                return;
                              }
                              setStatus("");
                              setFightText(round.text);
                              setLast(undefined);
                              persist(round.state);
                            }}
                          >
                            {enemy.wounds <= 0
                              ? "Down"
                              : enemy.fled
                                ? "Fled"
                                : "Attack"}
                          </button>
                        </li>
                      ))}
                    </ul>
                    {fightText !== "" && (
                      <p className="tkf-ok" role="status">
                        {fightText}
                      </p>
                    )}
                  </>
                )
              ) : (
                <div className="tkf-actions tkf-noprint">
                  <button
                    type="button"
                    className="tkf-button"
                    onClick={carryOn}
                  >
                    Continue
                  </button>
                </div>
              )}

              {last !== undefined && (
                <div
                  className={last.success ? "tkf-ok" : "tkf-problem"}
                  role="status"
                >
                  Rolled {String(last.check.die)} +{" "}
                  {String(last.check.modifier)} = {String(last.check.total)}{" "}
                  against {String(last.check.targetNumber)} —{" "}
                  {last.success ? "success" : "failure"}. {last.text}
                </div>
              )}
            </>
          )}
        </section>
      )}

      {campaign !== undefined && campaign.log.length > 0 && (
        <section className="tkf-section" aria-labelledby="rpg-campaign-log">
          <h2 id="rpg-campaign-log">Log</h2>
          <ul className="tkf-list">
            {[...campaign.log].reverse().map((entry) => (
              <li key={`${entry.sceneId}-${entry.at}-${String(entry.xp)}`}>
                <strong>{entry.title}</strong>{" "}
                <span className="tkf-hint">
                  {entry.skillId === undefined
                    ? ""
                    : `${skillById(entry.skillId)?.name ?? entry.skillId} · `}
                  {entry.success === undefined
                    ? ""
                    : entry.success
                      ? "success · "
                      : "failure · "}
                  {entry.xp > 0 ? `${String(entry.xp)} XP` : ""}
                </span>
                <br />
                {entry.note}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="tkf-actions tkf-noprint">
        <Link
          className="tkf-button tkf-button--quiet"
          to={rpgSheetHref(character.id)}
        >
          Character sheet
        </Link>
        <Link className="tkf-button tkf-button--quiet" to={rpgCharactersHref()}>
          All characters
        </Link>
        <div role="status">{status}</div>
        <p className="tkf-hint">
          {String(affordableCount)} improvements are affordable on the sheet.
        </p>
      </div>
    </div>
  );
}
