// The fighters, small craft and WarShips of sites still online (data/live-aero.ts, data/live-ships.ts) as records of the edition their page uses, not saved until the player saves one.
import { DEFAULT_AERO_EDITION } from "../data/aero";
import { LIVE_FIGHTERS } from "../data/live-aero";
import { LIVE_CRAFT, LIVE_SHIPS, LIVE_SHIPS_BY, LIVE_SHIPS_EDITION, LIVE_SHIPS_PAGE, LIVE_SHIPS_SITE, shipMounts } from "../data/live-ships";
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

export const isLiveShip = (id: string): boolean => LIVE_SHIPS.some((one) => one.id === id);

/** Undefined for an id that is not one of the WarShips. */
export async function liveShipOf(id: string): Promise<AeroRecord | undefined> {
  const design = LIVE_SHIPS.find((one) => one.id === id);
  if (design === undefined) return undefined;
  const { arms, printedBv, bv, remark, ...figures } = design;
  const record = aeroSpecRecord({ ...figures, edition: LIVE_SHIPS_EDITION, mounts: shipMounts(arms), book: LIVE_SHIPS_SITE.maker, page: 1, unitType: "warship" }, await loadCatalog());
  delete record.official;
  record.id = id;
  record.notes = {
    notes: [
      `Designed by ${LIVE_SHIPS_BY}, from the site ${LIVE_SHIPS_SITE.maker}. It is still online, and its story is there: ${LIVE_SHIPS_PAGE}`,
      "Built here under AeroTech 2. Its spare parts are in the cargo bay; its food, life boats and escape pods are the tons left over.",
      ...(printedBv === bv ? [] : [`Its page prints a Battle Value of ${printedBv.toLocaleString("en-US")}.`]),
      ...(remark === undefined ? [] : [remark]),
    ].join(" "),
  };
  return record;
}

export const isLiveCraft = (id: string): boolean => LIVE_CRAFT.some((one) => one.id === id);

/** Undefined for an id that is not one of the small craft. */
export async function liveCraftOf(id: string): Promise<AeroRecord | undefined> {
  const design = LIVE_CRAFT.find((one) => one.id === id);
  if (design === undefined) return undefined;
  const { arms, printedBv, bv, remark, site, page, by, ...figures } = design;
  const record = aeroSpecRecord({ ...figures, edition: LIVE_SHIPS_EDITION, mounts: shipMounts(arms), book: site.maker, page: 1, unitType: "small-craft", use: "civilian" }, await loadCatalog());
  delete record.official;
  record.id = id;
  record.notes = {
    notes: [
      `Designed by ${by}, from the site ${site.maker}. It is still online, and its story is there: ${page}`,
      "Built here under AeroTech 2.",
      ...(printedBv === bv ? [] : [`Its page prints a Battle Value of ${printedBv.toLocaleString("en-US")}.`]),
      ...(remark === undefined ? [] : [remark]),
    ].join(" "),
  };
  return record;
}
