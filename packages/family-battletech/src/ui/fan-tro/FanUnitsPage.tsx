// Every fan-made unit in the app, whoever made it: one row for each chassis, with its models inside (UnitPage.tsx). The list is browsed by type (unit-homes.ts),
// by source or by creator, and every choice is in the address, so Back returns to it and a link can be shared.
import { useId, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { Link, useLocation } from "react-router";
import { clampPage, filterRows, searchWords, useAddressSearch } from "@salvage-rights/shared";
import { FAN_UNITS_PAGE, MORDEL_UNITS_PAGE } from "./archaeology";
import { UNIT_ROWS, unitRowTo } from "./fan-lists";
import type { UnitRow } from "./fan-lists";
import { UNIT_GROUPS, groupOfKind } from "./unit-homes";
import type { UnitKind } from "./unit-homes";
import { MarkKey } from "./WiringMark";
import "../classic.scss";
import "./fan-tro.scss";

const TITLE = "Fan units";
const ROWS_SHOWN = 10;
const NAMES_SHOWN = 24;
const number = (n: number): string => n.toLocaleString("en-US");

/** The weight classes a list of BattleMechs is narrowed by, with the most tons of each. */
const WEIGHTS = [
  { id: "light", label: "Light, to 35 t", most: 35 },
  { id: "medium", label: "Medium, 36 to 55 t", most: 55 },
  { id: "heavy", label: "Heavy, 56 to 75 t", most: 75 },
  { id: "assault", label: "Assault, 76 to 100 t", most: 100 },
  { id: "superheavy", label: "Superheavy, over 100 t", most: Infinity },
] as const;
const weightOf = (row: UnitRow): string => {
  const tons = Number(row.group.mass.replace(/ t$/, "").replaceAll(",", ""));
  return WEIGHTS.find(({ most }) => tons <= most)?.id ?? "";
};

type Mode = "type" | "source" | "creator";
const MODES: readonly { readonly id: Mode; readonly name: string }[] = [
  { id: "type", name: "By type" },
  { id: "source", name: "By source" },
  { id: "creator", name: "By creator" },
];
/** Who each list of names is of: the address's word for a name, and the names a row is under. */
const NAMES = {
  source: { param: "maker", one: "source", many: "sources", of: (row: UnitRow) => row.makers },
  creator: { param: "creator", one: "creator", many: "creators", of: (row: UnitRow) => row.designers },
} as const;

/** How many rows each value has. */
function tally<T>(rows: readonly UnitRow[], valuesOf: (row: UnitRow) => readonly T[]): Map<T, number> {
  const counts = new Map<T, number>();
  for (const row of rows) for (const value of valuesOf(row)) counts.set(value, (counts.get(value) ?? 0) + 1);
  return counts;
}
const NAME_COUNTS = {
  source: [...tally(UNIT_ROWS, NAMES.source.of)].sort(([a, m], [b, n]) => n - m || a.localeCompare(b, "en")),
  creator: [...tally(UNIT_ROWS, NAMES.creator.of)].sort(([a], [b]) => a.localeCompare(b, "en", { numeric: true })),
} as const;
const KINDS_THERE = new Set(UNIT_ROWS.map((row) => row.kind));
/** A kind with nothing in it has no button. */
const GROUPS = UNIT_GROUPS.map(({ name, kinds }) => ({ name, kinds: (kinds as readonly UnitKind[]).filter((kind) => KINDS_THERE.has(kind)) })).filter(({ kinds }) => kinds.length > 0);

const WIDE = "(min-width: 48rem)";
const watchWidth = (changed: () => void): (() => void) => {
  if (typeof window.matchMedia !== "function") return () => undefined;
  const query = window.matchMedia(WIDE);
  query.addEventListener("change", changed);
  return () => {
    query.removeEventListener("change", changed);
  };
};
const isWide = (): boolean => typeof window.matchMedia !== "function" || window.matchMedia(WIDE).matches;

interface Choice {
  readonly value: string;
  readonly name: string;
  readonly count?: number;
}
/** One choice of a few: a row of buttons where there is room for it, else a picker. */
function Choices({ label, choices, chosen, onChoose, buttons, minor = false, all }: { label: string; choices: readonly Choice[]; chosen: string; onChoose: (value: string) => void; buttons: boolean; minor?: boolean; all?: string }) {
  if (!buttons) return <Picker label={label} choices={choices} chosen={chosen} onChoose={onChoose} all={all} />;
  return (
    <div role="group" aria-label={label} className={minor ? "ft-choices ft-choices--minor" : "ft-choices"}>
      {choices.map(({ value, name, count }) => (
        <button key={value} type="button" aria-pressed={value === chosen} onClick={() => { onChoose(value === chosen && all !== undefined ? "" : value); }}>
          {name}
          {count !== undefined && <span> {number(count)}</span>}
        </button>
      ))}
    </div>
  );
}
function Picker({ label, choices, chosen, onChoose, all }: { label: string; choices: readonly Choice[]; chosen: string; onChoose: (value: string) => void; all?: string | undefined }) {
  const id = useId();
  return (
    <div className="sr-list__filter">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={chosen} onChange={(event) => { onChoose(event.target.value); }}>
        {(all !== undefined || chosen === "") && <option value="">{all ?? "All"}</option>}
        {choices.map(({ value, name, count }) => (
          <option key={value} value={value}>
            {count === undefined ? name : `${name} (${number(count)})`}
          </option>
        ))}
      </select>
    </div>
  );
}

function Pager({ page, pages, turn }: { page: number; pages: number; turn: (to: number) => void }) {
  if (pages < 2) return null;
  return (
    <nav className="sr-pager" aria-label="Pages of the list">
      <button type="button" className="sr-button sr-button--secondary" aria-label="Previous page" disabled={page === 1} onClick={() => { turn(page - 1); }}>
        Previous
      </button>
      <button type="button" className="sr-button" aria-label="Next page" disabled={page === pages} onClick={() => { turn(page + 1); }}>
        Next
      </button>
    </nav>
  );
}

export default function FanUnitsPage() {
  const id = useId();
  const { pathname, search } = useLocation();
  const { params, text, set } = useAddressSearch();
  const wide = useSyncExternalStore(watchWidth, isWide);

  const query = params.get("q") ?? "";
  const words = searchWords(query);
  const by = params.get("by");
  const mode: Mode = params.has("creator") || by === "creator" ? "creator" : params.has("maker") || by === "source" ? "source" : "type";

  // Every choice below that the page does not have (an old link) is no choice.
  const who = mode === "type" ? "" : (NAME_COUNTS[mode].find(([name]) => name === params.get(NAMES[mode].param))?.[0] ?? "");
  const picking = mode !== "type" && who === "";
  const type = params.get("type") ?? "";
  const listed = UNIT_ROWS.filter((row) => (picking || mode === "type" || NAMES[mode].of(row).includes(who)) && (type === "" || row.group.type === type));
  const matching = filterRows(listed, picking ? [] : words, {});

  const kinds = tally(matching, (row) => [row.kind]);
  const askedKind = GROUPS.flatMap((group) => group.kinds).find((kind) => kind === params.get("kind"));
  const askedGroup = GROUPS.find(({ name }) => name === (askedKind === undefined ? params.get("group") : groupOfKind(askedKind)));
  // Words are looked for in every group until one is chosen. Without either, the list opens on its first kind.
  const start = mode === "type" && words.length === 0 && type === "" ? GROUPS[0] : undefined;
  const group = askedGroup ?? start;
  const kind = askedKind ?? (words.length === 0 && mode === "type" ? group?.kinds[0] : undefined);
  const byMech = kind === "BattleMechs";
  const weight = byMech ? (WEIGHTS.find((one) => one.id === params.get("weight"))?.id ?? "") : "";

  const inGroup = matching.filter((row) => (kind === undefined ? group === undefined || group.kinds.includes(row.kind) : row.kind === kind));
  const found = weight === "" ? inGroup : inGroup.filter((row) => weightOf(row) === weight);
  const names = picking ? NAME_COUNTS[mode].filter(([name]) => words.every((word) => name.toLowerCase().includes(word))) : [];

  const [size, total] = picking ? [wide ? NAMES_SHOWN : ROWS_SHOWN, names.length] : [ROWS_SHOWN, found.length];
  const pages = Math.max(1, Math.ceil(total / size));
  const page = clampPage(params.get("p"), pages);
  const turn = (to: number) => { set({ p: to === 1 ? "" : String(to) }); };
  const from = (page - 1) * size;

  const countOf = (kindsOfGroup: readonly UnitKind[]): number => kindsOfGroup.reduce((sum, one) => sum + (kinds.get(one) ?? 0), 0);
  const kindChoices = (group?.kinds ?? GROUPS.flatMap((one) => one.kinds)).filter((one) => mode === "type" ? group !== undefined : kinds.has(one)).map((one) => ({ value: one, name: one, count: kinds.get(one) ?? 0 }));

  const told = (one: string, many: string): string => `${number(total)} ${total === 1 ? one : many}.${pages > 1 ? ` Page ${String(page)} of ${number(pages)}.` : ""}`;
  const status = picking ? (total === 0 ? `No ${NAMES[mode].one} matches.` : told(NAMES[mode].one, NAMES[mode].many)) : total === 0 ? "No chassis matches." : told("chassis", "chassis");

  let list: ReactNode = null;
  if (picking) {
    const { param, many } = NAMES[mode];
    list = (
      <ul className="ft-names" aria-label={`All ${many}`}>
        {names.slice(from, from + size).map(([name, count]) => (
          <li key={name}>
            <Link to={`${FAN_UNITS_PAGE}?${param}=${encodeURIComponent(name)}`}>
              <span>{name}</span> <span>{number(count)}</span>
            </Link>
          </li>
        ))}
      </ul>
    );
  } else if (total > 0) {
    list = (
      <ul className="ft-listing" aria-label={TITLE}>
        {found.slice(from, from + size).map((row) => (
          <li key={row.id}>
            <Link className="ft-listed" to={unitRowTo(row, words) ?? FAN_UNITS_PAGE} state={{ from: `${pathname}${search}`, label: TITLE }}>
              <span className="ft-listed__name">
                <span className="sr-row__name">{row.name}</span>
                {row.mark}
              </span>{" "}
              <span className="ft-listed__mass">
                {row.group.mass}
                {kind === undefined && <span className="ft-listed__kind">, {row.kind}</span>}
              </span>{" "}
              <span className="ft-listed__by">{row.meta.split(" · ").slice(1).join(" · ")}</span>
            </Link>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div className="sr-page sr-listpage ft-browse">
      <div className="ft-browse__top">
        <h1>{TITLE}</h1>
        <Choices
          label="Browse"
          buttons
          choices={MODES.map((one) => ({ value: one.id, name: one.name }))}
          chosen={mode}
          onChoose={(to) => { set({ by: to === "type" ? "" : to, maker: "", creator: "", type: "", group: "", kind: "", weight: "", q: "", p: "" }); }}
        />
      </div>
      {mode === "type" && (
        <div className={wide ? "ft-browse__groups" : "ft-browse__pickers"}>
          <Choices
            label="Group"
            buttons={wide}
            choices={GROUPS.map(({ name, kinds: own }) => ({ value: name, name, count: countOf(own) }))}
            chosen={group?.name ?? ""}
            {...(words.length > 0 ? { all: "All groups" } : {})}
            onChoose={(to) => { set({ group: to, kind: "", weight: "", p: "" }); }}
          />
          {group !== undefined && (
            <Choices
              label="Kind"
              buttons={wide}
              minor
              choices={kindChoices}
              chosen={kind ?? ""}
              {...(words.length > 0 ? { all: "All kinds" } : {})}
              onChoose={(to) => { set({ group: group.name, kind: to, weight: "", p: "" }); }}
            />
          )}
        </div>
      )}
      <div className="ft-browse__panel">
        <div className="sr-list__controls ft-browse__controls">
          <div className="sr-list__search">
            <label htmlFor={id}>{picking ? `Search the ${NAMES[mode].many}` : "Search by chassis, model, tonnage or maker"}</label>
            {/* Words are looked for in every group: a choice made before is let go. */}
            <input id={id} type="search" autoComplete="off" value={text} onChange={(event) => { set({ q: event.target.value, p: "", ...(mode === "type" ? { group: "", kind: "", weight: "" } : {}) }); }} />
          </div>
          {mode !== "type" && !picking && (
            <>
              <Picker label={mode === "source" ? "Source" : "Creator"} all={`All ${NAMES[mode].many}`} choices={NAME_COUNTS[mode].map(([name, count]) => ({ value: name, name, count }))} chosen={who} onChoose={(to) => { set({ [NAMES[mode].param]: to, by: mode, type: "", kind: "", weight: "", q: "", p: "" }); }} />
              <Picker label="Kind" all="All kinds" choices={kindChoices} chosen={kind ?? ""} onChoose={(to) => { set({ kind: to, weight: "", p: "" }); }} />
            </>
          )}
          {byMech && <Picker label="Weight" all="All weights" choices={WEIGHTS.map((one) => ({ value: one.id, name: one.label }))} chosen={weight} onChoose={(to) => { set({ weight: to, p: "" }); }} />}
        </div>
        {list}
        <div className="ft-browse__foot">
          <p role="status">{status}</p>
          <Pager page={page} pages={pages} turn={turn} />
        </div>
      </div>
      <details className="sr-about">
        <summary>About this list</summary>
        <div className="sr-about__body">
          <p>
            None of these units is OFFICIAL. Units with the same chassis name, type and tonnage share one entry: choose the model inside it. An Omni is one
            entry too, with its base and every pod layout. A link opens a preview: nothing is saved until you press Save.
          </p>
          <p>
            Vehicles are sorted by how they move. mordel.net does not tell us how its vehicles move, so those wait under Not sorted yet.{" "}
            <Link to={MORDEL_UNITS_PAGE}>Search mordel.net</Link>
          </p>
          <MarkKey />
        </div>
      </details>
    </div>
  );
}
