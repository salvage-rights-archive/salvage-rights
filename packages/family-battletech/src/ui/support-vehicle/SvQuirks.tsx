// The Support Vehicle editor's design quirks: the shared panel, given this vehicle's facts and writing its choices back.
import type { Catalog } from "../../rules/catalog";
import { defineQuirk } from "../../rules/quirks";
import { svOffersQuirk, svQuirkTotals, svQuirkUnit, svQuirkWeapons } from "../../rules/support-vehicle/quirks";
import type { SupportVehicleRecord } from "../../rules/support-vehicle/sv";
import QuirksPanel from "../editor/QuirksPanel";
import type { SvOnEdit } from "./edit";

export default function SvQuirks({ record, catalog, onEdit }: { record: SupportVehicleRecord; catalog: Catalog; onEdit: SvOnEdit }) {
  return (
    <QuirksPanel
      unit={svQuirkUnit(record)}
      editionId={record.editionId}
      quirks={record.quirks ?? []}
      weapons={svQuirkWeapons(record, catalog)}
      totals={svQuirkTotals(record, catalog)}
      custom={record.customQuirks}
      rulesLevel={record.rulesLevel}
      name={record.name}
      offers={(row) => svOffersQuirk(record, row)}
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
