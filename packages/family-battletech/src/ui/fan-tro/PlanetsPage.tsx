// Planets of the fans, on a star map with a list beside it. Both are searched by system, world, point of interest, holder, and year or era. What was asked for
// is in the address, so Back returns to the same star. Whose made-up systems show is the reader's own choice, kept in the browser.
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Back, DigestStatus, clampPage, useAddressSearch, useDigest } from "@salvage-rights/shared";
import { Link, useLocation, useNavigationType } from "react-router";
import { PLANET_TABLES } from "../../data/fan-planets";
import type { FanSystem } from "../../data/fan-planets";
import { BEYOND, ISCS_SITE, MAP_ERAS, MEGAMEK_DATA, STAR_MAP_DIGEST } from "../../data/star-map";
import type { StarMapData } from "../../data/star-map";
import { FAN_TRO_HOME, systemHref } from "./archaeology";
import { bodyType, inOrder, systemMeta, useSystems } from "./fan-planets";
import MakersDialog from "./MakersDialog";
import type { Maker } from "./MakersDialog";
import { setMapMakers, useMapMakers } from "./map-makers";
import { KINDS, SIGHTS, buildStars, chartFor, holder, readSearch, searchStars, starLine } from "./star-map";
import type { Found, Kind, Sight, Star } from "./star-map";
import StarMap from "./StarMap";
import "../classic.scss";
import "./fan-tro.scss";

/** What a link to an entry carries, so that its way back is this map as the reader left it (EntryPage). */
interface FromList {
  readonly from: string;
  readonly label: string;
}

const TITLE = "Fan planets";
const WIDE = "(min-width: 60rem)";
const watchWidth = (changed: () => void) => {
  const width = typeof window.matchMedia === "function" ? window.matchMedia(WIDE) : undefined;
  width?.addEventListener("change", changed);
  return () => {
    width?.removeEventListener("change", changed);
  };
};
/** Fewer rows where the list stands under the map. */
const rowsPerPage = (): number => (typeof window.matchMedia !== "function" || window.matchMedia(WIDE).matches ? 8 : 5);
const NONE: readonly Found[] = [];
const isKey = <K extends string>(names: Readonly<Record<K, string>>, value: string | null): value is K => value !== null && Object.hasOwn(names, value);
const isCustom = ({ fan }: Star): boolean => fan !== undefined && fan.kind !== "official";

function makersOf(systems: readonly FanSystem[]): Maker[] {
  const makers = new Map<string, { systems: number; settings: Set<string> }>();
  for (const { kind, maker, setting } of systems) {
    if (kind === "official") continue;
    const one = makers.get(maker) ?? { systems: 0, settings: new Set<string>() };
    makers.set(maker, { systems: one.systems + 1, settings: one.settings.add(setting) });
  }
  return [...makers].map(([name, one]) => ({ name, systems: one.systems, settings: [...one.settings] })).sort((a, b) => a.name.localeCompare(b.name, "en"));
}

function Card({ map, star, chart, from }: { map: StarMapData; star: Star; chart: number; from: FromList }) {
  const { fan, name } = star;
  const held = holder(map, star, chart);
  const bodies = inOrder(fan?.bodies ?? []);
  return (
    <>
      <h2>{name}</h2>
      {fan !== undefined && <p className="ft-entry__meta">{systemMeta(fan)}</p>}
      {star.held !== undefined && <p>{`In ${map.years[chart] ?? ""}: ${held === "" ? "held by nobody, or not known" : held}.`}</p>}
      {fan === undefined && <p>Nothing here from the fans so far.</p>}
      {fan?.guess !== undefined && <p>{`${fan.guess} The exact spot is our guess.`}</p>}
      {star.at === undefined && <p>Nobody wrote down where it is, so it is not on the map.</p>}
      {bodies.length > 0 && (
        <ul className="ft-map__bodies">
          {bodies.slice(0, 6).map((body, i) => (
            <li key={`${body.name} ${String(i)}`}>
              <strong>{body.name}</strong>
              {` · ${bodyType(body)}${(body.armories ?? []).length === 0 ? "" : ` · ${String((body.armories ?? []).length)} ${(body.armories ?? []).length === 1 ? "armory" : "armories"}`}`}
            </li>
          ))}
          {bodies.length > 6 && <li>{`And ${String(bodies.length - 6)} more.`}</li>}
        </ul>
      )}
      {fan !== undefined && (
        <Link className="bt-button" to={systemHref(fan.id)} state={from}>
          {`Open ${name}`}
        </Link>
      )}
    </>
  );
}

function Atlas({ map, systems }: { map: StarMapData; systems: readonly FanSystem[] }) {
  const id = useId();
  const mapBox = useRef<HTMLDivElement>(null);
  const { pathname, search: address } = useLocation();
  const { params, text, set } = useAddressSearch();
  const { custom, hidden } = useMapMakers();
  const [choosing, setChoosing] = useState(false);
  const size = useSyncExternalStore(watchWidth, rowsPerPage);

  const all = useMemo(() => buildStars(map, systems), [map, systems]);
  const makers = useMemo(() => makersOf(systems), [systems]);
  const stars = useMemo(() => all.filter((star) => !isCustom(star) || (custom && !hidden.includes(star.fan?.maker ?? ""))), [all, custom, hidden]);

  const query = params.get("q") ?? "";
  const typed = useMemo(() => readSearch(query), [query]);
  const listed = [...MAP_ERAS.map((era) => era.year), BEYOND].find((one) => String(one) === params.get("y"));
  const year = typed.year ?? listed;
  const chart = year === undefined ? map.years.length - 1 : chartFor(map.years, year);
  const chartYear = map.years[chart] ?? "";
  const last = map.years.at(-1) ?? "";
  const beyond = year !== undefined && year > Number(last);
  const kindParam = params.get("kind");
  const sightParam = params.get("with");
  const kind: Kind | undefined = isKey(KINDS, kindParam) ? kindParam : undefined;
  const sight: Sight | undefined = isKey(SIGHTS, sightParam) ? sightParam : undefined;
  const rows = useMemo(
    () => searchStars(map, stars, { words: typed.words, chart, ...(year === undefined ? {} : { year }), ...(kind === undefined ? {} : { kind }), ...(sight === undefined ? {} : { sight }) }),
    [map, stars, typed, chart, year, kind, sight],
  );
  const asked = typed.words.length > 0 || year !== undefined || kind !== undefined || sight !== undefined;
  const found = useMemo(() => (asked ? new Set(rows.map(({ star }) => star.id)) : undefined), [asked, rows]);
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const page = clampPage(params.get("p"), pages);
  const shown = rows.length === 0 ? NONE : rows.slice((page - 1) * size, page * size);
  const at = params.get("at");
  const picked = stars.find((star) => star.id === at);
  const veiled = picked === undefined ? all.find((star) => star.id === at) : undefined;

  const from: FromList = { from: `${pathname}${address}`, label: TITLE };
  // A row under the map on a phone brings the map back into sight.
  const showOnMap = (star: Star) => {
    set({ at: star.id });
    if (typeof mapBox.current?.scrollIntoView === "function") mapBox.current.scrollIntoView({ block: "nearest" });
  };

  return (
    <>
      <div className="sr-list__controls">
        <div className="sr-list__search">
          <label htmlFor={`${id}q`}>Search by system, world, place, realm or year</label>
          <input
            id={`${id}q`}
            type="search"
            autoComplete="off"
            value={text}
            onChange={(event) => {
              set({ q: event.target.value, p: "" });
            }}
          />
        </div>
        <div className="sr-list__filter">
          <label htmlFor={`${id}y`}>Date and era</label>
          <select
            id={`${id}y`}
            value={year === undefined ? "" : beyond ? String(BEYOND) : chartYear}
            onChange={(event) => {
              // A year in the search box would win over the choice made here, so it leaves the box.
              set({ y: event.target.value, p: "", ...(typed.year === undefined ? {} : { q: typed.words.join(" ") }) });
            }}
          >
            <option value="">{`Any date (colors of ${last})`}</option>
            {MAP_ERAS.map((era) => (
              <option key={era.year} value={String(era.year)}>
                {`${String(era.year)} · ${era.era}`}
              </option>
            ))}
            <option value={String(BEYOND)}>{`Beyond ${last}, and other timelines`}</option>
          </select>
        </div>
        <div className="sr-list__filter">
          <label htmlFor={`${id}kind`}>Systems</label>
          <select id={`${id}kind`} value={kind ?? ""} onChange={(event) => { set({ kind: event.target.value, p: "" }); }}>
            <option value="">All systems</option>
            {Object.entries(KINDS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div className="sr-list__filter">
          <label htmlFor={`${id}with`}>Point of interest</label>
          <select id={`${id}with`} value={sight ?? ""} onChange={(event) => { set({ with: event.target.value, p: "" }); }}>
            <option value="">Any</option>
            {Object.entries(SIGHTS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="ft-map__custom">
        <label>
          <input
            type="checkbox"
            checked={custom}
            onChange={(event) => {
              setMapMakers({ custom: event.target.checked });
            }}
          />
          Custom planets
        </label>
        <button type="button" className="sr-button" disabled={!custom} onClick={() => { setChoosing(true); }}>
          {`Choose creators (${custom ? `${String(makers.filter((maker) => !hidden.includes(maker.name)).length)} of ${String(makers.length)}` : "all hidden"})`}
        </button>
      </div>
      {choosing && <MakersDialog makers={makers} onClose={() => { setChoosing(false); }} />}
      <div className="ft-atlas">
        <div className="ft-atlas__map" ref={mapBox}>
          <StarMap map={map} stars={stars} chart={chart} onPick={(star) => { set({ at: star.id }); }} {...(found === undefined ? {} : { found })} {...(picked === undefined ? {} : { picked })} />
          <section className="ft-atlas__card" aria-label="The star you picked" aria-live="polite">
            {picked !== undefined && <Card map={map} star={picked} chart={chart} from={from} />}
            {veiled !== undefined && (
              <>
                <p>{`${veiled.name} is by ${veiled.fan?.maker ?? ""}, whose planets are hidden.`}</p>
                <button
                  type="button"
                  className="bt-button"
                  onClick={() => {
                    setMapMakers({ custom: true, hidden: hidden.filter((one) => one !== veiled.fan?.maker) });
                  }}
                >
                  Show them
                </button>
              </>
            )}
          </section>
        </div>
        <div className="ft-atlas__list">
          <p role="status" className="sr-list__count">
            {rows.length === 0 ? "No star system matches." : `${rows.length.toLocaleString("en-US")} star ${rows.length === 1 ? "system" : "systems"}${year === undefined ? "" : year === BEYOND ? ` beyond ${last}` : ` in ${String(year)}`}.`}
            {year !== undefined && String(year) !== chartYear && (year === BEYOND ? ` The map ends there, so it shows who held what in ${last}.` : ` The map has no year ${String(year)}, so it shows who held what in ${chartYear}.`)}
            {pages > 1 && ` Page ${String(page)} of ${pages.toLocaleString("en-US")}.`}
          </p>
          <ul className="sr-rows" aria-label="Star systems">
            {shown.map((one) => (
              <li key={one.star.id}>
                <button type="button" className="sr-row ft-atlas__row" aria-pressed={one.star.id === picked?.id} onClick={() => { showOnMap(one.star); }}>
                  <span className="sr-row__name">{one.star.name}</span> <span className="sr-row__meta">{starLine(map, one, chart)}</span>
                </button>
                {one.star.fan !== undefined && (
                  <Link className="sr-row__also" to={systemHref(one.star.fan.id)} state={from} aria-label={`Open ${one.star.name}`}>
                    Open
                  </Link>
                )}
              </li>
            ))}
          </ul>
          {pages > 1 && (
            <nav className="sr-pager" aria-label="Pages of the list">
              <button type="button" className="sr-button" aria-label="Previous page" disabled={page === 1} onClick={() => { set({ p: page === 2 ? "" : String(page - 1) }); }}>
                Previous
              </button>
              <button type="button" className="sr-button" aria-label="Next page" disabled={page === pages} onClick={() => { set({ p: String(page + 1) }); }}>
                Next
              </button>
            </nav>
          )}
        </div>
      </div>
    </>
  );
}

export default function PlanetsPage() {
  const systems = useSystems();
  const chart = useDigest<StarMapData>(STAR_MAP_DIGEST);
  const how = useNavigationType();
  useEffect(() => {
    if (how === "PUSH") window.scrollTo(0, 0);
    // Only when the page opens: a search changes the address too, and must not jump.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="sr-page sr-listpage">
      <Back to={FAN_TRO_HOME} label="Fan TROs" />
      <h1>{TITLE}</h1>
      <p className="sr-launcher__line">Systems the fans made up, or built something on. None of what they added is OFFICIAL.</p>
      {systems.data !== undefined && chart.data !== undefined ? (
        <Atlas map={chart.data} systems={systems.data} />
      ) : (
        <DigestStatus
          what="the star map"
          problem={systems.problem ?? chart.problem}
          retry={() => {
            systems.retry();
            chart.retry();
          }}
        />
      )}
      <details className="sr-about">
        <summary>About this page</summary>
        <div className="sr-about__body">
          <p>
            The places of most stars, and who held them from 2575 to 3062, are the work of the{" "}
            <a href={ISCS_SITE} target="_blank" rel="noreferrer">
              Inner Sphere Cartography Society
            </a>
            , whose maps are still online. Who held them after that, up to 3152, and the systems the society did not have, come from{" "}
            <a href={MEGAMEK_DATA} target="_blank" rel="noreferrer">
              MegaMek&apos;s data
            </a>
            , which follows the published books and Sarna&apos;s mapping project. A date shows the end of that year. Few fans wrote down where their own systems lie. We set those in open space near the neighbors their pages name, and
            say so on each.
          </p>
          <p>
            On the old Solaris7 site a player could set an armory, a factory with designs of its own, on any world of the Inner Sphere. The site&apos;s
            descriptions of those worlds came from the published books, so we do not copy them. Of an official system we list the bodies that a published book
            names; MegaMek&apos;s data told us which book.
          </p>
          <p>
            Do you want a world of your own? Coalition of Solaris7 wrote{" "}
            <a href={PLANET_TABLES} target="_blank" rel="noreferrer">
              tables for making up a Periphery planet
            </a>
            , and the Internet Archive still has them.
          </p>
        </div>
      </details>
    </div>
  );
}
