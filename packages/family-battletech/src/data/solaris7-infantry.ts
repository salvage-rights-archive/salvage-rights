// The infantry platoons posted in the threads of the Solaris7 forum: the row the lists show, and what each is made of, read by hand from its thread.
import type { Solaris7UnitRow } from "./solaris7-units";
import type { InfantryRecord } from "../rules/infantry/platoon";

export interface Solaris7Infantry {
  readonly row: Solaris7UnitRow;
  /** The day it was posted. */
  readonly posted: string;
  readonly url: string;
  readonly build: Pick<InfantryRecord, "motive" | "squads" | "perSquad" | "primary" | "secondary" | "armor"> & Partial<Pick<InfantryRecord, "year" | "techBase" | "sneakSystems" | "specializations" | "beast">>;
  /** What its thread leaves out, and where we differ from it. */
  readonly remarks: readonly string[];
}

export const SOLARIS7_INFANTRY: readonly Solaris7Infantry[] = [
  {
    row: ["solaris7-bay-infantry-hipposaur", "Amphibious Hipposaur Infantry", "", 37, "Luxan", [], 0],
    posted: "2017-11-15",
    url: "http://solaris7.com/thread/amphibious-hipposaur-infantry/",
    build: {
      motive: "beast", beast: "hipposaur", squads: 1, perSquad: 4, year: 3084, techBase: "inner-sphere",
      primary: "inf-laser-rifle-blazer-is", secondary: { weapon: "inf-support-pulse-laser-is", perSquad: 3 },
      armor: "sneak-1", sneakSystems: ["camo"],
    },
    remarks: ["The post prints a Battle Value of 47, a weight of 37 tons and a price of 2,380,848 C-bills; by our rules they are 41, 36.5 and 1,063,042."],
  },
];
