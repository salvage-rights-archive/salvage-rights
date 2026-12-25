/**
 * Ejecting from a 'Mech and climbing out by hand: "Punch Out" by Blaine Pardoe, Stardate Vol. 3 No. 2 (1987), pp. 72-76. The figures are the
 * magazine's; the words are ours. maps/ejection.ts plays it. BattleTechnology 16 printed another version of these tables
 * (data/battletechnology-rules.ts); the two are kept apart.
 */
import type { TerrainKind } from "../format";
import type { PlayOption } from "../play-options";

export const EJECTION_ID = "ejection-stardate-0302";
export const EJECTION_CITE = "Stardate Vol. 3 No. 2";

/** The number an ejection and a landing need on 2D6 (pp. 74-75). */
export const EJECTION_TARGET = 6;

/** The Ejection Modifiers Table (p. 74). */
export const EJECTION_MODIFIERS = { warriorHit: -1, damaged: -1, headHit: -1, gyro: -2, falling: -3, prone: -5 } as const;

/** What a MechWarrior can take, and what one of the board's hits on the warrior is worth (MechWarrior, first edition, p. 90). */
export const WARRIOR_POINTS = 60;
export const POINTS_PER_HIT = 10;

/** MechWarrior's skill level for a Piloting number: a Regular warrior has level 3 there and Piloting 5 here, and a level is 1 off the number. */
export const pilotingLevel = (piloting: number): number => Math.max(0, 8 - piloting);

/** Points of damage as dice and a number to add. */
export interface Points {
  dice: number;
  plus: number;
}

export type EjectionMishap = Points & { landing: number; critical?: true; seat: "clear" | "stuck" | "explodes" };

const clear = (dice: number, plus: number, landing = 0): EjectionMishap => ({ dice, plus, landing, seat: "clear" });

/** The Ejection Mishap Table (p. 75), by how far the roll fell short, from 1. */
export const EJECTION_MISHAPS: readonly EjectionMishap[] = [
  clear(0, 1),
  clear(0, 3),
  clear(0, 5),
  clear(1, 2),
  clear(2, 0, -1),
  clear(2, 0, -2),
  clear(3, 0, -3),
  { ...clear(4, 0, -4), critical: true },
  { dice: 4, plus: 0, landing: 0, seat: "stuck" },
  { dice: 0, plus: 0, landing: 0, seat: "explodes" },
];

/** `limbs`: whether any 6 on the damage dice breaks one limb, or every 6 breaks one. */
export type LandingMishap = Points & { how: string; limbs?: "one" | "each"; critical?: true; dead?: true };

/** The Landing Mishap Table (p. 75), by how far the roll fell short, from 1. */
export const LANDING_MISHAPS: readonly LandingMishap[] = [
  { how: "lands upright", dice: 0, plus: 1 },
  { how: "lands upright", dice: 0, plus: 3 },
  { how: "lands upright", dice: 0, plus: 5 },
  { how: "lands crooked", dice: 1, plus: 0 },
  { how: "lands crooked", dice: 1, plus: 2 },
  { how: "lands crooked", dice: 2, plus: 0 },
  { how: "lands crooked", dice: 3, plus: 0 },
  { how: "lands on one side", dice: 4, plus: 0, limbs: "one" },
  { how: "lands on one side", dice: 5, plus: 0, limbs: "one" },
  { how: "lands on one side", dice: 6, plus: 0, limbs: "each" },
  { how: "hits an obstacle", dice: 8, plus: 0, limbs: "each", critical: true },
  { how: "hits an obstacle", dice: 0, plus: 0, dead: true },
];

/** `trapped`: the turns before the warrior is free, or "for good". */
export type ClimbMishap = Points & { trapped?: number | "for good"; fire?: true; dead?: true };

/** The Manual Escape Mishap Table (p. 76), by how far the roll went over the skill, from 1. */
export const CLIMB_MISHAPS: readonly ClimbMishap[] = [
  { dice: 0, plus: 1 },
  { dice: 0, plus: 3 },
  { dice: 0, plus: 5 },
  { dice: 1, plus: 0, trapped: 1 },
  { dice: 1, plus: 3, trapped: 2 },
  { dice: 2, plus: 0, trapped: 3 },
  { dice: 2, plus: 3, trapped: 5 },
  { dice: 3, plus: 0, trapped: "for good" },
  { dice: 0, plus: 0, trapped: "for good", fire: true },
  { dice: 0, plus: 0, dead: true },
];

/** The row for a difference of 1 or more; the last row holds for everything past it. */
export const mishapAt = <Row>(rows: readonly Row[], difference: number): Row => rows[Math.min(difference, rows.length) - 1] as Row;

/** The roll at which an exploding seat charge sets the cockpit on fire (p. 75). */
export const FIRE_STARTS = 6;
/** A fire in the cockpit does one die a turn, and this or more on 2D6 puts it out (pp. 75-76). */
export const FIRE_OUT = 8;

/** The Landing Modifiers Table (p. 75): the ground, then what stands on it. */
export const LANDING = { obstacle: -4, woods: -3, paved: -2, open: -1, water: 0, rubble: -4, lower: -1, mech: -4, vehicle: -3, hostileInfantry: -2, hostile: -2 } as const;

/** The ground's modifier and the words for it. Ground the table does not name counts as open ground, and a cliff as a building. */
export function landingGround(kind: TerrainKind | undefined): { label: string; value: number } {
  switch (kind) {
    case "building":
      return { label: "a building", value: LANDING.obstacle };
    case "cliff":
      return { label: "a cliff", value: LANDING.obstacle };
    case "woods":
      return { label: "woods", value: LANDING.woods };
    case "road":
    case "pavement":
    case "bridge":
      return { label: "paved ground", value: LANDING.paved };
    case "rubble":
      return { label: "rubble", value: LANDING.rubble };
    case "water":
    case "depth-1":
    case "depth-2":
      return { label: "water", value: LANDING.water };
    default:
      return { label: "open ground", value: LANDING.open };
  }
}

/** "1D6+2", "2D6", "5": the points of a row. */
export const pointsText = ({ dice, plus }: Points): string => (dice === 0 ? String(plus) : `${String(dice)}D6${plus === 0 ? "" : `+${String(plus)}`}`);

const signed = (value: number): string => (value > 0 ? `+${String(value)}` : String(value));
const rowName = (index: number, rows: readonly unknown[]): string => `${String(index + 1)}${index === rows.length - 1 ? " or more" : ""}`;

export const EJECTION: PlayOption = {
  id: EJECTION_ID,
  label: "Ejection: punch out, or climb out by hand",
  note: "A MechWarrior who is awake may eject in their own turn: 6 or more on 2D6 with their Piloting level added, then a second roll to land. A failed roll hurts the warrior, and a bad one kills. The warrior may also climb out by hand, which takes the 'Mech's whole turn, and climb back in later. An empty 'Mech is out of the fight.",
  book: EJECTION_CITE,
  page: 72,
  year: 1987,
  level: "licensed-noncanon",
  defaultOn: false,
  roles: ["mech"],
  settings: [
    {
      id: "climb",
      label: "Climbing out by hand",
      min: 0,
      max: 1,
      step: 1,
      default: 1,
      toggle: true,
      hint: "2D6 against the Piloting level, with 1 more for every 5 points the warrior has taken and for every box of internal structure lost (p. 76).",
    },
  ],
  tables: [
    {
      id: "eject",
      caption: "Added to the ejection roll; 6 or more is needed",
      columns: ["For", "Modifier"],
      rows: [
        ["The Piloting level (8 less the Piloting number)", "+ the level"],
        ["Each hit the warrior has taken", signed(EJECTION_MODIFIERS.warriorHit)],
        ["The 'Mech damaged this turn", signed(EJECTION_MODIFIERS.damaged)],
        ["Each hit on the head", signed(EJECTION_MODIFIERS.headHit)],
        ["Gyro hit", signed(EJECTION_MODIFIERS.gyro)],
        ["'Mech falling", signed(EJECTION_MODIFIERS.falling)],
        ["'Mech prone", signed(EJECTION_MODIFIERS.prone)],
      ],
      cite: `${EJECTION_CITE}, p. 74`,
    },
    {
      id: "eject-mishap",
      caption: "An ejection roll that falls short",
      columns: ["Short by", "Points to the warrior", "And"],
      rows: EJECTION_MISHAPS.map((row, index) => [
        rowName(index, EJECTION_MISHAPS),
        row.seat === "explodes" ? "dead" : pointsText(row),
        row.seat === "explodes" ? "the seat explodes" : row.seat === "stuck" ? "no ejection; a fire on 6 or more" : row.landing === 0 ? "" : `${signed(row.landing)} to land${row.critical === true ? ", a critical hit on the warrior" : ""}`,
      ]),
      cite: `${EJECTION_CITE}, p. 75`,
    },
    {
      id: "landing",
      caption: "Added to the landing roll; 6 or more is needed",
      columns: ["For", "Modifier"],
      rows: [
        ["Building, heavy woods, rubble or another 'Mech", signed(LANDING.obstacle)],
        ["Light woods, a vehicle or a wreck", signed(LANDING.woods)],
        ["Concrete or paving, or hostile infantry", signed(LANDING.paved)],
        ["Open ground", signed(LANDING.open)],
        ["Water", "0"],
        ["Each level lower than the 'Mech", signed(LANDING.lower)],
        ["The 'Mech or vehicle there is hostile", signed(LANDING.hostile)],
        ["Every 5 points the warrior has taken", "-1"],
      ],
      cite: `${EJECTION_CITE}, p. 75`,
    },
    {
      id: "landing-mishap",
      caption: "A landing roll that falls short",
      columns: ["Short by", "The warrior", "Points", "Broken limbs"],
      rows: LANDING_MISHAPS.map((row, index) => [rowName(index, LANDING_MISHAPS), row.how, row.dead === true ? "dead" : pointsText(row), row.limbs === undefined ? "" : row.limbs === "one" ? "one on any 6" : "one for every 6"]),
      cite: `${EJECTION_CITE}, p. 75`,
    },
    {
      id: "climb-mishap",
      caption: "A climb that rolls over the Piloting level",
      columns: ["Over by", "Points to the warrior", "Trapped"],
      rows: CLIMB_MISHAPS.map((row, index) => [
        rowName(index, CLIMB_MISHAPS),
        row.dead === true ? "dead" : row.fire === true ? "a fire, 1D6 a turn" : pointsText(row),
        row.trapped === undefined ? "" : row.trapped === "for good" ? "for good" : `${String(row.trapped)} ${row.trapped === 1 ? "turn" : "turns"}`,
      ]),
      cite: `${EJECTION_CITE}, p. 76`,
    },
  ],
  notModelled:
    "A warrior on the ground is noted with the 'Mech, and cannot move, be shot at or be captured. The seat always flies forward, though a few 'Mechs eject to the side or the rear. The board has no fire on the ground, and a critical hit on a warrior does nothing beyond its points. Our readings: the article counts in MechWarrior's points, so a hit on the board's warrior is 10 of 60 points (MechWarrior, first edition, p. 90), and the Piloting score is that game's skill level. The seat flies 1 hex on a die of 1-3 and 2 on 4-6, for the article's 30 to 60 meters. Damage since the 'Mech's last turn counts as damage this turn. The board's one kind of woods is light woods. A trapped warrior can still fight the 'Mech, but not eject. The try to put out a cockpit fire comes before its damage.",
  effects: {},
};
