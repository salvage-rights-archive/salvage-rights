// The Gauss Bear's rules for making cards of the BattleTech Trading Card Game out of 'Mechs, last changed on 10 January 1999. The site is gone, so its text is kept
// word for word in the Dig Digests; its lists of finished cards are linked.
import { GAUSS_BEAR, GAUSS_BEAR_ID } from "./old-site-gear";
import type { SiteRules } from "./site-rules";

/** A paragraph, a small heading or a table of the page. */
export type CopiedBlock = { readonly p: string } | { readonly h: string } | { readonly head: readonly string[]; readonly rows: readonly (readonly string[])[] };
export interface CopiedRulesDigest {
  readonly sections: readonly { readonly title: string; readonly blocks: readonly CopiedBlock[] }[];
  /** What the short words of the author's card lists mean. */
  readonly key: readonly (readonly [short: string, meaning: string])[];
}

const saved = (page: string): string => `https://web.archive.org/web/2004/http://www.abo.fi/~jivars/bttcg/${page}.htm`;

export const GAUSS_BEAR_CARD_RULES: SiteRules = {
  id: GAUSS_BEAR_ID,
  rulePage: "gaussbear-cards",
  copy: "site/gauss-bear-cards",
  maker: GAUSS_BEAR,
  name: "'Mechs for the BattleTech card game",
  line: "How to turn a board game 'Mech into a card of the BattleTech Trading Card Game: speed, armor, attack and cost.",
  credit: "The Gauss Bear wrote these rules, last changed on 10 January 1999, by working out how Wizards of the Coast had made its cards. They are not official. The site is gone from the web, so here is its text, word for word, from the Wayback Machine's copy. The app does not make these cards. The author's own card lists are linked below.",
  pages: [
    ["Conversion rules", saved("convrule")],
    ["Cards: 3025 Inner Sphere 'Mechs", saved("3025tcg")],
    ["Cards: 3050 Inner Sphere 'Mechs", saved("3050tcg")],
    ["Cards: later Inner Sphere 'Mechs", saved("3060tcg")],
    ["Cards: Inner Sphere OmniMechs", saved("omnistcg")],
    ["Cards: Clan front-line OmniMechs", saved("clan1tcg")],
    ["Cards: Clan second-line 'Mechs", saved("clan2tcg")],
  ],
  rules: [],
};
