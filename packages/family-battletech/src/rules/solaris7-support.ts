// The Support Vehicles of the Solaris7 forum (data/solaris7-support.ts) as records of the current rules, not saved until the player saves one.
import type { Catalog } from "./catalog";
import { solaris7Edition } from "./solaris7-notes";
import { newSvRecord } from "./support-vehicle/sv";
import type { SupportVehicleRecord, SvMotiveId, SvMount } from "./support-vehicle/sv";
import { SOLARIS7_SUPPORT } from "../data/solaris7-support";

export function solaris7SupportOf(id: string, catalog: Catalog): SupportVehicleRecord | undefined {
  const design = SOLARIS7_SUPPORT.find((one) => one.row[0] === id);
  if (design === undefined) return undefined;
  const { row: [, chassis, model, tons, by], build, items, posted, url, remarks } = design;
  const record: SupportVehicleRecord = { ...newSvRecord({ id, chassis, model, motive: build.motive as SvMotiveId, tons, rulesLevel: "fan-made" }), ...structuredClone(build) };
  record.mounts = items.map(([equipmentId, location, qty, amount], i): SvMount => {
    const name = catalog.byId(equipmentId)?.name;
    if (name === undefined) throw new Error(`${id}: no item ${equipmentId}`);
    return { id: `m${String(i + 1)}`, equipmentId, name, location, ...(qty === undefined || qty === 1 ? {} : { qty }), ...(amount === undefined ? {} : { amount }) };
  });
  record.notes = { notes: [`Designed by ${by}. From a thread of the Solaris7 forum.`, solaris7Edition(posted, record.editionId), ...remarks, `Source: ${url}`].join(" ") };
  return record;
}
