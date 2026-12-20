// The record sheet page: one saved 'Mech as the sheet to print at the table, with a short bar above it (not printed).
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router";
import { digestProblem, loadDigest } from "@salvage-rights/shared";
import { loadCatalog } from "../rules/catalog";
import type { Catalog } from "../rules/catalog";
import { runChecks } from "../rules/checks";
import type { MechRecord } from "../rules/mech";
import { BASE, configurationTitle, primaryOf, resolveBase, resolveConfiguration } from "../rules/omni";
import type { OmniChassis } from "../rules/omni";
import { hasPowerPacks, installPack } from "../rules/power-packs";
import { baseOf, gameBase, gameOfPath, RULESETS, rulesetOf } from "../data/rulesets";
import { DEFAULT_EDITION } from "../data/editions";
import { homebrewSpecOf } from "../data/homebrew-designs";
import { pleiadesOmniOf } from "../rules/pleiades-designs";
import { homebrewDesignOf } from "../rules/homebrew-designs";
import { teamSampleSpecOf } from "../data/team-samples";
import { teamSampleRecordOf } from "../rules/team-samples";
import { solaris7OmniMechOf } from "../rules/solaris7-omnis";
import { solaris7MechOf } from "../rules/solaris7-units";
import RecordBoundary from "./RecordBoundary";
import RecordSheet from "./sheet/RecordSheet";
import { printHint, QuirksInPlayBox } from "./sheet/QuirkPage";
import { useQuirksInPlay } from "./sheet/quirks";
import { mechSheetQuirks, sheetTitle } from "./sheet/facts";
import { STORAGE_READ_FAILED, openFamilyStorage } from "./storage";
import { useGothicTheme } from "./gothic/theme";

type Loaded =
  | { state: "loading" }
  | { state: "missing" }
  | { state: "unreadable"; message: string }
  | { state: "failed"; message: string | undefined }
  | { state: "ready"; catalog: Catalog; record: MechRecord; chassis?: OmniChassis };

/** The sheet for the 'Mech named in the address; whatever goes wrong while drawing it is caught and offered a way out. */
export default function SheetPage() {
  const [params] = useSearchParams();
  const id = params.get("id") ?? "";
  return (
    <RecordBoundary key={id} id={id}>
      <SheetLoader />
    </RecordBoundary>
  );
}

function SheetLoader() {
  const [params] = useSearchParams();
  const id = params.get("id") ?? "";
  const asked = params.get("c") ?? undefined;
  const game = gameOfPath(useLocation().pathname);
  const [loaded, setLoaded] = useState<Loaded>({ state: "loading" });
  // Until the record is in hand the address says which game this is; then the record decides (the Sheet itself).
  useGothicTheme(game === "gothic" && loaded.state !== "ready");

  useEffect(() => {
    let live = true;
    void (async () => {
      try {
        const [storage, catalog] = await Promise.all([openFamilyStorage(), loadCatalog()]);
        const entry = await storage.get(id);
        if (!live) return;
        // An OmniMech prints one configuration at a time: the one named in the address, else the one asked for by its own id, else the Primary; `c=base` is the unloaded base.
        const showOmni = (chassis: OmniChassis, start?: string) => {
          const primary = primaryOf(chassis);
          const record =
            asked === BASE
              ? resolveBase(chassis)
              : ((asked ? resolveConfiguration(chassis, asked) : undefined) ?? (start ? resolveConfiguration(chassis, start) : undefined) ?? (primary && resolveConfiguration(chassis, primary.id)) ?? resolveBase(chassis));
          setLoaded({ state: "ready", catalog, record, chassis });
        };
        if (!entry) {
          const omni = pleiadesOmniOf(id, DEFAULT_EDITION, catalog);
          const spec = homebrewSpecOf(id);
          const team = teamSampleSpecOf(id);
          if (omni !== undefined) showOmni(omni.chassis, omni.configurationId);
          else if (spec?.family === "mech") setLoaded({ state: "ready", catalog, record: homebrewDesignOf(id, DEFAULT_EDITION, catalog) as MechRecord });
          else if (team?.family === "mech" && team.recordSheet === true) setLoaded({ state: "ready", catalog, record: teamSampleRecordOf(id, DEFAULT_EDITION, catalog) as MechRecord });
          else {
            const omniMech = await solaris7OmniMechOf(id, loadDigest);
            const record = omniMech === undefined ? await solaris7MechOf(id, catalog, loadDigest) : undefined;
            if (!live) return;
            if (omniMech !== undefined) showOmni(omniMech.chassis, omniMech.configurationId);
            else setLoaded(record === undefined ? { state: "missing" } : { state: "ready", catalog, record });
          }
        } else if (entry.chassis) showOmni(entry.chassis);
        else if (!entry.record) setLoaded({ state: "unreadable", message: entry.unreadable ?? "" });
        else setLoaded({ state: "ready", catalog, record: entry.record });
      } catch (error) {
        if (live) setLoaded({ state: "failed", message: digestProblem(error) });
      }
    })();
    return () => {
      live = false;
    };
  }, [id, asked]);

  if (loaded.state === "ready") return <Sheet record={loaded.record} catalog={loaded.catalog} chassis={loaded.chassis} />;
  // No heading while loading: the frame names the page after the first heading it finds, which should be the 'Mech's.
  if (loaded.state === "loading") return <div className="sr-page" role="status">Loading.</div>;
  return (
    <div className="sr-page">
      <h1>Record sheet</h1>
      {loaded.state === "failed" ? (
        <p role="alert" className="bt-problem">
          {loaded.message ?? STORAGE_READ_FAILED}
        </p>
      ) : (
        <p>{loaded.state === "missing" ? "That 'Mech is not saved on this device." : `This saved 'Mech cannot be read. ${loaded.message}`}</p>
      )}
      <p>
        <Link className="sr-action" to={`${baseOf(game)}/home`}>
          Back to {RULESETS[game].name}
        </Link>
      </p>
    </div>
  );
}

function Sheet({ record: saved, catalog, chassis }: { record: MechRecord; catalog: Catalog; chassis?: OmniChassis }) {
  // A reverse OmniMech prints with the power pack the address names, else with the installed one.
  const [params] = useSearchParams();
  const pack = params.get("pack");
  const record = useMemo(() => (pack === null ? saved : installPack(saved, pack)), [saved, pack]);
  const base = gameBase(record);
  const gothic = rulesetOf(record.editionId).game === "gothic";
  useGothicTheme(gothic);
  const [dazzle, setDazzle] = useState(false);
  const [inPlay, setInPlay] = useQuirksInPlay();
  const quirked = mechSheetQuirks(record, catalog) !== undefined;
  const errors = useMemo(() => runChecks(record, catalog).filter((f) => f.level === "error").length, [record, catalog]);
  return (
    <div className="sr-page bt-sheetpage">
      <div className="bt-sheetpage__bar">
        <h1 tabIndex={-1}>{`${sheetTitle(record)} record sheet`}</h1>
        <div className="bt-actions">
          <Link className="bt-back" to={`${base}/home`}>
            <span aria-hidden="true">&larr; </span>Your 'Mechs
          </Link>
          <Link className="bt-button bt-button--secondary" to={`${base}/editor?id=${encodeURIComponent(chassis ? chassis.id : record.id)}${chassis ? `&c=${encodeURIComponent(record.omni?.configurationId ?? BASE)}` : ""}`}>
            Edit
          </Link>
          <button
            type="button"
            className="bt-button"
            onClick={() => {
              window.print();
            }}
          >
            Print
          </button>
        </div>
        <p className="bt-hint">{printHint(quirked && inPlay)}</p>
        {quirked && <QuirksInPlayBox on={inPlay} onChange={setInPlay} />}
        {chassis && (
          <nav aria-label="Configurations" className="bt-actions">
            {[...chassis.configurations.map((c) => ({ id: c.id, label: configurationTitle(c) })), { id: BASE, label: "Base" }].map((c) => (
              <Link
                key={c.id}
                className="bt-button bt-button--secondary"
                aria-current={record.omni?.configurationId === c.id ? "page" : undefined}
                to={`${base}/sheet?id=${encodeURIComponent(chassis.id)}&c=${encodeURIComponent(c.id)}`}
              >
                {c.label}
              </Link>
            ))}
          </nav>
        )}
        {hasPowerPacks(record) && (
          <nav aria-label="Power packs" className="bt-actions">
            {(record.powerPacks ?? []).map((one) => (
              <Link
                key={one.id}
                className="bt-button bt-button--secondary"
                aria-current={one.stored === undefined ? "page" : undefined}
                to={`${base}/sheet?id=${encodeURIComponent(record.id)}&pack=${encodeURIComponent(one.id)}`}
              >
                {one.name}
              </Link>
            ))}
          </nav>
        )}
        {gothic && (
          <label className="bt-check">
            <input
              type="checkbox"
              checked={dazzle}
              onChange={(event) => {
                setDazzle(event.target.checked);
              }}
            />
            Show Dazzle Mode lines under each laser
          </label>
        )}
        {errors > 0 && <p role="status">{`This 'Mech has ${String(errors)} rules ${errors === 1 ? "error" : "errors"}. The sheet shows it as saved.`}</p>}
      </div>
      <RecordSheet record={record} catalog={catalog} dazzle={gothic && dazzle} quirksInPlay={quirked && inPlay} />
    </div>
  );
}
