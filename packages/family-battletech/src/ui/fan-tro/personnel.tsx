// Personnel gear: what a person carries or wears. The fan-made items are also on the Fan equipment page, and have one page for both; the items printed in
// magazines are only here. Their role-playing figures are the character builder's own (rpg/gear).
import { Link } from "react-router";
import { RPG_EDITIONS } from "../../rpg/convert";
import { itemStanding, standingWords } from "../../rpg/engine/canon";
import type { ItemDef } from "../../rpg/engine/module";
import { SHARED_GEAR } from "../../rpg/gear";
import { rpgBookHref } from "../rpg/routes";
import { citeText, priceText } from "../rpg/steps/common";
import { PERSONNEL_PAGE, gearHref } from "./archaeology";
import { Fields } from "./ArchaeologyEntries";
import type { BrowseRow } from "./BrowsePage";
import { kindOfGear } from "./gear-homes";

const personnelHref = (id: string): string => `${PERSONNEL_PAGE}/item?id=${encodeURIComponent(id)}`;
const PAGE_ITEM = /^s7-(\d+)$/;
/** An item of the character builder that has a page among the fan equipment. */
export const fanPageOf = (id: string): string | undefined => {
  const page = PAGE_ITEM.exec(id)?.[1];
  return page === undefined ? undefined : `solaris7-page-${page}`;
};
/** The role-playing figures of a piece of fan equipment. */
export const rolePlayingItem = (gearId: string): ItemDef | undefined => SHARED_GEAR.find((one) => fanPageOf(one.id) === gearId);
export const personnelItem = (id: string | null): ItemDef | undefined => SHARED_GEAR.find((one) => one.id === id);

const KIND_OF_CATEGORY = { weapon: "Personal weapons", armor: "Armor", gear: "Infantry gear" } as const;
const words = (key: string): string => {
  const text = key.replace(/-kg$/, "").replace(/-/g, " ");
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
};
const figure = (key: string, value: string | number): string => `${String(value)}${key.endsWith("-kg") ? " kg" : ""}`;
const weight = ({ stats }: ItemDef): string => (stats["weight-kg"] === undefined ? "Weight not printed" : figure("weight-kg", stats["weight-kg"]));

export const PERSONNEL_ROWS: readonly BrowseRow[] = SHARED_GEAR.map((item) => {
  const page = fanPageOf(item.id);
  const [source = item.cite.book] = item.fan === true ? ["Solaris7"] : [item.source?.book];
  return {
    id: item.id,
    name: item.name,
    kind: page === undefined ? KIND_OF_CATEGORY[item.category ?? "gear"] : kindOfGear(page),
    makers: [source],
    designers: [],
    figure: weight(item),
    by: source,
    meta: `${weight(item)} · ${source}`,
    to: page === undefined ? personnelHref(item.id) : gearHref(page),
    search: item.note ?? "",
    values: { standing: [item.fan === true ? "Fan-made" : "Printed in a magazine"] },
  };
}).sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true, ignorePunctuation: true }));

/** The figures an item has in the role-playing games, and the books that offer it. */
export function RolePlayingFigures({ item }: { item: ItemDef }) {
  const completed = item.completed ?? {};
  const missing = (item.unprinted ?? []).filter((key) => completed[key] === undefined);
  const books = RPG_EDITIONS.flatMap((book) => {
    const standing = itemStanding(item, book.id);
    return standing === undefined ? [] : [{ ...book, words: standingWords(standing) }];
  });
  return (
    <>
      <Fields
        fields={[
          ...Object.entries({ ...item.stats, ...completed }).map(([key, value]) => ({ label: words(key), value: figure(key, value) })),
          ...(item.cost === undefined ? [] : [{ label: "Price", value: priceText(item.cost, item.currency ?? "money").replace(/ Cb$/, " C-bills") }]),
          ...(missing.length === 0 ? [] : [{ label: "Not printed", value: missing.map((key) => words(key).toLowerCase()).join(", ") }]),
          { label: "Source", value: citeText(item.cite) },
        ]}
      />
      {item.note !== undefined && <p>{item.note}</p>}
      {item.slip !== undefined && <p className="bt-hint">{item.slip}</p>}
      {Object.keys(completed).length > 0 && <p className="bt-hint">Some figures were completed from the rules and outside references; they are not printed in the source.</p>}
      <p>
        {item.fan === true ? "The character builder of each book offers it once Fan-made gear is turned on: " : "In the character builder of: "}
        {books.map((book, i) => (
          <span key={book.id}>
            {i > 0 && ", "}
            <Link to={rpgBookHref(book.id)}>{book.short}</Link>
            {item.fan !== true && book.words !== "" && ` (${book.words})`}
          </span>
        ))}
        .
      </p>
    </>
  );
}
