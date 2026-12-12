// The one door to the six converters: pick the edition, give its inputs, get a `Conversion`.
import { RPG_EDITION_YEARS } from "../data/rpg-edition-years";
import { convertAtow } from "./atow/convert";
import type { AtowInput } from "./atow/convert";
import { convertClassicRpg } from "./classic-rpg/convert";
import { convertDestiny } from "./destiny/convert";
import type { DestinyInput } from "./destiny/convert";
import { convertMw1 } from "./mw1/convert";
import type { Mw1Input } from "./mw1/convert";
import { convertMw2 } from "./mw2/convert";
import type { Mw2Input } from "./mw2/convert";
import { convertMw3 } from "./mw3/convert";
import type { Mw3Input } from "./mw3/convert";
import type { Conversion, RpgEditionId } from "./types";

export type RpgInput =
  | ({ edition: "mw1" } & Mw1Input)
  | ({ edition: "mw2" } & Mw2Input)
  | ({ edition: "mw3" } & Mw3Input)
  | ({ edition: "classic-rpg" } & Mw3Input)
  | ({ edition: "atow" } & AtowInput)
  | ({ edition: "destiny" } & DestinyInput);

export function convertCharacter(input: RpgInput): Conversion {
  switch (input.edition) {
    case "mw1":
      return convertMw1(input);
    case "mw2":
      return convertMw2(input);
    case "mw3":
      return convertMw3(input);
    case "classic-rpg":
      return convertClassicRpg(input);
    case "atow":
      return convertAtow(input);
    case "destiny":
      return convertDestiny(input);
  }
}

export interface RpgEdition {
  id: RpgEditionId;
  /** What a card shows. */
  name: string;
  /** The short name a saved pilot says it came from. */
  short: string;
  /** The book's title as its own page names it. */
  title: string;
  publisher: string;
  /** The year of the core book's first printing (data/rpg-edition-years.ts, the one table of these years). */
  year: number;
  /** The printing or errata each figure of this book comes from, one line each. */
  printing: readonly string[];
}

const ALPHA_STRIKE_PRINTING = "The Alpha Strike rule is from Alpha Strike: Commander's Edition, 2024 printing, p. 29.";

/** The editions in publication order (the owner's order for the builders to come). */
export const RPG_EDITIONS: readonly RpgEdition[] = [
  { id: "mw1", short: "MechWarrior 1st Edition", name: "MechWarrior, First Edition (FASA, 1986)", title: "MechWarrior, First Edition", publisher: "FASA", year: RPG_EDITION_YEARS.mw1.first, printing: ["FASA 1607, read from a scan that does not say which printing it is.", ALPHA_STRIKE_PRINTING] },
  { id: "mw2", short: "MechWarrior 2nd Edition", name: "MechWarrior, Second Edition (FASA, 1991)", title: "MechWarrior, Second Edition", publisher: "FASA", year: RPG_EDITION_YEARS.mw2.first, printing: ["FASA 1641, read from a scan that does not say which printing it is. The MechWarrior Companion (FASA 1671, 1995), p. 42, for the target used in place of the wargame number.", ALPHA_STRIKE_PRINTING] },
  { id: "mw3", short: "MechWarrior 3rd Edition", name: "MechWarrior, Third Edition (FASA, 1999)", title: "MechWarrior, Third Edition", publisher: "FASA", year: RPG_EDITION_YEARS.mw3.first, printing: ["FASA 1715, corrected third printing.", ALPHA_STRIKE_PRINTING] },
  { id: "classic-rpg", short: "Classic BattleTech RPG", name: "Classic BattleTech RPG (FanPro, 2006)", title: "Classic BattleTech RPG", publisher: "FanPro", year: RPG_EDITION_YEARS["classic-rpg"].first, printing: ["FanPro 35030, 2006. Its conversion table is the Third Edition's, in the same figures.", ALPHA_STRIKE_PRINTING] },
  { id: "atow", short: "A Time of War", name: "A Time of War (Catalyst, 2009)", title: "A Time of War", publisher: "Catalyst Game Labs", year: RPG_EDITION_YEARS.atow.first, printing: ["The 2022 corrected third printing. The 2024 errata (version 4.0) does not touch these figures.", ALPHA_STRIKE_PRINTING] },
  { id: "destiny", short: "MechWarrior: Destiny", name: "MechWarrior: Destiny (Catalyst, 2020)", title: "MechWarrior: Destiny", publisher: "Catalyst Game Labs", year: RPG_EDITION_YEARS.destiny.first, printing: ["The 2022 corrected third printing. Its own table (p. 175) gives the Alpha Strike Skill."] },
];

/** What a saved pilot says it came from: "from A Time of War". */
export const sourceOf = (id: RpgEditionId): string => `from ${RPG_EDITIONS.find((e) => e.id === id)?.short ?? id}`;
