// The fluff of Pleiades Mechworks' designs and equipment, in the author's own words: the story text of the r/NormalBattletech posts
// by u/PleiadesMechworks, most of it in the author's first comment under each post. Used with the author's permission under
// CC BY-NC 4.0: credit and licence in NOTICE.md beside this file. Captured 2026-12-17 from a public Reddit archive.
//
// The words, spelling and figures are the posts'. Our only changes: the stat tables and play rules are left out (they are on the rows),
// each line of a post is a paragraph, the replies have a short heading of ours, and a note in square brackets marks the two places
// where a post's own sentence breaks off. `[words](address)` is a link and `*words*` is emphasis, as in the posts (ui/fan-tro/PostText.tsx).

export interface PleiadesReply {
  /** What the reader had asked or said, in our words. */
  readonly about: string;
  readonly text: readonly string[];
}

export interface PleiadesFluff {
  /** The Reddit post's id. */
  readonly post: string;
  readonly text: readonly string[];
  readonly designer?: readonly string[];
  /** The design quirks the post suggests. */
  readonly quirks?: readonly string[];
  readonly replies?: readonly PleiadesReply[];
}

export const pleiadesPostUrl = (post: string): string => `https://www.reddit.com/r/NormalBattletech/comments/${post}/`;

/** The posts' digest, fetched when the Pleiades card is opened: the posts by book name (pleiades-books.ts), and the stories the Equipment Grab Bag tells item by item, by equipment row id. */
export interface PleiadesDigest {
  readonly posts: Readonly<Record<string, PleiadesFluff>>;
  readonly items: Readonly<Record<string, readonly string[]>>;
}
export const PLEIADES_DIGEST = "site/pleiades";
