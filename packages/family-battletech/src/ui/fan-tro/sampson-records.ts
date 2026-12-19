// The units built from each design entry of the Sampson Mechanized Industries site (data/archaeology-sampson.ts): the 'Mechs and vehicles of data/sampson-designs.ts and the
// aerospace designs of data/sampson-aero.ts, each with where it opens. The entry's mark comes from the games these units are in (archaeology.ts).
import { SAMPSON_DESIGNS } from "../../data/archaeology-sampson";
import { sampsonEntryOf } from "../../data/sampson-editions";
import { SAMPSON_SPECS, sampsonDesignId } from "../../data/sampson-designs";
import type { PleiadesMechSpec, PleiadesVehicleSpec } from "../../data/pleiades-designs";
import { SAMPSON_FIGHTERS, SAMPSON_LARGE, sampsonFighterId, sampsonLargeId, sampsonLargeName } from "../../data/sampson-aero";
import type { FanGame } from "../../data/fan-tro-wiring";
import { editorHref, sheetHref } from "../aero/routes";
import { massText } from "./chassis-groups";
import type { ChassisKey } from "./chassis-groups";

export interface SampsonUnitLink extends ChassisKey {
  id: string;
  name: string;
  model: string;
  /** Its designer, where the site carried someone else's design. */
  by?: string;
  /** Where it opens and prints, and its Alpha Strike card where the app makes one. */
  editor: string;
  sheet: string;
  card?: string;
  /** The game its record belongs to. */
  game: FanGame;
  /** The game and edition it is built under, in words. */
  where: string;
}

export { sampsonEntryOf };

const ENTRY_IDS = new Set(SAMPSON_DESIGNS.map((design) => design.id));
const CLASSIC = "Classic: the Master Rules (1998 and Revised), Total Warfare and the Core Rulebook; Fan-made";
const AERO = "AeroTech: BattleSpace, AeroTech 2 (and Revised) and the current rules; Fan-made";

/** The Alpha Strike card page, which converts a design not yet saved on this device for review. */
const cardHref = (id: string): string => `/battletech/alpha-strike/unit?id=${encodeURIComponent(id)}`;

const groundLink = (spec: PleiadesMechSpec | PleiadesVehicleSpec): SampsonUnitLink => {
  const id = encodeURIComponent(sampsonDesignId(spec));
  const mech = spec.family === "mech";
  return {
    id: sampsonDesignId(spec),
    name: spec.name,
    chassis: spec.chassis,
    type: mech ? "'Mech" : "Vehicle",
    mass: massText(spec.tons),
    model: spec.model === "" ? spec.name : spec.model,
    editor: `${mech ? "/battletech/classic/editor" : "/battletech/classic/vehicle-editor"}?id=${id}`,
    sheet: `${mech ? "/battletech/classic/sheet" : "/battletech/classic/vehicle-sheet"}?id=${id}`,
    card: cardHref(sampsonDesignId(spec)),
    game: "Classic",
    where: CLASSIC,
  };
};

/** The site's own designs are by its two authors; the others name their designer, as far as the page does. */
const byOf = (entry: string | undefined): { by?: string } => {
  const by = SAMPSON_DESIGNS.find((design) => design.id === entry)?.by;
  return by === undefined || by === "Nic and Chris" ? {} : { by };
};
const LARGE_TYPES: Readonly<Record<string, string>> = { dropship: "DropShip", jumpship: "JumpShip", warship: "WarShip", station: "Space station" };

const UNITS: readonly (SampsonUnitLink & { entry: string | undefined })[] = [
  ...SAMPSON_SPECS.map((spec) => ({ ...groundLink(spec), ...byOf(sampsonEntryOf(spec)), entry: sampsonEntryOf(spec) })),
  ...SAMPSON_FIGHTERS.map((spec) => ({
    id: sampsonFighterId(spec), name: spec.name, chassis: spec.chassis, type: "Aerospace fighter", mass: massText(spec.tons), model: spec.model, editor: editorHref(sampsonFighterId(spec)), sheet: sheetHref(sampsonFighterId(spec)), card: cardHref(sampsonFighterId(spec)), game: "AeroTech" as const, where: AERO, entry: spec.entry,
  })),
  ...SAMPSON_LARGE.map((spec) => ({
    id: sampsonLargeId(spec), name: sampsonLargeName(spec), chassis: spec.name, type: LARGE_TYPES[spec.kind] ?? spec.kind, mass: massText(spec.mass), model: spec.designation ?? spec.name, editor: editorHref(sampsonLargeId(spec)), sheet: sheetHref(sampsonLargeId(spec)), card: cardHref(sampsonLargeId(spec)), game: "AeroTech" as const, where: AERO, entry: spec.entry,
  })),
];

export const SAMPSON_UNITS: readonly SampsonUnitLink[] = UNITS;

/** Every catalog id a design entry's units mount, from their specs (a ground mount is [id, location, n], an aerospace one [arc, id, n]). */
const MOUNTED = new Map<string, Set<string>>();
for (const [entry, mounts] of [
  ...SAMPSON_SPECS.map((spec) => [sampsonEntryOf(spec), spec.mounts] as const),
  ...SAMPSON_FIGHTERS.map((spec) => [spec.entry, spec.mounts] as const),
]) {
  if (entry === undefined) continue;
  const ids = MOUNTED.get(entry) ?? new Set<string>();
  for (const mount of mounts as readonly (readonly unknown[])[]) for (const part of mount) if (typeof part === "string") ids.add(part);
  MOUNTED.set(entry, ids);
}

/** Of `among` (a site's own catalog rows), the ones a design entry's units carry, in the order given: what the entry shows as its special equipment. */
export const sampsonItemsOf = (entryId: string, among: readonly string[]): string[] => among.filter((id) => MOUNTED.get(entryId)?.has(id) === true);

/** The units built from a design entry, in the order of the specs. */
export const sampsonUnitsOf = (entryId: string): readonly SampsonUnitLink[] => UNITS.filter((unit) => unit.entry === entryId);

/** Specs that name no design entry: none, or a spec was misnamed (a test keeps this empty). */
export const sampsonUnitsWithoutEntry = (): readonly string[] => UNITS.filter((unit) => unit.entry === undefined || !ENTRY_IDS.has(unit.entry)).map((unit) => unit.name);
