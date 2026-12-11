// Alpha Strike Force Pack contents: the cards of each pack as printed, and the formation its name gives. Figures, names and our own findings
// only; no card art or text is kept. Each card was read from the image of the card itself, and a figure that could not be read is left out
// with a finding (none so far). The Inner Sphere and Clan lists are in as-packs-is.ts and as-packs-clan.ts; rules/as-pack.ts turns a pack
// into units and a force.
import { AS_PACKS_CLAN } from "./as-packs-clan";
import { AS_PACKS_IS } from "./as-packs-is";
import { AS_PACKS_MORE } from "./as-packs-more";

export const AS_PACK_PUBLISHER = "Catalyst Game Labs";

/** One card as printed. `dmg` is Short, Medium, Long as the card prints them (`0*` is minimal damage); `move` is the MV line. */
export interface AsPackCard {
  chassis: string;
  model: string;
  type: string;
  size: number;
  tmm: number;
  move: string;
  role: string;
  dmg: [s: string, m: string, l: string];
  ov: number;
  armor: number;
  structure: number;
  /** The SPECIAL line as printed; empty when the box is empty or holds a dash. */
  specials: string;
  pv: number;
  /** Only aerospace cards print one. */
  threshold?: number;
}

export interface AsPack {
  id: string;
  /** The name as we show it. */
  name: string;
  /** The product's name as its card set is labelled. */
  product: string;
  side: "is" | "clan";
  /** An `AS_ORGANISATIONS` id. */
  org: string;
  /** The `AS_FORMATIONS` id of the formation the pack's name gives; absent where the name gives none. */
  formation?: string;
  /** What we found reading the cards: odd printings, and why the units do not meet the formation where they do not. */
  findings: string[];
  cards: AsPackCard[];
}

/** Every pack we have, the Inner Sphere lances first and then the Clan Stars. */
export const AS_PACKS: AsPack[] = [...AS_PACKS_IS, ...AS_PACKS_CLAN, ...AS_PACKS_MORE];
