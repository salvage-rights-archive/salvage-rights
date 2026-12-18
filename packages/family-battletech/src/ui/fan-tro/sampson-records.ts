// The units built from each design entry of the Sampson Mechanized Industries site (data/archaeology-sampson.ts): the 'Mechs and vehicles of data/sampson-designs.ts and the
// aerospace designs of data/sampson-aero.ts, each with where it opens. An entry with at least one unit carries the green check.
import { SAMPSON_DESIGNS } from "../../data/archaeology-sampson";
import { sampsonEntryOf } from "../../data/sampson-editions";
import { SAMPSON_SPECS, sampsonDesignId } from "../../data/sampson-designs";
import type { PleiadesMechSpec, PleiadesVehicleSpec } from "../../data/pleiades-designs";
import { SAMPSON_FIGHTERS, SAMPSON_LARGE, sampsonFighterId, sampsonLargeId, sampsonLargeName } from "../../data/sampson-aero";
import { editorHref, sheetHref } from "../aero/routes";

export interface SampsonUnitLink {
  id: string;
  name: string;
  /** Where it opens and prints, and its Alpha Strike card where the app makes one. */
  editor: string;
  sheet: string;
  card?: string;
  /** The game and edition it is built under, in words. */
  where: string;
}

export { sampsonEntryOf };

const ENTRY_IDS = new Set(SAMPSON_DESIGNS.map((design) => design.id));
const CLASSIC = "Classic: the Master Rules (1998 and Revised), Total Warfare and the Core Rulebook; Fan-made";
const AERO = "AeroTech: BattleSpace, AeroTech 2 (and Revised) and the current rules; Fan-made";

const groundLink = (spec: PleiadesMechSpec | PleiadesVehicleSpec): SampsonUnitLink => {
  const id = encodeURIComponent(sampsonDesignId(spec));
  const mech = spec.family === "mech";
  return {
    id: sampsonDesignId(spec),
    name: spec.name,
    editor: `${mech ? "/battletech/classic/editor" : "/battletech/classic/vehicle-editor"}?id=${id}`,
    sheet: `${mech ? "/battletech/classic/sheet" : "/battletech/classic/vehicle-sheet"}?id=${id}`,
    card: `/battletech/alpha-strike/unit?id=${id}`,
    where: CLASSIC,
  };
};

const UNITS: readonly (SampsonUnitLink & { entry: string | undefined })[] = [
  ...SAMPSON_SPECS.map((spec) => ({ ...groundLink(spec), entry: sampsonEntryOf(spec) })),
  ...SAMPSON_FIGHTERS.map((spec) => ({
    id: sampsonFighterId(spec), name: spec.name, editor: editorHref(sampsonFighterId(spec)), sheet: sheetHref(sampsonFighterId(spec)), where: AERO, entry: spec.entry,
  })),
  ...SAMPSON_LARGE.map((spec) => ({
    id: sampsonLargeId(spec), name: sampsonLargeName(spec), editor: editorHref(sampsonLargeId(spec)), sheet: sheetHref(sampsonLargeId(spec)), where: AERO, entry: spec.entry,
  })),
];

/** The units built from a design entry, in the order of the specs. */
export const sampsonUnitsOf = (entryId: string): readonly SampsonUnitLink[] => UNITS.filter((unit) => unit.entry === entryId);

/** Specs that name no design entry: none, or a spec was misnamed (a test keeps this empty). */
export const sampsonUnitsWithoutEntry = (): readonly string[] => UNITS.filter((unit) => unit.entry === undefined || !ENTRY_IDS.has(unit.entry)).map((unit) => unit.name);
