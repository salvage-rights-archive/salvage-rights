// Autorotation: the Salvage Rights Archive Team's house rule for VTOLs that lose power in flight
// (docs/house-rule-autorotation.md). A house rule, so it is Fan-made, offered only in the current editions, and off
// until a table switches it on.
//
// The plain game already lets a VTOL whose engine fails try to set down over clear, paved, rough or building ground, at
// +4 to its Driving Skill Roll, and destroys it anywhere else (Total Warfare p. 196). This rule lets it try the rest:
// into the trees, onto soft ground, or a ditching in water. It also gives the crew of a VTOL lost in a crash a roll to
// walk away, since a landing the crew walks away from is a landing.
import type { ForcedLanding, PlayOption } from "../play-options";
import type { TerrainKind } from "../format";

export const AUTOROTATION_ID = "autorotation";

/** What the rule adds to the published +4, by the ground under the VTOL, and how it ends. */
export const AUTOROTATION_GROUND: Partial<Record<TerrainKind, { extra: number; outcome: ForcedLanding["outcome"]; word: string }>> = {
  woods: { extra: 3, outcome: "land", word: "into the trees" },
  mud: { extra: 2, outcome: "land", word: "onto soft ground" },
  water: { extra: 2, outcome: "ditch", word: "a ditching in the water" },
  "depth-1": { extra: 2, outcome: "ditch", word: "a ditching in the water" },
  "depth-2": { extra: 2, outcome: "ditch", word: "a ditching in the water" },
  reef: { extra: 3, outcome: "ditch", word: "a ditching on the reef" },
};

/**
 * The crew's 2D6 roll to walk away: after a failed autorotation, after a rotor loss with nothing left to fly on, and after
 * a ditching, where the cabin rolls over and fills. Getting out of an inverted, flooding cabin is a trained skill (the
 * "dunker" course of underwater egress training), so a crew that has had it rolls against the lower figure.
 */
export const CREW_ENGINE = 7;
export const CREW_ROTOR = 10;
export const CREW_DITCH = 9;
export const CREW_DITCH_TRAINED = 6;

export const AUTOROTATION: PlayOption = {
  id: AUTOROTATION_ID,
  label: "Autorotation: a VTOL that loses its engine may try to set down anywhere, and its crew may walk away",
  note: "A VTOL whose engine fails in flight autorotates. Over clear, paved, rough or building ground it makes the published Driving Skill Roll at +4. It may also try woods (+7), mud (+6) or water (+6, a ditching: the airframe rolls over and is lost), where the plain game destroys it. A VTOL lost in a crash gives its crew a 2D6 roll to walk away: 7 or more after a failed autorotation, 10 or more after its rotor is destroyed, and after a ditching 9 or more, or 6 or more for a crew trained in water egress (the dunker course).",
  book: "Total Warfare p. 196, with the Salvage Rights Archive Team's autorotation rule",
  page: 196,
  year: 2026,
  level: "fan-made",
  houseRule: true,
  defaultOn: false,
  roles: ["vtol"],
  settings: [
    {
      id: "crew",
      label: "Crew survival rolls",
      min: 0,
      max: 1,
      step: 1,
      default: 1,
      toggle: true,
      hint: "Off: the landings only. The crew roll matters most in a campaign, where crews carry over.",
    },
    {
      id: "dunker",
      label: "Crews trained for water egress (dunker course)",
      min: 0,
      max: 1,
      step: 1,
      default: 0,
      toggle: true,
      hint: "A ditched crew must wait for the cabin to roll over and flood before getting out. Trained crews roll 6 or more instead of 9. Scope the option to a side or to chosen units to train only some crews.",
    },
  ],
  tables: [
    {
      id: "landing",
      caption: "A VTOL whose engine fails in flight: the Driving Skill Roll by the ground under it",
      columns: ["Ground", "Plain game", "Autorotation", "On a success"],
      rows: [
        ["Clear, paved, rough or building", "+4", "+4", "lands, immobile"],
        ["Woods", "destroyed", "+7", "lands in the trees, immobile"],
        ["Mud", "destroyed", "+6", "lands, immobile"],
        ["Water", "destroyed", "+6", "ditches: airframe lost, crew rolls to get out"],
        ["Reef", "destroyed", "+7", "ditches: airframe lost, crew rolls to get out"],
        ["Cliff, cave or sea floor", "destroyed", "destroyed", "no landing"],
      ],
      cite: "Total Warfare p. 196; team autorotation rule",
    },
    {
      id: "crew",
      caption: "The crew of a VTOL lost in a crash: 2D6 to walk away",
      columns: ["Cause", "Roll needed"],
      rows: [
        ["Failed autorotation", CREW_ENGINE],
        ["Rotor destroyed", CREW_ROTOR],
        ["Ditching, untrained crew", CREW_DITCH],
        ["Ditching, crew trained in water egress (dunker)", CREW_DITCH_TRAINED],
        ["Crew killed", "no roll"],
      ],
      cite: "Team autorotation rule",
    },
  ],
  notModelled:
    "The board does not carry a crew from one game to the next, so the crew roll is told in the log for a campaign to keep. A landed VTOL takes no crash damage beyond the roll.",
  effects: {
    forcedLanding(_unit, landing, kind) {
      if (landing.allowed || kind === null) return landing;
      const ground = AUTOROTATION_GROUND[kind];
      if (ground === undefined) return landing;
      return { allowed: true, modifier: 4 + ground.extra, outcome: ground.outcome, why: `in autorotation, ${ground.word} (Autorotation house rule)` };
    },
    crewSurvival(_unit, cause, settings) {
      if ((settings.crew ?? 1) === 0) return null;
      if (cause === "ditch") return (settings.dunker ?? 0) === 1 ? CREW_DITCH_TRAINED : CREW_DITCH;
      return cause === "rotor" ? CREW_ROTOR : CREW_ENGINE;
    },
  },
};
