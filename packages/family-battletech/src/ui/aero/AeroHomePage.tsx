// The AeroTech home: the five editions as cards (oldest first, the current rules marked as the default), the saved units under their
// editions, a build form that offers only what the chosen edition builds, and unit files in and out.
import { UNLIMITED_NOTE } from "../../rules/time";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { Link, useNavigate } from "react-router";
import { AERO_EDITIONS, DEFAULT_AERO_EDITION, aeroEditionName } from "../../data/aero";
import { AERO_FIGHTER_EDITIONS } from "../../data/aero-fighter-editions";
import { ERAS, SUB_ERAS, bookName } from "../../data/editions";
import { PagePart, PageTabs, useOpenPart } from "../frame/PageTabs";
import { eraChoice, eraList, useEraRoom } from "../eraChoice";
import { eraCaptionText } from "../eraCaption";
import { eraOutside, erasForTechBase, resolveEra, setEra } from "../../rules/availability";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import { copyName } from "../../rules/copy-edition";
import { toAeroBlk } from "../../rules/aero-blk";
import type { AeroRecord } from "../../rules/aero";
import { aeroBattleValue, aeroCost } from "../../rules/aero-bv";
import { fighterAllowed, fighterOmni } from "../../rules/aero-omni";
import type { FighterChassis } from "../../rules/aero-omni";
import { duplicateChassis } from "../../rules/omni-core";
import { ConfigurationRows } from "../editor/ConfigurationRows";
import LevelSelect from "../editor/LevelSelect";
import { downloadForMegaMekLab } from "../editor/megamekDownload";
import { aeroMagazineList, aeroReadyMadeBuilder, aeroReadyMadeList } from "../../rules/aero-ready-made";
import { pleiadesAeroListFor } from "../../rules/pleiades-aero";
import { sampsonAeroListFor } from "../../rules/sampson-aero";
import { aeroBvName } from "./AeroBvPanel";
import { MAX_LIBRARY_BYTES, STORAGE_READ_FAILED, STORAGE_WRITE_FAILED } from "../storage";
import { draftMissing, hasRecordSheet, newDraft, recordFromDraft, settle, techBaseOptionsFor, typeReady, typesAt, weightHint, yearErasOf } from "./edit";
import type { AeroDraft } from "./edit";
import AeroReadyMadeList from "./AeroReadyMadeList";
import { NumberField, SelectField, TextField } from "./fields";
import { AERO_EDITOR, AERO_FIGHTER, AERO_SHEET, DROPSHIP_EDITION, editorHref, sheetHref } from "./routes";
import ReadyMadeDropShips from "./ReadyMadeDropShips";
import { downloadAero, fromAeroFile, openAeroStorage } from "./storage";
import type { AeroEntry, AeroStorage } from "./storage";
import "./aero.scss";

const nameOf = (entry: AeroEntry): string => (entry.chassis ? entry.chassis.name.chassis.trim() : `${entry.record?.name.chassis ?? ""} ${entry.record?.name.model ?? ""}`.trim()) || "Unnamed unit";
/** The edition a saved unit or chassis is built under; empty for one that cannot be read. */
const editionOf = (entry: AeroEntry): string => entry.record?.editionId ?? entry.chassis?.editionId ?? "";
const typeLabel = (editionId: string, unitType: string): string => AERO_EDITIONS.find((e) => e.id === editionId)?.types.find((t) => t.type === unitType)?.label ?? unitType;
const bookLines = (edition: (typeof AERO_EDITIONS)[number]): string[] =>
  [...new Set(edition.books.map((b) => `${bookName(b.title)}, ${b.printing}${b.errata === undefined ? "" : `, errata ${b.errata}`}`))];

export default function AeroHomePage() {
  const [storage, setStorage] = useState<AeroStorage>();
  /** True once the saved units have been read, or the read has failed, so the list never shows as empty before it is known. */
  const [listLoaded, setListLoaded] = useState(false);
  const [entries, setEntries] = useState<AeroEntry[]>([]);
  const [confirming, setConfirming] = useState<{ id: string; name: string }>();
  const [status, setStatus] = useState("");
  const [problem, setProblem] = useState("");
  const openPart = useOpenPart();
  const [draft, setDraft] = useState<AeroDraft>(() => newDraft());
  /** True when the Omni box of the form is ticked: the fighter is made as an OmniFighter chassis (a base with an empty Prime). */
  const [omniWanted, setOmniWanted] = useState(false);
  const [catalog, setCatalog] = useState<Catalog>();
  /** The chassis rows opened to show their configurations. */
  const [openRows, setOpenRows] = useState<ReadonlySet<string>>(new Set());
  const keepRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const emptyRef = useRef<HTMLParagraphElement>(null);
  const focusList = useRef(false);
  const navigate = useNavigate();

  const attempt = useCallback(async (message: string, action: () => Promise<void>): Promise<boolean> => {
    try {
      await action();
      return true;
    } catch {
      setStatus("");
      setProblem(message);
      return false;
    }
  }, []);
  const say = (text: string) => {
    setProblem("");
    setStatus(text);
  };

  useEffect(() => {
    void (async () => {
      try {
        const s = await openAeroStorage();
        setStorage(s);
        const list = await s.list();
        setEntries(list);
        // The catalog is needed only to work out the figures of a chassis's configurations.
        if (list.some((e) => e.chassis)) void loadCatalog().then(setCatalog).catch(() => undefined);
      } catch {
        setProblem(STORAGE_READ_FAILED);
      } finally {
        setListLoaded(true);
      }
    })();
  }, []);
  useEffect(() => {
    if (confirming) keepRef.current?.focus();
  }, [confirming]);
  // The printed designs become records only with the catalog: it loads when the form is set to an edition that has a list.
  useEffect(() => {
    if (aeroReadyMadeBuilder(draft.editionId) === undefined || catalog !== undefined) return;
    void loadCatalog().then(setCatalog, () => setProblem("We could not load the equipment list, so the printed designs cannot be listed. Try again."));
  }, [draft.editionId, catalog]);
  useEffect(() => {
    if (!focusList.current) return;
    focusList.current = false;
    (entries.length === 0 ? emptyRef.current : headingRef.current)?.focus();
  }, [entries]);

  const reload = (s: AeroStorage) =>
    attempt(STORAGE_READ_FAILED, async () => {
      const list = await s.list();
      setEntries(list);
      if (list.some((e) => e.chassis) && catalog === undefined) void loadCatalog().then(setCatalog).catch(() => undefined);
    });

  const remove = async (id: string) => {
    if (!storage) return;
    setConfirming(undefined);
    if (!(await attempt(STORAGE_WRITE_FAILED, () => storage.remove(id)))) return;
    focusList.current = true;
    if (await reload(storage)) say("Deleted.");
  };
  const cancel = () => {
    setConfirming(undefined);
    openerRef.current?.focus();
  };
  /** Takes one of the edition's printed designs into the player's units: a design of this edition, under an id of its own. */
  const addReadyMade = async (made: AeroRecord) => {
    if (!storage) return;
    if (!(await attempt(STORAGE_WRITE_FAILED, () => storage.save(made)))) return;
    if (await reload(storage)) say(`Added ${`${made.name.chassis} ${made.name.model}`.trim()} to your AeroTech units.`);
  };
  const duplicate = async (entry: AeroEntry) => {
    const record = entry.record;
    if (storage && entry.chassis) {
      const chassis = entry.chassis;
      if (!(await attempt(STORAGE_WRITE_FAILED, () => storage.saveChassis(duplicateChassis(chassis))))) return;
      if (await reload(storage)) say(`Copy of ${nameOf(entry)} saved.`);
      return;
    }
    if (!storage || !record) return;
    const copy = { ...structuredClone(record), id: crypto.randomUUID(), name: { ...record.name, model: copyName(record.name.model) } };
    if (!(await attempt(STORAGE_WRITE_FAILED, () => storage.save(copy)))) return;
    if (await reload(storage)) say(`Copy of ${nameOf(entry)} saved.`);
  };

  /** The unit (or one configuration of an OmniFighter) as a MegaMekLab file, as its editor makes it. */
  const downloadFile = async (record: AeroRecord) => {
    const done = await downloadForMegaMekLab((at) => toAeroBlk(record, at));
    setStatus(done.status);
    setProblem(done.problem);
  };

  const ready = typeReady(draft.editionId, draft.unitType);
  const missing = draftMissing(draft);
  const canBuild = storage !== undefined && draft.chassis.trim() !== "" && draft.tons > 0 && ready && missing === "";
  // Omni is offered where the family says an OmniFighter may be built: an aerospace fighter, in an edition whose book has them (hidden elsewhere, never marked).
  const omniOffered = fighterAllowed({ unitType: draft.unitType, editionId: draft.editionId, techBase: draft.techBase }).ok;
  const build = async () => {
    if (!storage || !canBuild) return;
    const made = recordFromDraft(draft);
    // An OmniFighter is a chassis (its fixed base and a Prime to start) and is saved as one.
    const write = omniOffered && omniWanted ? async () => storage.saveChassis(fighterOmni.split(made, [], () => crypto.randomUUID(), await loadCatalog())) : () => storage.save(made);
    if (!(await attempt(STORAGE_WRITE_FAILED, write))) return;
    void navigate(editorHref(made.id));
  };

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const chosen = input.files?.[0];
    if (!chosen || !storage) return;
    say("");
    let message = "";
    let parsed: unknown;
    if (chosen.size > MAX_LIBRARY_BYTES) message = "That file is too large to be a unit file.";
    else {
      try {
        parsed = JSON.parse(await chosen.text());
      } catch {
        message = "That file is not an AeroTech unit file.";
      }
    }
    if (!message) {
      const result = fromAeroFile(parsed);
      if (!result.ok) message = result.message;
      else {
        const used = new Set((await storage.list()).map((e) => e.id));
        const write =
          "chassis" in result
            ? (() => {
                const chassis: FighterChassis = used.has(result.chassis.id) ? { ...result.chassis, id: crypto.randomUUID() } : result.chassis;
                return () => storage.saveChassis(chassis);
              })()
            : (() => {
                const record = used.has(result.record.id) ? { ...result.record, id: crypto.randomUUID() } : result.record;
                return () => storage.save(record);
              })();
        if ((await attempt(STORAGE_WRITE_FAILED, write)) && (await reload(storage))) say("Unit imported.");
      }
    }
    if (message) setProblem(message);
    input.value = "";
  };

  const readable = entries.filter((entry) => entry.record !== undefined || entry.chassis !== undefined);
  const broken = entries.filter((entry) => entry.record === undefined && entry.chassis === undefined);
  // Saved units under their editions, in the editions' order; an edition the app does not know comes last under its own id.
  const editionIds = [...AERO_EDITIONS.map((e) => e.id), ...new Set(readable.map(editionOf).filter((id) => !AERO_EDITIONS.some((e) => e.id === id)))];
  const types = AERO_EDITIONS.find((e) => e.id === draft.editionId)?.types ?? [];
  const row = types.find((t) => t.type === draft.unitType);
  const yearEras = yearErasOf(draft);
  const room = useEraRoom();
  const eraNeeded = missing.startsWith("The year");
  const eraOptions = [{ value: "", label: eraNeeded ? "Choose an era" : "Any era" }, ...eraList(erasForTechBase([...ERAS, ...SUB_ERAS], draft.techBase, draft.rulesLevel), [...ERAS, ...SUB_ERAS].find((era) => era.id === draft.era)).map((era) => eraChoice(era, room, eraOutside(era, draft.techBase, draft.rulesLevel)))];

  return (
    <div className="sr-page">
      <h1>BattleTech: AeroTech</h1>
      <p>Build aerospace and conventional fighters under the edition of the rules you play. Each unit is built under one edition and keeps its own figures.</p>
      {storage && !storage.persistent && <p className="bt-warning">This browser is not letting us save. Your units last until you close this tab.</p>}
      <div role="status">{status}</div>
      <div role="alert" className="bt-problem">
        {problem}
      </div>

      <PageTabs label="AeroTech">
        <PagePart id="units" name="My units">
          <section className="bt-section" aria-labelledby="aero-saved">
            <h2 id="aero-saved" ref={headingRef} tabIndex={-1}>
              Your AeroTech units
            </h2>
            {!listLoaded ? (
              <p role="status">Loading your AeroTech units.</p>
            ) : storage && entries.length === 0 && (
              <p ref={emptyRef} tabIndex={-1}>
                No units saved yet.
              </p>
            )}
            {editionIds.map((editionId) => {
              const here = readable.filter((e) => editionOf(e) === editionId);
              if (here.length === 0) return null;
              return (
                <div key={editionId} role="group" aria-label={aeroEditionName(editionId)}>
                  <h3>{aeroEditionName(editionId)}</h3>
                  <ul className="bt-list">
                    {here.map((entry) => {
                      const chassis = entry.chassis;
                      if (chassis) {
                        const chassisName = nameOf(entry);
                        const configurations = `${String(chassis.configurations.length)} configuration${chassis.configurations.length === 1 ? "" : "s"}`;
                        const expanded = openRows.has(entry.id);
                        return (
                          <li key={`omni-${entry.id}`} className="bt-row">
                            <span className="bt-row__text">
                              <strong>{chassisName}</strong>
                              {` OmniFighter, ${String(chassis.tons)} tons, ${configurations}`}
                              <span className="bt-row__credit">{typeLabel(chassis.editionId, chassis.base.unitType)}</span>
                            </span>
                            <span className="bt-row__actions">
                              <button
                                type="button"
                                className="bt-button bt-button--secondary"
                                aria-expanded={expanded}
                                aria-controls={`omni-configs-${entry.id}`}
                                aria-label={`Configurations of ${chassisName}`}
                                onClick={() => {
                                  const next = new Set(openRows);
                                  if (next.has(entry.id)) next.delete(entry.id);
                                  else next.add(entry.id);
                                  setOpenRows(next);
                                }}
                              >
                                Configurations
                              </button>
                              <Link className="bt-button" aria-label={`Open ${chassisName}`} to={editorHref(entry.id)}>
                                Open
                              </Link>
                              {hasRecordSheet(chassis.editionId, chassis.base.unitType) && (
                                <Link className="bt-button bt-button--secondary" aria-label={`Record sheet of ${chassisName}`} to={sheetHref(entry.id)}>
                                  Sheet
                                </Link>
                              )}
                              <button type="button" className="bt-button bt-button--secondary" aria-label={`Duplicate ${chassisName}`} onClick={() => { void duplicate(entry); }}>
                                Duplicate
                              </button>
                              <button
                                type="button"
                                className="bt-button bt-button--secondary"
                                aria-label={`Export ${chassisName}`}
                                onClick={() => {
                                  downloadAero(chassis);
                                  say("Export started.");
                                }}
                              >
                                Export
                              </button>
                              <button
                                type="button"
                                className="bt-button bt-button--secondary"
                                aria-label={`Delete ${chassisName}`}
                                onClick={(event) => {
                                  openerRef.current = event.currentTarget;
                                  setConfirming({ id: entry.id, name: chassisName });
                                }}
                              >
                                Delete
                              </button>
                            </span>
                            <div id={`omni-configs-${entry.id}`} className="bt-row__configs" hidden={!expanded}>
                              {expanded && (
                                <ConfigurationRows
                                  chassis={chassis}
                                  editorRoute={AERO_EDITOR}
                                  sheetRoute={AERO_SHEET}
                                  actions={(id, name) => {
                                    const resolved = fighterOmni.resolve(chassis, id);
                                    if (!resolved) return null;
                                    return (
                                      <button type="button" className="bt-button bt-button--secondary" aria-label={`Download for MegaMekLab (.blk): ${name}`} onClick={() => { void downloadFile(resolved); }}>
                                        Download for MegaMekLab (.blk)
                                      </button>
                                    );
                                  }}
                                  detail={(id) => {
                                    const resolved = fighterOmni.resolve(chassis, id);
                                    if (!resolved) return null;
                                    if (!catalog) return <span className="bt-row__credit">Working out the figures.</span>;
                                    const bv = aeroBattleValue(resolved, catalog);
                                    const cost = aeroCost(resolved, catalog);
                                    const parts = [bv === null ? undefined : `${aeroBvName(resolved.editionId)} ${bv.total.toLocaleString("en-US")}`, cost === null ? undefined : `${cost.total.toLocaleString("en-US")} C-bills`].filter((p) => p !== undefined);
                                    return parts.length === 0 ? null : <span className="bt-row__credit">{parts.join(", ")}</span>;
                                  }}
                                />
                              )}
                            </div>
                          </li>
                        );
                      }
                      const record = entry.record;
                      if (!record) return null;
                      const name = nameOf(entry);
                      return (
                        <li key={entry.id} className="bt-row">
                          <span className="bt-row__text">
                            <strong>{name}</strong> {record.tons} tons
                            <span className="bt-row__credit">{typeLabel(record.editionId, record.unitType)}</span>
                          </span>
                          <span className="bt-row__actions">
                            <Link className="bt-button" aria-label={`Open ${name}`} to={editorHref(record.id)}>
                              Open
                            </Link>
                            {hasRecordSheet(record.editionId, record.unitType) && (
                              <Link className="bt-button bt-button--secondary" aria-label={`Record sheet of ${name}`} to={sheetHref(record.id)}>
                                Sheet
                              </Link>
                            )}
                            <button
                              type="button"
                              className="bt-button bt-button--secondary"
                              aria-label={`Duplicate ${name}`}
                              onClick={() => {
                                void duplicate(entry);
                              }}
                            >
                              Duplicate
                            </button>
                            <button
                              type="button"
                              className="bt-button bt-button--secondary"
                              aria-label={`Export ${name}`}
                              onClick={() => {
                                downloadAero(record);
                                say("Export started.");
                              }}
                            >
                              Export
                            </button>
                            <button type="button" className="bt-button bt-button--secondary" aria-label={`Download for MegaMekLab (.blk): ${name}`} onClick={() => { void downloadFile(record); }}>
                              Download for MegaMekLab (.blk)
                            </button>
                            <button
                              type="button"
                              className="bt-button bt-button--secondary"
                              aria-label={`Delete ${name}`}
                              onClick={(event) => {
                                openerRef.current = event.currentTarget;
                                setConfirming({ id: entry.id, name });
                              }}
                            >
                              Delete
                            </button>
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
            {broken.length > 0 && (
              <ul className="bt-list">
                {broken.map((entry) => (
                  <li key={entry.id} className="bt-row">
                    <span className="bt-row__text">This saved unit cannot be read. {entry.unreadable}</span>
                    <span className="bt-row__actions">
                      <button
                        type="button"
                        className="bt-button bt-button--secondary"
                        onClick={(event) => {
                          openerRef.current = event.currentTarget;
                          setConfirming({ id: entry.id, name: "this unit" });
                        }}
                      >
                        Delete
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {confirming && (
              <div
                className="bt-confirm"
                role="group"
                aria-label="Confirm delete"
                onKeyDown={(event) => {
                  if (event.key === "Escape") cancel();
                }}
              >
                <p>{`Delete ${confirming.name}? This cannot be undone.`}</p>
                <span className="bt-row__actions">
                  <button
                    type="button"
                    className="bt-button"
                    onClick={() => {
                      void remove(confirming.id);
                    }}
                  >
                    Delete
                  </button>
                  <button type="button" ref={keepRef} className="bt-button bt-button--secondary" onClick={cancel}>
                    Keep
                  </button>
                </span>
              </div>
            )}
          </section>
        </PagePart>
        <PagePart id="new" name="Build a new unit">
          <section className="bt-section" aria-labelledby="aero-add">
            <h2 id="aero-add">Build a new unit</h2>
            <form
              className="bt-new"
              aria-label="Build a new unit"
              onSubmit={(event) => {
                event.preventDefault();
                void build();
              }}
            >
              <div className="bt-grid">
                <div className="bt-field">
                  <label htmlFor="bt-new-chassis">Name</label>
                  <input
                    id="bt-new-chassis"
                    required
                    value={draft.chassis}
                    onChange={(e) => {
                      setDraft({ ...draft, chassis: e.target.value });
                    }}
                  />
                </div>
                <TextField id="bt-new-model" label="Model" value={draft.model} onChange={(model) => { setDraft({ ...draft, model }); }} />
                <SelectField
                  id="bt-new-edition"
                  label="Edition"
                  className="bt-grid__wide"
                  value={draft.editionId}
                  options={AERO_EDITIONS.map((e) => {
                    const full = e.id === DEFAULT_AERO_EDITION ? `${e.name} (default)` : e.name;
                    // Narrower than 720 px the current rules show their play book alone (Total Warfare), and the whole name stays as the title.
                    return { value: e.id, label: room === 0 ? full : full.replace(/ \/ .* \(default\)$/, " (default)"), full };
                  })}
                  onChange={(editionId) => {
                    setDraft(settle({ ...draft, editionId }));
                  }}
                />
                <SelectField
                  id="bt-new-type"
                  label="Type"
                  value={draft.unitType}
                  options={typesAt(draft).map((t) => ({ value: t.type, label: t.label }))}
                  hint={row?.cite}
                  onChange={(unitType) => {
                    setDraft(settle({ ...draft, unitType }));
                  }}
                />
                {omniOffered && (
                  <label className="bt-check bt-grid__wide" htmlFor="bt-new-aero-omni">
                    <input
                      id="bt-new-aero-omni"
                      type="checkbox"
                      checked={omniWanted}
                      onChange={(event) => {
                        setOmniWanted(event.target.checked);
                      }}
                    />
                    Omni (a base with pods, and configurations of them)
                  </label>
                )}
                {draft.editionId === DEFAULT_AERO_EDITION && (
                  <LevelSelect
                    id="bt-new-level"
                    record={draft}
                    onChange={(rulesLevel) => {
                      setDraft(settle({ ...draft, rulesLevel }));
                    }}
                  />
                )}
                <div className="bt-grid__wide bt-yearera">
                  <NumberField
                    id="bt-new-year"
                    label="Year"
                    value={draft.year}
                    allowEmpty
                    hint={missing.startsWith("A year") ? missing : undefined}
                    onValid={(year) => {
                      setDraft(settle({ ...draft, year }));
                    }}
                  />
                  <SelectField
                    id="bt-new-era-pick"
                    label="Era"
                    value={eraNeeded ? "" : (yearEras.find((era) => era.id === draft.era)?.id ?? draft.era ?? "")}
                    options={eraOptions}
                    caption={eraNeeded ? undefined : eraCaptionText(yearEras.find((era) => era.id === draft.era) ?? [...ERAS, ...SUB_ERAS].find((era) => era.id === draft.era))}
                    hint={eraNeeded ? missing : undefined}
                    onChange={(era) => {
                      const next = { ...draft };
                      setEra(next, era);
                      setDraft(settle(next));
                    }}
                  />
                </div>
                {!missing.startsWith("A year") && (
                  <p className="bt-hint bt-grid__wide">{draft.editionId === DEFAULT_AERO_EDITION && draft.rulesLevel === "unlimited" ? UNLIMITED_NOTE : draft.editionId === DEFAULT_AERO_EDITION ? "The year sets the era and hides the tech bases and equipment that did not exist yet." : "Optional: these books print no dates, but a year still sets the era and the tech bases that existed."}</p>
                )}
                <SelectField
                  id="bt-new-tech"
                  label="Tech base"
                  value={draft.techBase}
                  options={techBaseOptionsFor(draft).map(([value, label]) => ({ value, label }))}
                  onChange={(techBase) => {
                    const next: AeroDraft = { ...draft, techBase: techBase === "clan" || techBase === "mixed" ? techBase : "inner-sphere" };
                    if (yearEras.length > 1) resolveEra(next);
                    setDraft(next);
                  }}
                />
                <NumberField id="bt-new-tons" label="Tons" value={draft.tons} min={0} hint={weightHint(row?.weight)} onValid={(tons) => { setDraft({ ...draft, tons: tons ?? 0 }); }} />
                <NumberField id="bt-new-thrust" label="Safe Thrust" value={draft.safeThrust} min={0} onValid={(safeThrust) => { setDraft({ ...draft, safeThrust: safeThrust ?? 0 }); }} />
              </div>
              <p className="bt-hint">
                {ready
                  ? `${omniOffered && omniWanted ? "An OmniFighter starts as a base with an empty Prime configuration. " : ""}You start with a standard engine, no fuel, no armor, no heat sinks and no equipment. The editor's rules check shows what is left to do.`
                  : `${aeroEditionName(draft.editionId)} lists no unit type we can build yet. Its construction steps are not in the app.`}
              </p>
              <button type="submit" className="bt-button" disabled={!canBuild}>
                Start building
              </button>
            </form>
            <details>
              <summary>Import a file</summary>
              <div className="bt-field">
                <label htmlFor="bt-file">Import a file</label>
                <input
                  id="bt-file"
                  type="file"
                  accept="application/json,.json"
                  aria-describedby="bt-file-hint"
                  disabled={!storage}
                  onChange={(event) => {
                    void upload(event);
                  }}
                />
                <p id="bt-file-hint" className="bt-hint">
                  One AeroTech unit file, as Export makes it. A unit whose id you already have is added as a new one.
                </p>
              </div>
            </details>
          </section>
        </PagePart>
        <PagePart id="ready" name="Ready-made">
          <section className="bt-section" aria-labelledby="aero-ready">
            <h2 id="aero-ready">Ready-made AeroTech units</h2>
          </section>
          <SelectField id="bt-ready-edition" label="Designs printed for" value={draft.editionId} options={AERO_EDITIONS.map((e) => ({ value: e.id, label: e.name }))} onChange={(editionId) => { setDraft(settle({ ...draft, editionId })); }} />
          {catalog !== undefined && <AeroReadyMadeList editionId={draft.editionId} catalog={catalog} onAdd={(record) => void addReadyMade(record)} />}
        </PagePart>
        <PagePart id="editions" name="Editions">
          <section className="bt-section" aria-labelledby="aero-editions">
            <h2 id="aero-editions">Editions</h2>
            <ul className="aero-editions">
              {AERO_EDITIONS.map((edition) => {
                const count = readable.filter((e) => editionOf(e) === edition.id).length;
                return (
                  <li key={edition.id}>
                    <h3>{edition.name}</h3>
                    {edition.id === DEFAULT_AERO_EDITION && (
                      <p>
                        <strong>Default edition</strong>
                      </p>
                    )}
                    <p className="bt-hint">{bookLines(edition).join("; ")}</p>
                    <p>{`Builds: ${edition.types.filter((t) => typeReady(edition.id, t.type)).map((t) => t.label).join(", ")}.`}</p>
                    {(aeroReadyMadeList(edition.id).length > 0 || aeroMagazineList(edition.id).length > 0 || sampsonAeroListFor(edition.id).length > 0 || pleiadesAeroListFor(edition.id).length > 0) && (
                      <details>
                        <summary>Ready-made designs for it</summary>
                        {aeroReadyMadeList(edition.id).length > 0 && <p className="bt-hint">{`Ready-made: ${String(aeroReadyMadeList(edition.id).length)} designs the book prints, under Ready-made.`}</p>}
                        {aeroMagazineList(edition.id).length > 0 && <p className="bt-hint">{`From magazines: ${String(aeroMagazineList(edition.id).length)} designs, under Ready-made.`}</p>}
                        {sampsonAeroListFor(edition.id).length > 0 && <p className="bt-hint">{`Fan-made: ${String(sampsonAeroListFor(edition.id).length)} Sampson Mechanized Industries designs (Archaeology-TRO), under Ready-made.`}</p>}
                        {pleiadesAeroListFor(edition.id).length > 0 && <p className="bt-hint">{`Fan-made: ${String(pleiadesAeroListFor(edition.id).length)} Pleiades Mechworks ${pleiadesAeroListFor(edition.id).length === 1 ? "design" : "designs"} (Fan TROs), under Ready-made.`}</p>}
                      </details>
                    )}
                    <p className="bt-hint">{count === 0 ? "No units saved." : `${String(count)} ${count === 1 ? "unit" : "units"} saved.`}</p>
                    <button
                      type="button"
                      className="bt-button bt-button--secondary"
                      onClick={() => {
                        setDraft((d) => settle({ ...d, editionId: edition.id }));
                        openPart("new", "bt-new-chassis");
                      }}
                    >
                      {`Build a unit under ${edition.name}`}
                    </button>
                  </li>
                );
              })}
              {/* The books that build fighters under a system of their own: the Rules of Warfare's one-page system, beside the AeroTech editions. */}
              {AERO_FIGHTER_EDITIONS.map((edition) => (
                <li key={edition.id}>
                  <h3>{edition.name}</h3>
                  <p className="bt-hint">{`${edition.book}, p. ${String(edition.page)}`}</p>
                  <p>{`Builds: Fighter (simplified) — ${edition.classes.map((klass) => `${klass.name} ${String(klass.armor)}`).join(" / ")} armor.`}</p>
                  <p className="bt-hint">A fighter is a class and a list of the rows its tables print: no engine, thrust, structure or heat (p. 70).</p>
                  <Link className="bt-button bt-button--secondary" to={AERO_FIGHTER}>
                    Build a simplified fighter
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </PagePart>
        <PagePart id="dropships" name="Ready-made DropShips">
          <ReadyMadeDropShips editionId={DROPSHIP_EDITION} />
        </PagePart>
      </PageTabs>

    </div>
  );
}
