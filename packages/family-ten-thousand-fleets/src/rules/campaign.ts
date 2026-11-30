// The campaign engine. It holds where a character is in an arc, resolves a scene's check with the same 2D6 the
// character sheet prints, runs a fight scene through the encounter rules, and moves the two tracks (wounds,
// composure) and experience. Story is data: the arcs and scenes live in data/campaign, and the engine knows nothing
// about any particular mission.
import {
  derivedStats,
  difficultyModifier,
  rollSkill,
  skillById,
  type Character,
  type SkillId,
} from "../data/rpg";
import {
  ARCS,
  FIRST_ARC,
  missionById,
  missionsOf,
  type Mission,
  type Scene,
  type SceneOutcome,
} from "../data/campaign";
import { defaultRng, type CheckResult, type Rng } from "./dice";
import { isHoldingBack } from "./morale";
import {
  exchange,
  nextRound,
  startEncounter,
  type EncounterState,
} from "./encounter";

export interface CampaignLogEntry {
  readonly sceneId: string;
  readonly title: string;
  /** Absent on a story beat, which has no check. */
  readonly skillId?: SkillId;
  readonly success?: boolean;
  readonly note: string;
  readonly xp: number;
  readonly at: string;
}

export interface CampaignState {
  readonly characterId: string;
  readonly arcId: string;
  readonly missionId: string;
  /** Index of the scene being played; equal to the scene count when the mission is over. */
  readonly sceneIndex: number;
  /** Experience earned in this run, before it is added to the character. */
  readonly xp: number;
  /** Wounds taken so far, capped at the character's Wounds. */
  readonly wounds: number;
  /** Composure lost so far, capped at the character's Composure. */
  readonly composure: number;
  readonly log: readonly CampaignLogEntry[];
  readonly finished: boolean;
  /** The fight in progress, when the current scene is a fight. */
  readonly encounter?: EncounterState;
}

export const startCampaign = (
  characterId: string,
  arcId: string = FIRST_ARC.id,
  missionId?: string,
): CampaignState => {
  const mission = missionId ?? missionsOf(arcId)[0]?.id;
  return {
    characterId,
    arcId,
    missionId: mission ?? "",
    sceneIndex: 0,
    xp: 0,
    wounds: 0,
    composure: 0,
    log: [],
    finished: mission === undefined,
  };
};

/** The mission being played, or undefined when the state points at a mission that is not in the data. */
export const campaignMission = (state: CampaignState): Mission | undefined =>
  missionById(state.arcId, state.missionId);

/** The scene in front of the table, or undefined when the mission is over. */
export const currentScene = (state: CampaignState): Scene | undefined =>
  campaignMission(state)?.scenes[state.sceneIndex];

/**
 * Switches mission. The run's tracks and experience carry over, because an arc is one tour of duty; the scene index,
 * the log and any fight start again at the new mission.
 */
export const selectMission = (
  state: CampaignState,
  arcId: string,
  missionId: string,
): CampaignState => {
  return {
    ...withoutEncounter(state),
    arcId,
    missionId,
    sceneIndex: 0,
    finished: missionById(arcId, missionId) === undefined,
  };
};

export interface SceneResolution {
  readonly ok: true;
  readonly state: CampaignState;
  readonly check: CheckResult;
  readonly outcome: SceneOutcome;
}

export type SceneResult =
  SceneResolution | { readonly ok: false; readonly reason: string };

/** A copy without the encounter, for every transition that must leave a fight behind. */
const withoutEncounter = (
  state: CampaignState,
): Omit<CampaignState, "encounter"> => {
  const copy: CampaignState & { encounter?: EncounterState } = { ...state };
  delete copy.encounter;
  return copy;
};

const completionEntry = (
  mission: Mission,
  xp: number,
  at: string,
): CampaignLogEntry => ({
  sceneId: `${mission.id}:complete`,
  title: `${mission.name} — complete`,
  note: `Mission complete. ${String(xp)} XP for the mission.`,
  xp,
  at,
});

/**
 * Applies an outcome to the run: the log entry, the two tracks, the experience and the move to the next scene. The
 * last scene of a mission also pays the mission's reward. Everything that settles a scene goes through here, so a
 * fight and a skill check cannot drift apart in what they charge.
 */
const settle = (
  character: Character,
  state: CampaignState,
  scene: Scene,
  outcome: SceneOutcome,
  success: boolean | undefined,
  skillId: SkillId | undefined,
  at: string,
): CampaignState => {
  const derived = derivedStats(character);
  const mission = campaignMission(state);
  const log: CampaignLogEntry[] = [
    ...state.log,
    {
      sceneId: scene.id,
      title: scene.title,
      ...(skillId === undefined ? {} : { skillId }),
      ...(success === undefined ? {} : { success }),
      note: outcome.text,
      xp: outcome.xp,
      at,
    },
  ];
  let xp = state.xp + outcome.xp;
  const sceneIndex = state.sceneIndex + 1;
  let finished = state.finished;
  if (mission !== undefined && sceneIndex >= mission.scenes.length) {
    finished = true;
    xp += mission.rewardXp;
    log.push(completionEntry(mission, mission.rewardXp, at));
  }
  const rest = withoutEncounter(state);
  return {
    ...rest,
    sceneIndex,
    finished,
    xp,
    wounds: Math.min(derived.wounds, state.wounds + (outcome.wounds ?? 0)),
    composure: Math.min(
      derived.composure,
      state.composure + (outcome.composure ?? 0),
    ),
    log,
  };
};

/**
 * Plays one test scene with the chosen approach. The scene is read from the data, not from the page, so an edited
 * arc is picked up on the next roll; a skill the scene does not offer is refused rather than silently allowed.
 */
export const resolveScene = (
  character: Character,
  state: CampaignState,
  skillId: SkillId,
  rng: Rng = defaultRng,
  at: string = new Date().toISOString(),
): SceneResult => {
  const scene = currentScene(state);
  if (scene === undefined)
    return { ok: false, reason: "There is no scene left in this mission." };
  if (scene.kind === "fight")
    return {
      ok: false,
      reason: "This scene is a fight; roll an attack, not a skill check.",
    };
  const spec = scene.test;
  if (scene.kind !== "test" || spec === undefined)
    return { ok: false, reason: "This scene has no check to roll." };
  if (!spec.skills.includes(skillId)) {
    return {
      ok: false,
      reason: `${skillById(skillId)?.name ?? skillId} is not one of the approaches this scene offers.`,
    };
  }

  const check = rollSkill(
    character,
    skillId,
    difficultyModifier(spec.difficulty),
    rng,
  );
  const outcome = check.success ? spec.success : spec.failure;
  return {
    ok: true,
    check,
    outcome,
    state: settle(character, state, scene, outcome, check.success, skillId, at),
  };
};

export type StoryResult =
  | { readonly ok: true; readonly state: CampaignState }
  | { readonly ok: false; readonly reason: string };

/** Reads a story beat and moves on; the last beat of a mission also pays the mission's experience. */
export const advanceStory = (
  state: CampaignState,
  now: string = new Date().toISOString(),
): StoryResult => {
  const scene = currentScene(state);
  if (scene === undefined)
    return { ok: false, reason: "There is no scene left in this mission." };
  const mission = campaignMission(state);
  const sceneIndex = state.sceneIndex + 1;
  const scenes = mission?.scenes.length ?? sceneIndex;
  const log: CampaignLogEntry[] = [
    ...state.log,
    {
      sceneId: scene.id,
      title: scene.title,
      note: scene.narrative,
      xp: 0,
      at: now,
    },
  ];
  let xp = state.xp;
  let finished = state.finished;
  if (mission !== undefined && sceneIndex >= scenes) {
    finished = true;
    xp += mission.rewardXp;
    log.push(completionEntry(mission, mission.rewardXp, now));
  }
  const rest = withoutEncounter(state);
  return { ok: true, state: { ...rest, sceneIndex, finished, xp, log } };
};

export type BeginResult =
  | { readonly ok: true; readonly state: CampaignState }
  | { readonly ok: false; readonly reason: string };

/** Starts the fight the current scene describes, if it has not started already. */
export const beginFight = (
  character: Character,
  state: CampaignState,
): BeginResult => {
  const scene = currentScene(state);
  if (
    scene === undefined ||
    scene.kind !== "fight" ||
    scene.fight === undefined
  ) {
    return { ok: false, reason: "This scene is not a fight." };
  }
  if (state.encounter !== undefined)
    return { ok: false, reason: "The fight is already under way." };
  if (state.wounds >= derivedStats(character).wounds)
    return { ok: false, reason: "The character is out of Wounds." };
  return {
    ok: true,
    state: { ...state, encounter: startEncounter(scene.fight.enemies) },
  };
};

export interface FightRound {
  readonly ok: true;
  readonly state: CampaignState;
  readonly text: string;
  /** True when this round ended the fight and settled the scene. */
  readonly settled: boolean;
}

/**
 * One round of the scene's fight: the character strikes the chosen creature and the survivors answer. When the last
 * creature drops, or the character's Wounds are gone, the scene settles on the fight's success or failure outcome.
 */
export const fightRound = (
  character: Character,
  state: CampaignState,
  enemyKey: string,
  rng: Rng = defaultRng,
  at: string = new Date().toISOString(),
): FightRound | { readonly ok: false; readonly reason: string } => {
  const scene = currentScene(state);
  const fight = state.encounter;
  if (
    scene === undefined ||
    scene.kind !== "fight" ||
    scene.fight === undefined
  ) {
    return { ok: false, reason: "This scene is not a fight." };
  }
  if (fight === undefined)
    return { ok: false, reason: "Start the fight first." };

  const derived = derivedStats(character);
  const before = fight.log.length;
  const result = exchange(character, fight, enemyKey, {}, rng);
  // The round as the table reads it: the character's strike, anything that drops, then the reply.
  const round = result.state.log
    .slice(before)
    .map((entry) => entry.text)
    .join(" ");
  // Wounds and composure carry onto the campaign as the round is played, not only when the scene settles.
  const wounds = Math.min(
    derived.wounds,
    state.wounds + (result.state.woundsTaken - fight.woundsTaken),
  );
  const composure = Math.min(
    derived.composure,
    state.composure + (result.state.composureLost - fight.composureLost),
  );
  if (!result.state.over) {
    return {
      ok: true,
      settled: false,
      text: round,
      state: {
        ...state,
        wounds,
        composure,
        encounter: nextRound(result.state),
      },
    };
  }

  const outcome = result.state.victory
    ? scene.fight.success
    : scene.fight.failure;
  const settled = settle(
    character,
    state,
    scene,
    outcome,
    result.state.victory,
    undefined,
    at,
  );
  return {
    ok: true,
    settled: true,
    text: `${round} ${outcome.text}`,
    state: { ...settled, wounds, composure },
  };
};

export type LetGoResult = FightRound | { readonly ok: false; readonly reason: string };

/**
 * A reaction of withdraws or ignores is the other side declining the fight. The table can let them go and take the
 * scene's success outcome without throwing a die; a hostile party has to be fought or avoided another way.
 */
export const letThemGo = (
  character: Character,
  state: CampaignState,
  at: string = new Date().toISOString(),
): LetGoResult => {
  const scene = currentScene(state);
  const fight = state.encounter;
  if (
    scene === undefined ||
    scene.kind !== "fight" ||
    scene.fight === undefined
  ) {
    return { ok: false, reason: "This scene is not a fight." };
  }
  if (fight === undefined)
    return { ok: false, reason: "Start the fight first." };
  if (
    fight.reaction === undefined ||
    !isHoldingBack(fight.reaction.band)
  ) {
    return { ok: false, reason: "They are not withdrawing." };
  }
  const outcome = scene.fight.success;
  const settled = settle(character, state, scene, outcome, true, undefined, at);
  return {
    ok: true,
    settled: true,
    text: `You let them go. ${outcome.text}`,
    state: settled,
  };
};

export interface CampaignTracks {
  readonly wounds: number;
  readonly woundsRemaining: number;
  readonly composure: number;
  readonly composureRemaining: number;
  readonly out: boolean;
}

/** Where the two tracks stand: what has been taken, what is left, and whether the character is out of the fight. */
export const campaignTracks = (
  character: Character,
  state: CampaignState,
): CampaignTracks => {
  const derived = derivedStats(character);
  const woundsRemaining = Math.max(0, derived.wounds - state.wounds);
  const composureRemaining = Math.max(0, derived.composure - state.composure);
  return {
    wounds: derived.wounds,
    woundsRemaining,
    composure: derived.composure,
    composureRemaining,
    out: woundsRemaining === 0,
  };
};

/** Between missions: the character is patched up, and the experience already earned stays on the run. */
export const restCampaign = (state: CampaignState): CampaignState => ({
  ...withoutEncounter(state),
  wounds: 0,
  composure: 0,
});

/** The experience a finished run has earned, ready for `awardXp`. */
export const campaignXp = (state: CampaignState): number => state.xp;

/** One line per arc, for a menu that has to show where the table is. */
export const arcSummaries = (): {
  readonly id: string;
  readonly name: string;
  readonly missions: number;
}[] =>
  ARCS.map((arc) => ({
    id: arc.id,
    name: arc.name,
    missions: arc.missions.length,
  }));
