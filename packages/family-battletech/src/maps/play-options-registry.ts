/**
 * The registry of play options: every optional rule a Classic table may switch on, and which of them an edition offers.
 *
 * To add a rule: write a file in maps/options/ that exports a `PlayOption` (data plus the effect hooks of maps/play-options.ts), and
 * add it to `PLAY_OPTIONS` below. Nothing else changes: the panel lists it, the board saves it, and fire, move, weapons and turn apply it.
 *
 * Edition-aware (owner ruling 2026-12-11): an option is canon in each FASA-era edition whose play book was printed in or after the option's
 * real year, Licensed non-canon in every later edition (never OFFICIAL), and not offered in an edition older than the rule.
 */
import { standingInEdition, type RuleStanding } from "../data/optional-rules";
import { EXTENDED_RANGE } from "./options/extended-range";
import { LOW_GRAVITY } from "./options/gravity";
import { VACUUM } from "./options/vacuum";
import { ATMOSPHERE } from "./options/atmosphere";
import { AUTOROTATION } from "./options/autorotation";
import { REVERSE_OMNIMECH } from "./options/reverse-omnimech";
import { CLUBBING } from "./options/clubbing";
import { INFANTRY_ATTACKS } from "./options/infantry-against-mechs";
import { MECH_SALVAGE } from "./options/mech-salvage";
import { EJECTION } from "./options/ejection";
import { AIR_STRIKES } from "./options/air-strikes";
import { CURRENT_EDITIONS } from "../data/editions";
import { readSelection, resolveSettings, scopeOf, type ActiveOption, type PlayOption, type PlayOptionSelection, type PlayRules } from "./play-options";

/** Every option the app ships, in the order the panel lists them. */
export const PLAY_OPTIONS: PlayOption[] = [EXTENDED_RANGE, LOW_GRAVITY, VACUUM, ATMOSPHERE, AUTOROTATION, REVERSE_OMNIMECH, CLUBBING, INFANTRY_ATTACKS, MECH_SALVAGE, EJECTION, AIR_STRIKES];

/** How an option stands: canon, Licensed non-canon, or the team's own Fan-made house rule. */
export type PlayOptionStanding = RuleStanding | "fan-made";

export const playOption = (id: string): PlayOption | undefined => PLAY_OPTIONS.find((option) => option.id === id);

/** Adds an option for a test or a later batch; returns the undo, which may be called again harmlessly. */
export function registerPlayOption(option: PlayOption): () => void {
  PLAY_OPTIONS.push(option);
  return () => {
    const at = PLAY_OPTIONS.indexOf(option);
    if (at >= 0) PLAY_OPTIONS.splice(at, 1);
  };
}

/** How an option stands in an edition: canon, Licensed non-canon, or undefined where the edition is older than the rule. An option made from outside figures is Licensed non-canon everywhere. */
export function playOptionStanding(option: PlayOption, editionId: string | undefined): PlayOptionStanding | undefined {
  // A house rule is the team's own: Fan-made in the current editions, which the team's content is built for, and nowhere else.
  if (option.houseRule === true) return editionId !== undefined && (CURRENT_EDITIONS as readonly string[]).includes(editionId) ? "fan-made" : undefined;
  const standing = standingInEdition(option.year, editionId);
  return standing === undefined ? undefined : option.reconstructed === true ? "licensed-noncanon" : standing;
}

/** The options an edition offers, with each one's standing. */
export function playOptionsFor(editionId: string | undefined): { option: PlayOption; standing: PlayOptionStanding }[] {
  return PLAY_OPTIONS.flatMap((option) => {
    const standing = playOptionStanding(option, editionId);
    return standing === undefined ? [] : [{ option, standing }];
  });
}

/** Whether the badge OFFICIAL may stand on the option: only where it is canon, never in a later edition. */
export const playOptionOfficial = (option: PlayOption, editionId: string | undefined): boolean => playOptionStanding(option, editionId) === "canon";

/** The rules in force for a table: the options its selection switched on that its edition offers, with their settings read. An id this version does not know, or an edition does not offer, is kept in the selection and read as nothing. */
export function rulesFor(selection: PlayOptionSelection | undefined, editionId: string | undefined): PlayRules {
  const held = selection === undefined ? readSelection(undefined) : selection;
  const rules: ActiveOption[] = [];
  for (const { option } of playOptionsFor(editionId)) {
    if (!held.enabled.includes(option.id)) continue;
    const scope = scopeOf(held, option.id);
    rules.push({ option, settings: resolveSettings(option, held.settings[option.id]), ...(scope.kind === "game" ? {} : { scope }) });
  }
  return rules;
}
