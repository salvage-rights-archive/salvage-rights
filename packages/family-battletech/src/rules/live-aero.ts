// The fighters, small craft and ships of sites still online (data/live-aero.ts, data/mex-aero.ts, data/live-ships.ts, data/tro42-aero.ts) as records of the edition their page uses, not saved until the player saves one.
import { liveCredit, siteCredit } from "./live-credit";
import { DEFAULT_AERO_EDITION } from "../data/aero";
import { LIVE_FIGHTERS } from "../data/live-aero";
import { LIVE_CRAFT, LIVE_SHIPS, LIVE_SHIPS_EDITION, shipMounts, shipSource } from "../data/live-ships";
import { TRO42_BATTLESPACE_SHIPS } from "../data/tro42-aero";
import { TRO42 } from "../data/tro42-mechs";
import type { AeroRecord } from "./aero";
import { aeroSpecRecord } from "./aero-ready-made";
import { bsRecordOf } from "./battlespace-ready-made";
import { loadCatalog } from "./catalog";

export const isLiveFighter = (id: string): boolean => LIVE_FIGHTERS.some((one) => one.id === id);

/** Undefined for an id that is not one of them. */
export async function liveFighterOf(id: string): Promise<AeroRecord | undefined> {
  const design = LIVE_FIGHTERS.find((one) => one.id === id);
  if (design === undefined) return undefined;
  const { site, page, by, remark, source, unitType = "aerospace-fighter", edition, unlimited } = design;
  const record = aeroSpecRecord(
    { ...design, source: undefined, book: site.maker, page: 1, unitType },
    await loadCatalog(),
  );
  delete record.official;
  record.id = id;
  // Only the current edition has rules levels.
  if (edition === DEFAULT_AERO_EDITION) record.rulesLevel = unlimited === true ? "unlimited" : "fan-made";
  record.notes = { notes: [source ?? siteCredit(site, by, page), ...(remark === undefined ? [] : [remark])].join(" ") };
  return record;
}

export const isLiveShip = (id: string): boolean => LIVE_SHIPS.some((one) => one.id === id);

/** Undefined for an id that is not one of the WarShips, JumpShips and DropShips. */
export async function liveShipOf(id: string): Promise<AeroRecord | undefined> {
  const design = LIVE_SHIPS.find((one) => one.id === id);
  if (design === undefined) return undefined;
  const { arms, printedBv, bv, remark, from, unitType = "warship", ...figures } = design;
  const { site, page, by } = shipSource(design);
  const record = aeroSpecRecord({ ...figures, edition: LIVE_SHIPS_EDITION, mounts: shipMounts(arms), book: site.maker, page: 1, unitType, ...(unitType === "dropship" ? { use: "military" as const } : {}) }, await loadCatalog());
  // An arc with a star is a wing that fires aft.
  record.mounts = record.mounts.map((mount) => (mount.arc.endsWith("*") ? { ...mount, arc: mount.arc.slice(0, -1), aft: true } : mount));
  delete record.official;
  record.id = id;
  record.notes = {
    notes: [
      siteCredit(site, by, page),
      from === undefined
        ? "Built here under AeroTech 2. Its spare parts are in the cargo bay; its food, life boats and escape pods are the tons left over."
        : Object.keys(figures.quarters).length > 0
          ? `Built here under AeroTech 2${unitType === "dropship" ? ", with every ton its page prints" : ""}.`
          : "Built here under AeroTech 2. Its quarters, life boats and escape pods are the tons left over.",
      ...(printedBv === undefined || printedBv === bv ? [] : [`Its page prints a Battle Value of ${printedBv.toLocaleString("en-US")}.`]),
      ...(remark === undefined ? [] : [remark]),
    ].join(" "),
  };
  return record;
}

const BATTLESPACE_SHIPS = new Map(TRO42_BATTLESPACE_SHIPS.map((one) => [one.id, one]));
export const isLiveBattleSpaceShip = (id: string): boolean => BATTLESPACE_SHIPS.has(id);

/** Undefined for an id that is not one of the ships whose pages have BattleSpace's weapon lines. */
export function liveBattleSpaceShipOf(id: string): AeroRecord | undefined {
  const ship = BATTLESPACE_SHIPS.get(id);
  if (ship === undefined) return undefined;
  const { design, page, by } = ship;
  const record = bsRecordOf(design);
  delete record.official;
  record.id = id;
  const si = Number(design.extras?.["Structural Integrity"]);
  if (si > 0) record.si = si;
  record.notes = { ...record.notes, notes: [`${liveCredit(TRO42.maker, by)}, and its story is there: ${page}`, ...(design.notes === undefined ? [] : [design.notes])].join(" ") };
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
      ...(printedBv === undefined || printedBv === bv ? [] : [`Its page prints a Battle Value of ${printedBv.toLocaleString("en-US")}.`]),
      ...(remark === undefined ? [] : [remark]),
    ].join(" "),
  };
  return record;
}
