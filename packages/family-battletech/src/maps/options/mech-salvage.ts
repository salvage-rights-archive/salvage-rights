/**
 * Salvage from a wrecked 'Mech: "BattleMech Salvage" by Richard Tucholka, Stardate Vol. 3 No. 4 (1987), pp. 220-222. The figures are the
 * magazine's; the words are ours. maps/salvage.ts plays it.
 */
import type { PlayOption } from "../play-options";

export const SALVAGE_ID = "mech-salvage-stardate-0304";
export const SALVAGE_CITE = "Stardate Vol. 3 No. 4";

/** The quarters of a part that survive, by the die 1 to 6 (p. 221): useless, a quarter, half, three quarters, all, all. */
export const SALVAGE_QUARTERS = [0, 1, 2, 3, 4, 4] as const;

/** What is worth taking of a part with this many points left, a fraction rounded down (p. 221). */
export const salvageOf = (points: number, die: number): number => Math.floor((points * (SALVAGE_QUARTERS[die - 1] ?? 0)) / 4);

export const MECH_SALVAGE: PlayOption = {
  id: SALVAGE_ID,
  label: "'Mech salvage: see what a wreck is still worth",
  note: "Search a wrecked 'Mech once. What is left on its sheet is listed part by part, and one die for each part says how much of it is of use: nothing, a quarter, half, three quarters or all. A point of salvage takes one technician an hour to put into another 'Mech.",
  book: SALVAGE_CITE,
  page: 220,
  year: 1987,
  level: "licensed-noncanon",
  defaultOn: false,
  roles: ["mech"],
  settings: [
    {
      id: "field",
      label: "Only the side that holds the field",
      min: 0,
      max: 1,
      step: 1,
      default: 1,
      toggle: true,
      hint: "A wreck can be searched only when the other side has no unit left in the fight. Off: at any time in your turn.",
    },
  ],
  tables: [
    {
      id: "salvage",
      caption: "What survives of each part, on one die",
      columns: ["Die", "Of the points left", "Of 1", "Of 5", "Of 10", "Of 40"],
      rows: ["nothing", "a quarter", "half", "three quarters", "all", "all"].map((share, index) => [index + 1, share, ...[1, 5, 10, 40].map((points) => salvageOf(points, index + 1))]),
      cite: `${SALVAGE_CITE}, p. 221; fractions are rounded down`,
    },
    {
      id: "crew",
      caption: "The magazine's crew for a field with four wrecks",
      columns: ["Squad", "People"],
      rows: [
        ["Survey", "1 inspector, 2 markers"],
        ["Graves registration", "4 for recovery, 1 for identification"],
        ["Recovery", "1 crew chief, 12 handlers"],
        ["Ordnance", "1 crew chief, 4 technicians, 4 re-packers"],
        ["Medical", "1 triage specialist, 6 technicians"],
      ],
      cite: `${SALVAGE_CITE}, p. 222`,
    },
  ],
  notModelled:
    "The recovery crew and its vehicles, live ammunition on the field, and the repair itself: the board has no campaign to spend the points in, so the wreck keeps its list. Our readings: points are undamaged critical slots, as in the magazine's example, and an item with a slot hit gives none; an engine counts the hits it could still take of three and a gyro of two; heat sinks count the heat they take away; a destroyed location, and a limb blown off, gives nothing. Jump jets and other equipment, which the example has none of, count like weapons.",
  effects: {},
};
