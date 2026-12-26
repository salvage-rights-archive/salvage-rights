// The simplified fighter's builder, under AeroTech: the Rules of Warfare's one-page system (pp. 70-75, plan rules-of-warfare task 9). A fighter is
// named, given one of the book's three classes, and fitted with rows its own tables print — every weapon fires forward and takes no location, a ton
// of ammunition goes with each weapon that uses any, and the system assigns no heat sinks or control components. The page prints the class's
// one-page sheet and the system's findings as the list changes, and keeps the fighter on the device.
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { AERO_FIGHTER_EDITIONS } from "../../../data/aero-fighter-editions";
import { loadCatalog } from "../../../rules/catalog";
import type { Catalog, EquipmentRow } from "../../../rules/catalog";
import {
  catalogRow,
  checkSimplifiedFighter,
  fighterAmmoTon,
  fighterClassOf,
  fighterItemsOffered,
  fighterTons,
  newSimplifiedFighter,
} from "../../../rules/simplified-fighter";
import type { FighterMount, SimplifiedFighterRecord } from "../../../rules/simplified-fighter";
import { PagePart, PageTabs } from "../../frame/PageTabs";
import { LeaveGuard } from "../../editor/LeaveConfirm";
import type { ChangeEvent } from "react";
import { MAX_LIBRARY_BYTES, STORAGE_READ_FAILED, STORAGE_WRITE_FAILED } from "../../storage";
import { AERO_HOME, fighterHref } from "../routes";
import SimplifiedFighterSheet from "../sheet/SimplifiedFighterSheet";
import { downloadFighter, fromFighterFile, openFighterStorage } from "./storage";
import type { FighterEntry, FighterStorage } from "./storage";
import "../aero.scss";

/** How many items the picker lists at once, until a search narrows them. */
const SHOWN = 40;

const nameOf = (record: SimplifiedFighterRecord): string => [record.name.chassis, record.name.model].filter((part) => part !== "").join(" ").trim() || "Unnamed fighter";

export default function FighterPage() {
  const [params] = useSearchParams();
  const id = params.get("id") ?? "";
  // A new fighter starts in the edition named in the address (?edition=), else the first book that builds one; a saved fighter keeps the edition it was built under.
  const wanted = params.get("edition");
  const start = AERO_FIGHTER_EDITIONS.find((row) => row.id === wanted) ?? AERO_FIGHTER_EDITIONS[0];
  const [storage, setStorage] = useState<FighterStorage>();
  const [entries, setEntries] = useState<FighterEntry[]>([]);
  const [catalog, setCatalog] = useState<Catalog>();
  /** The fighter in the form: a new, blank one, or a saved one opened. */
  const [draft, setDraft] = useState<SimplifiedFighterRecord>();
  /** The draft as it was opened or last saved, so only real edits count as unsaved work. */
  const [opened, setOpened] = useState<string>();
  const [picking, setPicking] = useState(false);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [problem, setProblem] = useState("");
  const [loading, setLoading] = useState(true);
  const edition = AERO_FIGHTER_EDITIONS.find((row) => row.id === draft?.editionId) ?? start;

  useEffect(() => {
    if (start === undefined) return;
    let live = true;
    void (async () => {
      try {
        const [store, loaded] = await Promise.all([openFighterStorage(), loadCatalog()]);
        if (!live) return;
        setStorage(store);
        setCatalog(loaded);
        setEntries(await store.list());
        let record = newSimplifiedFighter({ id: crypto.randomUUID(), chassis: "", classId: "light" }, start.id);
        if (id !== "") {
          const entry = await store.get(id);
          if (!live) return;
          if (entry?.record === undefined) setProblem(entry?.unreadable ?? "That fighter is not saved on this device.");
          else record = entry.record;
        }
        setDraft(record);
        setOpened(JSON.stringify(record));
        setLoading(false);
      } catch {
        if (live) {
          setProblem(STORAGE_READ_FAILED);
          setLoading(false);
        }
      }
    })();
    return () => {
      live = false;
    };
  }, [start, id]);

  /** Unsaved work: the draft has changed since it was opened or last saved. */
  const dirty = draft !== undefined && JSON.stringify(draft) !== opened;
  const findings = useMemo(() => (draft && catalog ? checkSimplifiedFighter(draft, catalog) : []), [draft, catalog]);
  const tons = draft && catalog ? fighterTons(draft, catalog) : null;
  const items = useMemo(() => (catalog && edition ? fighterItemsOffered(catalog, edition.id) : []), [catalog, edition]);
  const needle = query.trim().toLowerCase();
  const matches = items.filter((row) => needle === "" || row.name.toLowerCase().includes(needle));

  const edit = (change: Partial<SimplifiedFighterRecord>) => {
    setDraft((now) => (now === undefined ? now : { ...now, ...change }));
  };

  /** A row of the picker as a mount: no location and no arc, because every weapon of the system fires forward (p. 70). */
  const mountOf = (row: EquipmentRow): FighterMount => ({ id: crypto.randomUUID(), equipmentId: row.id, name: row.name, techBase: row.techBase });

  const add = (row: EquipmentRow) => {
    if (catalog === undefined || edition === undefined) return;
    // p. 70: a ton of ammunition comes with every weapon that uses any.
    const ammo = fighterAmmoTon(row.id, catalog);
    const ammoRow = ammo === undefined ? undefined : catalogRow(catalog, edition.id, ammo);
    setDraft((now) => (now === undefined ? now : { ...now, mounts: [...now.mounts, mountOf(row), ...(ammoRow === undefined ? [] : [mountOf(ammoRow)])] }));
    setPicking(false);
    setQuery("");
  };

  const remove = (mountId: string) => {
    if (catalog === undefined) return;
    setDraft((now) => {
      if (now === undefined) return now;
      const mount = now.mounts.find((row) => row.id === mountId);
      const ammo = mount === undefined ? undefined : fighterAmmoTon(mount.equipmentId, catalog);
      const mounts = now.mounts.filter((row) => row.id !== mountId);
      // A ton of ammunition came with that weapon and one goes with it: of two launchers, the other keeps its own bin.
      const bin = ammo === undefined ? -1 : mounts.findIndex((row) => row.equipmentId === ammo);
      if (bin !== -1) mounts.splice(bin, 1);
      return { ...now, mounts };
    });
  };

  const save = async () => {
    if (storage === undefined || draft === undefined) return;
    try {
      await storage.save(draft);
      // The list is read again before "Saved." is said, so the message never runs ahead of the list it speaks of.
      const list = await storage.list();
      setOpened(JSON.stringify(draft));
      setEntries(list);
      setProblem("");
      setStatus("Saved.");
    } catch {
      setStatus("");
      setProblem(STORAGE_WRITE_FAILED);
    }
  };

  const forget = async (entry: FighterEntry) => {
    if (storage === undefined) return;
    try {
      await storage.remove(entry.id);
      const list = await storage.list();
      setEntries(list);
      setProblem("");
      setStatus("Deleted.");
    } catch {
      setStatus("");
      setProblem(STORAGE_WRITE_FAILED);
    }
  };

  /** One fighter file, as Export makes it, saved as a new fighter where its id is taken already. */
  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const chosen = input.files?.[0];
    if (chosen === undefined || storage === undefined) return;
    setStatus("");
    let message = "";
    let parsed: unknown;
    if (chosen.size > MAX_LIBRARY_BYTES) message = "That file is too large to be a fighter file.";
    else {
      try {
        parsed = JSON.parse(await chosen.text());
      } catch {
        message = "That file is not a fighter file.";
      }
    }
    if (message === "") {
      const result = fromFighterFile(parsed);
      if (!result.ok) message = result.message;
      else {
        try {
          const used = new Set(entries.map((entry) => entry.id));
          await storage.save(used.has(result.record.id) ? { ...result.record, id: crypto.randomUUID() } : result.record);
          setEntries(await storage.list());
          setProblem("");
          setStatus("Fighter imported.");
        } catch {
          message = STORAGE_WRITE_FAILED;
        }
      }
    }
    if (message !== "") setProblem(message);
    input.value = "";
  };

  if (edition === undefined) {
    return (
      <div className="sr-page">
        <h1>Simplified fighter</h1>
        <p>No book in this app builds a simplified fighter.</p>
        <p>
          <Link className="sr-action" to={AERO_HOME}>
            Back to AeroTech
          </Link>
        </p>
      </div>
    );
  }
  // No heading while loading: the frame names the page after the first heading it finds, which should be the fighter's.
  if (loading) return <div className="sr-page" role="status">Loading.</div>;
  if (draft === undefined || catalog === undefined) {
    return (
      <div className="sr-page">
        <h1>Simplified fighter</h1>
        <p role="alert" className="bt-problem">
          {problem}
        </p>
        <p>
          <Link className="sr-action" to={AERO_HOME}>
            Back to AeroTech
          </Link>
        </p>
      </div>
    );
  }

  const klass = fighterClassOf(draft);
  return (
    <div className="sr-page">
      <LeaveGuard dirty={dirty} />
      <h1>{nameOf(draft)}</h1>
      <p className="bt-hint">
        {`${edition.book}, p. ${String(edition.page)}. `}
        <Link to={AERO_HOME}>Back to AeroTech</Link>
      </p>
      <div role="status">{status}</div>
      <div role="alert" className="bt-problem">
        {problem}
      </div>

      <PageTabs label="Simplified fighter" local>
        <PagePart id="build" name="The fighter">
          <section className="bt-section" aria-labelledby="fighter-form">
            <h2 id="fighter-form">The fighter</h2>
            <div className="bt-grid">
              <div className="bt-field">
                <label htmlFor="fighter-name">Name</label>
                <input id="fighter-name" value={draft.name.chassis} onChange={(event) => { const chassis = event.target.value; edit({ name: { ...draft.name, chassis } }); }} />
              </div>
              <div className="bt-field">
                <label htmlFor="fighter-model">Model</label>
                <input id="fighter-model" value={draft.name.model} onChange={(event) => { const model = event.target.value; edit({ name: { ...draft.name, model } }); }} />
              </div>
              <div className="bt-field">
                <label htmlFor="fighter-class">Class</label>
                <select
                  id="fighter-class"
                  value={draft.classId}
                  onChange={(event) => {
                    const classId = edition.classes.find((row) => row.id === event.target.value)?.id;
                    if (classId !== undefined) edit({ classId });
                  }}
                >
                  {edition.classes.map((row) => (
                    <option key={row.id} value={row.id}>
                      {row.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="bt-field">
                <label htmlFor="fighter-bombs">Bombs</label>
                <input
                  id="fighter-bombs"
                  type="number"
                  min={0}
                  value={draft.bombs}
                  onChange={(event) => {
                    const bombs = Number(event.target.value);
                    edit({ bombs: Number.isFinite(bombs) && bombs >= 0 ? bombs : 0 });
                  }}
                />
              </div>
            </div>
          </section>
          <section className="bt-section" aria-labelledby="fighter-items">
            <h2 id="fighter-items">Weapons and equipment</h2>
            <p className="bt-hint">
              {klass === undefined
                ? "The book prints no such class."
                : `${klass.name} fighter: up to ${String(klass.tons)} tons of weapons and equipment and ${String(klass.bombs)} bombs, every weapon forward and no location (p. 70).`}
            </p>
            {draft.mounts.length === 0 ? (
              <p>No items yet.</p>
            ) : (
              <ul className="bt-list">
                {draft.mounts.map((mount) => {
                  const row = catalog.byId(mount.equipmentId);
                  return (
                    <li key={mount.id} className="bt-row">
                      <span className="bt-row__text">
                        <strong>{row?.name ?? mount.name}</strong>
                        <span className="bt-row__credit">{typeof row?.tons === "number" ? `${String(row.tons)} tons` : "weight not known"}</span>
                      </span>
                      <span className="bt-row__actions">
                        <button type="button" className="bt-button bt-button--secondary" aria-label={`Remove ${row?.name ?? mount.name}`} onClick={() => { remove(mount.id); }}>
                          Remove
                        </button>
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
            <p className="bt-hint">{tons === null ? "The list's weight is not settled." : `The list weighs ${String(tons)} tons.`}</p>
            <button type="button" className="bt-button bt-button--secondary" onClick={() => { setPicking(true); }}>
              Add an item
            </button>
            {picking && (
              <section className="bt-panel" role="region" aria-label="Add an item">
                <div className="bt-field">
                  <label htmlFor="fighter-search">Search items</label>
                  <input id="fighter-search" type="search" value={query} onChange={(event) => { setQuery(event.target.value); }} />
                </div>
                {matches.length === 0 ? (
                  <p>No item matches.</p>
                ) : (
                  <>
                    {matches.length > SHOWN && <p className="bt-hint">{`Showing the first ${String(SHOWN)} of ${String(matches.length)} items; search narrows them.`}</p>}
                    <ul className="bt-list">
                      {matches.slice(0, SHOWN).map((row) => (
                        <li key={row.id}>
                          <button
                            type="button"
                            className="bt-button bt-button--secondary"
                            onClick={() => {
                              add(row);
                            }}
                          >
                            {row.name}
                          </button>{" "}
                          <span className="bt-hint">{`${row.techBase === "clan" ? "Clan" : "Inner Sphere"}${typeof row.tons === "number" ? `, ${String(row.tons)} tons` : ""}`}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                <p>
                  <button type="button" className="bt-button bt-button--secondary" onClick={() => { setPicking(false); setQuery(""); }}>
                    Done
                  </button>
                </p>
              </section>
            )}
          </section>
        </PagePart>
        <PagePart id="sheet" name="Record sheet">
          <section className="bt-section" aria-labelledby="fighter-sheet">
            <h2 id="fighter-sheet">Record sheet</h2>
            <SimplifiedFighterSheet record={draft} catalog={catalog} findings={findings} />
            <p>
              <button type="button" className="bt-button" onClick={() => { void save(); }}>
                Save
              </button>
            </p>
          </section>
        </PagePart>
        <PagePart id="saved" name="Saved fighters">
          <section className="bt-section" role="region" aria-label="Saved fighters">
            <h2>Saved fighters</h2>
            {storage !== undefined && !storage.persistent && <p className="bt-warning">This browser is not letting us save. Your fighters last until you close this tab.</p>}
            {entries.length === 0 ? (
              <p>No fighters saved yet.</p>
            ) : (
              <ul className="bt-list">
                {entries.map((entry) => (
                  <li key={entry.id} className="bt-row">
                    {entry.record === undefined ? (
                      <span className="bt-row__text">{entry.unreadable}</span>
                    ) : (
                      <>
                        <span className="bt-row__text">
                          <Link to={fighterHref(entry.id)}>{nameOf(entry.record)}</Link>
                          <span className="bt-row__credit">{`${fighterClassOf(entry.record)?.name ?? ""} fighter`}</span>
                        </span>
                        <span className="bt-row__actions">
                          <button
                            type="button"
                            className="bt-button bt-button--secondary"
                            aria-label={`Export ${nameOf(entry.record)}`}
                            onClick={() => {
                              if (entry.record !== undefined) downloadFighter(entry.record);
                              setStatus("Export started.");
                            }}
                          >
                            Export
                          </button>
                          <button type="button" className="bt-button bt-button--secondary" aria-label={`Delete ${nameOf(entry.record)}`} onClick={() => { void forget(entry); }}>
                            Delete
                          </button>
                        </span>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
            <div className="bt-field">
              <label htmlFor="fighter-file">Import a file</label>
              <input
                id="fighter-file"
                type="file"
                accept="application/json,.json"
                aria-describedby="fighter-file-hint"
                disabled={storage === undefined}
                onChange={(event) => {
                  void upload(event);
                }}
              />
              <p id="fighter-file-hint" className="bt-hint">
                One fighter file, as Export makes it. A fighter whose id you already have is added as a new one.
              </p>
            </div>
          </section>
        </PagePart>
      </PageTabs>

    </div>
  );
}
