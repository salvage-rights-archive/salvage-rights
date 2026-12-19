// The armories of the old Solaris7 site: the lists of designs players kept in their own armories. Links, lines, marks and the bay match, built from the
// light index (data/solaris7-armories.ts). The designs themselves are loaded by an armory's own page.
import { wiringState } from "../../data/fan-tro-wiring";
import type { Wiring, WiringState } from "../../data/fan-tro-wiring";
import { ARMORY_TYPES, SOLARIS7_ARMORIES } from "../../data/solaris7-armories";
import type { ArmoryRow, ArmoryType } from "../../data/solaris7-armories";
import { SOLARIS7_AUTHOR_BAYS } from "../../data/solaris7-bays";
import { SOLARIS7_HOME } from "./archaeology";

export const ARMORIES_HOME = `${SOLARIS7_HOME}/armories`;
export const armoryHref = (key: string): string => `${SOLARIS7_HOME}/armory?id=${encodeURIComponent(key)}`;
export const armoryByKey = (key: string | null): ArmoryRow | undefined => SOLARIS7_ARMORIES.find((row) => row[0] === key);

export const armoryName = (row: ArmoryRow): string => row[1];
export const armoryOwner = (row: ArmoryRow): string => row[2];
export const armoryUrl = (row: ArmoryRow): string => row[3];
/** The Wayback copy of the armory's page. */
export const armoryArchive = (row: ArmoryRow): string => `https://web.archive.org/web/${row[4]}/${row[3]}`;
export const armoryCount = (row: ArmoryRow): number => row[5].reduce((sum, count) => sum + count, 0);
/** The types an armory holds, most numerous first. */
export const armoryTypes = (row: ArmoryRow): [ArmoryType, number][] =>
  ARMORY_TYPES.flatMap((type, i): [ArmoryType, number][] => ((row[5][i] ?? 0) > 0 ? [[type, row[5][i] ?? 0]] : [])).sort((a, b) => b[1] - a[1]);

/** Nothing from an armory is in a game: the same two games every lead lists, both not yet. */
export const armoryWiring = (): Wiring => [
  { game: "Classic", wired: false },
  { game: "Alpha Strike", wired: false },
];
export const armoryState = (): WiringState => wiringState(armoryWiring());

export const armoryMeta = (row: ArmoryRow): string => {
  const count = armoryCount(row);
  return `${String(count)} ${count === 1 ? "design" : "designs"} · ${armoryTypes(row).slice(0, 3).map(([type, n]) => `${type} ${String(n)}`).join(" · ")}`;
};

/** Names compared ignoring case, spaces and punctuation. */
const plain = (text: string): string => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
const BAY_BY_NAME = new Map(SOLARIS7_AUTHOR_BAYS.map((bay) => [plain(bay.author), bay.author] as const));
/** The author bay of the armory's owner, only where the names are the same. */
export const armoryBay = (row: ArmoryRow): string | undefined => {
  const key = plain(armoryOwner(row));
  return key === "" ? undefined : BAY_BY_NAME.get(key);
};

export function armoryTotals(rows: readonly ArmoryRow[] = SOLARIS7_ARMORIES) {
  const byType = ARMORY_TYPES.map((type, i) => [type, rows.reduce((sum, row) => sum + (row[5][i] ?? 0), 0)] as const).filter(([, n]) => n > 0);
  return { armories: rows.length, designs: byType.reduce((sum, [, n]) => sum + n, 0), byType: [...byType].sort((a, b) => b[1] - a[1]) };
}

export const ARMORY_BLURB =
  "These are the lists of designs players kept in their own armories on the old site. Some are variants of official units. Nothing from them is built yet.";

export const armoryTotalLine = (totals: ReturnType<typeof armoryTotals>): string =>
  `${String(totals.armories)} armories. ${totals.designs.toLocaleString("en-US")} designs: ${totals.byType.map(([type, n]) => `${type} ${n.toLocaleString("en-US")}`).join(", ")}.`;
