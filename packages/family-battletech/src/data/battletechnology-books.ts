// The BattleTechnology issues the app cites (Pacific Rim Publishing Company, FASA-licensed magazine). A leaf module, so the edition lists, the book table
// and the equipment rows can all name an issue without importing one another.

import { otherMagazineIssue } from "./other-magazines-books";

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
  // Issues 07 to 11: the years are the owner's ruling of 2026-12-11 (07 to 10 in 1988, 11 in 1989); the masthead years are the in-universe ones.
  { id: "07", year: 1988, inUniverse: 3028 },
  { id: "08", year: 1988, inUniverse: 3029 },
  { id: "09", year: 1988, inUniverse: 3030 },
  { id: "10", year: 1988, inUniverse: 3035 },
  { id: "11", year: 1989, inUniverse: 3040 },
  // Issues 12 to 15: the years of their copyright lines (owner ruling 2026-12-11: 12 and 13 are 1990, 14 and 15 are 1991).
  { id: "12", year: 1990, inUniverse: 3046 },
  { id: "13", year: 1990, inUniverse: 3049 },
  { id: "14", year: 1991, inUniverse: 3050 },
  { id: "15", year: 1991, inUniverse: 3050 },
  // Issue 20: the copyright line says 1993 and the masthead July 3053.
  { id: "20", year: 1993, inUniverse: 3053 },
] as const;

/** The title an issue is cited under, as the book table (data/editions.ts `BOOKS`) names it. */
const SPECIAL_TITLES: Readonly<Record<string, string>> = { LI: "BattleTechnology: The Lost Issues", EY: "BattleTechnology: The Early Years" };
export const battletechnologyBook = (issue: string): string => otherMagazineIssue(issue)?.title ?? SPECIAL_TITLES[issue] ?? `BattleTechnology Issue ${issue}`;

/** The vehicle equipment issues 0202 and 0204 print and the vehicle chapters of the older books do not list, as the edition lists name it: [catalog id, printed page, issue]. */
export const BATTLETECHNOLOGY_VEHICLE_ITEMS: readonly (readonly [id: string, page: number, book: string])[] = [
  ["communications-equipment-is", 37, battletechnologyBook("0204")],
  ["gunnery-targeting-equipment-is", 35, battletechnologyBook("0204")],
  ["loading-equipment-is", 35, battletechnologyBook("0204")],
  ["passenger-compartment-is", 35, battletechnologyBook("0204")],
  // Issues 08 and 09: the Athena's communications and fire direction gear, the Iroquois transport's passenger bay and the Lifesaver's medical bay.
  ["communications-fire-direction-equipment-is", 51, battletechnologyBook("08")],
  ["passenger-bay-is", 45, battletechnologyBook("09")],
  ["chin-turret-is", 49, battletechnologyBook("09")],
  ["medical-bay-is", 46, battletechnologyBook("09")],
];
/** The experimental double heat sink the Modified Rifleman's sheet carries (issue 08, p. 57): listed by the 'Mech books printed in 1988 or after, as the edition lists name it. */
export const BATTLETECHNOLOGY_MECH_ITEMS: readonly (readonly [id: string, page: number, book: string])[] = [
  ["experimental-double-heat-sink-is", 57, battletechnologyBook("08")],
  ["lobster-claws-is", 59, battletechnologyBook("09")],
  ["icewind-cooling-is", 20, battletechnologyBook("11")],
];
/** The 'Mech equipment issues 12 and 13 (1990) print: the Rhino's ram plate, and the Brawler's infantry carriers and myomer whip. Listed by the books printed in 1990 or after. */
export const BATTLETECHNOLOGY_1990_ITEMS: readonly (readonly [id: string, page: number, book: string])[] = [
  ["ram-plate-is", 57, battletechnologyBook("12")],
  ["foot-infantry-carrier-is", 55, battletechnologyBook("13")],
  ["jump-infantry-carrier-is", 55, battletechnologyBook("13")],
  ["myomer-whip-is", 55, battletechnologyBook("13")],
];
/** The Minnow submarine's short range torpedo and its rounds (issue 12, Chart 3 on p. 43, 1990), which the FASA-era vehicle books do not list. */
export const BATTLETECHNOLOGY_TORPEDOES: readonly (readonly [id: string, page: number, book: string])[] = [
  // Chart 3 prints every row of both families: the short range torpedoes in packs of 2, 4 and 6 and the long range ones in packs of 5, 10, 15 and 20, with their ammunition per ton.
  ...["srt-2", "srt-4", "srt-6", "lrt-5", "lrt-10", "lrt-15", "lrt-20"].flatMap((stem): [string, number, string][] => [[`${stem}-is`, 43, battletechnologyBook("12")], [`ammo-${stem}-is`, 43, battletechnologyBook("12")]]),
];
/** The Brawler's one-shot LRM 5 (issue 13, p. 55), which the Compendium of 1990 does not list. */
export const BATTLETECHNOLOGY_ONE_SHOT: readonly [id: string, page: number, book: string] = ["lrm-5-os-is", 55, battletechnologyBook("13")];
/** The Ventilator's second seat (issue 15, 1991): listed by the 'Mech books printed in 1991 or after, so not the Compendium of 1990. */
export const BATTLETECHNOLOGY_1991_ITEMS: readonly (readonly [id: string, page: number, book: string])[] = [["dual-cockpit-seat-is", 53, battletechnologyBook("15")]];
/** The Roo Scout's vehicle jump jets (issue 14, p. 45, 1991), as the edition lists of the vehicle books of 1991 and after name them. */
export const BATTLETECHNOLOGY_VEHICLE_JETS: readonly [id: string, page: number, book: string] = ["vehicular-jump-jets-is", 45, battletechnologyBook("14")];
/** The aerospace equipment BattleTechnology prints that the AeroTech books lack (the Wildcat tanker's service refueling arms, issue 10, p. 29): [catalog id, printed page, issue]. The AeroTech editions
 * of the FASA years printed in or after the issue's year list it (the current edition reaches it at Licensed non-canon, by the row's own level). */
export const BATTLETECHNOLOGY_AERO_ITEMS: readonly (readonly [id: string, page: number, issue: string])[] = [
  ["service-refueling-arm-is", 29, "10"],
  // The Wombat medevac (Stardate Vol. 3 No. 2): the grenade launchers in its doors, and its cargo space.
  ["slayer-grenade-launcher-is", 91, "SD3-2"], ["cargo-standard-is", 91, "SD3-2"],
];
/** Cargo space, which the Whirlwind sheet and its note print (0202, p. 49): the Compendium alone lacks it, the books from the Rules of Warfare on list it. */
export const BATTLETECHNOLOGY_CARGO: readonly [id: string, page: number, book: string] = ["cargo-standard-is", 49, battletechnologyBook("0202")];

/** The year FASA licence ended: a book printed after it is not FASA-era (owner ruling 2026-12-11). Kept here, in a leaf module, so the design split and the RPG canon table read the one year. */
export const FASA_LICENCE_ENDED = 2001;
