// Star systems of the fans, each with its planets, moons, belts and stations: systems players made up, and official systems in which players of the old Solaris7
// site set their armories. The list is a Dig Digest, fetched when a page of it is opened. What the old site said about official worlds was the publisher's text,
// so that is linked and never copied. The stars and bodies of official systems are facts that MegaMek's data cites to a published book (see NOTICE.md).

/** "lost": only the title and the line of an old list are left. */
export type FanSystemKind = "invented" | "official" | "lost";
export type FanBodyType = "planet" | "gas giant" | "moon" | "belt" | "station";

export interface FanPlanetArmory {
  readonly name: string;
  /** The owner's handle, or initials where a real name was given. */
  readonly by?: string;
  /** Its key in SOLARIS7_ARMORIES, where its designs were saved. */
  readonly key?: string;
}

type Facts = readonly (readonly [label: string, value: string])[];

export interface FanBody {
  readonly name: string;
  readonly type: FanBodyType;
  /** Counted from the star. */
  readonly position?: number;
  /** The planet it circles. */
  readonly of?: string;
  /** From a published book, not a fan's. */
  readonly official?: true;
  readonly facts?: Facts;
  readonly text?: readonly string[];
  readonly armories?: readonly FanPlanetArmory[];
}

export interface FanSystem {
  readonly id: string;
  readonly name: string;
  readonly kind: FanSystemKind;
  /** The nation or story it belongs to. */
  readonly setting: string;
  /** The handle of who made it up. */
  readonly maker: string;
  /** Light years from Terra: to spinward, to coreward. */
  readonly at?: readonly [x: number, y: number];
  /** Set where no page gives the place: what the pages do say of it. The spot on the map is then ours. */
  readonly guess?: string;
  /** The year its first world was settled. */
  readonly since?: number;
  readonly star?: string;
  readonly facts?: Facts;
  readonly text?: readonly string[];
  /** Whose words the text is in. */
  readonly words?: "theirs" | "ours";
  readonly bodies?: readonly FanBody[];
  /** The Internet Archive's copy of the page. */
  readonly read?: string;
}

export const FAN_PLANETS_DIGEST = "list/fan-planets";
export const FAN_SYSTEM_COUNT = 331;

/** A player's tables for making up a world of the Periphery, posted on Solaris7 by Coalition. */
export const PLANET_TABLES = "https://web.archive.org/web/20090103104627/http://www.solaris7.com/Fiction/FictionInfo.asp?ID=725";
