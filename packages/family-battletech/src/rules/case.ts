// Automatic Clan CASE (TechManual printed p.210: "units built with a Clan internal structure ... are presumed to incorporate CASE
// automatically in all locations that store ammunition or explosive equipment"; priced 50,000 on p.292; the Battle Value footnote
// on p.303 assumes it for a Clan 'Mech). Owner ruling 2026-11-25: Clan CASE belongs only to a Clan internal structure, where it is
// automatic, or to a FrankenMech on Clan parts. An engine alone grants nothing. Pure functions over the record; they never throw.
// TechManual errata v8.0 (p. 18 of the errata) replaced "Units built using Clan technology" with "Units built with a Clan internal
// structure", which is `clanStructure` below. Where the automatic CASE is priced (`automaticCaseLocations`), we take Mordel's reading
// (Scott, discussion #3, answered 2026-12-18), which was a known difference before: an Inner Sphere chassis with Clan endo steel has none;
// a location that already holds Inner Sphere CASE or CASE II needs none; and ammunition that cannot explode (Gauss, plasma, nail/rivet)
// does not call for it, though a Gauss weapon itself does.
import { STRUCTURE_TYPES } from "../data/chassis";
import { COOLANT_POD_IDS, EQUIPMENT_BV, WEAPON_BV } from "../data/bv";
import type { Item } from "./walk";
import { own } from "./walk";
import type { LocationCode, MechRecord } from "./mech";

/** The explicit Clan CASE row. (CASE II is a different piece of equipment and is not meant here.) */
export const CLAN_CASE_IDS = ["case-clan"];
const FUEL_TANK_IDS = ["extended-fuel-tank-is", "extended-fuel-tank-clan"];
const GAUSS_IDS = new Set([...WEAPON_BV, ...EQUIPMENT_BV].flatMap((g) => g.rows.filter((r) => r[3]?.gauss || r[3]?.gaussSlots).map((r) => r[0])));

/** True when the record's internal structure is Clan: every part of a Clan record, and on a mixed record a structure type printed for the Clan
 * only (Clan endo steel). A standard structure on a mixed record is read as Inner Sphere unless the record says otherwise
 * (`chassis.structureTech`, kept by the Mordel import; owner ruling 2026-11-26). */
export function clanStructure(record: Pick<MechRecord, "techBase"> & { chassis?: Pick<MechRecord["chassis"], "structure" | "structureTech"> }): boolean {
  if (record.techBase === "clan") return true;
  if (record.techBase !== "mixed") return false;
  const printed = own(STRUCTURE_TYPES.types, record.chassis?.structure ?? "")?.techBase;
  if (printed !== undefined && printed !== "both") return printed === "clan"; // a type printed for one base (endo steel) keeps it; a stale structureTech is ignored
  return record.chassis?.structureTech === "clan"; // a structure printed for both bases (standard, industrial): the base the import read for it
}

/** True when a Clan CASE mount may be on this record. FrankenMech hook: a FrankenMech may carry it only where the CASE sits on Clan parts,
 * but FrankenMech parts have no tech base of their own yet (CO p.213; `record.frankenmech` holds donors by tonnage only). Until they do, a
 * FrankenMech is not refused here, so no false finding is raised; replace this line with the per-location test when the donors carry a base. */
export function clanCaseAllowed(record: Pick<MechRecord, "techBase" | "frankenmech"> & { chassis?: Pick<MechRecord["chassis"], "structure" | "structureTech"> }): boolean {
  return clanStructure(record) || record.frankenmech !== undefined;
}

/** CASE that already protects a location, so the automatic Clan CASE adds nothing there. */
const OTHER_CASE_IDS = ["case-is", "case-ii-is", "case-ii-clan"];

/** True when the unit has automatic Clan CASE: a Clan internal structure, but not on a mixed unit whose chassis is Inner Sphere (Mordel's reading). */
export function automaticCase(record: Pick<MechRecord, "techBase"> & { chassis?: Pick<MechRecord["chassis"], "structure" | "structureTech" | "base"> }): boolean {
  if (record.techBase === "mixed" && record.chassis?.base === "inner-sphere") return false;
  return clanStructure(record);
}

/** The locations the automatic Clan CASE is priced in: those holding ammunition that can explode or explosive equipment, less any that
 * another CASE already protects. None when the unit has no automatic CASE. */
export function automaticCaseLocations(record: Parameters<typeof automaticCase>[0], items: Item[]): LocationCode[] {
  if (!automaticCase(record)) return [];
  const covered = new Set(items.filter(({ mount, row }) => mount.location !== null && OTHER_CASE_IDS.includes(row.id)).map(({ mount }) => mount.location));
  const found = new Set<LocationCode>();
  for (const { mount, row } of items) {
    if (mount.location === null || covered.has(mount.location)) continue;
    if (row.kind === "ammunition" && INERT_AMMO.test(row.id)) continue;
    if (row.kind === "ammunition" || GAUSS_IDS.has(row.id) || FUEL_TANK_IDS.includes(row.id) || COOLANT_POD_IDS.includes(row.id)) found.add(mount.location);
  }
  return [...found];
}

/** Ammunition that does not explode: Gauss slugs, plasma and nail/rivet rounds. */
const INERT_AMMO = /^ammo-(.*gauss.*|.*plasma.*|nail-rivet-gun.*)$/;

/** The locations that hold ammunition or explosive equipment (Gauss weapons, fuel tanks, coolant pods). */
export function explosiveLocations(items: Item[]): LocationCode[] {
  const found = new Set<LocationCode>();
  for (const { mount, row } of items) {
    if (mount.location === null) continue;
    if (row.kind === "ammunition" || GAUSS_IDS.has(row.id) || FUEL_TANK_IDS.includes(row.id) || COOLANT_POD_IDS.includes(row.id)) found.add(mount.location);
  }
  return [...found];
}
