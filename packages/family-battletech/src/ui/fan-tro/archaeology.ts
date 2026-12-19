// Where the Archaeology-TRO pages live, and the lines its tiles show. Every link to the pages is built here.
import { ARCHAEOLOGY_SITES } from "../../data/archaeology-tro";
import type { SampsonDesign } from "../../data/archaeology-sampson";
import { sampsonUnitsOf } from "./sampson-records";
import type { ArchaeologySite } from "../../data/archaeology-tro";
import { familyState, itemWiring, wiringState } from "../../data/fan-tro-wiring";
import type { FanGame, Wiring, WiringState } from "../../data/fan-tro-wiring";
import { SOLARIS7_BAYS } from "../../data/solaris7-bays";
import type { Solaris7Bay, Solaris7Work } from "../../data/solaris7-bays";
import { ARCHAEOLOGY_EQUIPMENT } from "../../data/archaeology-tro";
import { ARCHAEOLOGY_LEADS, LEAD_KINDS } from "../../data/archaeology-leads";
import type { ArchaeologyLead, LeadKind } from "../../data/archaeology-leads";

export const FAN_TRO_HOME = "/battletech/fan-tros/home";
/** Every fan unit on one page, whoever made it. */
export const FAN_UNITS_PAGE = "/battletech/fan-tros/units";
export const SOLARIS7_HOME = "/battletech/fan-tros/archaeology/solaris7";
export const siteHref = (id: string): string => `/battletech/fan-tros/archaeology/site?id=${encodeURIComponent(id)}`;
export const bayHref = (author: string): string => `${SOLARIS7_HOME}/bay?author=${encodeURIComponent(author)}`;

export const siteById = (id: string | null): ArchaeologySite | undefined => ARCHAEOLOGY_SITES.find((site) => site.id === id);
export const bayByAuthor = (author: string | null) => SOLARIS7_BAYS.find((bay) => bay.author === author);

export const SOLARIS7_WORK_COUNT = SOLARIS7_BAYS.reduce((total, bay) => total + bay.works.length, 0);

/** "12 works · BattleMech 9 · Rules 2": how many works a bay holds and its three most common kinds. */
export function bayMeta(works: readonly Solaris7Work[]): string {
  const counts = new Map<string, number>();
  for (const work of works) {
    for (const kind of work.kinds) {
      counts.set(kind, (counts.get(kind) ?? 0) + 1);
    }
  }
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 3);
  return `${String(works.length)} ${works.length === 1 ? "work" : "works"} · ${top.map(([kind, count]) => `${kind} ${String(count)}`).join(" · ")}`;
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
export function designWiring(design: SampsonDesign): Wiring {
  const units = sampsonUnitsOf(design.id);
  const games = [...new Set(units.map((unit) => unit.game))];
  return [
    ...(games.length === 0 ? [{ game: "Classic" as const, wired: false }] : games.map((game) => ({ game, wired: true }))),
    { game: "Alpha Strike", wired: units.length > 0 && units.every((unit) => unit.card !== undefined) },
  ];
}
export const workWiring = (work: Solaris7Work): Wiring => {
  const built = work.builtIn ?? [];
  return [...new Set<FanGame>(["Classic", "Alpha Strike", ...built])].map((game) => ({ game, wired: built.includes(game) }));
};
export const bayState = (bay: Solaris7Bay): WiringState => familyState(bay.works.map((work) => wiringState(workWiring(work))));
export const siteState = (site: ArchaeologySite): WiringState =>
  familyState([...site.itemIds.map(rowWiring), ...(site.armor ?? []).map(() => ARMOR_WIRING), ...(site.designs ?? []).map(designWiring)].map(wiringState));
export const solaris7State = (): WiringState => familyState(SOLARIS7_BAYS.map(bayState));

// The leads: fan sites found and archived but not built into any game (data/archaeology-leads.ts). Their mark comes from the same wiring code as the rest,
// so a lead turns yellow or green when a game is added to its `builtIn`.
export const leadById = (id: string | null): ArchaeologyLead | undefined => ARCHAEOLOGY_LEADS.find((lead) => lead.id === id);
export const leadWiring = (lead: ArchaeologyLead): Wiring => {
  const built = lead.builtIn ?? [];
  return [...new Set<FanGame>(["Classic", "Alpha Strike", ...built])].map((game) => ({ game, wired: built.includes(game) }));
};
export const leadState = (lead: ArchaeologyLead): WiringState => wiringState(leadWiring(lead));
export const leadWorkCount = (lead: ArchaeologyLead): number => Object.values(lead.counts).reduce((sum, count) => sum + count, 0);
/** The kinds a lead holds, most numerous first. */
export const leadKinds = (lead: ArchaeologyLead): [LeadKind, number][] =>
  LEAD_KINDS.flatMap((kind): [LeadKind, number][] => (lead.counts[kind] === undefined ? [] : [[kind, lead.counts[kind]]])).sort((a, b) => b[1] - a[1]);

/** "Offline · 120 works · Units 80 · Rules 12", or the pages saved where the works are not yet counted by kind. */
export function leadMeta(lead: ArchaeologyLead): string {
  const works = leadWorkCount(lead);
  const where = lead.offline === true ? "Offline" : "Online";
  if (works === 0) return `${where} · ${String(lead.pages ?? 0)} pages saved, not sorted yet`;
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
