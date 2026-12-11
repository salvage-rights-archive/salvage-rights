// The BattleTechnology issues the app cites (Pacific Rim Publishing Company, FASA-licensed magazine). A leaf module, so the edition lists, the book table
// and the equipment rows can all name an issue without importing one another.

/** The issue that prints the Falcon FLC-4N and the Light Laser (its weapon table, p. 41): the book the editions list that weapon under. */
export const BATTLETECHNOLOGY_0101 = "BattleTechnology Issue 0101";

/** Every issue the designs of data/battletechnology-designs.ts are printed in, with the year the copyright line gives and the in-universe year of its masthead
 * (the date the stats are given as of: the magazine prints no year for a design itself). */
export const BATTLETECHNOLOGY_ISSUES = [
  { id: "0101", year: 1987, inUniverse: 3027 },
  { id: "0102", year: 1987, inUniverse: 3027 },
  { id: "0201", year: 1988, inUniverse: 3028 },
  { id: "0202", year: 1988, inUniverse: 3028 },
  { id: "0203", year: 1988, inUniverse: 3028 },
  { id: "0204", year: 1988, inUniverse: 3028 },
] as const;

/** The title an issue is cited under, as the book table (data/editions.ts `BOOKS`) names it. */
export const battletechnologyBook = (issue: string): string => `BattleTechnology Issue ${issue}`;
