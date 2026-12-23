// A home page: a title, one line, and picture tiles that each open a page. An optional search opens a list page with the words.
import { useId, useState } from "react";
import type { ReactNode } from "react";
import { Link, useNavigate } from "react-router";
import type { BackLink } from "./list-state";
import { About, Back, useStartAtTop } from "./PageTop";

export interface LauncherTile {
  readonly id: string;
  readonly to: string;
  readonly name: string;
  /** A count or a few words. */
  readonly note?: string;
  /** Shown cropped to 16:9. It is decoration: the name says what the tile is. */
  readonly picture?: string;
}

interface Props {
  readonly back?: BackLink;
  readonly title: string;
  readonly line: string;
  /** The game's picture, a thin band on a wide screen and left out on a phone. */
  readonly band?: string;
  readonly about?: ReactNode;
  readonly search?: { readonly label: string; readonly to: string };
  readonly tiles: readonly LauncherTile[];
}

function Picture({ src }: { src: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <img
      className="sr-launch__picture"
      src={src}
      alt=""
      width={800}
      height={450}
      onError={() => {
        setFailed(true);
      }}
    />
  );
}

function Search({ label, to }: { label: string; to: string }) {
  const id = useId();
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  return (
    <form
      className="sr-list__search"
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        void navigate(query.trim() === "" ? to : `${to}?q=${encodeURIComponent(query.trim())}`);
      }}
    >
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="search"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
        }}
      />
      <button type="submit" className="sr-button">
        Search
      </button>
    </form>
  );
}

export function LauncherPage({ back, title, line, band, about, search, tiles }: Props) {
  useStartAtTop();
  return (
    <div className="sr-page sr-launcher">
      {back !== undefined && <Back {...back} />}
      <h1>{title}</h1>
      {band !== undefined && <img className="sr-launcher__band" src={band} alt="" loading="lazy" />}
      <p className="sr-launcher__line">{line}</p>
      {search !== undefined && <Search {...search} />}
      <ul className="sr-launch" aria-label={title}>
        {tiles.map((tile) => (
          <li key={tile.id}>
            <Link className="sr-launch__tile" to={tile.to}>
              {tile.picture !== undefined && <Picture src={tile.picture} />}
              <span className="sr-launch__name">{tile.name}</span>{" "}
              {tile.note !== undefined && <span className="sr-launch__note">{tile.note}</span>}
            </Link>
          </li>
        ))}
      </ul>
      {about !== undefined && <About>{about}</About>}
    </div>
  );
}
