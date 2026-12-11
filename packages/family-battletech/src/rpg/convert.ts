// The one door to the six converters: pick the edition, give its inputs, get a `Conversion`.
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
  /** What the select shows. */
  name: string;
  /** The short name a saved pilot says it came from. */
  short: string;
  year: number;
}

/** The editions in publication order (the owner's order for the builders to come). */
export const RPG_EDITIONS: readonly RpgEdition[] = [
  { id: "mw1", short: "MechWarrior 1st Edition", name: "MechWarrior, First Edition (FASA, 1986)", year: 1986 },
  { id: "mw2", short: "MechWarrior 2nd Edition", name: "MechWarrior, Second Edition (FASA, 1991)", year: 1991 },
  { id: "mw3", short: "MechWarrior 3rd Edition", name: "MechWarrior, Third Edition (FASA, 1999)", year: 1999 },
  { id: "classic-rpg", short: "Classic BattleTech RPG", name: "Classic BattleTech RPG (FanPro, 2006)", year: 2006 },
  { id: "atow", short: "A Time of War", name: "A Time of War (Catalyst, 2009)", year: 2009 },
  { id: "destiny", short: "MechWarrior: Destiny", name: "MechWarrior: Destiny (Catalyst, 2020)", year: 2020 },
];

/** What a saved pilot says it came from: "from A Time of War". */
export const sourceOf = (id: RpgEditionId): string => `from ${RPG_EDITIONS.find((e) => e.id === id)?.short ?? id}`;
