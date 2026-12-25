// The star map behind the Fan planets page: where each system lies and who held it in sixteen years. Up to 3062 that is from the data files of the Inner Sphere
// Cartography Society, and after it from MegaMek's data (credit and links on the page and in NOTICE.md). A timeline of a fan's own can add years of its own. The list is a Dig Digest, fetched when the page is opened.

/** The colors of the map: the big realms, then one each for the Periphery, the Clans and the worlds that are small, shared or fought over. */
export type Realm = "terra" | "cc" | "dc" | "fc" | "fs" | "fwl" | "lc" | "frr" | "periphery" | "clans" | "small" | "nobody";

/** One system: its name, its place in light years from Terra (to spinward, to coreward), who held it in each year of the map, and its id in the Fan planets list. */
export type MapSystem = readonly [name: string, x: number, y: number, held: string, fan?: string];

export interface StarMapData {
  readonly years: readonly string[];
  /** The holders by their code, each with its name and the color it has on the map. "-" is nobody, "?" is not known. A system held by several has their codes with a slash between them. */
  readonly owners: Readonly<Record<string, readonly [name: string, realm: Realm]>>;
  /** Where a fan's nation might lie: our guess, drawn as a circle. */
  readonly areas: readonly (readonly [name: string, x: number, y: number, radius: number])[];
  readonly systems: readonly MapSystem[];
}

export const STAR_MAP_DIGEST = "list/star-map";
export const ISCS_SITE = "https://iscs.teamspam.net/";
export const MEGAMEK_DATA = "https://github.com/MegaMek/mm-data";
/** The choice of a date after the last one of the map, for the timelines that fans carry on. */
export const BEYOND = 9999;

/** The years of the map, each with its era, and the words that ask for it in the search box. */
export const MAP_ERAS: readonly { readonly year: number; readonly era: string; readonly words: readonly string[] }[] = [
  { year: 2575, era: "Star League, founding", words: ["founding of the star league"] },
  { year: 2750, era: "Star League, at its height", words: ["star league"] },
  { year: 3025, era: "Succession Wars", words: ["succession wars", "third succession war"] },
  { year: 3030, era: "After the Fourth Succession War", words: ["fourth succession war"] },
  { year: 3040, era: "After the War of 3039", words: ["war of 3039"] },
  { year: 3052, era: "Clan Invasion", words: ["clan invasion"] },
  { year: 3057, era: "After the Clan Invasion", words: ["after the clan invasion"] },
  { year: 3062, era: "FedCom Civil War, at its start", words: ["fedcom civil war", "civil war"] },
  { year: 3067, era: "After the FedCom Civil War", words: ["after the civil war", "after the fedcom civil war"] },
  { year: 3075, era: "Jihad", words: ["jihad"] },
  { year: 3085, era: "Early Republic", words: ["early republic"] },
  { year: 3100, era: "Republic, end of the early years", words: ["end of the early republic"] },
  { year: 3130, era: "Late Republic, before the Blackout", words: ["late republic", "before the blackout"] },
  { year: 3135, era: "Dark Age", words: ["dark age"] },
  { year: 3145, era: "Late Dark Age", words: ["late dark age"] },
  { year: 3152, era: "ilClan", words: ["ilclan"] },
];
