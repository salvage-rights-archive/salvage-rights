// Every fan-made unit built into the app, whoever made it, as the lists of the Fan TROs and the Alpha Strike home show it: its chassis, type and tonnage
// (what groups it, chassis-groups.ts), its model, its maker, and where it opens.
import { pleiadesWiring } from "../../data/fan-tro-wiring";
import type { Wiring } from "../../data/fan-tro-wiring";
import { PLEIADES_DESIGNS, pleiadesChassisId, pleiadesConfigurationId, pleiadesDesignId } from "../../data/pleiades-designs";
import type { PleiadesMechSpec, PleiadesVehicleSpec } from "../../data/pleiades-designs";
import { PLEIADES_SUITS } from "../../data/pleiades-suits";
import type { PleiadesSuitSpec } from "../../data/pleiades-suits";
import { SOLARIS7_UNITS, SOLARIS7_VEHICLES } from "../../data/solaris7-units";
import type { Solaris7UnitRow } from "../../data/solaris7-units";
import { TEAM_SAMPLES } from "../../data/team-samples";
import type { TeamSampleSpec } from "../../data/team-samples";
import { editorHref, sheetHref } from "../aero/routes";
import { FAN_TRO_HOME, siteHref } from "./archaeology";
import { ARMORIES_HOME, armoryHref } from "./armories";
import { groupByChassis, massText } from "./chassis-groups";
import type { ChassisGroup, ChassisKey } from "./chassis-groups";
import { SAMPSON_UNITS } from "./sampson-records";
import type { SampsonUnitLink } from "./sampson-records";

export interface FanUnit extends ChassisKey {
  readonly id: string;
  /** The unit's whole name, its mode included. */
  readonly name: string;
  /** What the chooser calls it: its model (and mode), or its whole name where it has no model. */
  readonly model: string;
  readonly maker: string;
  /** The page of the Fan TROs that tells about it. */
  readonly about: string;
  /** Its designer, where the maker's site carried someone else's work. */
  readonly by?: string;
  readonly editor: string;
  readonly sheet?: string;
  /** Its Alpha Strike card, where the app makes a complete one. */
  readonly card?: string;
  readonly wiring: Wiring;
}

export type PleiadesAnySpec = PleiadesMechSpec | PleiadesVehicleSpec | PleiadesSuitSpec;

const CLASSIC = "/battletech/classic";
const PAGES = {
  mech: { editor: `${CLASSIC}/editor`, sheet: `${CLASSIC}/sheet` },
  vehicle: { editor: `${CLASSIC}/vehicle-editor`, sheet: `${CLASSIC}/vehicle-sheet` },
  battlearmor: { editor: `${CLASSIC}/battlearmor-editor`, sheet: `${CLASSIC}/battlearmor-sheet` },
} as const;
const cardHref = (id: string): string => `/battletech/alpha-strike/unit?id=${encodeURIComponent(id)}`;

/** Where a Pleiades design opens: an OmniMech's configuration on its chassis, which has the others and the base. Battle armor has no card. */
export function pleiadesLinks(spec: PleiadesAnySpec): { editor: string; sheet: string; card?: string } {
  const id = pleiadesDesignId(spec);
  const query =
    spec.family === "mech" && spec.omni === true
      ? `id=${encodeURIComponent(pleiadesChassisId(spec))}&c=${encodeURIComponent(pleiadesConfigurationId(spec))}`
      : `id=${encodeURIComponent(id)}`;
  const pages = PAGES[spec.family];
  return { editor: `${pages.editor}?${query}`, sheet: `${pages.sheet}?${query}`, ...(spec.family === "battlearmor" ? {} : { card: cardHref(id) }) };
}

export const pleiadesKey = (spec: PleiadesAnySpec): ChassisKey => ({
  chassis: spec.chassis,
  type: spec.family === "mech" ? "'Mech" : spec.family === "vehicle" ? "Vehicle" : "Battle armor",
  mass: spec.family === "battlearmor" ? "PA(L)" : massText(spec.tons),
});
export const modelOf = (spec: { model: string; name: string }): string => (spec.model === "" ? spec.name : spec.model);

function pleiadesUnit(spec: PleiadesAnySpec): FanUnit {
  const { card, ...links } = pleiadesLinks(spec);
  const wiring = pleiadesWiring(spec);
  const complete = card !== undefined && wiring.some((one) => one.game === "Alpha Strike" && one.wired);
  return {
    ...pleiadesKey(spec),
    ...links,
    ...(complete ? { card } : {}),
    id: pleiadesDesignId(spec),
    name: spec.name,
    model: modelOf(spec),
    maker: "Pleiades Mechworks",
    about: FAN_TRO_HOME,
    wiring,
  };
}

/** A unit with two modes is one unit, of a type of its own whatever each mode is built as. */
function teamUnit(spec: TeamSampleSpec): FanUnit {
  const query = `id=${encodeURIComponent(spec.id)}`;
  const pages = spec.family === "aero" ? undefined : PAGES[spec.family];
  const sheet = pages === undefined ? sheetHref(spec.id) : `${pages.sheet}?${query}`;
  return {
    chassis: spec.chassis,
    type: spec.mode !== "" ? "Transforming unit" : spec.family === "mech" ? "'Mech" : spec.family === "vehicle" ? "Vehicle" : "Small craft",
    mass: massText(spec.tons),
    id: spec.id,
    name: spec.mode === "" ? spec.name : `${spec.name} (${spec.mode})`,
    model: spec.mode === "" ? modelOf(spec) : `${modelOf(spec)}, ${spec.mode}`,
    maker: "Salvage Rights Archive Team",
    about: FAN_TRO_HOME,
    editor: pages === undefined ? editorHref(spec.id) : `${pages.editor}?${query}`,
    ...(spec.recordSheet === true ? { sheet } : {}),
    card: cardHref(spec.id),
    wiring: [
      { game: pages === undefined ? "AeroTech" : "Classic", wired: true },
      { game: "Alpha Strike", wired: true },
    ],
  };
}

const sampsonUnit = ({ chassis, type, mass, id, name, model, by, editor, sheet, card, game }: SampsonUnitLink): FanUnit => ({
  chassis,
  type,
  mass,
  id,
  name,
  model,
  maker: "Sampson Mechanized Industries",
  about: siteHref("sampson"),
  ...(by === undefined ? {} : { by }),
  editor,
  sheet,
  ...(card === undefined ? {} : { card }),
  wiring: [
    { game, wired: true },
    { game: "Alpha Strike", wired: card !== undefined },
  ],
});

/** A player's own 'Mech or vehicle from an armory of the old Solaris7 site (rules/solaris7-units.ts, rules/solaris7-vehicles.ts). */
export const SOLARIS7_MAKER = "Solaris7 armories";
function solaris7Unit(family: "mech" | "vehicle", [id, chassis, model, tons, by, armories, card]: Solaris7UnitRow): FanUnit {
  const name = `${chassis} ${model}`.trim();
  const query = `id=${encodeURIComponent(id)}`;
  return {
    chassis,
    type: family === "mech" ? "'Mech" : "Vehicle",
    mass: massText(tons),
    id,
    name,
    model: modelOf({ model, name }),
    maker: SOLARIS7_MAKER,
    about: armories[0] === undefined ? ARMORIES_HOME : armoryHref(armories[0]),
    ...(by === "" ? {} : { by }),
    editor: `${PAGES[family].editor}?${query}`,
    sheet: `${PAGES[family].sheet}?${query}`,
    ...(card === 1 ? { card: cardHref(id) } : {}),
    wiring: [
      { game: "Classic", wired: true },
      { game: "Alpha Strike", wired: card === 1 },
    ],
  };
}
const solaris7Units = (wanted: (row: Solaris7UnitRow) => boolean): FanUnit[] => [
  ...SOLARIS7_UNITS.filter(wanted).map((row) => solaris7Unit("mech", row)),
  ...SOLARIS7_VEHICLES.filter(wanted).map((row) => solaris7Unit("vehicle", row)),
];
/** An armory's designs that are built, the 'Mechs first, each in the order of their names. */
export const armoryUnits = (key: string): FanUnit[] => solaris7Units((row) => row[5].includes(key));

export const FAN_UNITS: readonly FanUnit[] = [...SAMPSON_UNITS.map(sampsonUnit), ...[...PLEIADES_DESIGNS, ...PLEIADES_SUITS].map(pleiadesUnit), ...TEAM_SAMPLES.map(teamUnit), ...solaris7Units(() => true)];
export const FAN_MAKERS: readonly string[] = [...new Set(FAN_UNITS.map((unit) => unit.maker))];

export const groupFanUnits = (units: readonly FanUnit[]): ChassisGroup<FanUnit>[] => groupByChassis(units, (unit) => unit);

/** What an entry is called: by its chassis where it has more than one model, by the unit's whole name where it has one. */
export const entryName = (group: ChassisGroup<{ name: string }>): string => (group.models.length > 1 ? group.chassis : group.models[0].name);

/** The chooser's line for a unit: its model, with its maker where the chassis has models of several. */
export const optionLabel = (unit: FanUnit, group: ChassisGroup<FanUnit>): string =>
  group.models.some((one) => one.maker !== unit.maker) ? `${unit.model} (${unit.maker})` : unit.model;

/** What a chassis's choices are called. */
export const choiceWord = (group: ChassisGroup<FanUnit>): string => (group.type === "Transforming unit" ? "mode" : "model");
