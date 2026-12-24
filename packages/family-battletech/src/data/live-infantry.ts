// The infantry platoons that sites still online give only as printed sheets: built here with credit and a link, and none of their story kept.
import type { InfantryRecord } from "../rules/infantry/platoon";

export interface LiveInfantry {
  readonly id: string;
  readonly name: string;
  readonly model: string;
  readonly tons: number;
  /** The site's id among the recovered sites (data/archaeology-leads.ts). */
  readonly site: { readonly id: string; readonly maker: string };
  readonly page: string;
  readonly build: Pick<InfantryRecord, "year" | "motive" | "squads" | "perSquad" | "primary" | "secondary" | "armor">;
  /** Where we differ from its sheet. */
  readonly remark?: string;
}

export const LIVE_INFANTRY: readonly LiveInfantry[] = [
  {
    id: "comstar-122nd-militia",
    name: "122nd Militia",
    model: "Mechanized Platoon (Tracked)",
    tons: 28,
    site: { id: "comstar_home_blog", maker: "ComStar blog" },
    page: "https://comstar.home.blog/2022/03/23/the-fall-of-geneva/",
    build: {
      year: 3151, motive: "tracked", squads: 4, perSquad: 7,
      primary: "inf-rifle-federated-barrett-m42b-is", secondary: { weapon: "inf-machine-gun-support-is", perSquad: 2 },
      armor: "ballistic-plate-standard",
    },
    remark: "The sheet gives it 3 MP and a Battle Value of 153. Its armor is encumbering, which takes 1 MP off, so here it has 2 MP and 135. The year is that of the story.",
  },
];
