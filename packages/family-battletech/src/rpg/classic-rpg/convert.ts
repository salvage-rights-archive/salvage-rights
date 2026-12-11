// The Classic BattleTech RPG (FanPro 35030, 2006) is MechWarrior, Third Edition under its new name, with the same rules. Its own pages 126-127
// carry the same BattleTech Skills Conversion Table (read on the page image of the FanPro book), so the conversion is the one in rpg/mw3 with
// this book named in the cites.
import { convertMw3 } from "../mw3/convert";
import type { Mw3Input } from "../mw3/convert";
import type { Conversion } from "../types";

export type ClassicRpgInput = Mw3Input;

export const convertClassicRpg = (input: ClassicRpgInput): Conversion => convertMw3(input, "classic-rpg");
