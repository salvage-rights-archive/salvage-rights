// The vehicle editor's design quirks: the shared panel, given this vehicle's facts and writing its choices back.
import type { Catalog } from "../../rules/catalog";
import { defineQuirk } from "../../rules/quirks";
import { quirkTotals, quirkWeapons, vehicleQuirkSubject } from "../../rules/quirk-checks";
import { vehicleLocationName } from "../../rules/vehicle/vehicle";
import type { VehicleRecord } from "../../rules/vehicle/vehicle";
import QuirksPanel from "../editor/QuirksPanel";
import type { VehicleOnEdit } from "./edit";

/** `fixed`: an OmniVehicle's configuration is shown, so the base's weapons are changed on the base. */
export default function VehicleQuirks({ record, catalog, onEdit, fixed }: { record: VehicleRecord; catalog: Catalog; onEdit: VehicleOnEdit; fixed: boolean }) {
  const subject = vehicleQuirkSubject(record, catalog);
  const baseIds = fixed ? new Set(record.mounts.filter((m) => m.pod !== true).map((m) => m.id)) : undefined;
  return (
    <QuirksPanel
      unit="vehicle"
      editionId={record.editionId}
      quirks={record.quirks ?? []}
      weapons={quirkWeapons(subject, vehicleLocationName, baseIds)}
      totals={quirkTotals(subject)}
      custom={record.customQuirks}
      rulesLevel={record.rulesLevel}
      name={record.name}
      onUnit={(next, define) => {
        onEdit((d) => {
          defineQuirk(d, define);
          if (next.length === 0) delete d.quirks;
          else d.quirks = next;
        }, "quirks");
      }}
      onWeapon={(mountId, next, define) => {
        onEdit((d) => {
          defineQuirk(d, define);
          const mount = d.mounts.find((m) => m.id === mountId);
          if (!mount) return;
          if (next.length === 0) delete mount.quirks;
          else mount.quirks = next;
        });
      }}
    />
  );
}
