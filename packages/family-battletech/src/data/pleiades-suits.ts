// Pleiades Mechworks' battle armor (r/NormalBattletech posts by u/PleiadesMechworks, CC BY-NC 4.0: credit and licence text in
// NOTICE.md beside this file), as figures read from the record sheet images of the Hardsuit post. The sheets print the movement, the armor, the
// equipment and the Battle Value, and no year or price; the app's two current Classic editions offer them at Fan-made level, never OFFICIAL.
import { PLEIADES_HARDSUIT } from "./pleiades-books";
import { CREDIT_NOTE, pleiadesDesignId } from "./pleiades-designs";

export interface PleiadesSuitSpec {
  family: "battlearmor";
  /** The post's book name (pleiades-books.ts). */
  book: string;
  name: string;
  chassis: string;
  model: string;
  year: number;
  /** The Battle Value the sheet prints, for the squad and for one suit. */
  bv: { squad: number; suit: number };
  troopers: number;
  ground: number;
  motive: { kind: "jump" | "vtol"; mp: number };
  /** Standard (basic) armor: points on each suit, not counting the trooper's own. */
  armor: number;
  /** A suit of mixed technology: an Inner Sphere frame with Clan armor and Clan VTOL equipment. */
  mixed?: true;
  fuelTank?: true;
  /** Kilograms of mission equipment storage. */
  missionKg: number;
  note: string;
}

const BV_NOTE = "The sheet\u2019s Battle Value is kept in the figures; the TechManual formula, which the app\u2019s own sheet prints, gives a lower one.";

export const PLEIADES_SUITS: readonly PleiadesSuitSpec[] = [
  {
    family: "battlearmor", book: PLEIADES_HARDSUIT, name: "Hardsuit", chassis: "Hardsuit", model: "", year: 2766, bv: { squad: 63, suit: 9 }, troopers: 5, ground: 3, motive: { kind: "jump", mp: 3 }, armor: 2, fuelTank: true, missionKg: 45,
    note: `${CREDIT_NOTE} The sheet prints no year; the post says the late 2760s, and 2766 is our choice, the last year the tables have PA(L) suits in production before 2905. They date standard armor from 3054, and the check says so. The post gives its price as \u201chalf-a-million-and-change\u201d a suit. ${BV_NOTE}`,
  },
  {
    family: "battlearmor", book: PLEIADES_HARDSUIT, name: "VTOL Hardsuit", chassis: "Hardsuit", model: "VTOL", year: 3083, bv: { squad: 84, suit: 12 }, troopers: 5, ground: 3, motive: { kind: "vtol", mp: 7 }, armor: 2, mixed: true, missionKg: 10,
    note: `${CREDIT_NOTE} The year is the post's. The post says it uses Clan technology: the figures fit the 400 kg of a PA(L) exactly as an Inner Sphere frame with Clan armor and Clan VTOL equipment, so it is built as a mixed suit. ${BV_NOTE}`,
  },
];

/** The Pleiades battle armor with this record id, when there is one. */
export const pleiadesSuitSpecOf = (designId: string): PleiadesSuitSpec | undefined => PLEIADES_SUITS.find((one) => pleiadesDesignId(one) === designId);
