/**
 * Air spotting and air strikes: the article by John A. Theisen in Stardate Vol. 3 No. 3 (1987), pp. 160-162. The figures are the magazine's; the
 * words are ours. The article says when the fighters come and leaves the attack to the regular air rules: here those of Total Warfare, pp. 242-247.
 * maps/air-strikes.ts plays it.
 */
import type { PlayOption } from "../play-options";

export const AIR_STRIKES_ID = "air-strikes-stardate-0303";
export const AIR_STRIKES_CITE = "Stardate Vol. 3 No. 3";

export interface AirRow {
  roll: number;
  tons: number;
  /** Distance Points: how far off the fighters start. */
  distance: number;
}

const row = (roll: number, tons: number, distance: number): AirRow => ({ roll, tons, distance });

/** The Air Strike Availability/Arrival Table (p. 162). Its columns do not run evenly; the article says that is meant. */
export const AIR_TABLE: readonly AirRow[] = [
  row(-1, 35, 60),
  row(0, 45, 36),
  row(1, 40, 30),
  row(2, 50, 24),
  row(3, 70, 40),
  row(4, 90, 18),
  row(5, 80, 24),
  row(6, 100, 12),
  row(7, 100, 20),
  row(8, 105, 16),
  row(9, 135, 20),
  row(10, 120, 12),
  row(11, 150, 12),
  row(12, 140, 8),
  row(13, 180, 10),
  row(14, 160, 8),
  row(15, 200, 6),
];

/** The row for a roll with its modifier: 2D6 and -3 to +3 never leave the table. */
export const airRow = (roll: number): AirRow => AIR_TABLE[Math.max(0, Math.min(AIR_TABLE.length - 1, roll + 1))] as AirRow;

/** What a weapon does from the air: its Aero Attack Value, its Type, and whether it lands in 5-point groups (Total Warfare, pp. 244-245 and 303). */
export interface AirWeapon {
  name: string;
  attack: number;
  type: string;
  cluster?: true;
}

const missiles = (name: string, attack: number): AirWeapon => ({ name, attack, type: "C, M, S", cluster: true });
const cannon = (name: string, attack: number, type = "DB, S"): AirWeapon => ({ name, attack, type });
const beam = (name: string, attack: number): AirWeapon => ({ name, attack, type: "DE" });

/** The weapons the printed fighters carry, by catalog id. A test holds them to the catalog. */
export const AIR_WEAPONS: Readonly<Record<string, AirWeapon>> = {
  "small-laser-is": beam("Small Laser", 3),
  "medium-laser-is": beam("Medium Laser", 5),
  "large-laser-is": beam("Large Laser", 8),
  "ppc-is": beam("PPC", 10),
  "ac-2-is": cannon("Autocannon/2", 2),
  "ac-5-is": cannon("Autocannon/5", 5),
  "ac-10-is": cannon("Autocannon/10", 10),
  "ac-20-is": cannon("Autocannon/20", 20),
  "gauss-rifle-is": cannon("Gauss Rifle", 15, "DB, X"),
  "lrm-10-is": missiles("LRM 10", 6),
  "lrm-15-is": missiles("LRM 15", 9),
  "lrm-20-is": missiles("LRM 20", 12),
  "srm-2-is": missiles("SRM 2", 2),
  "srm-4-is": missiles("SRM 4", 4),
  "srm-6-is": missiles("SRM 6", 8),
};

/** Total Warfare's attack modifiers (p. 242), the hexes one strafing run may cross (p. 243), and the bombs (pp. 246-247). */
export const AIR_ATTACK = { strafe: 4, strike: 2, bomb: 2 } as const;
export const STRAFE_HEXES = 5;
export const BOMB = { tonsEach: 5, perThrust: 5, damage: 10, group: 5 } as const;

const signed = (value: number): string => (value > 0 ? `+${String(value)}` : String(value));

export const AIR_STRIKES: PlayOption = {
  id: AIR_STRIKES_ID,
  label: "Air spotting and air strikes",
  note: "The side that holds the air over the field has a spotter plane up, and may call for aerospace fighters in its own turn. One roll says how many tons of fighters come, a second how far off they are; faster fighters arrive sooner, and bombs slow them. Each fighter then makes one attack: it strafes, strikes one unit, or dive-bombs. Give the rule to one side if only that side holds the air.",
  book: AIR_STRIKES_CITE,
  page: 160,
  year: 1987,
  level: "licensed-noncanon",
  defaultOn: false,
  roles: ["mech", "vehicle", "vtol", "artillery", "infantry"],
  settings: [
    { id: "superiority", label: "Strategic air superiority", min: -3, max: 3, step: 1, default: 0, hint: "Added to both of the first side's rolls, and taken from the second side's: +3 when the first side rules the sky, -3 when the second does (p. 161)." },
    { id: "calls", label: "Air strikes a side may call", min: 1, max: 9, step: 1, default: 1, hint: "Our setting: the article sets no limit and leaves it to the gamemaster." },
    { id: "gunnery", label: "The fighter pilots' Gunnery", min: 0, max: 8, step: 1, default: 4, hint: "Our setting: the article gives the pilots no skill. 4 is a Regular pilot in Total Warfare." },
  ],
  tables: [
    {
      id: "arrival",
      caption: "Air strike availability and arrival, 2D6 for each column",
      columns: ["Roll", "Tons of fighters", "Distance Points"],
      rows: AIR_TABLE.map(({ roll, tons, distance }) => [String(roll), String(tons), String(distance)]),
      cite: `${AIR_STRIKES_CITE}, p. 162`,
    },
    {
      id: "attacks",
      caption: "What a fighter may do when it arrives",
      columns: ["Attack", "To hit", "What it does"],
      rows: [
        ["Strafe", signed(AIR_ATTACK.strafe), `1 to ${String(STRAFE_HEXES)} hexes in a line: every energy weapon at every unit there, friend or foe`],
        ["Strike", signed(AIR_ATTACK.strike), "one unit: every weapon in the nose and the wings"],
        ["Dive-bomb", signed(AIR_ATTACK.bomb), `one hex: ${String(BOMB.damage)} points a bomb to all units there; a miss scatters`],
      ],
      cite: "Total Warfare, pp. 242-247",
    },
    {
      id: "spotting",
      caption: "Artillery spotted from the air, for a gamemaster: added to the target number",
      columns: ["For", "Modifier"],
      rows: [
        ["Every 2 levels of the crew chief's Gunnery/Artillery (Green 0, Regular 1, Veteran 2, Elite 3)", "+1"],
        ["Every level of the observer's Gunnery/Artillery", "+1"],
        ["An observer without that skill", "-6"],
      ],
      cite: `${AIR_STRIKES_CITE}, p. 161`,
    },
  ],
  notModelled:
    "The board has no artillery fire from off the map, so the spotter's artillery figures are shown and not played. The spotter plane is taken to be overhead and is not on the board; nothing can shoot at it or at the fighters, the two sides' fighters do not meet, and a fighter's heat, ammunition, fuel and altitude are not counted. Altitude-bombing and bombs other than high explosive are left out. Our readings: the call is made in the caller's own turn, because the board has no Reaction Phase; a turn is one turn of each side; each fighter makes one attack and leaves, in its turn of arrival or later; the fighters are ready-made ones from the AeroTech 2 books, not your own. A VTOL is always airborne, so a fighter cannot attack it (p. 247).",
  effects: {},
};
