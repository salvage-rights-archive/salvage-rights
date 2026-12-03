// The vehicles saved on this device, listed on the Classic home beside the 'Mechs: each opens in the vehicle editor or its record sheet. An OmniVehicle chassis is one row
// that opens to its configurations (the shared rows of ui/editor/ConfigurationRows.tsx), each with its own Battle Value and cost.
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import { copyState, copyTargets } from "../../rules/copy-edition";
import type { Lack } from "../../rules/copy-edition";
import { duplicateChassis } from "../../rules/omni-core";
import { copyVehicleChassisToEdition, copyVehicleToEdition } from "../../rules/vehicle/copy";
import CopyEdition from "../editor/CopyEdition";
import { vehicleBattleValue } from "../../rules/vehicle/battle-value";
import { vehicleCost } from "../../rules/vehicle/cost";
import { vehicleOmni } from "../../rules/vehicle/omni";
import type { VehicleChassis } from "../../rules/vehicle/omni";
import { motiveRowOf } from "../../rules/vehicle/vehicle";
import type { VehicleRecord } from "../../rules/vehicle/vehicle";
import { ConfigurationRows } from "../editor/ConfigurationRows";
import { STORAGE_READ_FAILED, STORAGE_WRITE_FAILED } from "../storage";
import { VEHICLE_EDITOR, VEHICLE_SHEET, vehicleEditorHref, vehicleSheetHref } from "./routes";
import { openVehicleStorage } from "./storage";
import type { VehicleEntry, VehicleStorage } from "./storage";
import { VehicleOfficialBadge } from "./VehicleOfficial";
import { bvHint, bvLabel, editionName } from "../../data/editions";
import { vehicleBookOf } from "./book";

const CATALOG_FAILED = "We could not load the equipment list, so the copy cannot be made. Try again.";

/** The saved unit the copy dialog is open for: a vehicle, or an OmniVehicle chassis with its configurations. */
type CopyOf = { name: string; editionId: string; unit: { record: VehicleRecord } | { chassis: VehicleChassis }; catalog: Catalog };

export default function VehicleShelf() {
  const navigate = useNavigate();
  const [copying, setCopying] = useState<CopyOf>();
  const [storage, setStorage] = useState<VehicleStorage>();
  const [entries, setEntries] = useState<VehicleEntry[]>([]);
  const [catalog, setCatalog] = useState<Catalog>();
  const [problem, setProblem] = useState("");
  const [status, setStatus] = useState("");
  const [confirming, setConfirming] = useState<{ id: string; name: string }>();
  /** The chassis rows opened to show their configurations. */
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  const keep = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let live = true;
    void (async () => {
      try {
        const s = await openVehicleStorage();
        const list = await s.list();
        if (!live) return;
        setStorage(s);
        setEntries(list);
        if (list.some((e) => e.record ?? e.chassis)) void loadCatalog().then((c) => { if (live) setCatalog(c); }).catch(() => undefined);
      } catch {
        if (live) setProblem(STORAGE_READ_FAILED);
      }
    })();
    return () => {
      live = false;
    };
  }, []);
  useEffect(() => {
    if (confirming) keep.current?.focus();
  }, [confirming]);

  const remove = async (id: string) => {
    if (!storage) return;
    setConfirming(undefined);
    try {
      await storage.remove(id);
      setEntries(await storage.list());
      setStatus("Deleted.");
    } catch {
      setProblem(STORAGE_WRITE_FAILED);
    }
  };

  const duplicate = async (chassis: VehicleChassis) => {
    if (!storage) return;
    try {
      await storage.saveChassis(duplicateChassis(chassis));
      setEntries(await storage.list());
      setStatus("Duplicated.");
    } catch {
      setProblem(STORAGE_WRITE_FAILED);
    }
  };

  /** Opens the copy dialog for a saved unit: the catalog is needed to say what the other edition lacks. */
  const askCopy = async (name: string, unit: CopyOf["unit"]) => {
    let loaded = catalog;
    if (!loaded) {
      try {
        loaded = await loadCatalog();
      } catch {
        setStatus("");
        setProblem(CATALOG_FAILED);
        return;
      }
      setCatalog(loaded);
    }
    setProblem("");
    setCopying({ name, editionId: "record" in unit ? unit.record.editionId : unit.chassis.editionId, unit, catalog: loaded });
  };
  const copyLacks = useCallback(
    (target: string): Lack[] => {
      if (!copying) return [];
      return "record" in copying.unit ? copyVehicleToEdition(copying.unit.record, target, copying.catalog).lacks : copyVehicleChassisToEdition(copying.unit.chassis, target, copying.catalog).lacks;
    },
    [copying],
  );
  /** Makes the copy under the chosen edition, saves it, and opens it in the vehicle editor with notes that say it is a copy and what the edition lacks. */
  const copyTo = async (targetEditionId: string) => {
    if (!storage || !copying) return;
    const { unit, catalog: forCopy, editionId } = copying;
    setCopying(undefined);
    let id: string;
    let lacks: Lack[];
    try {
      if ("record" in unit) {
        const made = copyVehicleToEdition(unit.record, targetEditionId, forCopy);
        id = made.record.id;
        lacks = made.lacks;
        await storage.save(made.record);
      } else {
        const made = copyVehicleChassisToEdition(unit.chassis, targetEditionId, forCopy);
        id = made.chassis.id;
        lacks = made.lacks;
        await storage.saveChassis(made.chassis);
      }
    } catch {
      setProblem(STORAGE_WRITE_FAILED);
      return;
    }
    void navigate(vehicleEditorHref(id), { state: copyState(editionId, targetEditionId, lacks) });
  };

  if (entries.length === 0 && problem === "") return null;
  return (
    <section className="bt-section" aria-labelledby="bt-vehicles">
      <h2 id="bt-vehicles">Your vehicles</h2>
      {entries.some((entry) => entry.record ?? entry.chassis) && <p className="bt-hint">{bvHint(entries.map((entry) => entry.record?.editionId ?? entry.chassis?.editionId), "vehicle")}</p>}
      <div role="status">{status}</div>
      {problem !== "" && (
        <p role="alert" className="bt-problem">
          {problem}
        </p>
      )}
      <ul className="bt-list">
        {entries.map((entry) => {
          const chassis = entry.chassis;
          if (chassis) {
            const chassisName = chassis.name.chassis.trim() || "Unnamed vehicle";
            const configurations = `${String(chassis.configurations.length)} configuration${chassis.configurations.length === 1 ? "" : "s"}`;
            return (
              <li key={`omni-${entry.id}`} className="bt-row">
                <span className="bt-row__text">
                  <strong>{chassisName}</strong>
                  {` OmniVehicle, ${String(chassis.tons)} tons, ${configurations}`}
                  <span className="bt-row__credit">{`${motiveRowOf({ motive: chassis.base.motive })?.label ?? chassis.base.motive}`}</span>
                  {vehicleBookOf(chassis.editionId) !== undefined && <span className="bt-row__credit">Built under {editionName(chassis.editionId)}</span>}
                </span>
                <span className="bt-row__actions">
                  <button
                    type="button"
                    className="bt-button bt-button--secondary"
                    aria-expanded={open.has(entry.id)}
                    aria-controls={`omni-configs-${entry.id}`}
                    aria-label={`Configurations of ${chassisName}`}
                    onClick={() => {
                      const next = new Set(open);
                      if (next.has(entry.id)) next.delete(entry.id);
                      else next.add(entry.id);
                      setOpen(next);
                    }}
                  >
                    Configurations
                  </button>
                  <Link className="bt-button" aria-label={`Open ${chassisName}`} to={vehicleEditorHref(entry.id)}>
                    Open
                  </Link>
                  <Link className="bt-button bt-button--secondary" aria-label={`Record sheet for ${chassisName}`} to={vehicleSheetHref(entry.id)}>
                    Record sheet
                  </Link>
                  <button type="button" className="bt-button bt-button--secondary" aria-label={`Duplicate ${chassisName}`} onClick={() => { void duplicate(chassis); }}>
                    Duplicate
                  </button>
                  {copyTargets(chassis.editionId, "vehicle").length > 0 && (
                    <button type="button" className="bt-button bt-button--secondary" aria-label={`Copy to another edition: ${chassisName}`} onClick={() => { void askCopy(chassisName, { chassis }); }}>
                      Copy to another edition
                    </button>
                  )}
                  <button type="button" className="bt-button bt-button--secondary" aria-label={`Delete ${chassisName}`} onClick={() => { setConfirming({ id: entry.id, name: chassisName }); }}>
                    Delete
                  </button>
                </span>
                <div id={`omni-configs-${entry.id}`} className="bt-row__configs" hidden={!open.has(entry.id)}>
                  {open.has(entry.id) && (
                    <ConfigurationRows
                      chassis={chassis}
                      editorRoute={VEHICLE_EDITOR}
                      sheetRoute={VEHICLE_SHEET}
                      detail={(id) => {
                        const resolved = vehicleOmni.resolve(chassis, id);
                        if (!resolved) return null;
                        return <span className="bt-row__credit">{catalog ? `${bvLabel(resolved.editionId, "vehicle")} ${vehicleBattleValue(resolved, catalog).total.toLocaleString("en-US")}, ${vehicleCost(resolved, catalog).total.toLocaleString("en-US")} C-bills` : "Working out the figures."}</span>;
                      }}
                    />
                  )}
                </div>
              </li>
            );
          }
          const record = entry.record;
          const name = record ? `${record.name.chassis} ${record.name.model}`.trim() || "Unnamed vehicle" : entry.id;
          return (
            <li key={entry.id} className="bt-row">
              <span className="bt-row__text">
                <strong>{name}</strong>
                {record ? (
                  <>
                    <span className="bt-row__credit">{`${motiveRowOf(record)?.label ?? record.motive}, ${String(record.tons)} tons${catalog ? `, ${bvLabel(record.editionId, "vehicle")} ${vehicleBattleValue(record, catalog).total.toLocaleString("en-US")}` : ""}`}</span>
                    <span className="bt-row__credit">
                      <VehicleOfficialBadge record={record} />
                    </span>
                    {vehicleBookOf(record.editionId) !== undefined && <span className="bt-row__credit">Built under {editionName(record.editionId)}</span>}
                  </>
                ) : (
                  <span className="bt-row__credit">{entry.unreadable}</span>
                )}
              </span>
              <span className="bt-row__actions">
                {record && (
                  <>
                    <Link className="bt-button" aria-label={`Open ${name}`} to={vehicleEditorHref(entry.id)}>
                      Open
                    </Link>
                    <Link className="bt-button bt-button--secondary" aria-label={`Record sheet for ${name}`} to={vehicleSheetHref(entry.id)}>
                      Record sheet
                    </Link>
                    {copyTargets(record.editionId, "vehicle").length > 0 && (
                      <button type="button" className="bt-button bt-button--secondary" aria-label={`Copy to another edition: ${name}`} onClick={() => { void askCopy(name, { record }); }}>
                        Copy to another edition
                      </button>
                    )}
                  </>
                )}
                <button type="button" className="bt-button bt-button--secondary" aria-label={`Delete ${name}`} onClick={() => { setConfirming({ id: entry.id, name }); }}>
                  Delete
                </button>
              </span>
            </li>
          );
        })}
      </ul>
      {confirming && (
        <div
          className="bt-confirm"
          role="group"
          aria-label="Confirm delete"
          onKeyDown={(event) => {
            if (event.key === "Escape") setConfirming(undefined);
          }}
        >
          <p>{`Delete ${confirming.name}? This cannot be undone.`}</p>
          <span className="bt-row__actions">
            <button type="button" className="bt-button" onClick={() => { void remove(confirming.id); }}>
              Delete
            </button>
            <button type="button" ref={keep} className="bt-button bt-button--secondary" onClick={() => { setConfirming(undefined); }}>
              Keep
            </button>
          </span>
        </div>
      )}
      {copying && (
        <CopyEdition
          name={copying.name}
          editionId={copying.editionId}
          family="vehicle"
          lacksFor={copyLacks}
          onCopy={(target) => {
            void copyTo(target);
          }}
          onClose={() => {
            setCopying(undefined);
          }}
        />
      )}
    </section>
  );
}
