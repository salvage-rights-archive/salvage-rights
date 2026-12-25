// Every fan-made unit built into the app, whoever made it, as the lists of the Fan TROs and the Alpha Strike home show it: its chassis, type and tonnage
// (what groups it, chassis-groups.ts), its model, its maker, and where it opens.
import { pleiadesWiring } from "../../data/fan-tro-wiring";
import type { Wiring } from "../../data/fan-tro-wiring";
import { LIVE_FIGHTERS } from "../../data/live-aero";
import { LIVE_INFANTRY } from "../../data/live-infantry";
import { LIVE_SUITS } from "../../data/live-suits";
import { LIVE_MECHS, LIVE_MECHS_WITHOUT_CARD } from "../../data/live-mechs";
import { TRO42_BATTLESPACE_SHIPS } from "../../data/tro42-aero";
import { TRO42, TRO42_ALSO } from "../../data/tro42-mechs";
import { LIVE_CRAFT, LIVE_SHIPS, shipSource } from "../../data/live-ships";
import { LIVE_SUPPORT } from "../../data/live-support";
import { LIVE_VEHICLES, LIVE_VEHICLES_PAGE, LIVE_VEHICLES_WITHOUT_CARD, liveVehicleSite } from "../../data/live-vehicles";
import { PLEIADES_DESIGNS, pleiadesChassisId, pleiadesConfigurationId, pleiadesDesignId } from "../../data/pleiades-designs";
import type { PleiadesMechSpec, PleiadesVehicleSpec } from "../../data/pleiades-designs";
import { PLEIADES_AERO } from "../../data/pleiades-aero";
import type { PleiadesAeroSpec } from "../../data/pleiades-aero";
import { PLEIADES_SUITS } from "../../data/pleiades-suits";
import type { PleiadesSuitSpec } from "../../data/pleiades-suits";
import { ABER_MECHS, ABER_SHIPS, ABER_TRO, ABER_TRO_URL, ABER_VEHICLES } from "../../data/aber-tro";
import type { AberRow } from "../../data/aber-tro";
import { BCG3025, BCG3025_ID, BCG3025_MECHS, BCG3025_VEHICLES, bcg3025Page } from "../../data/bcg3025";
import type { Bcg3025Row } from "../../data/bcg3025";
import { CAVALIER_ID, CLAN_2830, CLAN_2830_AUTHOR, CLAN_2830_MODEL, CLAN_2830_UNITS, CLAN_2830_URL } from "../../data/clan-2830";
import { DRAGONS_HOBBIES, DRAGONS_HOBBIES_ID, dragonsHobbiesPage } from "../../data/dragons-hobbies";
import { DRAGONS_HOBBIES_OMNIS, DRAGONS_HOBBIES_UNITS } from "../../data/dragons-hobbies-units";
import type { DragonsHobbiesRow } from "../../data/dragons-hobbies-units";
import { GAUSS_BEAR, GAUSS_BEAR_ID } from "../../data/old-site-gear";
import { GAUSS_BEAR_SHIPS, MARAUDER, MARAUDER_ID, MARAUDER_SHIPS, MARAUDER_SHIPS_PAGE, gaussBearShipPage } from "../../data/old-site-ships";
import { SOLARIS7_INFANTRY } from "../../data/solaris7-infantry";
import { SOLARIS7_SUPPORT } from "../../data/solaris7-support";
import { SOLARIS7_FIGHTERS, SOLARIS7_OMNIS, SOLARIS7_PROTOS, SOLARIS7_SUITS, SOLARIS7_UNITS, SOLARIS7_VEHICLES } from "../../data/solaris7-units";
import type { Solaris7OmniRow, Solaris7UnitRow } from "../../data/solaris7-units";
import { SOLARIS7_SERVED, mordelPage, mordelRefImport } from "../../data/solaris7-mordel";
import type { Solaris7Served } from "../../data/solaris7-mordel";
import { TEAM_SAMPLES } from "../../data/team-samples";
import type { TeamSampleSpec } from "../../data/team-samples";
import { AERO_EDITOR, AERO_SHEET, editorHref, sheetHref } from "../aero/routes";
import { PROTO_EDITOR, PROTO_SHEET } from "../protomech/routes";
import { INFANTRY_EDITOR, INFANTRY_SHEET } from "../infantry/routes";
import { SV_EDITOR, SV_SHEET } from "../support-vehicle/routes";
import { creatorHref, siteHref } from "./archaeology";
import { UNNAMED_DESIGNER, armoryAuthorHref, authorHref, isLoose, plainName } from "./solaris7-authors";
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
  /** Its own page on its maker's site, where that is still online. */
  readonly origin?: string;
  /** That site is gone, and `origin` is the Internet Archive's copy of the page. */
  readonly gone?: true;
  /** A second site that shows the same design: its name, its page in the app and the design's own page there. */
  readonly also?: { readonly maker: string; readonly about: string; readonly page: string };
  readonly editor: string;
  readonly sheet?: string;
  /** Its Alpha Strike card, where the app makes a complete one. */
  readonly card?: string;
  readonly wiring: Wiring;
  /** Its page on Mordel, where Mordel holds the design: `editor` is then our import, and we store no sheet or card. */
  readonly mordel?: string;
  /** The Omni it is a configuration or the base of. */
  readonly omni?: string;
  /** The bare base of an Omni: no unit to play, so it has no card. */
  readonly base?: true;
}

export type PleiadesAnySpec = PleiadesMechSpec | PleiadesVehicleSpec | PleiadesSuitSpec | PleiadesAeroSpec;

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
  if (spec.family === "aero") return { editor: editorHref(id), sheet: sheetHref(id), card: cardHref(id) };
  const pages = PAGES[spec.family];
  return { editor: `${pages.editor}?${query}`, sheet: `${pages.sheet}?${query}`, ...(spec.family === "battlearmor" ? {} : { card: cardHref(id) }) };
}

const baseLinks = (pages: { readonly editor: string; readonly sheet: string }, omni: string): { editor: string; sheet: string } => {
  const query = `id=${encodeURIComponent(omni)}&c=base`;
  return { editor: `${pages.editor}?${query}`, sheet: `${pages.sheet}?${query}` };
};
/** Where the base of a Pleiades OmniMech opens. */
export const pleiadesBaseLinks = (spec: PleiadesMechSpec): { editor: string; sheet: string } => baseLinks(PAGES.mech, pleiadesChassisId(spec));

export const pleiadesKey = (spec: PleiadesAnySpec): ChassisKey => ({
  chassis: spec.chassis,
  type: spec.family === "mech" ? "'Mech" : spec.family === "vehicle" ? "Vehicle" : spec.family === "aero" ? "DropShip" : "Battle armor",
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
    about: creatorHref("pleiades"),
    wiring,
    ...(spec.family === "mech" && spec.omni === true ? { omni: pleiadesChassisId(spec) } : {}),
  };
}

/** Its designer as a page tells it: "unknown" where the page or file we have names nobody. Undefined where the maker is the designer. */
export const designerOf = ({ by, origin, maker }: FanUnit): string | undefined => by ?? (origin !== undefined || maker === SOLARIS7_MAKER ? UNKNOWN_DESIGNER : undefined);
export const UNKNOWN_DESIGNER = "unknown";

/** The base of an Omni, from one of its configurations: it opens the same chassis (`c=base`) and is in the game that builds it. */
function baseUnit(unit: FanUnit, omni: string, model: string, pages: { readonly editor: string; readonly sheet: string }): FanUnit {
  const { chassis, type, mass, maker, about, by, origin } = unit;
  const label = `${model} Base`.trim();
  return { chassis, type, mass, maker, about, ...(by === undefined ? {} : { by }), ...(origin === undefined ? {} : { origin }), id: `${omni}:base`, name: `${chassis} ${label}`, model: label, ...baseLinks(pages, omni), wiring: unit.wiring.filter((one) => one.game !== "Alpha Strike"), omni, base: true };
}
/** Pleiades's designs, each OmniMech with its base before its configurations. */
const pleiadesUnits = (): FanUnit[] => {
  const seen = new Set<string>();
  return [...PLEIADES_DESIGNS, ...PLEIADES_SUITS, ...PLEIADES_AERO].map(pleiadesUnit).flatMap((unit) => {
    if (unit.omni === undefined || seen.has(unit.omni)) return [unit];
    seen.add(unit.omni);
    return [baseUnit(unit, unit.omni, "", PAGES.mech), unit];
  });
};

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
    about: creatorHref("team"),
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

/** A player's own 'Mech, vehicle, fighter, battle armor or ProtoMech from an armory of the old Solaris7 site (rules/solaris7-units.ts, rules/solaris7-vehicles.ts, rules/solaris7-fighters.ts, rules/solaris7-suits.ts, rules/solaris7-protos.ts). */
export const SOLARIS7_MAKER = "Solaris7 armories";
type Solaris7Family = "mech" | "vehicle" | "support" | "infantry" | "aero" | "battlearmor" | "protomech";
const SOLARIS7_PAGES = { ...PAGES, aero: { editor: AERO_EDITOR, sheet: AERO_SHEET }, protomech: { editor: PROTO_EDITOR, sheet: PROTO_SHEET }, support: { editor: SV_EDITOR, sheet: SV_SHEET }, infantry: { editor: INFANTRY_EDITOR, sheet: INFANTRY_SHEET } } as const;
const SOLARIS7_OMNI_OF = new Map<string, Solaris7OmniRow>(SOLARIS7_OMNIS.flatMap((row) => row[2].map((id) => [id, row] as const)));
function solaris7Unit(family: Solaris7Family, type: string, [id, chassis, model, tons, by, armories, card, kind]: Solaris7UnitRow): FanUnit {
  const name = `${chassis} ${model}`.trim();
  const omni = SOLARIS7_OMNI_OF.get(id)?.[0];
  const query = omni === undefined ? `id=${encodeURIComponent(id)}` : `id=${encodeURIComponent(omni)}&c=${encodeURIComponent(id)}`;
  return {
    chassis,
    type,
    // Battle armor goes by its weight class.
    mass: family === "battlearmor" ? (kind ?? "") : massText(tons),
    id,
    name,
    model: modelOf({ model, name }),
    maker: SOLARIS7_MAKER,
    about: armories[0] === undefined ? authorHref(by === "" ? UNNAMED_DESIGNER : by) : armoryAuthorHref(armories[0]),
    ...(by === "" ? {} : { by }),
    editor: `${SOLARIS7_PAGES[family].editor}?${query}`,
    sheet: `${SOLARIS7_PAGES[family].sheet}?${query}`,
    ...(card === 1 ? { card: cardHref(id) } : {}),
    wiring: [
      { game: family === "aero" ? "AeroTech" : "Classic", wired: true },
      { game: "Alpha Strike", wired: card === 1 },
    ],
    ...(omni === undefined ? {} : { omni }),
  };
}
/** One family's units. An Omni comes whole, at its first unit's place: its base, then every configuration, the Primary first. */
function solaris7Family(family: Solaris7Family, rows: readonly Solaris7UnitRow[], typeOf: (row: Solaris7UnitRow) => string, wanted: (row: Solaris7UnitRow) => boolean): FanUnit[] {
  const byId = new Map(rows.map((row) => [row[0], row]));
  const shown = new Set<string>();
  return rows.filter(wanted).flatMap((row) => {
    const omni = SOLARIS7_OMNI_OF.get(row[0]);
    if (omni === undefined) return [solaris7Unit(family, typeOf(row), row)];
    if (shown.has(omni[0])) return [];
    shown.add(omni[0]);
    const layouts = omni[2].flatMap((id) => {
      const one = byId.get(id);
      return one === undefined ? [] : [solaris7Unit(family, typeOf(one), one)];
    });
    return [...layouts.slice(0, 1).map((first) => baseUnit(first, omni[0], omni[1], SOLARIS7_PAGES[family])), ...layouts];
  });
}
const SERVED_AS = { bm: ["mech", "'Mech"], im: ["mech", "'Mech"], cv: ["vehicle", "Vehicle"], pm: ["protomech", "ProtoMech"] } as const;
/** A design Mordel holds: its name is ours to list, and the import brings the unit, for Classic and for its Alpha Strike card. */
function servedUnit({ row, ref }: Solaris7Served): FanUnit {
  const [family, word] = SERVED_AS[ref.unitType];
  const { chassis, type, mass, id, name, model, maker, about, by, wiring } = solaris7Unit(family, word, row);
  const page = TRO42_ALSO[id];
  const also = page === undefined ? {} : { also: { maker: TRO42.maker, about: siteHref(TRO42.id), page } };
  return { chassis, type, mass, id, name, model, maker, about, ...(by === undefined ? {} : { by }), ...also, wiring, editor: mordelRefImport(ref), mordel: mordelPage(ref) };
}
const servedUnits = (family: Solaris7Family, wanted: (row: Solaris7UnitRow) => boolean): FanUnit[] => SOLARIS7_SERVED.filter(({ row, ref }) => SERVED_AS[ref.unitType][0] === family && wanted(row)).map(servedUnit);
const solaris7Units = (wanted: (row: Solaris7UnitRow) => boolean): FanUnit[] => [
  ...solaris7Family("mech", SOLARIS7_UNITS, () => "'Mech", wanted),
  ...servedUnits("mech", wanted),
  ...solaris7Family("vehicle", SOLARIS7_VEHICLES, () => "Vehicle", wanted),
  ...servedUnits("vehicle", wanted),
  ...solaris7Family("support", SOLARIS7_SUPPORT.map((one) => one.row), () => "Support vehicle", wanted),
  ...solaris7Family("infantry", SOLARIS7_INFANTRY.map((one) => one.row), () => "Infantry", wanted),
  ...solaris7Family("aero", SOLARIS7_FIGHTERS, (row) => row[7] ?? "Aerospace fighter", wanted),
  ...solaris7Family("battlearmor", SOLARIS7_SUITS, () => "Battle armor", wanted),
  ...solaris7Family("protomech", SOLARIS7_PROTOS, () => "ProtoMech", wanted),
  ...servedUnits("protomech", wanted),
];
/** An armory's designs that are built, the 'Mechs first, then the vehicles, the fighters, the battle armor and the ProtoMechs, each in the order of their names. */
export const armoryUnits = (key: string): FanUnit[] => solaris7Units((row) => row[5].includes(key));
/** An author's built designs whose saved page names no armory we have. */
export const looseUnits = (author: string): FanUnit[] => solaris7Units((row) => isLoose(row) && plainName(row[4]) === (author === UNNAMED_DESIGNER ? "" : plainName(author)));

/** The 'Mechs of the Dragon's Hobbies site (rules/dragons-hobbies.ts), each OmniMech with its base before its layouts. A test holds every one to a complete card. */
const dragonsHobbiesUnits = (): FanUnit[] =>
  DRAGONS_HOBBIES_UNITS.flatMap(([id, chassis, model, tons, by, page]: DragonsHobbiesRow) => {
    const name = `${chassis} ${model}`.trim();
    const omni = DRAGONS_HOBBIES_OMNIS.find(([, layouts]) => layouts.includes(id));
    const query = omni === undefined ? `id=${encodeURIComponent(id)}` : `id=${encodeURIComponent(omni[0])}&c=${encodeURIComponent(id)}`;
    const unit: FanUnit = {
      chassis,
      type: "'Mech",
      mass: massText(tons),
      id,
      name,
      model: modelOf({ model, name }),
      maker: DRAGONS_HOBBIES,
      about: siteHref(DRAGONS_HOBBIES_ID),
      by,
      origin: dragonsHobbiesPage(page),
      editor: `${PAGES.mech.editor}?${query}`,
      sheet: `${PAGES.mech.sheet}?${query}`,
      card: cardHref(id),
      wiring: [
        { game: "Classic", wired: true },
        { game: "Alpha Strike", wired: true },
      ],
      ...(omni === undefined ? {} : { omni: omni[0] }),
    };
    // Two of one chassis with a base each (the Tower): the base goes by its layout.
    const twin = omni !== undefined && DRAGONS_HOBBIES_UNITS.filter((row) => row[1] === chassis).length > omni[1].length;
    return omni?.[1][0] === id ? [baseUnit(unit, omni[0], twin ? model : "", PAGES.mech), unit] : [unit];
  });

/** The vehicles of Technical Readout 2830 (rules/clan-2830.ts). A test holds every one to a complete card. */
const clan2830Units = (): FanUnit[] =>
  CLAN_2830_UNITS.map(([id, chassis, tons]) => {
    const query = `id=${encodeURIComponent(id)}`;
    return {
      chassis,
      type: "Vehicle",
      mass: massText(tons),
      id,
      name: `${chassis} ${CLAN_2830_MODEL}`,
      model: CLAN_2830_MODEL,
      maker: CLAN_2830,
      about: siteHref(CAVALIER_ID),
      by: CLAN_2830_AUTHOR,
      origin: CLAN_2830_URL,
      editor: `${PAGES.vehicle.editor}?${query}`,
      sheet: `${PAGES.vehicle.sheet}?${query}`,
      card: cardHref(id),
      wiring: [
        { game: "Classic", wired: true },
        { game: "Alpha Strike", wired: true },
      ],
    };
  });

/** The designs of the ABER TRO, of the same site (rules/aber-tro.ts). */
const aberUnits = (): FanUnit[] => {
  const unit = ([id, chassis, model, tons]: AberRow, type: "'Mech" | "Vehicle" | "WarShip", editor: string, sheet: string): FanUnit => ({
    chassis,
    type,
    mass: massText(tons),
    id,
    name: `${chassis} ${model}`.trim(),
    model: modelOf({ model, name: chassis }),
    maker: ABER_TRO,
    about: siteHref(CAVALIER_ID),
    origin: ABER_TRO_URL,
    editor,
    sheet,
    card: cardHref(id),
    wiring: [
      { game: type === "WarShip" ? "AeroTech" : "Classic", wired: true },
      { game: "Alpha Strike", wired: true },
    ],
  });
  const on = ({ editor, sheet }: { readonly editor: string; readonly sheet: string }, id: string) => [`${editor}?id=${encodeURIComponent(id)}`, `${sheet}?id=${encodeURIComponent(id)}`] as const;
  return [
    ...ABER_VEHICLES.map((row) => unit(row, "Vehicle", ...on(PAGES.vehicle, row[0]))),
    ...ABER_MECHS.map((row) => unit(row, "'Mech", ...on(PAGES.mech, row[0]))),
    ...ABER_SHIPS.map((row) => unit(row, "WarShip", editorHref(row[0]), sheetHref(row[0]))),
  ];
};

/** The fighters and ships of old sites (rules/old-site-ships.ts): BattleSpace's weapon classes, which the Alpha Strike conversion cannot read. */
const oldSiteShips = (): FanUnit[] =>
  [...GAUSS_BEAR_SHIPS.map((row) => ({ row, maker: GAUSS_BEAR, site: GAUSS_BEAR_ID, origin: gaussBearShipPage(row[5]) })), ...MARAUDER_SHIPS.map((row) => ({ row, maker: MARAUDER, site: MARAUDER_ID, origin: MARAUDER_SHIPS_PAGE }))].map(({ row: [id, name, designation, type, tons], maker, site, origin }) => ({
    chassis: name,
    type,
    mass: massText(tons),
    id,
    name: type === "Aerospace fighter" ? `${name} ${designation}` : `${name} (${designation})`,
    model: designation,
    maker,
    about: siteHref(site),
    origin,
    editor: editorHref(id),
    sheet: sheetHref(id),
    wiring: [
      { game: "AeroTech", wired: true },
      { game: "Alpha Strike", wired: false },
    ],
  }));

/** The designs of BCG3025 (rules/bcg3025.ts). A test holds every card to be complete, but for the one marked without. */
const bcg3025Units = (): FanUnit[] => {
  const unit =
    (type: "'Mech" | "Vehicle", { editor, sheet }: { readonly editor: string; readonly sheet: string }) =>
    ([id, chassis, model, tons, page, by, , options]: Bcg3025Row): FanUnit => {
      const query = `id=${encodeURIComponent(id)}`;
      return {
        chassis,
        type,
        mass: massText(tons),
        id,
        name: `${chassis} ${model}`.trim(),
        model: modelOf({ model, name: chassis }),
        maker: BCG3025,
        about: siteHref(BCG3025_ID),
        by,
        origin: bcg3025Page(page),
        editor: `${editor}?${query}`,
        sheet: `${sheet}?${query}`,
        ...(options?.noCard === true ? {} : { card: cardHref(id) }),
        wiring: [
          { game: "Classic", wired: true },
          { game: "Alpha Strike", wired: options?.noCard !== true },
        ],
      };
    };
  return [...BCG3025_MECHS.map(unit("'Mech", PAGES.mech)), ...BCG3025_VEHICLES.map(unit("Vehicle", PAGES.vehicle))];
};

/** The text-only 'Mechs of sites still online (rules/live-mechs.ts). */
const liveMechUnits = (): FanUnit[] =>
  LIVE_MECHS.flatMap(([id, chassis, model, tons, site, page, by, , , omni]) => {
    const query = omni === undefined ? `id=${encodeURIComponent(id)}` : `id=${encodeURIComponent(omni)}&c=${encodeURIComponent(id)}`;
    const name = `${chassis} ${model}`.trim();
    const unit: FanUnit = {
      chassis,
      type: "'Mech",
      mass: massText(tons),
      id,
      name,
      model: modelOf({ model, name }),
      maker: site.maker,
      about: siteHref(site.id),
      ...(by === undefined ? {} : { by }),
      origin: page,
      ...(site.gone === true ? { gone: true as const } : {}),
      editor: `${PAGES.mech.editor}?${query}`,
      sheet: `${PAGES.mech.sheet}?${query}`,
      ...(LIVE_MECHS_WITHOUT_CARD.has(id) ? {} : { card: cardHref(id) }),
      wiring: [
        { game: "Classic", wired: true },
        { game: "Alpha Strike", wired: !LIVE_MECHS_WITHOUT_CARD.has(id) },
      ],
      ...(omni === undefined ? {} : { omni }),
    };
    if (omni === undefined || LIVE_MECHS.find((row) => row[9] === omni)?.[0] !== id) return [unit];
    // Two OmniMechs of one name: the base says whose configurations it carries.
    const twin = LIVE_MECHS.some((row) => row[1] === chassis && row[9] !== omni);
    return [baseUnit(unit, omni, twin ? model : "", PAGES.mech), unit];
  });

/** The infantry of sites still online (rules/live-infantry.ts). */
const liveInfantryUnits = (): FanUnit[] =>
  LIVE_INFANTRY.map(({ id, name: chassis, model, tons, site, page }) => ({
    chassis,
    type: "Infantry",
    mass: massText(tons),
    id,
    name: `${chassis} ${model}`,
    model,
    maker: site.maker,
    about: siteHref(site.id),
    origin: page,
    editor: `${INFANTRY_EDITOR}?id=${encodeURIComponent(id)}`,
    sheet: `${INFANTRY_SHEET}?id=${encodeURIComponent(id)}`,
    wiring: [{ game: "Classic", wired: true }],
  }));

/** The fighters of sites still online (rules/live-aero.ts). A test holds every card to be complete. */
const liveFighterUnits = (): FanUnit[] =>
  LIVE_FIGHTERS.map(({ id, chassis, model, tons, site, page, by, unitType }) => ({
    chassis,
    type: unitType === undefined ? "Aerospace fighter" : "Conventional fighter",
    mass: massText(tons),
    id,
    name: `${chassis} ${model}`.trim(),
    model: model || chassis,
    maker: site.maker,
    about: siteHref(site.id),
    ...(by === undefined ? {} : { by }),
    origin: page,
    ...(site.gone === true ? { gone: true as const } : {}),
    editor: editorHref(id),
    sheet: sheetHref(id),
    card: cardHref(id),
    wiring: [
      { game: "AeroTech", wired: true },
      { game: "Alpha Strike", wired: true },
    ],
  }));

/** The WarShips, JumpShips and DropShips of sites still online (rules/live-aero.ts). A test holds every card to be complete, but for the one from BattleSpace's weapon lines, which has none. */
const liveShipUnits = (): FanUnit[] => [
  ...LIVE_SHIPS.map((ship): FanUnit => {
    const { id, chassis, model, tons, unitType } = ship;
    const { site, page, by } = shipSource(ship);
    return {
      chassis,
      type: unitType === "dropship" ? "DropShip" : unitType === "jumpship" ? "JumpShip" : "WarShip",
      mass: massText(tons),
      id,
      name: `${chassis} (${model})`,
      model,
      maker: site.maker,
      about: siteHref(site.id),
      ...(by === undefined ? {} : { by }),
      origin: page,
      ...(site.gone === true ? { gone: true as const } : {}),
      editor: editorHref(id),
      sheet: sheetHref(id),
      card: cardHref(id),
      wiring: [
        { game: "AeroTech", wired: true },
        { game: "Alpha Strike", wired: true },
      ],
    };
  }),
  ...TRO42_BATTLESPACE_SHIPS.map(({ id, page, by, design }): FanUnit => ({
    chassis: design.name,
    type: "DropShip",
    mass: massText(design.mass),
    id,
    name: `${design.name} ${design.designation ?? ""}`.trim(),
    model: design.designation ?? design.name,
    maker: TRO42.maker,
    about: siteHref(TRO42.id),
    by,
    origin: page,
    editor: editorHref(id),
    sheet: sheetHref(id),
    wiring: [
      { game: "AeroTech", wired: true },
      { game: "Alpha Strike", wired: false },
    ],
  })),
];

/** The small craft of sites still online (rules/live-aero.ts). */
const liveCraftUnits = (): FanUnit[] =>
  LIVE_CRAFT.map(({ id, chassis, model, tons, site, page, by }) => ({
    chassis,
    type: "Small craft",
    mass: massText(tons),
    id,
    name: `${chassis} ${model}`,
    model,
    maker: site.maker,
    about: siteHref(site.id),
    by,
    origin: page,
    editor: editorHref(id),
    sheet: sheetHref(id),
    card: cardHref(id),
    wiring: [
      { game: "AeroTech", wired: true },
      { game: "Alpha Strike", wired: true },
    ],
  }));

/** The Support Vehicles of sites still online (rules/live-support.ts). */
const liveSupportUnits = (): FanUnit[] =>
  LIVE_SUPPORT.map(({ id, chassis, model, tons, site, page, by }) => {
    const name = `${chassis} ${model}`.trim();
    return {
      chassis,
      type: "Support vehicle",
      mass: massText(tons),
      id,
      name,
      model: modelOf({ model, name }),
      maker: site.maker,
      about: siteHref(site.id),
      by,
      origin: page,
      editor: `${SV_EDITOR}?id=${encodeURIComponent(id)}`,
      sheet: `${SV_SHEET}?id=${encodeURIComponent(id)}`,
      wiring: [{ game: "Classic", wired: true }],
    };
  });

/** The battle armor of sites still online (rules/live-suits.ts). */
const liveSuitUnits = (): FanUnit[] =>
  LIVE_SUITS.map(({ id, chassis, model, weightClass, site, page, by }) => ({
    chassis,
    type: "Battle armor",
    mass: weightClass === "pal" ? "PA(L)" : "Medium",
    id,
    name: `${chassis} ${model}`,
    model,
    maker: site.maker,
    about: siteHref(site.id),
    by,
    origin: page,
    editor: `${PAGES.battlearmor.editor}?id=${encodeURIComponent(id)}`,
    sheet: `${PAGES.battlearmor.sheet}?id=${encodeURIComponent(id)}`,
    wiring: [{ game: "Classic", wired: true }],
  }));

/** The vehicles of sites still online (rules/live-vehicles.ts). */
const liveVehicleUnits = (): FanUnit[] =>
  LIVE_VEHICLES.map((row) => {
    const [id, chassis, model, tons, , page = LIVE_VEHICLES_PAGE, by] = row;
    const query = `id=${encodeURIComponent(id)}`;
    const name = `${chassis} ${model}`.trim();
    const site = liveVehicleSite(row);
    return {
      chassis,
      type: "Vehicle",
      mass: massText(tons),
      id,
      name,
      model: modelOf({ model, name }),
      maker: site.maker,
      about: siteHref(site.id),
      ...(by === undefined ? {} : { by }),
      origin: page,
      editor: `${PAGES.vehicle.editor}?${query}`,
      sheet: `${PAGES.vehicle.sheet}?${query}`,
      ...(LIVE_VEHICLES_WITHOUT_CARD.has(id) ? {} : { card: cardHref(id) }),
      wiring: [
        { game: "Classic", wired: true },
        { game: "Alpha Strike", wired: !LIVE_VEHICLES_WITHOUT_CARD.has(id) },
      ],
    };
  });

export const FAN_UNITS: readonly FanUnit[] = [...SAMPSON_UNITS.map(sampsonUnit), ...pleiadesUnits(), ...dragonsHobbiesUnits(), ...clan2830Units(), ...aberUnits(), ...oldSiteShips(), ...liveMechUnits(), ...liveVehicleUnits(), ...liveSupportUnits(), ...liveInfantryUnits(), ...liveSuitUnits(), ...liveFighterUnits(), ...liveShipUnits(), ...liveCraftUnits(), ...bcg3025Units(), ...TEAM_SAMPLES.map(teamUnit), ...solaris7Units(() => true)];
export const FAN_MAKERS: readonly string[] = [...new Set(FAN_UNITS.map((unit) => unit.maker))];

export const groupFanUnits = (units: readonly FanUnit[]): ChassisGroup<FanUnit>[] => groupByChassis(units, (unit) => unit);

/** What an entry is called: by its chassis where it has more than one model, by the unit's whole name where it has one. */
export const entryName = (group: ChassisGroup<{ name: string }>): string => (group.models.length > 1 ? group.chassis : group.models[0].name);

/** The chooser's line for a unit: its model, with its maker where the chassis has models of several, and its designer where two of one maker's share the name. */
export const optionLabel = (unit: FanUnit, group: ChassisGroup<FanUnit>): string => {
  const several = group.models.some((one) => one.maker !== unit.maker);
  const twin = group.models.some((one) => one !== unit && one.maker === unit.maker && one.model === unit.model);
  const told = [several ? unit.maker : "", twin ? (unit.by ?? "") : ""].filter((text) => text !== "");
  return told.length === 0 ? unit.model : `${unit.model} (${told.join(", ")})`;
};

/** What a chassis's choices are called. */
export const choiceWord = (group: ChassisGroup<FanUnit>): string => (group.type === "Transforming unit" ? "mode" : group.models.every((one) => one.omni !== undefined) ? "configuration" : "model");
