// The fighters of sites still online (data/live-aero.ts) as records of the edition their page uses, not saved until the player saves one.
import { DEFAULT_AERO_EDITION } from "../data/aero";
import { LIVE_FIGHTERS } from "../data/live-aero";
import type { AeroRecord } from "./aero";
import { aeroSpecRecord } from "./aero-ready-made";
import { loadCatalog } from "./catalog";

export const isLiveFighter = (id: string): boolean => LIVE_FIGHTERS.some((one) => one.id === id);

/** Undefined for an id that is not one of them. */
export async function liveFighterOf(id: string): Promise<AeroRecord | undefined> {
  const design = LIVE_FIGHTERS.find((one) => one.id === id);
  if (design === undefined) return undefined;
  const { site, page, by, remark, edition, chassis, model, year, tons, safe, engine, fuelTons, armor, heatSinks, mounts } = design;
  const record = aeroSpecRecord(
    { edition, chassis, model, year, tons, safe, fuelTons, armor, heatSinks, mounts, ...(engine === undefined ? {} : { engine }), book: site.maker, page: 1, unitType: "aerospace-fighter" },
    await loadCatalog(),
  );
  delete record.official;
  record.id = id;
  // Only the current edition has rules levels.
  if (edition === DEFAULT_AERO_EDITION) record.rulesLevel = "fan-made";
  record.notes = { notes: [`Designed by ${by}, from the site ${site.maker}. It is still online, and its story is there: ${page}`, ...(remark === undefined ? [] : [remark])].join(" ") };
  return record;
}
