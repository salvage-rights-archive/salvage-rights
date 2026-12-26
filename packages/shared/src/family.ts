import type { ComponentType, ReactNode } from "react";
import type { ImageCredit } from "./image-credits";

export type Measure = "hexes" | "inches" | "meters" | "kilometers";
export type Accent = "rust" | "patina" | "hazard" | "info";
export type Section = "workshop" | "play" | "archive";

export interface Era {
  id: string;
  name: string;
  startYear?: number;
  endYear?: number;
  subEras?: Era[];
}

export interface FamilyRoute {
  /** Relative, no leading slash, e.g. "workshop/unit". A game's shared (online) table page is named "shared-table"; the host reads that to
   * know whether the build has online play (see community/sharedTable.ts). */
  path: string;
  label: string;
  section: Section;
  /** The host provides the page's `<main>`; a family page must not render its own. Pages run inside a react-router
   * data router, so hooks such as `useBlocker` are available. */
  load: () => Promise<{ default: ComponentType }>;
}

export interface Artwork {
  src: string;
  alt: string;
  credit: string;
  permission: string;
}

export interface GameManifest {
  id: string;
  shortName: string;
  fullName: string;
  ready: boolean;
  /** The first route is the page the game's tile entry opens; a ready game needs at least one. */
  routes: FamilyRoute[];
  /** The game's own picture: shown on its home page and, while the game is not ready, on the family tile. */
  artwork?: Artwork;
  /** A small square picture, always shown beside the game's name, so it is a decorative image. */
  icon?: string;
}

export interface UnitTypeManifest {
  id: string;
  name: string;
  ready: boolean;
}

/** What a dispatch reports: a fix and why, something recovered from an archive, something new to use, or a word from the team. */
export type DispatchKind = "patched" | "found" | "added" | "news";

/** One line of a family's Dig Dispatches, the news list on its tile. Written by hand, newest first. */
export interface Dispatch {
  /** ISO date, YYYY-MM-DD. */
  date: string;
  kind: DispatchKind;
  title: string;
  /** What changed and why, or what was found and where. One or two sentences. */
  text: string;
}

export interface Credits {
  owner: string;
  license: string;
  notes: string[];
}

export interface FamilyManifest {
  /** Lower case letters, digits and hyphens. */
  id: string;
  name: string;
  blurb: string;
  accent: Accent;
  artwork?: Artwork;
  games: GameManifest[];
  unitTypes: UnitTypeManifest[];
  eras: Era[];
  measures: Measure[];
  /** Family-wide pages, mounted at /<family id>/<path>. Game routes mount at /<family id>/<game id>/<path>. */
  routes: FamilyRoute[];
  /** The path of the family route that is its front page. The landing page's tile then opens that page, which lists the games itself. */
  front?: string;
  /** Goes around every page of the family, and stays while a page loads: its own navigation and look. */
  frame?: ComponentType<{ children: ReactNode }>;
  credits: Credits;
  /** Every picture the family ships, with where it appears and how it was made; the Images page lists them. */
  images?: ImageCredit[];
  /** Keys of the family's store that never leave the device: a backup leaves them out and a restore never writes them. */
  privateKeys?: string[];
  /** Dig Dispatches: the family's latest news, newest first. The tile shows the most recent few. */
  dispatches?: Dispatch[];
}
