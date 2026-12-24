// The Support Vehicles of sites still online (data/live-support.ts) as records of the current rules, not saved until the player saves one.
import type { Catalog } from "./catalog";
import { newSvRecord } from "./support-vehicle/sv";
import type { SupportVehicleRecord, SvMotiveId, SvMount } from "./support-vehicle/sv";
import { LIVE_SUPPORT } from "../data/live-support";

/** Undefined for an id that is not one of them. */
export function liveSupportOf(id: string, catalog: Catalog): SupportVehicleRecord | undefined {
  const design = LIVE_SUPPORT.find((one) => one.id === id);
  if (design === undefined) return undefined;
  const { chassis, model, tons, year, site, page, by, build, items, printed, remark } = design;
  const record: SupportVehicleRecord = { ...newSvRecord({ id, chassis, model, motive: build.motive as SvMotiveId, tons, rulesLevel: "fan-made" }), year, ...structuredClone(build) };
  record.mounts = items.map(([equipmentId, location, qty, amount], i): SvMount => {
    const name = catalog.byId(equipmentId)?.name;
    if (name === undefined) throw new Error(`${id}: no item ${equipmentId}`);
    return { id: `m${String(i + 1)}`, equipmentId, name, location, ...(qty === undefined || qty === 1 ? {} : { qty }), ...(amount === undefined ? {} : { amount }) };
  });
  record.notes = {
    notes: [
      // The sheet has room for about four lines: what differs from the page comes first.
      `Designed by ${by}, from the site ${site.maker}, still online: ${page}`,
      ...(remark === undefined ? [] : [remark]),
      "The page gives no Tech Ratings; ours fit its weight and price.",
      `It prints a Battle Value of ${printed.bv.toLocaleString("en-US")}; ours is counted by TechManual.`,
    ].join(" "),
  };
  return record;
}
