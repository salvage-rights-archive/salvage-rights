// The vehicle record sheet page: one saved Combat Vehicle, a built-in Pleiades design or a team sample with a built sheet, as the sheet to print at the table, with a short bar above it (not printed).
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { digestProblem, loadDigest } from "@salvage-rights/shared";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import { BASE, omniLinkOf, primaryOf } from "../../rules/omni-core";
import { DEFAULT_EDITION } from "../../data/editions";
import { homebrewSpecOf } from "../../data/homebrew-designs";
import { homebrewDesignOf } from "../../rules/homebrew-designs";
import { solaris7OmniVehicleOf } from "../../rules/solaris7-omnis";
import { solaris7VehicleOf } from "../../rules/solaris7-vehicles";
import { teamSampleSpecOf } from "../../data/team-samples";
import { teamSampleRecordOf } from "../../rules/team-samples";
import { vehicleOmni } from "../../rules/vehicle/omni";
import type { VehicleChassis } from "../../rules/vehicle/omni";
import type { VehicleRecord } from "../../rules/vehicle/vehicle";
import { checkVehicle } from "../../rules/vehicle/checks";
import VehicleBoundary from "./VehicleBoundary";
import VehicleSheet, { sheetTitle, vehicleSheetQuirks } from "./VehicleSheet";
import { printHint, QuirksInPlayBox } from "../sheet/QuirkPage";
import { useQuirksInPlay } from "../sheet/quirks";
import { VEHICLE_HOME, vehicleEditorHref } from "./routes";
import { openVehicleStorage } from "./storage";
import { STORAGE_READ_FAILED } from "../storage";
import "./vehicle.scss";

type Loaded =
  | { state: "loading" }
  | { state: "missing" }
  | { state: "unreadable"; message: string }
  | { state: "failed"; message: string | undefined }
  | { state: "ready"; catalog: Catalog; record: VehicleRecord; /** The saved unit or chassis the sheet is of, for the link back to its editor. */ savedId: string; chassis: boolean };

/** The sheet for the unit named in the address; whatever goes wrong while drawing it is caught and offered a way out. */
export default function VehicleSheetPage() {
  const [params] = useSearchParams();
  const id = params.get("id") ?? "";
  return (
    <VehicleBoundary key={id} id={id}>
      <SheetLoader id={id} />
    </VehicleBoundary>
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
        const [storage, catalog] = await Promise.all([openVehicleStorage(), loadCatalog()]);
        const entry = await storage.get(id);
        if (!live) return;
        // An OmniVehicle chassis prints one configuration, or the base (c=base); the one asked for by its own id, else the Primary, where the address names none.
        const showOmni = (chassis: VehicleChassis, savedId: string, start?: string) => {
          const wanted = configuration === BASE || chassis.configurations.some((c) => c.id === configuration) ? configuration : (start ?? primaryOf(chassis)?.id);
          const record = vehicleOmni.resolve(chassis, wanted ?? BASE) ?? vehicleOmni.resolve(chassis, BASE);
          if (record) setLoaded({ state: "ready", catalog, record, savedId, chassis: true });
          else setLoaded({ state: "unreadable", message: "" });
        };
        if (!entry) {
          const spec = homebrewSpecOf(id);
          if (spec?.family === "vehicle") setLoaded({ state: "ready", catalog, record: homebrewDesignOf(id, DEFAULT_EDITION, catalog) as VehicleRecord, savedId: id, chassis: false });
          else {
            const team = teamSampleSpecOf(id);
            if (team?.family === "vehicle" && team.recordSheet === true) setLoaded({ state: "ready", catalog, record: teamSampleRecordOf(id, DEFAULT_EDITION, catalog) as VehicleRecord, savedId: id, chassis: false });
            else {
              const omni = await solaris7OmniVehicleOf(id, loadDigest);
              const armory = omni === undefined ? await solaris7VehicleOf(id, catalog, loadDigest) : undefined;
              if (!live) return;
              if (omni !== undefined) showOmni(omni.chassis, omni.chassis.id, omni.configurationId);
              else setLoaded(armory === undefined ? { state: "missing" } : { state: "ready", catalog, record: armory, savedId: id, chassis: false });
            }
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
        <Link className="sr-action" to={VEHICLE_HOME}>
          Back to Classic BattleTech
        </Link>
      </p>
    </div>
  );
}

function Sheet({ record, catalog, savedId, configuration }: { record: VehicleRecord; catalog: Catalog; savedId: string; configuration?: string | undefined }) {
  const errors = useMemo(() => checkVehicle(record, catalog).filter((f) => f.level === "error").length, [record, catalog]);
  const [inPlay, setInPlay] = useQuirksInPlay();
  const quirked = vehicleSheetQuirks(record) !== undefined;
  return (
    <div className="sr-page bt-sheetpage">
      <div className="bt-sheetpage__bar">
        <h1 tabIndex={-1}>{`${sheetTitle(record)} record sheet`}</h1>
        <div className="bt-actions">
          <Link className="bt-back" to={VEHICLE_HOME}>
            <span aria-hidden="true">&larr; </span>Your 'Mechs and vehicles
          </Link>
          <Link className="bt-button bt-button--secondary" to={vehicleEditorHref(savedId, configuration)}>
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
        {errors > 0 && <p role="status">{`This vehicle has ${String(errors)} rules ${errors === 1 ? "error" : "errors"}. The sheet shows it as saved.`}</p>}
      </div>
      <VehicleSheet record={record} catalog={catalog} quirksInPlay={quirked && inPlay} />
    </div>
  );
}
