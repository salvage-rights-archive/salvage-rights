/**
 * Clubbing with a blown-off limb: "A Quick Death" by John A. Theisen and Chuck Wienand, Stardate Vol. 3 No. 2 (1987), pp. 81-84. The figures
 * are the magazine's; the words are ours. maps/clubbing.ts plays it.
 */
import type { PlayOption, PlayOptionSetting } from "../play-options";

export const CLUBBING_ID = "clubbing-stardate-0302";
const CITE = "Stardate Vol. 3 No. 2";

/** The base to-hit number of a club (p. 81). */
export const CLUB_BASE = 4;
/** The to-hit modifier for each upper or lower arm actuator out of action (p. 81). */
export const CLUB_ACTUATOR = 2;
/** The roll that breaks a club after a hit (p. 82). */
export const CLUB_BREAKS = 8;
/** The heat of a two-handed swing (p. 82). */
export const CLUB_HEAT = 2;
/** The damage of a booby trap (p. 83). */
export const TRAP_DAMAGE = 20;
/** The 2D6 number a limb is trapped on, by the choice the table made (p. 84); null for none. */
export const TRAP_NUMBERS: readonly (number | null)[] = [null, 12, 11, 10];

/** What is left in a broken limb and what it does (p. 83). A PPC rolls to hit as a normal attack, so it has no number of its own. */
export const LIMB_HAZARDS = {
  flamer: { label: "flamer fuel", needs: 6, heat: 6, damage: 0 },
  ppc: { label: "PPC charge", needs: null, heat: 0, damage: 10 },
  rounds: { label: "machine gun or autocannon ammunition", needs: 7, heat: 0, damage: 10 },
  missiles: { label: "missile reloads", needs: 8, heat: 0, damage: 12 },
} as const;
export type LimbHazard = keyof typeof LIMB_HAZARDS;

/** A club's damage (p. 81): 1 point for every 5 tons, halved for each upper or lower arm actuator out of action, a fraction counting as a whole. */
export const clubDamage = (tons: number, actuators: number): number => Math.ceil(tons / (5 * 2 ** actuators));

const toggle = (id: string, label: string, hint: string): PlayOptionSetting => ({ id, label, min: 0, max: 1, step: 1, default: 1, toggle: true, hint });

export const CLUBBING: PlayOption = {
  id: CLUBBING_ID,
  label: "Clubbing: pick up a blown-off arm or leg and swing it",
  note: "An arm or leg that is blown off lies in its hex. A 'Mech standing there with two working hands and shoulders may pick it up, and swing it at a 'Mech in the next hex: to-hit number 4, 1 point of damage for every 5 tons of the attacker. Each variant below can be switched off by itself.",
  book: CITE,
  page: 81,
  year: 1987,
  level: "licensed-noncanon",
  defaultOn: false,
  roles: ["mech"],
  settings: [
    toggle("broken", "Broken clubs", "After a hit the club breaks on 8 or more (p. 82)."),
    toggle("balance", "Losing balance", "Two piloting skill rolls before every swing: one failed ends the 'Mech's turn, both failed put it on the ground (p. 82)."),
    toggle("heat", "Extra heat", "A swing makes 2 heat (p. 82)."),
    toggle("shoulder", "Shoulder freeze-up", "An overhead swing can lock a shoulder. Without one, a hit to the head is rolled again once (p. 82)."),
    toggle("exploding", "Exploding weapons", "What is left in a limb may go off when it breaks (p. 83). Needs broken clubs."),
    {
      id: "traps",
      label: "Booby traps",
      min: 0,
      max: 3,
      step: 1,
      default: 0,
      choices: ["None", "On 12 (most of House Kurita, House Steiner)", "On 11 or more (Kurita near Steiner space, House Davion)", "On 10 or more (Kurita near Davion space)"],
      hint: "2D6 when a limb is picked up; a trapped one does 20 points (pp. 83-84).",
    },
  ],
  tables: [
    {
      id: "damage",
      caption: "To-hit number and damage by the arm actuators out of action",
      columns: ["Upper and lower arm actuators lost", "To-hit number", "1 point of damage for every"],
      rows: [0, 1, 2, 3, 4].map((lost) => [lost, CLUB_BASE + CLUB_ACTUATOR * lost, `${String(5 * 2 ** lost)} tons`]),
      cite: `${CITE}, p. 81; the steps between one and four actuators follow its halving`,
    },
    {
      id: "exploding",
      caption: "What may go off when a limb breaks",
      columns: ["Left in the limb", "Goes off on", "Effect"],
      rows: [
        ["Flamer", "6 or more", "6 heat"],
        ["PPC", "a normal attack roll", "10 points"],
        ["Machine gun or autocannon ammunition", "7 or more", "10 points"],
        ["SRM or LRM reloads", "8 or more", "12 points"],
      ],
      cite: `${CITE}, p. 83`,
    },
  ],
  notModelled:
    "Trees as clubs, and booby traps on a timer or set for a weight. Our readings: a club is swung once a turn and ends the 'Mech's movement, and picking one up takes its attacks for the turn (Total Warfare p. 146); a prone target or one a level away takes the hit on the tables Total Warfare gives (pp. 150-151); a trap is rolled for each limb.",
  effects: {
    turnHeat: (unit) => (unit.frozen === undefined ? [] : [{ label: "a frozen shoulder", value: 1, cite: `${CITE}, p. 82` }]),
  },
};
