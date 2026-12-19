// Tiles under a name filter and a kind filter, for long lists. With a page size, only the first tiles are drawn and a button shows more,
// so four hundred tiles stay quick. Used by the found sites and by the armories of the old Solaris7 site.
import { useId, useMemo, useState } from "react";
import { Tiles } from "./ArchaeologyTiles";
import type { TileItem } from "./ArchaeologyTiles";

export interface BrowsableTile extends TileItem {
  /** What the name filter looks in (name and maker). */
  readonly search: string;
  /** The kinds the tile holds, for the kind filter. */
  readonly kinds: readonly string[];
}

interface Props {
  readonly tiles: readonly BrowsableTile[];
  readonly kinds: readonly string[];
  readonly labelledBy: string;
  readonly nameLabel: string;
  readonly kindLabel: string;
  /** The plural noun for the status line: "sites", "armories". */
  readonly noun: string;
  readonly pageSize?: number;
}

export default function TileBrowser({ tiles, kinds, labelledBy, nameLabel, kindLabel, noun, pageSize }: Props) {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("");
  const [limit, setLimit] = useState(pageSize ?? Number.POSITIVE_INFINITY);
  const nameId = useId();
  const kindId = useId();
  const shown = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter((word) => word !== "");
    return tiles.filter((tile) => (kind === "" || tile.kinds.includes(kind)) && words.every((word) => tile.search.includes(word)));
  }, [tiles, query, kind]);
  const drawn = shown.slice(0, limit);
  return (
    <>
      <div className="ft-leads__filters">
        <div className="bt-field">
          <label htmlFor={nameId}>{nameLabel}</label>
          <input
            id={nameId}
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setLimit(pageSize ?? Number.POSITIVE_INFINITY);
            }}
            autoComplete="off"
          />
        </div>
        <div className="bt-field">
          <label htmlFor={kindId}>{kindLabel}</label>
          <select
            id={kindId}
            value={kind}
            onChange={(event) => {
              setKind(event.target.value);
              setLimit(pageSize ?? Number.POSITIVE_INFINITY);
            }}
          >
            <option value="">All kinds</option>
            {kinds.map((one) => (
              <option key={one} value={one}>
                {`${one} (${String(tiles.filter((tile) => tile.kinds.includes(one)).length)} ${noun})`}
              </option>
            ))}
          </select>
        </div>
      </div>
      <p role="status" className="bt-hint">
        {`Showing ${String(shown.length)} of ${String(tiles.length)} ${noun}.`}
      </p>
      <Tiles labelledBy={labelledBy} items={drawn} />
      {drawn.length < shown.length && (
        <p>
          <button type="button" className="bt-button bt-button--secondary" onClick={() => setLimit((now) => now + (pageSize ?? 0))}>
            {`Show more (${String(shown.length - drawn.length)} left)`}
          </button>
        </p>
      )}
    </>
  );
}
