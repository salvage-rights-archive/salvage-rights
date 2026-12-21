import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { editionName } from "../data/editions";
import { asksLevels, rulesetOf } from "../data/rulesets";
import { loadCatalog } from "../rules/catalog";
import { fitToEdition, importEdition, importLacks, lackNotes, omniImportLacks } from "../rules/copy-edition";
import { protoImportLacks } from "../rules/protomech/copy";
import { DEFAULT_LEVEL, levelRow } from "../rules/levels";
import { UNIT_TYPE_OF, fromMordel, importOmniSet, importOmniSingle, omniFacts, parseMordelRef } from "../rules/mordel";
import type { OmniImport } from "../rules/mordel";
import { megamekLink, parseMtfActuators } from "../rules/mtf";
import type { MtfActuators } from "../rules/mtf";
import { fromMordelProto } from "../rules/protomech/mordel";
import { vehicleChassisImportLacks, vehicleImportLacks } from "../rules/vehicle/copy";
import { fromMordelVehicle, importVehicleOmniSet, importVehicleOmniSingle } from "../rules/vehicle/mordel";
import type { VehicleOmniImport } from "../rules/vehicle/mordel";
import type { VehicleRecord } from "../rules/vehicle/vehicle";
import { vehicleEditorHref } from "./vehicle/routes";
import { openVehicleStorage } from "./vehicle/storage";
import { editorHref } from "./protomech/routes";
import { openProtoStorage } from "./protomech/storage";
import type { MechRecord } from "../rules/mech";
import { CLASSIC_TYPES, classicTypeRow, homeHref, mordelHref, parseClassicType } from "./classicTypes";
import type { ClassicType } from "./classicTypes";
import UnitTypeNav from "./UnitTypeNav";
import { createMordelClient } from "./mordel-client";
import type { MordelClient, MordelListRow } from "./mordel-client";
import { STORAGE_READ_FAILED, STORAGE_WRITE_FAILED, openFamilyStorage } from "./storage";
import type { FamilyStorage } from "./storage";

export interface ImportPageProps {
  /** How a client is made from a key. Tests pass their own; the page uses the real one. */
  makeClient?: (key: string, onWait?: () => void) => MordelClient;
}

/** What "My designs" calls each kind of unit mordel.net serves. */
const KIND_NAMES: Record<string, string> = { bm: "BattleMech", im: "IndustrialMech", pm: "ProtoMech", cv: "Combat vehicle" };

/** The Classic kind each of mordel.net's unit types belongs to, so a unit of another kind can be pointed at its own page. */
const TYPE_OF_MORDEL = (unitType: string): ClassicType | undefined => CLASSIC_TYPES.find((row) => row.mordel.includes(unitType))?.id;

/** Most variants one import fetches: the API allows 120 requests a minute. */
const MAX_VARIANTS = 12;
const defaultMakeClient = (key: string, onWait?: () => void) => createMordelClient({ key, onWait });

export default function ImportPage({ makeClient = defaultMakeClient }: ImportPageProps) {
  const navigate = useNavigate();
  // One kind of unit at a time, as on the Classic home: `?type=` picks it (BattleMechs without one), and the search, the box and the list are that kind's alone.
  const [params] = useSearchParams();
  const type = parseClassicType(params.get("type"));
  const here = classicTypeRow(type);
  /** The kind a unit named in the box turned out to be, when it is not this page's: the page offers to switch to it and imports nothing. */
  const [elsewhere, setElsewhere] = useState<ClassicType>();
  const [storage, setStorage] = useState<FamilyStorage>();
  const [storedKey, setStoredKey] = useState<string>();
  const [builtUnder, setBuiltUnder] = useState<string>();
  const [typedKey, setTypedKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  // An entry elsewhere in the app may name the unit to import (?ref=bm 474).
  const asked = parseMordelRef(params.get("ref") ?? "") === null ? "" : (params.get("ref") ?? "");
  const [reference, setReference] = useState(asked);
  const [status, setStatus] = useState("");
  const [problem, setProblem] = useState("");
  const waiting = () => {
    setStatus("Waiting for mordel.net…");
  };
  const [busy, setBusy] = useState(false);
  const [testing, setTesting] = useState(false);
  const [designs, setDesigns] = useState<{ rows: MordelListRow[]; truncated: boolean }>();

  /** Runs a storage action; when it rejects, shows the fixed message and returns false. */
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

  // Storage is read in steps; a page closed in between (or a test that has ended) is not updated, since its window may be gone.
  useEffect(() => {
    let live = true;
    void (async () => {
      try {
        const s = await openFamilyStorage();
        if (!live) return;
        setStorage(s);
        const key = await s.getKey();
        if (!live) return;
        setStoredKey(key);
        const edition = await s.getEdition();
        if (!live) return;
        setBuiltUnder(editionName(edition));
      } catch {
        if (live) setProblem(STORAGE_READ_FAILED);
      }
    })();
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    if (!storedKey) return;
    let current = true;
    void makeClient(storedKey)
      .myUnits()
      .then((result) => {
        if (!current) return;
        if (result.ok) setDesigns(result.value);
        else setProblem(result.message);
      });
    return () => {
      current = false;
    };
  }, [storedKey, makeClient]);

  const testKey = async () => {
    const key = (storedKey ?? typedKey).trim();
    setStatus("");
    setProblem("");
    if (!key) {
      setProblem("Type your key first.");
      return;
    }
    setTesting(true);
    try {
      const result = await makeClient(key, waiting).testKey();
      if (result.ok) setStatus("That key works.");
      else setProblem(result.message);
    } finally {
      setTesting(false);
    }
  };

  const saveKey = async () => {
    setStatus("");
    setProblem("");
    const key = typedKey.trim();
    if (!key || !storage) {
      setProblem("Type your key first.");
      return;
    }
    const saved = await attempt(STORAGE_WRITE_FAILED, () => storage.setKey(key));
    if (!saved) return;
    setStoredKey(key);
    setTypedKey("");
    setShowKey(false);
  };

  const removeKey = async () => {
    if (!storage) return;
    setStatus("");
    setProblem("");
    if (!(await attempt(STORAGE_WRITE_FAILED, () => storage.clearKey()))) return;
    setStoredKey(undefined);
    setDesigns(undefined);
  };

  const importUnit = useCallback(
    async (unitType: string, id: number) => {
      if (!storage || !storedKey) return;
      setProblem("");
      setStatus("");
      if (unitType !== "pm" && unitType !== "cv" && !Object.hasOwn(UNIT_TYPE_OF, unitType)) {
        setProblem("mordel.net offers BattleMechs, IndustrialMechs, ProtoMechs and combat vehicles; this unit is none of them.");
        return;
      }
      setBusy(true);
      try {
        setStatus("Loading the equipment table…");
        const catalog = await loadCatalog();
        setStatus("");
        const fetched = await makeClient(storedKey, waiting).unit(unitType, id);
        if (!fetched.ok) {
          setProblem(fetched.message);
          return;
        }
        const stored = await storage.getEdition();
        const now = new Date().toISOString();
        const newId = () => crypto.randomUUID();
        if (unitType === "pm") {
          // A ProtoMech is its own kind of record, kept in its own store and opened in the ProtoMech editor.
          const place = importEdition(stored, "protomech");
          const made = fromMordelProto(fetched.value, catalog, place.editionId, now, newId);
          if (!made.ok) {
            setProblem(made.message);
            return;
          }
          // Under an edition that dates nothing and marks no levels (Master Rules, Revised) the ProtoMech has no year, era or level, as a 'Mech imported there has none.
          const proto = fitToEdition(made.record);
          const protoStorage = await openProtoStorage();
          if (!(await attempt(STORAGE_WRITE_FAILED, () => protoStorage.save(proto)))) return;
          // What the edition it lands in lacks of it follows the level, as for a 'Mech.
          void navigate(editorHref(proto.id), { state: { notes: [...(place.note ? [place.note] : []), ...(asksLevels(rulesetOf(proto.editionId)) ? [`Rules level set to ${levelRow(proto.rulesLevel ?? DEFAULT_LEVEL, rulesetOf(proto.editionId)).label}, the lowest level that accepts everything this design uses.`] : []), ...lackNotes(proto.editionId, protoImportLacks(proto, catalog)), ...made.notes] } });
          return;
        }
        if (unitType === "cv") {
          // A combat vehicle is its own kind of record, kept in the vehicle store and opened in the vehicle editor; an OmniVehicle comes in as a
          // chassis, its base and each variant it lists, as an OmniMech does.
          const place = importEdition(stored, "vehicle");
          const made = fromMordelVehicle(fetched.value, catalog, place.editionId, now, newId);
          if (!made.ok) {
            setProblem(made.message);
            return;
          }
          const vehicles = await openVehicleStorage();
          const levelNote = (rulesLevel: VehicleRecord["rulesLevel"], editionId: string) =>
            asksLevels(rulesetOf(editionId)) ? [`Rules level set to ${levelRow(rulesLevel ?? DEFAULT_LEVEL, rulesetOf(editionId)).label}, the lowest level that accepts everything this design uses.`] : [];
          const vehicleFacts = omniFacts(fetched.value);
          if (vehicleFacts.omni) {
            const client = makeClient(storedKey, waiting);
            const convert = (value: unknown) => {
              const r = fromMordelVehicle(value, catalog, place.editionId, now, newId);
              return r.ok ? r : undefined;
            };
            const baseId = vehicleFacts.isBase ? (vehicleFacts.id ?? id) : vehicleFacts.baseId;
            let baseValue: unknown = vehicleFacts.isBase ? fetched.value : undefined;
            if (baseValue === undefined && baseId !== null) {
              setStatus("Loading the base chassis…");
              const got = await client.unit("cv", baseId);
              if (got.ok) baseValue = got.value;
            }
            const base = baseValue === undefined ? undefined : convert(baseValue);
            let omni: VehicleOmniImport;
            if (!base) {
              omni = importVehicleOmniSingle(made.record, catalog, newId, baseId === null ? "This variant names no base (its base may be another member's private unit)." : "The base chassis could not be loaded.", made.fixedIds);
            } else {
              const listed = omniFacts(baseValue).variantIds;
              const wanted = [...new Set([...(vehicleFacts.isBase ? [] : [id]), ...listed])].slice(0, MAX_VARIANTS);
              const variants: VehicleRecord[] = [];
              const missed: string[] = [];
              let at = 0;
              for (const variantId of wanted) {
                at += 1;
                let value: unknown;
                if (variantId === id && !vehicleFacts.isBase) value = fetched.value;
                else {
                  setStatus(`Loading configuration ${String(at)} of ${String(wanted.length)}…`);
                  const got = await client.unit("cv", variantId);
                  if (got.ok) value = got.value;
                }
                const converted = value === undefined ? undefined : convert(value);
                if (converted) variants.push(converted.record);
                else missed.push(String(variantId));
              }
              omni = importVehicleOmniSet(base.record, variants, catalog, newId);
              if (missed.length > 0) omni.notes.push(`These variants could not be loaded and were left out: ${missed.join(", ")}.`);
              if (listed.length + (vehicleFacts.isBase ? 0 : 1) > MAX_VARIANTS) omni.notes.push(`Only the first ${String(MAX_VARIANTS)} variants were imported.`);
              omni.notes.push(...base.notes);
            }
            setStatus("");
            const chassis = fitToEdition(omni.chassis);
            if (!(await attempt(STORAGE_WRITE_FAILED, () => vehicles.saveChassis(chassis)))) return;
            const notes = [...(place.note ? [place.note] : []), ...levelNote(chassis.rulesLevel, chassis.editionId), ...lackNotes(chassis.editionId, vehicleChassisImportLacks(chassis, catalog)), ...omni.notes];
            void navigate(vehicleEditorHref(chassis.id), { state: { notes } });
            return;
          }
          const record = fitToEdition(made.record);
          if (!(await attempt(STORAGE_WRITE_FAILED, () => vehicles.save(record)))) return;
          const notes = [...(place.note ? [place.note] : []), ...levelNote(record.rulesLevel, record.editionId), ...lackNotes(record.editionId, vehicleImportLacks(record, catalog)), ...made.notes];
          void navigate(vehicleEditorHref(record.id), { state: { notes } });
          return;
        }
        const facts = omniFacts(fetched.value);
        // One more request (of the 120 a minute) for each unit's .mtf file, which says which arm actuators it has and which fixed parts are armored. Optional: advice, not refusal.
        const loadMtf = async (value: unknown): Promise<{ mtf?: MtfActuators; note?: string }> => {
          const link = megamekLink(value);
          if (!link) return { note: "Mordel gave no .mtf file for this unit, so the arm actuators are worked out from the equipment instead." };
          setStatus("Loading the unit's .mtf file…");
          const file = await makeClient(storedKey, waiting).file(link);
          const parsed = file.ok ? parseMtfActuators(file.value) : undefined;
          return parsed ? { mtf: parsed } : { note: "Mordel's .mtf file for this unit could not be read, so the arm actuators are worked out from the equipment instead." };
        };
        const { mtf, note: mtfNote } = await loadMtf(fetched.value);
        setStatus("");
        // The stored edition, unless it does not build this kind of unit (an IndustrialMech, say): then the default edition, and the notes say so.
        let edition = stored;
        let result = fromMordel(fetched.value, catalog, edition, now, newId, unitType, mtf);
        if (!result.ok) {
          setProblem(result.message);
          return;
        }
        const place = importEdition(edition, facts.omni ? "omnimech" : result.record.unitType ?? "mech");
        if (place.editionId !== edition) {
          edition = place.editionId;
          result = fromMordel(fetched.value, catalog, edition, now, newId, unitType, mtf);
          if (!result.ok) {
            setProblem(result.message);
            return;
          }
        }
        if (place.note) result.notes.unshift(place.note);
        if (mtfNote) result.notes.push(mtfNote);
        if (facts.omni) {
          // An OmniMech: a [BASE] unit and its variants become one chassis. Any unit that cannot be had is left out with a note; with no
          // base at all the one unit comes in as a one-configuration chassis (the labelled fallback).
          const client = makeClient(storedKey, waiting);
          const convert = (value: unknown, file?: MtfActuators) => {
            const r = fromMordel(value, catalog, edition, now, newId, unitType, file);
            return r.ok ? r : undefined;
          };
          let made: OmniImport;
          const baseId = facts.isBase ? (facts.id ?? id) : facts.baseId;
          let baseValue: unknown = facts.isBase ? fetched.value : undefined;
          if (baseValue === undefined && baseId !== null) {
            setStatus("Loading the base chassis…");
            const got = await client.unit(unitType, baseId);
            if (got.ok) baseValue = got.value;
          }
          const base = baseValue === undefined ? undefined : convert(baseValue, baseValue === fetched.value ? mtf : (await loadMtf(baseValue)).mtf);
          if (!base) {
            made = importOmniSingle(result.record, catalog, newId, baseId === null ? "This variant names no base (its base may be another member's private unit)." : "The base chassis could not be loaded.", result.fixedIds);
          } else {
            const listed = omniFacts(baseValue).variantIds;
            const wanted = [...new Set([...(facts.isBase ? [] : [id]), ...listed])].slice(0, MAX_VARIANTS);
            const variants: MechRecord[] = [];
            const variantFixed: (string[] | undefined)[] = [];
            const missed: string[] = [];
            let at = 0;
            for (const variantId of wanted) {
              at += 1;
              let value: unknown;
              if (variantId === id && !facts.isBase) value = fetched.value;
              else {
                setStatus(`Loading configuration ${String(at)} of ${String(wanted.length)}…`);
                const got = await client.unit(unitType, variantId);
                if (got.ok) value = got.value;
              }
              const converted = value === undefined ? undefined : convert(value, value === fetched.value ? mtf : (await loadMtf(value)).mtf);
              if (converted) {
                variants.push(converted.record);
                variantFixed.push(converted.fixedIds);
              }
              else missed.push(String(variantId));
            }
            made = importOmniSet(base.record, variants, newId, variantFixed);
            if (missed.length > 0) made.notes.push(`These variants could not be loaded and were left out: ${missed.join(", ")}.`);
            if (listed.length + (facts.isBase ? 0 : 1) > MAX_VARIANTS) made.notes.push(`Only the first ${String(MAX_VARIANTS)} variants were imported.`);
            made.notes.push(...base.notes);
          }
          setStatus("");
          if (mtfNote) made.notes.push(mtfNote);
          if (place.note) made.notes.unshift(place.note);
          const chassis = fitToEdition(made.chassis);
          if (!(await attempt(STORAGE_WRITE_FAILED, () => storage.saveOmni(chassis)))) return;
          // What the edition lacks of the base and its configurations, after the note that says where the chassis landed (plan 1998, task 13).
          made.notes.splice(place.note ? 1 : 0, 0, ...lackNotes(chassis.editionId, omniImportLacks(chassis, catalog)));
          void navigate(`/battletech/classic/editor?id=${encodeURIComponent(chassis.id)}`, { state: { notes: made.notes } });
          return;
        }
        const record = fitToEdition(result.record);
        if (!(await attempt(STORAGE_WRITE_FAILED, () => storage.save(record)))) return;
        // Third, what the edition the unit lands in lacks of it, as a copy says it (plan 1998, task 13).
        void navigate(`/battletech/classic/editor?id=${encodeURIComponent(result.record.id)}`, {
          state: { notes: [...(asksLevels(rulesetOf(record.editionId)) ? [`Rules level set to ${levelRow(record.rulesLevel ?? DEFAULT_LEVEL, rulesetOf(record.editionId)).label}, the lowest level that accepts everything this design uses.`] : []), ...lackNotes(record.editionId, importLacks(record, catalog)), ...result.notes] },
        });
      } catch {
        setStatus("");
        setProblem("We could not import that 'Mech. Try again.");
      } finally {
        setBusy(false);
      }
    },
    [storage, storedKey, makeClient, navigate, attempt],
  );

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setElsewhere(undefined);
    const ref = parseMordelRef(reference);
    if (!ref) {
      setProblem("Enter a unit number such as 474, or a mordel.net address.");
      setStatus("");
      return;
    }
    // A number alone means the kind this page is on; a kind written first (or in the address) must be this page's.
    const bare = /^\d+$/.test(reference.trim());
    const unitType = bare ? (here.mordel[0] ?? ref.unitType) : ref.unitType;
    if (!here.mordel.includes(unitType)) {
      const other = TYPE_OF_MORDEL(unitType);
      setStatus("");
      setProblem(
        other === undefined
          ? "mordel.net offers BattleMechs, IndustrialMechs, ProtoMechs and combat vehicles; this unit is none of them. Nothing was imported."
          : `That is a ${classicTypeRow(other).one}, and this page imports ${here.lower}. Nothing was imported.`,
      );
      setElsewhere(other);
      return;
    }
    void importUnit(unitType, ref.id);
  };

  const ownRows = designs?.rows.filter((row) => here.mordel.includes(row.unitType)) ?? [];

  return (
    <div className="sr-page">
      <h1>Import from Mordel</h1>
      <p>
        Uses the mordel.net API built by MordelBlacknight.{" "}
        <a href="https://www.mordel.net/" target="_blank" rel="noreferrer">
          mordel.net
        </a>
      </p>
      {builtUnder && <p>Built under: {builtUnder}</p>}
      <UnitTypeNav current={type} href={mordelHref} />

      {here.mordel.length === 0 ? (
        <section className="bt-section" aria-labelledby="bt-none">
          <h2 id="bt-none">{`mordel.net has no ${here.lower}`}</h2>
          <p>mordel.net serves BattleMechs, IndustrialMechs, ProtoMechs and combat vehicles only. Import a {here.one} from a MegaMekLab file instead: the box is on its own page.</p>
          <p>
            <Link className="bt-button" to={homeHref(type)}>
              {`Import a ${here.one} file`}
            </Link>
          </p>
        </section>
      ) : (
      <>
      <section className="bt-section" aria-labelledby="bt-key">
        <h2 id="bt-key">Your key</h2>
        {asked !== "" && !storedKey && <p>{`To import Mordel unit ${asked}, save your own Mordel key here first. The unit is then filled in below, ready to import.`}</p>}
        {storedKey ? (
          <>
            <p>A key is saved on this device.</p>
            <span className="bt-row__actions">
              <button
                type="button"
                className="bt-button bt-button--secondary"
                disabled={testing}
                onClick={() => {
                  void testKey();
                }}
              >
                Test key
              </button>
              <button
                type="button"
                className="bt-button bt-button--secondary"
                onClick={() => {
                  void removeKey();
                }}
              >
                Remove key
              </button>
            </span>
          </>
        ) : (
          <>
            <div className="bt-field">
              <label htmlFor="bt-key-field">Mordel key</label>
              <input
                id="bt-key-field"
                type={showKey ? "text" : "password"}
                autoComplete="off"
                spellCheck={false}
                value={typedKey}
                onChange={(event) => {
                  setTypedKey(event.target.value);
                }}
              />
              <button
                type="button"
                className="bt-button bt-button--secondary"
                aria-pressed={showKey}
                onClick={() => {
                  setShowKey(!showKey);
                }}
              >
                {showKey ? "Hide key" : "Show key"}
              </button>
            </div>
            <span className="bt-row__actions">
              <button
                type="button"
                className="bt-button bt-button--secondary"
                disabled={testing}
                onClick={() => {
                  void testKey();
                }}
              >
                Test key
              </button>
              <button
                type="button"
                className="bt-button"
                disabled={!storage}
                onClick={() => {
                  void saveKey();
                }}
              >
                Save key
              </button>
            </span>
          </>
        )}
        <p className="bt-hint">Your key is kept on this device and is sent only to mordel.net.</p>
      </section>

      <div role="status">{status}</div>
      <div role="alert" className="bt-problem">
        {problem}
      </div>
      {elsewhere && (
        <p>
          <Link className="sr-action" to={mordelHref(elsewhere)}>
            {`Switch to ${classicTypeRow(elsewhere).label} to import it`}
          </Link>
        </p>
      )}

      {storedKey && (
        <>
          <section className="bt-section" aria-labelledby="bt-unit">
            <h2 id="bt-unit">{`Import a ${here.one}`}</h2>
            <p className="bt-hint">
              {type === "mech"
                ? "A number alone is a BattleMech. Put im first for an IndustrialMech: im 12. A mordel.net address says its own kind."
                : `A number alone is a ${here.one}. A mordel.net address says its own kind, and a unit of another kind is not imported.`}
            </p>
            <form onSubmit={submit}>
              <div className="bt-field">
                <label htmlFor="bt-ref">Unit number or address</label>
                <input
                  id="bt-ref"
                  type="text"
                  autoComplete="off"
                  spellCheck={false}
                  value={reference}
                  onChange={(event) => {
                    setReference(event.target.value);
                  }}
                />
                <button type="submit" className="bt-button" disabled={busy}>
                  Import
                </button>
              </div>
            </form>
          </section>

          <section className="bt-section" aria-labelledby="bt-designs">
            <h2 id="bt-designs">My designs</h2>
            {designs && ownRows.length === 0 && <p>You have no designs of this kind on mordel.net yet.</p>}
            {designs && ownRows.length > 0 && (
              <ul className="bt-list">
                {ownRows.map((row) => (
                  <li key={`${row.unitType}-${row.id}`} className="bt-row">
                    <span className="bt-row__text">
                      <strong>{row.name}</strong> {`${KIND_NAMES[row.unitType] ?? row.unitType}, ${String(row.tons)} tons`}, designed by {row.designer || "an unnamed designer"}
                    </span>
                    <button
                      type="button"
                      className="bt-button"
                      disabled={busy}
                      aria-label={`Import ${row.name}`}
                      onClick={() => {
                        void importUnit(row.unitType, row.id);
                      }}
                    >
                      Import
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {designs?.truncated && (
              <p className="bt-hint">This list is cut short. mordel.net has more of your designs than we can show here.</p>
            )}
          </section>
        </>
      )}
      </>
      )}
      <p>
        <Link className="sr-action" to={homeHref(type)}>
          Back to Classic BattleTech
        </Link>
      </p>
    </div>
  );
}
