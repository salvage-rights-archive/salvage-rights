// Where the Archaeology-TRO pages live, and the lines its tiles show. Every link to the pages is built here.
import { ARCHAEOLOGY_SITES } from "../../data/archaeology-tro";
import { sampsonUnitsOf } from "./sampson-records";
import type { ArchaeologySite } from "../../data/archaeology-tro";
import { familyState, itemWiring, wiringState } from "../../data/fan-tro-wiring";
import type { FanGame, Wiring, WiringState } from "../../data/fan-tro-wiring";
import { SOLARIS7_BAYS } from "../../data/solaris7-bays";
import type { Solaris7BayRow, Solaris7Work } from "../../data/solaris7-bays";
import { ARCHAEOLOGY_EQUIPMENT } from "../../data/archaeology-tro";
import { ARCHAEOLOGY_LEADS, LEAD_KINDS } from "../../data/archaeology-leads";
import type { ArchaeologyLead, LeadKind } from "../../data/archaeology-leads";

export const FAN_TRO_HOME = "/battletech/fan-tros/home";
/** Every fan unit, whoever made it. */
export const FAN_UNITS_PAGE = "/battletech/fan-tros/units";
export const MORDEL_UNITS_PAGE = "/battletech/fan-tros/units/mordel";
export const GEAR_PAGE = "/battletech/fan-tros/gear";
/** What people carry and wear, from the role-playing side. */
export const PERSONNEL_PAGE = "/battletech/role-playing/gear";
export const RULES_PAGE = "/battletech/fan-tros/rules";
export const SCENARIOS_PAGE = "/battletech/fan-tros/scenarios";
export const PLANETS_PAGE = "/battletech/fan-tros/planets";
export const LIVE_FICTION_PAGE = "/battletech/fan-tros/fiction";
export const FANZINES_PAGE = "/battletech/fan-tros/fanzines";
export const SITES_PAGE = "/battletech/fan-tros/sites";
export const CREATORS_PAGE = "/battletech/fan-tros/creators";
export const FAN_SEARCH_PAGE = "/battletech/fan-tros/search";
export const unitHref = (id: string): string => `${FAN_UNITS_PAGE}/unit?id=${encodeURIComponent(id)}`;
export const gearHref = (id: string): string => `${GEAR_PAGE}/item?id=${encodeURIComponent(id)}`;
export const scenarioHref = (id: string): string => `${SCENARIOS_PAGE}/scenario?id=${encodeURIComponent(id)}`;
export const systemHref = (id: string): string => `${PLANETS_PAGE}/system?id=${encodeURIComponent(id)}`;
export const ruleHref = (id: string): string => `${RULES_PAGE}/rule?id=${encodeURIComponent(id)}`;
/** A magazine's page, or a story anthology's, which is under Fiction. */
export const fanzineHref = ({ id, anthology }: { readonly id: string; readonly anthology?: true }): string =>
  `${anthology === true ? `${LIVE_FICTION_PAGE}/anthology` : `${FANZINES_PAGE}/fanzine`}?id=${encodeURIComponent(id)}`;
export const creatorHref = (id: "pleiades" | "team"): string => `${CREATORS_PAGE}/creator?id=${id}`;
export const SOLARIS7_HOME = "/battletech/fan-tros/archaeology/solaris7";
export const siteHref = (id: string): string => `/battletech/fan-tros/archaeology/site?id=${encodeURIComponent(id)}`;
export const bayHref = (author: string): string => `${SOLARIS7_HOME}/bay?author=${encodeURIComponent(author)}`;

export const siteById = (id: string | null): ArchaeologySite | undefined => ARCHAEOLOGY_SITES.find((site) => site.id === id);
export const bayByAuthor = (author: string | null) => SOLARIS7_BAYS.find((bay) => bay.author === author);

export const SOLARIS7_WORK_COUNT = SOLARIS7_BAYS.reduce((total, bay) => total + bay.works, 0);

/** How many works of the bays are built, and how many there are to build (the stories left out). */
export const SOLARIS7_WORKS_BUILT = SOLARIS7_BAYS.reduce((total, bay) => total + bay.built, 0);
export const SOLARIS7_WORKS_TO_BUILD = SOLARIS7_BAYS.reduce((total, bay) => total + bay.works - (bay.stories ?? 0), 0);

/** "12 works, 3 built", "5 works, none built yet", "1 work, a story": how many works a bay holds and how many are built. */
export function worksWords({ works, built, stories = 0 }: Pick<Solaris7BayRow, "works" | "built" | "stories">): string {
  const total = `${String(works)} ${works === 1 ? "work" : "works"}`;
  if (stories === works) return `${total}, ${works === 1 ? "a story" : "all stories"}`;
  return `${total}, ${built === 0 ? "none built yet" : built === works - stories ? (works === 1 ? "built" : "all built") : `${String(built)} built`}`;
}

/** "12 works, 3 built · BattleMech 9 · Rules 2": how many works a bay holds, how many are built, and its three most common kinds. */
export function bayMeta({ works, built, stories = 0, kinds }: Solaris7BayRow): string {
  return `${worksWords({ works, built, stories })} · ${kinds.map(([kind, count]) => `${kind} ${String(count)}`).join(" · ")}`;
}

/** The letters on an author's emblem: the first letter of each part of the name (at most three), or the first two letters of a one-part name. */
export function initials(author: string): string {
  const parts = author.match(/[A-Z]?[a-z]+|[A-Z]+|\d+/g) ?? [author];
  const letters = parts.length > 1 ? parts.slice(0, 3).map((part) => part.charAt(0)) : [author.charAt(0), author.charAt(1)];
  return letters.join("").toUpperCase();
}

// What is wired into the games (data/fan-tro-wiring.ts says which games an entry applies to). A family (a site, a bay, the Solaris7 site) takes its state
// from everything in it. The ids come straight from the groups (expanding them would pull the catalog code into the Fan TROs page's chunk).
const ROW_UNITS: ReadonlyMap<string, readonly string[] | undefined> = new Map(
  ARCHAEOLOGY_EQUIPMENT.flatMap((group) => group.items.map((item) => [item.id, item.units ?? group.defaults.units] as const)),
);
export const rowWiring = (id: string): Wiring => itemWiring(id, ROW_UNITS.get(id));
/** The armor mappings name canon armor types that every game's builder offers: Reactive and Laser-Reflective. */
export const ARMOR_WIRING: Wiring = [
  { game: "Classic", wired: true },
  { game: "Alpha Strike", wired: true },
  { game: "AeroTech", wired: true },
];
/** A design: the game each of its units is of, and Alpha Strike when every one of them has a card. */
export function designWiring(id: string): Wiring {
  const units = sampsonUnitsOf(id);
  const games = [...new Set(units.map((unit) => unit.game))];
  return [
    ...(games.length === 0 ? [{ game: "Classic" as const, wired: false }] : games.map((game) => ({ game, wired: true }))),
    { game: "Alpha Strike", wired: units.length > 0 && units.every((unit) => unit.card !== undefined) },
  ];
}
/** A work: the games it is built into, of Classic and Alpha Strike at least. A story has none to be in. */
export const workWiring = (work: Solaris7Work): Wiring => {
  if (work.story === true) return [];
  const built = work.builtIn ?? [];
  return [...new Set<FanGame>(["Classic", "Alpha Strike", ...built])].map((game) => ({ game, wired: built.includes(game) }));
};
export const siteState = (site: ArchaeologySite): WiringState =>
  familyState([...site.itemIds.map(rowWiring), ...(site.armor ?? []).map(() => ARMOR_WIRING), ...(site.designIds ?? []).map(designWiring)].map(wiringState));

// The leads: fan sites found and archived but not built into any game (data/archaeology-leads.ts). Their mark comes from the same wiring code as the rest,
// so a lead turns yellow or green when a game is added to its `builtIn`.
export const leadById = (id: string | null): ArchaeologyLead | undefined => ARCHAEOLOGY_LEADS.find((lead) => lead.id === id);
export const leadWiring = (lead: ArchaeologyLead): Wiring => {
  const built = lead.builtIn ?? [];
  return [...new Set<FanGame>(["Classic", "Alpha Strike", ...built])].map((game) => ({ game, wired: built.includes(game) }));
};
export const leadState = (lead: ArchaeologyLead): WiringState => wiringState(leadWiring(lead));
/** The Dig Digest with the titles of a lead's works. */
export const leadDigest = (lead: ArchaeologyLead): string => `lead/${lead.id.replaceAll("_", "-")}`;
export const leadWorkCount = (lead: ArchaeologyLead): number => Object.values(lead.counts).reduce((sum, count) => sum + count, 0);
/** The kinds a lead holds, most numerous first. */
export const leadKinds = (lead: ArchaeologyLead): [LeadKind, number][] =>
  LEAD_KINDS.flatMap((kind): [LeadKind, number][] => (lead.counts[kind] === undefined ? [] : [[kind, lead.counts[kind]]])).sort((a, b) => b[1] - a[1]);

/** "Offline · 120 works · Units 80 · Rules 12", or the pages saved where the works are not yet counted by kind. */
export function leadMeta(lead: ArchaeologyLead): string {
  const works = leadWorkCount(lead);
  const where = lead.offline === true ? "Offline" : "Online";
  if (works === 0) return `${where} · no works counted`;
  const top = leadKinds(lead).slice(0, 3);
  return `${where} · ${String(works)} ${works === 1 ? "work" : "works"} · ${top.map(([kind, count]) => `${kind} ${String(count)}`).join(" · ")}`;
}

/** What all the leads hold: sites, works by kind, and the sites not yet counted by kind. */
export function leadTotals(leads: readonly ArchaeologyLead[]) {
  const byKind = new Map<LeadKind, number>();
  let uncounted = 0;
  for (const lead of leads) {
    if (leadWorkCount(lead) === 0) uncounted += 1;
    for (const [kind, count] of leadKinds(lead)) byKind.set(kind, (byKind.get(kind) ?? 0) + count);
  }
  const kinds = LEAD_KINDS.flatMap((kind): [LeadKind, number][] => (byKind.has(kind) ? [[kind, byKind.get(kind) ?? 0]] : [])).sort((a, b) => b[1] - a[1]);
  return { sites: leads.length, works: kinds.reduce((sum, [, count]) => sum + count, 0), kinds, uncounted };
}

export const totalLine = (totals: ReturnType<typeof leadTotals>): string =>
  `${String(totals.sites)} sites found. ${totals.works.toLocaleString("en-US")} works counted: ${totals.kinds.map(([kind, count]) => `${kind} ${count.toLocaleString("en-US")}`).join(", ")}.` +
  (totals.uncounted > 0 ? ` ${String(totals.uncounted)} more sites are saved but not yet counted by kind.` : "");
