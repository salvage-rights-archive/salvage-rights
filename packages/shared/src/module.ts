// A game that is an app of its own. Its build carries a description file (`module.json`) that says what the wrapper needs to know, so the wrapper
// lists, places and backs up a game without holding any of its code. The build checks it (the host's vite/module-description.ts). docs/game-apps.md is the contract in words.
import type { Section } from "./family";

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
  storage: {
    /** The game's database is `salvage-rights:<name>`. */
    name: string;
    /** Keys that never leave the device: a backup leaves them out and a restore never writes them. */
    privateKeys: string[];
  };
}

const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
/** Is this a name a game's folder or database may have? */
export const isModuleId = (value: unknown): value is string => typeof value === "string" && ID.test(value);

/** Databases that are the wrapper's own: its settings, and the kept copies of the Dig Digests. */
export const OWN_STORES: readonly string[] = ["host", "digests"];
