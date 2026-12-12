// BattleTechnology issues 16 to 21 (1992-1994) and the two Special Editions (The Lost Issues, 1992; The Early Years, 1995): the hub that joins the slices of
// data/bt16-21/ to the shared lists, so each shared file carries one small hook. Type imports only besides the slices.
import type { EquipmentGroup } from "../rules/catalog";
import type { MagazineSpec } from "./battletechnology-designs";
import * as a from "./bt16-21/group-a";
import * as b from "./bt16-21/group-b";
import * as c from "./bt16-21/group-c";
import * as d from "./bt16-21/group-d";
import * as e from "./bt16-21/group-e";

/** The issues: id, the year of the copyright line (data/battletechnology-books.ts is the source of truth for the rulings), the in-universe year of the masthead, and the title the issue is cited under. */
export const BATTLETECHNOLOGY_NEW_ISSUES = [
  { id: "16", year: 1992, inUniverse: 3050, title: "BattleTechnology Issue 16" },
  { id: "17", year: 1992, inUniverse: 3051, title: "BattleTechnology Issue 17" },
  { id: "18", year: 1992, inUniverse: 3052, title: "BattleTechnology Issue 18" },
  { id: "19", year: 1992, inUniverse: 3052, title: "BattleTechnology Issue 19" },
  { id: "20", year: 1993, inUniverse: 3053, title: "BattleTechnology Issue 20" },
  { id: "21", year: 1994, inUniverse: 3054, title: "BattleTechnology Issue 21" },
  { id: "LI", year: 1992, inUniverse: 3027, title: "BattleTechnology: The Lost Issues" },
  { id: "EY", year: 1995, inUniverse: 3050, title: "BattleTechnology: The Early Years" },
] as const;

/** The book table's rows for the new issues (data/editions.ts spreads these in). The months are placeholders. */
export const BATTLETECHNOLOGY_NEW_BOOKS: Record<string, { printing: string; printed: string; approx: true }> = Object.fromEntries(
  BATTLETECHNOLOGY_NEW_ISSUES.map((issue) => [issue.title, { printing: `Pacific Rim Publishing, ${String(issue.year)}`, printed: `${String(issue.year)}-06`, approx: true as const }]),
);

export const BATTLETECHNOLOGY_NEW_DESIGNS: readonly MagazineSpec[] = [...a.DESIGNS, ...b.DESIGNS, ...c.DESIGNS, ...d.DESIGNS, ...e.DESIGNS];
export const BATTLETECHNOLOGY_NEW_ROWS: EquipmentGroup[] = [...a.ROWS, ...b.ROWS, ...c.ROWS, ...d.ROWS, ...e.ROWS];

/** The Sandmans' rescue pod (Early Years p. 65, 1995), listed by the Compendium of 1990 as well: the Sandmans are offered as canon by the last FASA-era book that builds a Land-Air 'Mech (owner ruling 2026-12-11). */
export const BATTLETECHNOLOGY_BACKDATED_ITEMS: readonly (readonly [id: string, page: number, book: string])[] = [["rescue-pod-is", 65, "BattleTechnology: The Early Years"]];

const titleOf = (issue: string): string => BATTLETECHNOLOGY_NEW_ISSUES.find((one) => one.id === issue)?.title ?? `BattleTechnology Issue ${issue}`;

/** The ids of the new rows a 'Mech mounts (a book without vehicle rules lists only these). */
const MECH_ROW_IDS = new Set(BATTLETECHNOLOGY_NEW_ROWS.flatMap((group) => group.items.filter((item) => (item.units ?? group.defaults.units)?.includes("mech") === true).map((item) => item.id)));

/** The new rows a book printed in `printedYear` lists: those of an issue of that year or before, as `equipment.plus` entries. A book with no vehicle rules (`mechOnly`) lists only the 'Mech rows. */
export const battletechnologyNewItemsFor = (printedYear: number, mechOnly = false): [id: string, page: number, book: string][] =>
  [...a.ITEMS, ...b.ITEMS, ...c.ITEMS, ...d.ITEMS, ...e.ITEMS]
    .filter(([id, , , year]) => year <= printedYear && (!mechOnly || MECH_ROW_IDS.has(id)))
    .map(([id, page, issue]) => [id, page, titleOf(issue)]);
