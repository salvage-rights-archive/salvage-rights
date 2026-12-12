// The one table of the RPG editions' years. Two years are kept for each edition and each has one job; nothing else in the package states an RPG edition's year.
//
// `first` is the year of the core book's first printing, the one its copyright line gives and the one the book is named and ordered by (rpg/convert.ts RPG_EDITIONS).
// `counted` is the year its newest printing is dated, with the companion book that belongs to the edition, and it is the year a magazine item is placed against: an edition
// carries an item printed in or before that year, as canon when the year is within the FASA licence and as Licensed non-canon after it (the RPG twin of `magazineEditionsOf`).
//
// MechWarrior, Second Edition: the core book (FASA 1641) says "Copyright 1991 FASA Corporation" on its third printed page (read from the library scan, 2026-12-12), so 1991 is its
// first printing; the MechWarrior Companion (FASA 1671) is dated 1995 and the edition's figures use it (rpg/mw2/module.ts), so the edition counts 1995. The Leadership rule of BattleTechnology
// issue 20 (1993) prints a column for it, so the edition has to carry what the issues of 1992 to 1995 print and not only what came before its first printing.
// A Time of War and MechWarrior: Destiny are counted at the 2022 corrected third printing the app reads (rpg/convert.ts).
import { FASA_LICENCE_ENDED } from "./battletechnology-books";

export type RpgEditionId = "mw1" | "mw2" | "mw3" | "classic-rpg" | "atow" | "destiny";

export interface RpgEditionYears {
  first: number;
  counted: number;
}

/** In publication order. */
export const RPG_EDITION_YEARS: Readonly<Record<RpgEditionId, RpgEditionYears>> = {
  mw1: { first: 1986, counted: 1986 },
  mw2: { first: 1991, counted: 1995 },
  mw3: { first: 1999, counted: 1999 },
  "classic-rpg": { first: 2006, counted: 2006 },
  atow: { first: 2009, counted: 2022 },
  destiny: { first: 2020, counted: 2022 },
};

export type RpgStanding = "canon" | "apocryphal" | "hidden";

/** How an RPG edition stands on an item printed in the given year: canon in a FASA-era edition counted in or after that year, apocryphal (Licensed non-canon) in a later one, hidden in one counted before it. */
export function rpgStandingOf(edition: RpgEditionId, year: number): RpgStanding {
  const counted = RPG_EDITION_YEARS[edition].counted;
  return counted < year ? "hidden" : counted <= FASA_LICENCE_ENDED ? "canon" : "apocryphal";
}
