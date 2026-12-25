// What the star map works out: the stars it shows, what a search finds on them and in which year, and the camera over it.
import type { FanBody, FanSystem } from "../../data/fan-planets";
import { MAP_ERAS } from "../../data/star-map";
import type { Realm, StarMapData } from "../../data/star-map";
import { systemMeta } from "./fan-planets";

/** Something in a system to find it by: a world, a moon, a station, an armory. */
export interface Point {
  readonly what: string;
  readonly name: string;
  readonly text: string;
}

export interface Star {
  readonly id: string;
  readonly name: string;
  readonly at?: readonly [x: number, y: number];
  /** Who held it, by the years of the map. */
  readonly held?: readonly string[];
  /** What the fans made of it, where they did. */
  readonly fan?: FanSystem;
  readonly points: readonly Point[];
}

export const KINDS = { fan: "With something made by fans", invented: "Made up by a fan", armories: "Official, with fan armories" } as const;
export type Kind = keyof typeof KINDS;
export const SIGHTS = { armory: "An armory", station: "A station or shipyard", capital: "A capital", moon: "A moon", belt: "An asteroid belt" } as const;
export type Sight = keyof typeof SIGHTS;

const slug = (name: string): string => name.toLowerCase().replaceAll("'", "").replaceAll(/[^a-z0-9]+/g, "-").replaceAll(/^-|-$/g, "");
const capital = (text: string): string => `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
const isCapital = ({ facts = [] }: FanBody): boolean => facts.some(([, value]) => /\bcapital\b/i.test(value));

function pointsOf({ bodies = [] }: FanSystem): Point[] {
  return bodies.flatMap((body) => [
    { what: capital(body.type), name: body.name, text: [body.name, body.type, ...(body.text ?? []), ...(body.facts ?? []).map(([, value]) => value)].join(" ").toLowerCase() },
    ...(body.armories ?? []).map(({ name, by = "" }) => ({ what: `Armory on ${body.name}`, name, text: `${name} ${by} armory`.toLowerCase() })),
  ]);
}

/** In the list: first what the fans made up, then where they built, then the rest. */
const place = ({ fan }: Star): number => (fan === undefined ? 2 : fan.kind === "official" ? 1 : 0);

/** Every star of the map, then the fans' systems that the map does not have. */
export function buildStars(map: StarMapData, systems: readonly FanSystem[]): Star[] {
  const fans = new Map(systems.map((system) => [system.id, system]));
  const used = new Set(fans.keys());
  const freeId = (name: string): string => {
    const base = slug(name);
    let id = base;
    for (let n = 2; used.has(id); n += 1) id = `${base}-${String(n)}`;
    used.add(id);
    return id;
  };
  const charted = map.systems.map(([name, x, y, held, fanId]): Star => {
    const fan = fanId === undefined ? undefined : fans.get(fanId);
    if (fanId !== undefined) fans.delete(fanId);
    return { id: fan?.id ?? freeId(name), name: fan?.name ?? name, at: [x, y], held: held.split(" "), ...(fan === undefined ? {} : { fan }), points: fan === undefined ? [] : pointsOf(fan) };
  });
  const own = [...fans.values()].map((fan): Star => ({ id: fan.id, name: fan.name, ...(fan.at === undefined ? {} : { at: fan.at }), fan, points: pointsOf(fan) }));
  return [...charted, ...own].sort((a, b) => place(a) - place(b) || a.name.localeCompare(b.name, "en"));
}

/** A year or an era typed among the words: "draconis 3025", "clan invasion". The rest is what to search for. */
export function readSearch(query: string): { readonly words: readonly string[]; readonly year?: number } {
  let text = query.toLowerCase().replaceAll("’", "'");
  let year: number | undefined;
  const phrases = MAP_ERAS.flatMap((era) => era.words.map((words) => ({ words, year: era.year }))).sort((a, b) => b.words.length - a.words.length);
  const named = phrases.find(({ words }) => text.includes(words));
  if (named !== undefined) {
    year = named.year;
    text = text.replace(named.words, " ");
  } else {
    const typed = /(?<!\S)(2[3-9]\d\d|3\d\d\d)(?!\S)/.exec(text);
    if (typed !== null) {
      year = Number(typed[0]);
      text = text.replace(typed[0], " ");
    }
  }
  return { words: text.split(/\s+/).filter((word) => word !== ""), ...(year === undefined ? {} : { year }) };
}

/** Which year of the map tells most about a year: the last one not after it, or the first there is. */
export const chartFor = (years: readonly string[], year: number): number => Math.max(0, years.findLastIndex((one) => Number(one) <= year));

/** "Terran Hegemony, Draconis Combine and Lyran Commonwealth"; nothing where nobody held it. */
export function holder(map: StarMapData, star: Star, chart: number): string {
  const code = star.held?.[chart] ?? "-";
  if (code === "-" || code === "?") return "";
  const names = code.split("/").map((one) => map.owners[one]?.[0] ?? one);
  return names.length === 1 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names.at(-1) ?? ""}`;
}

export interface Search {
  readonly words: readonly string[];
  /** The year asked for. Without one, no system is left out for its age. */
  readonly year?: number;
  /** The place in the map's years that colors the stars. */
  readonly chart: number;
  readonly kind?: Kind;
  readonly sight?: Sight;
}

export interface Found {
  readonly star: Star;
  /** What the words were found in, where that is not the star's own name. */
  readonly hits: readonly string[];
}

const ofKind = ({ fan }: Star, kind: Kind | undefined): boolean =>
  kind === undefined || (fan !== undefined && (kind === "fan" || (kind === "invented" ? fan.kind !== "official" : fan.kind === "official")));

function hasSight({ fan }: Star, sight: Sight | undefined): boolean {
  if (sight === undefined) return true;
  return (fan?.bodies ?? []).some((body) => (sight === "armory" ? (body.armories ?? []).length > 0 : sight === "capital" ? isCapital(body) : body.type === sight));
}

/** Whether there was anything to find there in that year. */
const wasThere = ({ held, fan }: Star, { year, chart }: Search): boolean =>
  year === undefined || ((held === undefined || held[chart] !== "-") && (fan?.since === undefined || fan.since <= year));

export function searchStars(map: StarMapData, stars: readonly Star[], search: Search): Found[] {
  const { words, chart, kind, sight } = search;
  const phrase = words.join(" ");
  const found = stars.flatMap((star) => {
    if (!ofKind(star, kind) || !hasSight(star, sight) || !wasThere(star, search)) return [];
    if (words.length === 0) return [{ star, hits: [], rank: 0 }];
    const name = star.name.toLowerCase();
    const held = holder(map, star, chart);
    const about = `${star.fan === undefined ? "" : `${star.fan.setting} ${star.fan.maker} ${(star.fan.text ?? []).join(" ")} ${(star.fan.facts ?? []).filter(([label]) => label !== "Held by").map(([, value]) => value).join(" ")}`} ${held}`.toLowerCase();
    const everything = [name, about, ...star.points.map((point) => point.text)].join(" ");
    if (!words.every((word) => everything.includes(word))) return [];
    if (words.every((word) => name.includes(word))) return [{ star, hits: [], rank: name === phrase ? 0 : name.startsWith(phrase) ? 1 : 2 }];
    const whole = star.points.filter((point) => words.every((word) => point.text.includes(word)));
    const some = whole.length > 0 ? whole : star.points.filter((point) => words.some((word) => !about.includes(word) && !name.includes(word) && point.text.includes(word)));
    const byName = some.some((point) => words.every((word) => point.name.toLowerCase().includes(word)));
    const hits = some.length > 0 ? some.map((point) => `${point.what}: ${point.name}`) : held !== "" && words.some((word) => held.toLowerCase().includes(word)) ? [`Held by the ${held}`.replace("the The ", "the ").replace(/the (Clan|ComStar)/, "$1")] : [];
    return [{ star, hits: [...new Set(hits)], rank: byName ? 3 : 4 }];
  });
  return found.sort((a, b) => a.rank - b.rank).map(({ star, hits }) => ({ star, hits }));
}

/** A star's second line in the list: what the search found there, or what the fans made of it, or who held it. */
export function starLine(map: StarMapData, { star, hits }: Found, chart: number): string {
  if (hits.length > 0) return `${hits.slice(0, 2).join(" · ")}${hits.length > 2 ? ` · and ${String(hits.length - 2)} more` : ""}`;
  if (star.fan !== undefined) return systemMeta(star.fan);
  const held = holder(map, star, chart);
  return held === "" ? (star.held?.[chart] === "?" ? "Holder not known" : "Held by nobody") : held;
}

/** What each color stands for. */
export const REALMS: Readonly<Record<Realm, string>> = {
  terra: "Terra: Hegemony, ComStar, Word of Blake, Republic",
  cc: "Capellan Confederation",
  dc: "Draconis Combine",
  fc: "Federated Commonwealth",
  fs: "Federated Suns",
  fwl: "Free Worlds League",
  lc: "Lyran Commonwealth or Alliance",
  frr: "Rasalhague: Republic, Dominion",
  periphery: "The Periphery",
  clans: "The Clans",
  small: "Small, independent, shared or disputed",
  nobody: "Nobody, or not known",
};
export function realmOf(map: StarMapData, { held }: Star, chart: number): Realm {
  const code = held?.[chart] ?? "-";
  return code.includes("/") ? "small" : (map.owners[code]?.[1] ?? "small");
}

// The camera: the point of the sky in the middle of the picture, and how many pixels a light year takes. Coreward is up.
export interface Camera {
  readonly x: number;
  readonly y: number;
  readonly scale: number;
}
export interface Size {
  readonly width: number;
  readonly height: number;
}
export interface Spot {
  readonly x: number;
  readonly y: number;
}
interface Box {
  readonly west: number;
  readonly east: number;
  readonly south: number;
  readonly north: number;
}

export const INNER_SPHERE: Box = { west: -625, east: 700, south: -535, north: 585 };
export const HOMEWORLDS: Box = { west: -160, east: 175, south: 1580, north: 1930 };
/** As far as the Deep Periphery. */
const SKY: Box = { west: -1900, east: 1960, south: -2030, north: 1940 };
const CLOSEST = 14;

export const within = (value: number, least: number, most: number): number => Math.min(Math.max(value, least), most);

/** The camera that shows a whole box, with a little room around it. */
export const cameraOver = ({ west, east, south, north }: Box, { width, height }: Size): Camera => ({
  x: (west + east) / 2,
  y: (south + north) / 2,
  scale: Math.min(width / (east - west), height / (north - south)) * 0.96,
});

/** Never farther out than the whole sky, never closer than two neighbors need, and always over some part of the sky. */
export const held = (camera: Camera, size: Size): Camera => ({
  x: within(camera.x, SKY.west, SKY.east),
  y: within(camera.y, SKY.south, SKY.north),
  scale: within(camera.scale, cameraOver(SKY, size).scale, CLOSEST),
});

export const onPicture = (camera: Camera, { width, height }: Size, [x, y]: readonly [number, number]): Spot => ({
  x: width / 2 + (x - camera.x) * camera.scale,
  y: height / 2 - (y - camera.y) * camera.scale,
});

/** The sky moves with the finger, or with the middle of two, and grows as they part. */
export function moveCamera(camera: Camera, size: Size, from: Spot, to: Spot, grow = 1): Camera {
  const scale = held({ ...camera, scale: camera.scale * grow }, size).scale;
  // The point of the sky that was under "from" is now under "to".
  const x = camera.x + (from.x - size.width / 2) / camera.scale;
  const y = camera.y - (from.y - size.height / 2) / camera.scale;
  return held({ x: x - (to.x - size.width / 2) / scale, y: y + (to.y - size.height / 2) / scale, scale }, size);
}

/** Where a star that was picked can be seen: the camera as it is, or closer and over the star. */
export function lookAt(camera: Camera, size: Size, at: readonly [number, number]): Camera {
  const { x, y } = onPicture(camera, size, at);
  const seen = x > 40 && y > 40 && x < size.width - 40 && y < size.height - 40;
  return seen && camera.scale >= 2 ? camera : held({ x: at[0], y: at[1], scale: Math.max(camera.scale, 3) }, size);
}

/** The star nearest to a spot of the picture, within reach. One the fans made something of is easier to hit. */
export function starAt(stars: readonly Star[], camera: Camera, size: Size, spot: Spot, reach: number): Star | undefined {
  let best: Star | undefined;
  let least = reach;
  for (const star of stars) {
    if (star.at === undefined) continue;
    const { x, y } = onPicture(camera, size, star.at);
    const distance = Math.hypot(x - spot.x, y - spot.y);
    const counted = star.fan === undefined ? distance : distance * 0.6;
    if (distance <= reach && counted < least) {
      best = star;
      least = counted;
    }
  }
  return best;
}
