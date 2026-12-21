// mordel.net's designs in the list of every unit. The list is read with the player's own key and kept on this device; a design is loaded from mordel.net,
// with the same key, only when the player imports it. Official designs (canon on mordel.net, or in the Master Unit List) say so, and link the MUL.
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { openFamilyStorage } from "../storage";
import type { MordelListRow } from "../mordel-client";
import { MORDEL_KINDS, MORDEL_SHOW, fetchMordelList, mordelImportHref, mordelListOld, mordelOfficial, mordelUnitPage, mulPage, searchMordel, storedMordelList } from "./mordel-list";
import type { MordelList, MordelShow } from "./mordel-list";

const IMPORT_PAGE = "/battletech/classic/import";

const count = (n: number): string => n.toLocaleString("en-US");
const day = (iso: string): string => iso.slice(0, 10);

/** "'Mech · 50 tons · 3050 · Catalyst Game Labs". */
const meta = (row: MordelListRow): string =>
  [MORDEL_KINDS[row.unitType] ?? row.unitType, row.omni === true ? "Omni" : "", row.tons > 0 ? `${String(row.tons)} tons` : "", row.year === null ? "" : String(row.year), row.designer].filter((part) => part !== "").join(" · ");

function Row({ row }: { row: MordelListRow }) {
  const official = mordelOfficial(row);
  return (
    <li className="ft-mordel">
      <span className="ft-entry__name">
        {row.name}
        {official && (
          <span className="bt-tag ft-official" title="A published design: mordel.net marks it canon, or it is in the Master Unit List.">
            Official
          </span>
        )}
      </span>
      <span className="ft-entry__meta">{meta(row)}</span>
      <span className="ft-links">
        <Link className="bt-button" to={mordelImportHref(row)} aria-label={`Import ${row.name}`}>
          Import
        </Link>
        <a className="bt-button bt-button--secondary" href={mordelUnitPage(row)} target="_blank" rel="noreferrer" aria-label={`${row.name} on mordel.net`}>
          mordel.net
        </a>
        {row.mulId !== undefined && (
          <a className="bt-button bt-button--secondary" href={mulPage(row.mulId)} target="_blank" rel="noreferrer" aria-label={`${row.name} in the Master Unit List`}>
            MUL
          </a>
        )}
      </span>
    </li>
  );
}

export default function MordelUnits({ words }: { words: readonly string[] }) {
  // undefined while the device is read; "" when there is no key.
  const [key, setKey] = useState<string | undefined>(undefined);
  const [list, setList] = useState<MordelList | undefined>(undefined);
  const [reading, setReading] = useState<number | undefined>(undefined);
  const [problem, setProblem] = useState("");
  const [show, setShow] = useState<MordelShow>("all");

  useEffect(() => {
    let live = true;
    void (async () => {
      try {
        const [stored, kept] = await Promise.all([openFamilyStorage().then((s) => s.getKey()), storedMordelList()]);
        if (!live) return;
        setKey(stored ?? "");
        setList(kept);
      } catch {
        if (live) setKey("");
      }
    })();
    return () => {
      live = false;
    };
  }, []);

  const load = async () => {
    if (key === undefined || key === "") return;
    setProblem("");
    setReading(0);
    const result = await fetchMordelList({ key, onProgress: setReading });
    setReading(undefined);
    if (result.ok) setList(result.value);
    else setProblem(result.message);
  };

  const official = list?.rows.filter(mordelOfficial).length ?? 0;
  const found = list === undefined ? undefined : searchMordel(list.rows, words, show);

  return (
    <section aria-labelledby="ft-units-mordel">
      <h2 id="ft-units-mordel">Designs on mordel.net</h2>
      <p>
        mordel.net keeps its members&apos; designs and the published ones, more than 57,000 of them. Their list is read with your own mordel.net key
        and kept on this device; a design is loaded from mordel.net only when you import it. <strong>Official</strong> marks a published design;
        where the Master Unit List has it, the MUL link opens its page there. Every other design on mordel.net is fan-made.
      </p>
      {key === undefined ? (
        <p>Reading this device…</p>
      ) : key === "" ? (
        <p>
          Listing mordel.net&apos;s designs needs your mordel.net key. <Link to={IMPORT_PAGE}>Enter it on the import page</Link>, then come back here.
        </p>
      ) : (
        <>
          <p role="status">
            {reading !== undefined
              ? `Reading the list from mordel.net: ${count(reading)} designs so far.`
              : list === undefined
                ? "The list is not on this device yet."
                : `List from ${day(list.fetched)}: ${count(list.rows.length)} designs, ${count(official)} of them official.${list.truncated ? " mordel.net had more than we read." : ""}`}
          </p>
          {problem !== "" && (
            <p role="alert" className="bt-problem">
              {problem}
            </p>
          )}
          <p>
            <button type="button" className="bt-button" disabled={reading !== undefined} onClick={() => void load()}>
              {list === undefined ? "Read the list from mordel.net" : mordelListOld(list) ? "Read the list again (over a week old)" : "Read the list again"}
            </button>
          </p>
          <p className="bt-hint">About 60 requests and 30 MB, once; after that the list opens from this device.</p>
        </>
      )}
      {list !== undefined && found !== undefined && (
        <>
          <div className="bt-field">
            <label htmlFor="ft-units-mordel-show">Show</label>
            <select
              id="ft-units-mordel-show"
              value={show}
              onChange={(event) => {
                setShow(event.target.value as MordelShow);
              }}
            >
              {MORDEL_SHOW.map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <p role="status">
            {words.length === 0
              ? "Search above to find designs in mordel.net's list."
              : found.total === 0
                ? "No design on mordel.net matches."
                : found.total > found.shown.length
                  ? `${count(found.total)} designs match; the first ${count(found.shown.length)} are shown, official ones first. Add a word to narrow it.`
                  : `${count(found.total)} ${found.total === 1 ? "design matches" : "designs match"}.`}
          </p>
          {found.shown.length > 0 && (
            <ul className="ft-entries" aria-label="Designs on mordel.net">
              {found.shown.map((row) => (
                <Row key={`${row.unitType}-${String(row.id)}`} row={row} />
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
