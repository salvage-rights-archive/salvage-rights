// The armories of the old Solaris7 site: the lists of designs players kept in their own armories. Links, lines, marks and the bay match, built from the
// light index (data/solaris7-armories.ts). The designs themselves are loaded by an armory's own page.
import { familyState, wiringState } from "../../data/fan-tro-wiring";
import type { Wiring, WiringState } from "../../data/fan-tro-wiring";
import { ARMORY_TYPES, SOLARIS7_ARMORIES } from "../../data/solaris7-armories";
import type { ArmoryRow, ArmoryType } from "../../data/solaris7-armories";
import { SOLARIS7_AUTHOR_BAYS } from "../../data/solaris7-bays";
import { SOLARIS7_BUILT, SOLARIS7_FIGHTERS, SOLARIS7_PROTOS, SOLARIS7_SUITS, SOLARIS7_UNITS, SOLARIS7_VEHICLES } from "../../data/solaris7-units";
import { SOLARIS7_SERVED } from "../../data/solaris7-mordel";
import { SOLARIS7_HOME } from "./archaeology";
import { wiringWords } from "./WiringMark";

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

/** How many of the list's designs are in each game, and how many more are built that the saved list does not have. */
export const armoryBuilt = (row: ArmoryRow) => SOLARIS7_BUILT[row[0]] ?? ([0, 0, 0] as const);
const GROUND = new Set([...SOLARIS7_SERVED.map((one) => one.row), ...SOLARIS7_UNITS, ...SOLARIS7_VEHICLES, ...SOLARIS7_SUITS, ...SOLARIS7_PROTOS].flatMap((row) => row[5]));
const AEROSPACE = new Set(SOLARIS7_FIGHTERS.flatMap((row) => row[5]));
/** The game or games an armory's designs are built in: fighters and ships in AeroTech, the rest in Classic. */
const builtIn = (key: string): string => (!AEROSPACE.has(key) ? "Classic" : GROUND.has(key) ? "Classic and AeroTech" : "AeroTech");
/** In a game only when every design of the list is. */
export const armoryWiring = (row: ArmoryRow): Wiring => {
  const [classic, alphaStrike] = armoryBuilt(row);
  return [
    { game: AEROSPACE.has(row[0]) && !GROUND.has(row[0]) ? "AeroTech" : "Classic", wired: classic >= armoryCount(row) },
    { game: "Alpha Strike", wired: alphaStrike >= armoryCount(row) },
  ];
};
/** Green when every design is in every game, yellow when some are, orange when none is. */
export const armoryState = (row: ArmoryRow): WiringState => (armoryBuilt(row).every((count) => count === 0) ? "none" : wiringState(armoryWiring(row)) === "all" ? "all" : "some");
export const armoriesState = (rows: readonly ArmoryRow[] = SOLARIS7_ARMORIES): WiringState => familyState(rows.map(armoryState));
/** "Classic: 12 of 45 designs. Alpha Strike: 11 of 45 designs." Fighters and ships are in AeroTech, so an armory with both says so. */
export const armoryWords = (row: ArmoryRow): string => {
  const total = `${String(armoryCount(row))} ${armoryCount(row) === 1 ? "design" : "designs"}`;
  const [classic, alphaStrike, unlisted] = armoryBuilt(row);
  if (armoryState(row) === "none") return wiringWords(armoryWiring(row));
  const more = unlisted === 0 ? "" : ` Also built: ${String(unlisted)} that the saved list does not have.`;
  return `${builtIn(row[0])}: ${String(classic)} of ${total}. Alpha Strike: ${String(alphaStrike)} of ${total}.${more}`;
};

/** "none built yet", "12 built", "all built": how many of a list are in our games. */
export const builtWords = (built: number, of: number): string => (built === 0 ? "none built yet" : built >= of ? (of === 1 ? "built" : "all built") : `${built.toLocaleString("en-US")} built`);

export const armoryMeta = (row: ArmoryRow): string => {
  const count = armoryCount(row);
  return `${String(count)} ${count === 1 ? "design" : "designs"}, ${builtWords(armoryBuilt(row)[0], count)} · ${armoryTypes(row).slice(0, 3).map(([type, n]) => `${type} ${String(n)}`).join(" · ")}`;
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
  return { armories: rows.length, built: rows.reduce((sum, row) => sum + armoryBuilt(row)[0], 0), designs: byType.reduce((sum, [, n]) => sum + n, 0), byType: [...byType].sort((a, b) => b[1] - a[1]) };
}

export const ARMORY_BLURB =
  "These are the lists of designs players kept in their own armories on the old site. Some are variants of official units. The 'Mechs, vehicles, fighters, ships, battle armor and ProtoMechs whose archived page or builder file tells the whole design, and weigh what they should, are built: an armory's page lists them.";

export const armoryTotalLine = (totals: ReturnType<typeof armoryTotals>): string =>
  `${String(totals.armories)} armories. ${totals.built.toLocaleString("en-US")} of their ${totals.designs.toLocaleString("en-US")} designs are built so far. All the designs by type: ${totals.byType.map(([type, n]) => `${type} ${n.toLocaleString("en-US")}`).join(", ")}.`;
