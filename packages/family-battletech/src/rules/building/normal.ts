// Reading a saved gun emplacement or building leniently: what is not a record is refused, keys this version does not know are kept, a missing field gets its default.
// Nothing here throws.
import { DEFAULT_EDITION } from "../../data/editions";
import type { BuildingMount, BuildingRecord } from "./building";

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown, fallback: string): string => (typeof v === "string" ? v : fallback);
const isNumber = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

const mountOf = (m: Record<string, unknown>, index: number): BuildingMount => ({ ...m, id: str(m.id, `mount-${String(index + 1)}`), equipmentId: typeof m.equipmentId === "string" ? m.equipmentId : null, name: str(m.name, ""), location: str(m.location, "guns") }) as BuildingMount;

export function withDefaults(value: unknown, fallbackId = ""): BuildingRecord | undefined {
  if (!isObject(value) || (value.schema !== undefined && value.schema !== 1)) return undefined;
  const kind = value.kind === "emplacement" ? "emplacement" : value.kind === "building" ? "building" : undefined;
  if (kind === undefined) return undefined;
  const name = isObject(value.name) ? { chassis: str(value.name.chassis, ""), model: str(value.name.model, "") } : { chassis: "", model: "" };
  const s = isObject(value.structure) ? value.structure : undefined;
  const structure = s
    ? ({
        ...s,
        classification: typeof s.classification === "string" ? s.classification : null,
        type: typeof s.type === "string" ? s.type : null,
        levels: isNumber(s.levels) ? s.levels : 1,
        cf: isNumber(s.cf) ? s.cf : 0,
        armor: isNumber(s.armor) ? s.armor : 0,
        hexes: Array.isArray(s.hexes) ? s.hexes.filter((h): h is string => typeof h === "string") : [],
        // A mobile structure's section (TO:AUE pp. 75-86): kept when it is an object, each field read leniently; anything else is dropped, and the record reads as a building.
        mobile: undefined,
        ...(isObject(s.mobile)
          ? {
              mobile: {
                motive: str(s.mobile.motive, "ground"),
                power: str(s.mobile.power, "fusion"),
                mp: isNumber(s.mobile.mp) ? s.mobile.mp : 1,
                ...(isNumber(s.mobile.rangeKm) ? { rangeKm: s.mobile.rangeKm } : {}),
                ...(Array.isArray(s.mobile.fuelHexes) ? { fuelHexes: s.mobile.fuelHexes.filter((h): h is string => typeof h === "string") } : {}),
                ...(Array.isArray(s.mobile.linkages) ? { linkages: s.mobile.linkages.filter((h): h is string => typeof h === "string") } : {}),
                ...(s.mobile.sealed === true ? { sealed: true } : {}),
              },
            }
          : {}),
        ...(Array.isArray(s.options) ? { options: s.options.filter((o): o is string => typeof o === "string") } : {}),
        ...(Array.isArray(s.doors) ? { doors: s.doors.filter(isObject).map((d, i) => ({ id: str(d.id, `door-${String(i + 1)}`), hex: str(d.hex, ""), side: isNumber(d.side) ? d.side : 0, height: isNumber(d.height) ? d.height : 1 })) } : {}),
        ...(Array.isArray(s.elevators) ? { elevators: s.elevators.filter(isObject).map((e, i) => ({ id: str(e.id, `elevator-${String(i + 1)}`), hex: str(e.hex, ""), capacity: isNumber(e.capacity) ? e.capacity : 0, from: isNumber(e.from) ? e.from : 0, to: isNumber(e.to) ? e.to : 0 })) } : {}),
      } as BuildingRecord["structure"])
    : undefined;
  return {
    ...value,
    schema: 1,
    id: str(value.id, fallbackId),
    editionId: str(value.editionId, DEFAULT_EDITION),
    kind,
    name,
    techBase: value.techBase === "clan" || value.techBase === "mixed" ? value.techBase : "inner-sphere",
    year: isNumber(value.year) ? value.year : null,
    ...(structure ? { structure } : {}),
    mounts: Array.isArray(value.mounts) ? value.mounts.filter(isObject).map(mountOf) : [],
    notes: isObject(value.notes) ? (Object.fromEntries(Object.entries(value.notes).filter(([, n]) => typeof n === "string")) as Record<string, string>) : {},
  } as BuildingRecord;
}
