/**
 * Infantry against 'Mechs: "Infantry Against BattleMechs" by Blaine Pardoe, Stardate Vol. 3 No. 4 (1987), pp. 255 and 258-259. The figures are
 * the magazine's; the words are ours. maps/infantry-attacks.ts plays it.
 */
import type { PlayOption, PlayOptionSetting } from "../play-options";

export const INFANTRY_ATTACKS_ID = "infantry-against-mechs-stardate-0304";
const CITE = "Stardate Vol. 3 No. 4";

/** The fewest troopers that may try any of the attacks: one squad (pp. 255, 258). */
export const SQUAD = 7;
export const CLOSE_MODIFIER = 2;
export const SWARM_MODIFIER = 3;
/** One more when the platoon moved more than 2 hexes to reach the 'Mech (p. 258). */
export const SWARM_FAR = 1;
export const WARRIOR_MODIFIER = 5;
export const SHAKE_MODIFIER = 2;
/** The most hexes a 'Mech may have moved and still be swarmed (p. 258). */
export const SWARM_HEXES = 2;

/** The location of a swarm's hit, by 2D6 (p. 258). */
export function swarmLocation(total: number): "CT" | "RT" | "LT" | "RA" | "LA" | "RL" | "LL" {
  if (total <= 4) return "CT";
  if (total <= 8) return (["RT", "LT", "RA", "LA"] as const)[total - 5] ?? "CT";
  return total <= 10 ? "RL" : "LL";
}

const toggle = (id: string, label: string, hint: string): PlayOptionSetting => ({ id, label, min: 0, max: 1, step: 1, default: 1, toggle: true, hint });

export const INFANTRY_ATTACKS: PlayOption = {
  id: INFANTRY_ATTACKS_ID,
  label: "Infantry against 'Mechs: heat sinks, leg actuators and swarming",
  note: "A platoon of 7 troopers or more next to a 'Mech may aim at its heat sinks or leg actuators, or climb it. Climbing does no harm in the first turn; from its next turn the platoon attacks the 'Mech or its warrior every turn, until it is shaken off. A platoon in the open may also disperse. Each part can be switched off by itself.",
  book: CITE,
  page: 255,
  year: 1987,
  level: "licensed-noncanon",
  defaultOn: false,
  roles: ["infantry", "mech"],
  settings: [
    toggle("sinks", "Attacks on heat sinks", "+2 to hit; not against a 'Mech that ran or jumped (p. 255)."),
    toggle("foam", "Insol-Grenades", "A foam that stops a heat sink working until water washes it off, with no damage (p. 255)."),
    toggle("actuators", "Attacks on leg actuators", "+2 to hit; not against a 'Mech that ran or jumped (pp. 255, 258)."),
    toggle("swarm", "Swarming", "+3 to hit a 'Mech that moved 2 hexes or fewer and stands on clear ground, a road or in woods (p. 258)."),
    toggle("disperse", "Dispersing", "For 1 MP a platoon takes half damage and does half damage until its next turn (p. 259)."),
  ],
  tables: [
    {
      id: "close",
      caption: "Where an attack on the heat sinks or the leg actuators lands",
      columns: ["1D6", "Heat sinks", "Leg actuators"],
      rows: [
        ["1", "a heat sink", "an actuator of the chosen leg"],
        ["2-3", "a heat sink", "leg: 1-5 the chosen one, 6 the other"],
        ["4-5", "leg: 1-3 left, 4-6 right", "leg: 1-5 the chosen one, 6 the other"],
        ["6", "center torso", "torso: 1-4 center, 5 right, 6 left"],
      ],
      cite: `${CITE}, pp. 255 and 258`,
    },
    {
      id: "swarm",
      caption: "Where a swarm's attack lands",
      columns: ["2D6", "Location"],
      rows: [
        ["2-4", "Center torso"],
        ["5", "Right torso"],
        ["6", "Left torso"],
        ["7", "Right arm"],
        ["8", "Left arm"],
        ["9-10", "Right leg; a heat sink on 1-2"],
        ["11-12", "Left leg; a heat sink on 1-2"],
      ],
      cite: `${CITE}, p. 258. Where armor is missing: 1-4 the damage doubles, 5-6 a critical hit (pp. 258-259)`,
    },
  ],
  notModelled:
    "The MechWarrior skill rolls and explosives on pp. 255-259, and fire, which the board does not have. Our readings: the attacks use the platoon's own damage and Gunnery from Total Warfare, in one group; a heat sink hit puts one heat sink out; a grenade that misses the sinks does nothing; a platoon cannot climb a prone 'Mech.",
  effects: {},
};
