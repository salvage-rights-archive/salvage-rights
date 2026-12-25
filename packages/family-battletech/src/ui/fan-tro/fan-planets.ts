// The words of the Fan planets (data/fan-planets.ts), for the map, its list and the page of a system.
import { useDigest } from "@salvage-rights/shared";
import { FAN_PLANETS_DIGEST } from "../../data/fan-planets";
import type { FanBody, FanSystem } from "../../data/fan-planets";

const count = (n: number, one: string, many: string): string => `${String(n)} ${n === 1 ? one : many}`;
const armoriesOf = ({ bodies = [] }: FanSystem): number => bodies.reduce((sum, body) => sum + (body.armories ?? []).length, 0);

/** "Britannic Coalition · by Dyrewolfe · 2 bodies", "Official system · 1 body · 3 armories". */
export const systemMeta = (system: FanSystem): string => {
  const { kind, setting, maker, bodies = [] } = system;
  const held = bodies.length === 0 ? "" : count(bodies.length, "body", "bodies");
  if (kind === "official") return ["Official system", held, count(armoriesOf(system), "armory", "armories")].filter((part) => part !== "").join(" · ");
  const who = maker === setting ? "" : `by ${maker}`;
  return [setting, who, held, kind === "lost" ? "only the title is left" : ""].filter((part) => part !== "").join(" · ");
};

export const bodyType = ({ type, position, of }: FanBody): string => {
  const name = `${type.charAt(0).toUpperCase()}${type.slice(1)}`;
  if (of !== undefined) return `${name} of ${of}`;
  return position === undefined ? name : `${name}, number ${String(position)} from the star`;
};

/** From the star outward, as far as the places are known, each planet followed by what circles it. */
export function inOrder(bodies: readonly FanBody[]): FanBody[] {
  const names = new Set(bodies.map((body) => body.name));
  const circles = (body: FanBody): boolean => body.of !== undefined && names.has(body.of);
  const round = bodies.filter((body) => !circles(body)).sort((a, b) => (a.position ?? Infinity) - (b.position ?? Infinity) || 0);
  return round.flatMap((body) => [body, ...bodies.filter((one) => circles(one) && one.of === body.name)]);
}

export const useSystems = () => useDigest<readonly FanSystem[]>(FAN_PLANETS_DIGEST);
