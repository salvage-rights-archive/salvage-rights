// The AeroTech record sheet page: one saved fighter as the sheet to print at the table, with a short bar above it (not printed). A unit type or
// edition without a sheet yet gets a plain note and the way back, never an empty page.
import { digestProblem, loadDigest } from "@salvage-rights/shared";
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { aeroEditionName } from "../../data/aero";
import { DEFAULT_EDITION } from "../../data/editions";
import { sheetProfileFor } from "../../data/aero-sheet";
import { teamSampleSpecOf } from "../../data/team-samples";
import { teamSampleRecordOf } from "../../rules/team-samples";
import { pleiadesAeroOf } from "../../rules/pleiades-aero";
import { sampsonAeroOf } from "../../rules/sampson-aero";
import { solaris7FighterOf } from "../../rules/solaris7-fighters";
import { solaris7OmniFighterOf } from "../../rules/solaris7-omnis";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import type { AeroRecord } from "../../rules/aero";
import { checkAero } from "../../rules/aero-checks";
import { fighterOmni } from "../../rules/aero-omni";
import type { FighterChassis } from "../../rules/aero-omni";
import { BASE, omniLinkOf, primaryOf } from "../../rules/omni-core";
import AeroBoundary from "./AeroBoundary";
import FighterSheet from "./sheet/FighterSheet";
import BattleSpaceSheet from "./battlespace/BattleSpaceSheet";
import { hasRecordSheet } from "./edit";
import { AERO_HOME, editorHref } from "./routes";
import { openAeroStorage } from "./storage";
import { STORAGE_READ_FAILED } from "../storage";
import "./aero.scss";

type Loaded =
  | { state: "loading" }
  | { state: "missing" }
  | { state: "unreadable"; message: string }
  | { state: "failed"; message: string | undefined }
  | { state: "ready"; catalog: Catalog; record: AeroRecord; /** The saved unit or chassis the sheet is of, for the link back to its editor. */ savedId: string; chassis: boolean };

/** The sheet for the unit named in the address; whatever goes wrong while drawing it is caught and offered a way out. */
export default function AeroSheetPage() {
  const [params] = useSearchParams();
  const id = params.get("id") ?? "";
  return (
    <AeroBoundary key={id} id={id}>
      <SheetLoader id={id} />
    </AeroBoundary>
  );
}

function SheetLoader({ id }: { id: string }) {
  const [params] = useSearchParams();
  const configuration = params.get("c") ?? undefined;
  const [loaded, setLoaded] = useState<Loaded>({ state: "loading" });
  useEffect(() => {
    let live = true;
    void (async () => {
      try {
        const [storage, catalog] = await Promise.all([openAeroStorage(), loadCatalog()]);
        const entry = await storage.get(id);
        if (!live) return;
        // An OmniFighter chassis prints one configuration, or the base (c=base); the one asked for by its own id, else the Primary, where the address names none.
        const showOmni = (chassis: FighterChassis, savedId: string, start?: string) => {
          const wanted = configuration === BASE || chassis.configurations.some((c) => c.id === configuration) ? configuration : (start ?? primaryOf(chassis)?.id);
          const record = fighterOmni.resolve(chassis, wanted ?? BASE) ?? fighterOmni.resolve(chassis, BASE);
          if (record) setLoaded({ state: "ready", catalog, record, savedId, chassis: true });
          else setLoaded({ state: "unreadable", message: "" });
        };
        if (!entry) {
          const team = teamSampleSpecOf(id);
          // A Sampson Mechanized Industries design (the Archaeology-TRO) or a Pleiades Mechworks one prints straight from its spec, as a team sample does.
          const sampson = sampsonAeroOf(id, catalog) ?? pleiadesAeroOf(id, catalog);
          if (team?.family === "aero" && team.recordSheet === true) setLoaded({ state: "ready", catalog, record: teamSampleRecordOf(id, DEFAULT_EDITION, catalog) as AeroRecord, savedId: id, chassis: false });
          else if (sampson !== undefined) setLoaded({ state: "ready", catalog, record: sampson, savedId: id, chassis: false });
          else {
            const omni = await solaris7OmniFighterOf(id, loadDigest);
            const fighter = omni === undefined ? await solaris7FighterOf(id, loadDigest) : undefined;
            if (!live) return;
            if (omni !== undefined) showOmni(omni.chassis, omni.chassis.id, omni.configurationId);
            else setLoaded(fighter === undefined ? { state: "missing" } : { state: "ready", catalog, record: fighter, savedId: id, chassis: false });
          }
        } else if (entry.chassis) showOmni(entry.chassis, entry.id);
        else if (!entry.record) setLoaded({ state: "unreadable", message: entry.unreadable ?? "" });
        else setLoaded({ state: "ready", catalog, record: entry.record, savedId: entry.id, chassis: false });
      } catch (error) {
        if (live) setLoaded({ state: "failed", message: digestProblem(error) });
      }
    })();
    return () => {
      live = false;
    };
  }, [id, configuration]);

  if (loaded.state === "ready") return <Sheet record={loaded.record} catalog={loaded.catalog} savedId={loaded.savedId} configuration={loaded.chassis ? (omniLinkOf(loaded.record.omni)?.configurationId ?? BASE) : undefined} />;
  // No heading while loading: the frame names the page after the first heading it finds, which should be the unit's.
  if (loaded.state === "loading") return <div className="sr-page" role="status">Loading.</div>;
  return (
    <div className="sr-page">
      <h1>Record sheet</h1>
      {loaded.state === "failed" ? (
        <p role="alert" className="bt-problem">
          {loaded.message ?? STORAGE_READ_FAILED}
        </p>
      ) : (
        <p>{loaded.state === "missing" ? "That unit is not saved on this device." : `This saved unit cannot be read. ${loaded.message}`}</p>
      )}
      <p>
        <Link className="sr-action" to={AERO_HOME}>
          Back to AeroTech
        </Link>
      </p>
    </div>
  );
}

function Sheet({ record, catalog, savedId, configuration }: { record: AeroRecord; catalog: Catalog; savedId: string; configuration?: string | undefined }) {
  const profile = sheetProfileFor(record.editionId, record.unitType);
  const bsSheet = record.bs !== undefined && hasRecordSheet(record.editionId, record.unitType);
  const errors = useMemo(() => checkAero(record, catalog).filter((f) => f.level === "error").length, [record, catalog]);
  const title = `${record.name.chassis} ${record.name.model}`.trim() || "Unnamed unit";
  return (
    <div className="sr-page bt-sheetpage">
      <div className="bt-sheetpage__bar">
        <h1 tabIndex={-1}>{`${title} record sheet`}</h1>
        <div className="bt-actions">
          <Link className="bt-back" to={AERO_HOME}>
            <span aria-hidden="true">&larr; </span>Your AeroTech units
          </Link>
          <Link className="bt-button bt-button--secondary" to={editorHref(savedId, configuration)}>
            Edit
          </Link>
          {(profile || bsSheet) && (
            <button
              type="button"
              className="bt-button"
              onClick={() => {
                window.print();
              }}
            >
              Print
            </button>
          )}
        </div>
        {profile || bsSheet ? (
          <p className="bt-hint">Prints on one page, Letter or A4. In the print dialog, turn off headers and footers.</p>
        ) : (
          <p role="status">{`We have no record sheet for this unit type under ${aeroEditionName(record.editionId)}.`}</p>
        )}
        {record.notes["notes"] !== undefined && record.notes["notes"] !== "" && (
          <p className="bt-hint bt-unit-note" data-testid="aero-note">
            {record.notes["notes"]}
          </p>
        )}
        {(profile || bsSheet) && errors > 0 && <p role="status">{`This unit has ${String(errors)} rules ${errors === 1 ? "error" : "errors"}. The sheet shows it as saved.`}</p>}
      </div>
      {bsSheet ? <BattleSpaceSheet record={record} /> : profile && <FighterSheet record={record} catalog={catalog} profile={profile} />}
    </div>
  );
}
