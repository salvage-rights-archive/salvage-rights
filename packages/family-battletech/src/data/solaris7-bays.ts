// The author bays of the dead Solaris7 site: a light index, one row for each bay. The works of a bay are a Dig Digest, fetched when the bay is opened
// (packages/shared/src/digests.ts). A test compares the index with the digests.
// Full page text is in archive/dead-sites/extracted/pages/solaris7/. The contest designs come from the two books the BattleTech Fanon Wiki kept.

import type { FanGame, WiringState } from "./fan-tro-wiring";
import type { Solaris7Command } from "./solaris7-commands";

export interface Solaris7Work {
  readonly id: string;
  readonly title: string;
  readonly kinds: readonly string[];
  readonly postedWhen: string;
  readonly summary: string;
  readonly contributors: readonly string[];
  readonly posts: number;
  readonly originalUrl: string;
  /** The Internet Archive's copy of the thread, where we link it. */
  readonly waybackUrl?: string;
  /** What we built from the work and put in the game, where we did, in words. */
  readonly built?: string;
  /** The games it is wired into, where we built it. */
  readonly builtIn?: readonly FanGame[];
  /** A story, background or talk: nothing in it to build, so it has no games. */
  readonly story?: true;
  /** The fan unit it is built as (its id in ui/fan-tro/fan-units.ts), where the same design was built from another source, such as its author's armory. */
  readonly builtAs?: string;
  /** Our saved copy: a file of archive/dead-sites/pages/solaris7, or a path from the repository's root where another site's scrape holds it. */
  readonly archiveFile?: string;
  /** The unit a thread is about, given where the same author posted another model of its chassis: the bay lists the two as one entry (ui/fan-tro/chassis-groups.ts). */
  readonly unit?: { readonly chassis: string; readonly model: string; readonly type: string; readonly mass: string };
  /** The heading the work stands under, in a bay that has headings. */
  readonly section?: string;
}

export interface Solaris7Bay {
  readonly author: string;
  /** What the bay is, where its works need an introduction. */
  readonly about?: string;
  /** The author's other sites and pages, where the bay links to them. */
  readonly links?: readonly { readonly label: string; readonly url: string }[];
  readonly works: readonly Solaris7Work[];
}

export const SOLARIS7_META = {
  title: "Solaris7",
  url: "http://solaris7.com/",
  status: "Dead site (HTTP 404; HTTP only; HTTPS certificate error; registration and mail dead)",
  checkedOn: "17 December 2026",
  archivedOn: "24 November 2026",
  note: "The old armory database is gone from the site, but the Internet Archive kept many of its pages: every armory we could save is on its owner's page here, and Lionel Industries is in LoneWolf's bay. The later forum survives in this archive. The root now returns HTTP 404, HTTPS has a certificate name mismatch, the registration page returns 404, and the mailing system is mostly dead; new accounts cannot be made.",
  rights: "No reuse permission was found; works remain their authors'.",
} as const;

/** A bay's digest. */
export interface Solaris7BayDigest {
  readonly bay: Solaris7Bay;
  /** The commands its author listed on the old site. */
  readonly commands: readonly Solaris7Command[];
}

/** A bay as the tiles show it. */
export interface Solaris7BayRow {
  readonly author: string;
  /** Its digest. */
  readonly digest: string;
  /** How many works it holds, and its three most common kinds. */
  readonly works: number;
  /** How many of them are built (in at least one game), and how many are stories with nothing to build. */
  readonly built: number;
  readonly stories?: number;
  readonly kinds: readonly (readonly [kind: string, count: number])[];
  readonly state: WiringState;
}

/** The bay of the contest designs whose authors nobody names. */
export const NUTS_AND_BOLTS = "Nuts and Bolts catalog";

/** Every bay: the authors', largest first, and the contest catalog's. */
export const SOLARIS7_BAYS: readonly Solaris7BayRow[] = [
  { author: "LoneWolf", digest: "bay/lonewolf", works: 105, built: 11, stories: 1, kinds: [["BattleMech", 59], ["Vehicle", 19], ["Rules", 12]], state: "some" },
  { author: "Snowjeepney", digest: "bay/snowjeepney", works: 37, built: 32, stories: 2, kinds: [["BattleMech", 35], ["Faction", 4], ["Alternate universe", 2]], state: "some" },
  { author: "Thunder", digest: "bay/thunder", works: 25, built: 3, stories: 2, kinds: [["BattleMech", 10], ["Fiction", 3], ["Rules", 3]], state: "some" },
  { author: "Prince", digest: "bay/prince", works: 22, built: 15, kinds: [["BattleMech", 16], ["Equipment", 4], ["Faction", 2]], state: "some" },
  { author: "Luxan", digest: "bay/luxan", works: 13, built: 5, kinds: [["BattleMech", 7], ["Vehicle", 4], ["Battle Armor / Infantry", 1]], state: "some" },
  { author: "Captain", digest: "bay/captain", works: 10, built: 0, stories: 1, kinds: [["BattleMech", 5], ["Rules", 3], ["Equipment", 2]], state: "none" },
  { author: "true grit", digest: "bay/true-grit", works: 10, built: 1, kinds: [["Contest", 10], ["BattleMech", 6], ["Aerospace / WarShip", 4]], state: "some" },
  { author: "icehellion", digest: "bay/icehellion", works: 8, built: 0, stories: 1, kinds: [["Contest", 3], ["Aerospace / WarShip", 2], ["BattleMech", 2]], state: "none" },
  { author: "Samak", digest: "bay/samak", works: 7, built: 0, kinds: [["Contest", 7], ["BattleMech", 6], ["Vehicle", 1]], state: "none" },
  { author: ".Dragon", digest: "bay/dragon", works: 6, built: 0, kinds: [["Contest", 6], ["Aerospace / WarShip", 5], ["BattleMech", 1]], state: "none" },
  { author: "Lonely Coyote", digest: "bay/lonely-coyote", works: 6, built: 5, kinds: [["BattleMech", 6], ["Contest", 6]], state: "some" },
  { author: "Dark-1-2", digest: "bay/dark-1-2", works: 5, built: 0, stories: 1, kinds: [["Campaign", 2], ["Fiction", 2], ["NPCs", 2]], state: "none" },
  { author: "Madlizardx", digest: "bay/madlizardx", works: 5, built: 1, kinds: [["BattleMech", 5], ["Contest", 4]], state: "some" },
  { author: "Nightstalker666", digest: "bay/nightstalker666", works: 5, built: 0, stories: 1, kinds: [["Equipment", 3], ["Rules", 2], ["Crossover", 1]], state: "none" },
  { author: "Questia", digest: "bay/questia", works: 5, built: 5, kinds: [["BattleMech", 5], ["Alternate universe", 1], ["Contest", 1]], state: "all" },
  { author: "Warhawk", digest: "bay/warhawk", works: 5, built: 0, kinds: [["BattleMech", 5], ["Contest", 5], ["Mercenary unit", 1]], state: "none" },
  { author: "cavalcanti", digest: "bay/cavalcanti", works: 4, built: 0, kinds: [["Contest", 4], ["Aerospace / WarShip", 2], ["BattleMech", 2]], state: "none" },
  { author: "Cypher Himura", digest: "bay/cypher-himura", works: 4, built: 0, kinds: [["BattleMech", 4], ["Contest", 4]], state: "none" },
  { author: "Knightmare", digest: "bay/knightmare", works: 4, built: 0, kinds: [["Contest", 4], ["Aerospace / WarShip", 2], ["BattleMech", 1]], state: "none" },
  { author: "Lycaon", digest: "bay/lycaon", works: 4, built: 3, kinds: [["BattleMech", 4], ["Contest", 3], ["Alternate universe", 1]], state: "some" },
  { author: "Fabrizo", digest: "bay/fabrizo", works: 3, built: 0, kinds: [["BattleMech", 2], ["Archive", 1], ["Contest", 1]], state: "none" },
  { author: "OdMagnus", digest: "bay/odmagnus", works: 3, built: 1, kinds: [["BattleMech", 3], ["Contest", 3]], state: "some" },
  { author: "Original_Lucho", digest: "bay/original-lucho", works: 3, built: 0, kinds: [["BattleMech", 3]], state: "none" },
  { author: "Gauntlet", digest: "bay/gauntlet", works: 2, built: 0, kinds: [["BattleMech", 2], ["Contest", 2]], state: "none" },
  { author: "Headhunter", digest: "bay/headhunter", works: 2, built: 0, kinds: [["BattleMech", 1], ["Fiction", 1], ["FrankenMech", 1]], state: "none" },
  { author: "Ironraven", digest: "bay/ironraven", works: 2, built: 2, kinds: [["BattleMech", 2], ["Contest", 2]], state: "all" },
  { author: "Lasergunner", digest: "bay/lasergunner", works: 2, built: 0, stories: 1, kinds: [["Equipment", 1], ["Fiction", 1], ["Lore", 1]], state: "none" },
  { author: "magermh", digest: "bay/magermh", works: 2, built: 0, kinds: [["Vehicle", 2]], state: "none" },
  { author: "MajorTom", digest: "bay/majortom", works: 2, built: 1, kinds: [["BattleMech", 2]], state: "some" },
  { author: "Prometheus Fire", digest: "bay/prometheus-fire", works: 2, built: 0, kinds: [["BattleMech", 2], ["Contest", 2]], state: "none" },
  { author: "warlock", digest: "bay/warlock", works: 2, built: 0, stories: 1, kinds: [["BattleMech", 1], ["Faction", 1], ["Humor", 1]], state: "none" },
  { author: "wolfcannon", digest: "bay/wolfcannon", works: 2, built: 0, kinds: [["BattleMech", 2], ["Archive", 1], ["Faction", 1]], state: "none" },
  { author: "Captain Wulfson", digest: "bay/captain-wulfson", works: 1, built: 0, kinds: [["Aerospace fighter", 1]], state: "none" },
  { author: "Cmdr_Kronos_Riker", digest: "bay/cmdr-kronos-riker", works: 1, built: 0, kinds: [["PDF", 1], ["Record sheets", 1]], state: "none" },
  { author: "Cowboy", digest: "bay/cowboy", works: 1, built: 0, kinds: [["BattleMech", 1], ["Campaign", 1]], state: "none" },
  { author: "Donteras", digest: "bay/donteras", works: 1, built: 0, kinds: [["BattleMech", 1], ["Rules", 1]], state: "none" },
  { author: "Ghost_Bear", digest: "bay/ghost-bear", works: 1, built: 0, kinds: [["BattleMech", 1], ["Contest", 1]], state: "none" },
  { author: "JadeWolf", digest: "bay/jadewolf", works: 1, built: 1, kinds: [["BattleMech", 1]], state: "all" },
  { author: "Mechwarrior Hajime Saito", digest: "bay/mechwarrior-hajime-saito", works: 1, built: 0, kinds: [["BattleMech", 1]], state: "none" },
  { author: "Rage Mage", digest: "bay/rage-mage", works: 1, built: 0, kinds: [["BattleMech", 1], ["Contest", 1]], state: "none" },
  { author: "Skyhigh", digest: "bay/skyhigh", works: 1, built: 1, kinds: [["BattleMech", 1]], state: "all" },
  { author: "Stolen Thunder", digest: "bay/stolen-thunder", works: 1, built: 0, kinds: [["BattleMech", 1], ["Contest", 1]], state: "none" },
  { author: "SturmKrahe", digest: "bay/sturmkrahe", works: 1, built: 1, kinds: [["BattleMech", 1], ["Guide", 1]], state: "all" },
  { author: "Super Pika", digest: "bay/super-pika", works: 1, built: 0, kinds: [["BattleMech", 1], ["Contest", 1]], state: "none" },
  { author: "Teufelhund", digest: "bay/teufelhund", works: 1, built: 0, stories: 1, kinds: [["Faction", 1], ["Worldbuilding", 1]], state: "story" },
  { author: "Tiedhog", digest: "bay/tiedhog", works: 1, built: 1, kinds: [["BattleMech", 1]], state: "all" },
  { author: "Tigershark", digest: "bay/tigershark", works: 1, built: 0, kinds: [["Aerospace / WarShip", 1], ["Archive", 1], ["BattleMech", 1]], state: "none" },
  { author: "Vejut", digest: "bay/vejut", works: 1, built: 0, kinds: [["BattleMech", 1], ["Contest", 1]], state: "none" },
  { author: "Yeden", digest: "bay/yeden", works: 1, built: 0, kinds: [["Battle Value", 1], ["Rules", 1]], state: "none" },
  { author: "Nuts and Bolts catalog", digest: "bay/nuts-and-bolts-catalog", works: 109, built: 0, kinds: [["Contest", 109], ["BattleMech", 99], ["Aerospace / WarShip", 5]], state: "none" },
];

/** A bay for each author. */
export const SOLARIS7_AUTHOR_BAYS: readonly Solaris7BayRow[] = SOLARIS7_BAYS.filter((bay) => bay.author !== NUTS_AND_BOLTS);
