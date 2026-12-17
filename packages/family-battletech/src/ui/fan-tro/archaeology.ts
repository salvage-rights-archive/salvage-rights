// Where the Archaeology-TRO pages live, and the lines its tiles show. Every link to the pages is built here.
import { ARCHAEOLOGY_SITES } from "../../data/archaeology-tro";
import type { ArchaeologySite } from "../../data/archaeology-tro";
import { SOLARIS7_BAYS } from "../../data/solaris7-bays";
import type { Solaris7Work } from "../../data/solaris7-bays";

export const FAN_TRO_HOME = "/battletech/fan-tros/home";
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
