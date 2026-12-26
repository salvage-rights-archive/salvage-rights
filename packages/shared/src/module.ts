// A game that is an app of its own. Its build carries a description file (`module.json`) that says what the wrapper needs to know, so the wrapper
// lists, places and backs up a game without holding any of its code. The build checks it (the host's vite/module-description.ts). docs/game-apps.md is the contract in words.

/** The part of a game a page belongs to. */
export type Section = "workshop" | "play" | "archive";

/** What a dispatch reports: a fix and why, something recovered from an archive, something new to use, or a word from the team. */
export type DispatchKind = "patched" | "found" | "added" | "news";

/** One line of a game's Dig Dispatches, the news list on its tile. */
export interface Dispatch {
  /** ISO date, YYYY-MM-DD. */
  date: string;
  kind: DispatchKind;
  title: string;
  text: string;
}

export interface ModuleDescription {
  format: 1;
  /** The game's folder on the site. Lower case letters, digits and hyphens. */
  id: string;
  name: string;
  blurb: string;
  version: string;
  /** The absolute path the game was built for: the site's base path, the id and a slash. */
  base: string;
  /** What a player downloads to use the game offline, in bytes. */
  bytes: number;
  /** SPDX expression, or "LicenseRef-…" for terms of its own. */
  license: string;
  /** The game's tile picture, relative to its folder. */
  picture?: { src: string; alt: string; credit: string };
  /** The pages worth a link from the wrapper, relative to the game's folder. */
  pages: { path: string; label: string; section: Section }[];
  /** The game's own page about itself, relative to its folder: credits, licenses and whom to write to. */
  about?: string;
  /** Addresses from the root of the site that moved into the game's folder. The wrapper sends each one on. */
  oldPages?: { from: string; to: string }[];
  /** The game's latest news, newest first. Its tile shows it. */
  dispatches?: Dispatch[];
  storage: {
    /** The game's database is `salvage-rights:<name>`. */
    name: string;
    /** Keys that never leave the device: a backup leaves them out and a restore never writes them. */
    privateKeys: string[];
    /** Further databases, `salvage-rights:<name>`, that hold only downloads. They go when the game is removed, and no backup holds them. */
    downloads?: string[];
    /** How the game's own `localStorage` and `sessionStorage` keys start. They go when a player removes the game with its saved work. */
    localKeys?: string[];
  };
}

/** A game as this build places it beside the wrapper. */
export interface PlacedGame extends ModuleDescription {
  /** The wrapper's own copy of the tile picture, from the site's base path, so that the tile shows offline and before the game is added. */
  pictureFile?: string;
  /** The game was part of the wrapper before it got an app of its own, so devices that kept the wrapper get it added once. */
  wasBuiltIn?: true;
}

const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
/** Is this a name a game's folder or database may have? */
export const isModuleId = (value: unknown): value is string => typeof value === "string" && ID.test(value);

/** Databases that are the wrapper's own: its settings. */
export const OWN_STORES: readonly string[] = ["host"];
