// BattleTechnology's two large craft (data/battletechnology-large.ts) as units.
//
// BattleSpace (the book of the issue years) holds each as printed: the eight armor sections as printed keys, and the weapons of each printed location as bays of one class, in the BattleSpace
// arc the Weapon Location Table (BattleSpace p. 78) gives the location (nose, nose sides, sides, engine sides, engine become Nose, Fore sides, broadsides, Aft sides, Aft); a bay is
// built from the Master Weapons Table, so its heat and Fire Factors are the table's. CANON there, OFFICIAL as printed.
//
// A later AeroTech edition (AeroTech 2, its Revised edition, the current rules) holds each only as far as its own rules allow, and where it does the unit is canon in a FASA-era book (AeroTech 2) and apocryphal (Licensed non-canon,
// never OFFICIAL) in the later ones: the armor is converted by the Armor Facing Table (AeroTech 2 p. 50; Revised p. 71), the weapons are placed in the arcs of the Weapon Location Table there and grouped into
// bays by that edition's own bay rules, and what the edition cannot hold (a JumpShip has no broadside arcs and no maneuvering drive) stays on the page's figures and is named in the
// record's notes, the design flagged as printed on the BattleSpace section.
import { DEFAULT_AERO_EDITION, CAPITAL_FIGURES, CRAFT_FIGURES, aeroTypesFor, capitalFigureOf, aeroFigures } from "../data/aero";
import { aeroCatalogFigures, aeroWeaponFigures } from "../data/aero-weapons";
import { battletechnologyBook } from "../data/battletechnology-books";
import { issueInUniverseYear, issueYear, magazineDesignId, magazineEditionsOf } from "../data/battletechnology-designs";
import { MAGAZINE_LARGE_DESIGNS } from "../data/battletechnology-large";
import type { MagazineLargeSpec } from "../data/battletechnology-large";
import { AERO_EDITIONS } from "../data/aero";
import type { BsDesign } from "../data/battlespace-types";
import { bsCatalogIdsOf, bsWeaponById } from "../data/battlespace-weapons";
import type { ReadyMadeDesign } from "../data/master-rules";
import { newAeroRecord } from "./aero";
import type { AeroMount, AeroRecord } from "./aero";
import { capitalScale } from "./aero";
import { markAeroOfficial } from "./aero-checks";
import { bsBuiltBay } from "./battlespace-bays";
import { atArcOut } from "./battlespace-copy";
import { bsRecordOf } from "./battlespace-ready-made";
import { BATTLESPACE } from "./battlespace-section";
import type { BsBay } from "./battlespace-section";
import type { Catalog } from "./catalog";
import { locationsOf } from "./aero";

const tidy = (x: number): number => Math.round(x * 1e6) / 1e6;
const up = (x: number): number => Math.ceil(tidy(x));
const nameOf = (spec: Pick<MagazineLargeSpec, "chassis" | "model">): string => (spec.model === "" ? spec.chassis : `${spec.model} ${spec.chassis}`);

/** The bays the page's weapons make under BattleSpace: in each printed location one bay of each class of weapon (BattleSpace p. 68), built from the Master Weapons Table. */
export function magazineLargeBsBays(spec: MagazineLargeSpec): BsBay[] {
  const lines: BsBay[] = [];
  for (const location of spec.locations) {
    const byClass = new Map<string, { weapon: string; count: number }[]>();
    for (const [id, count] of location.weapons) {
      const cls = bsWeaponById(id)?.bayClass ?? id;
      byClass.set(cls, [...(byClass.get(cls) ?? []), { weapon: id, count }]);
    }
    for (const parts of byClass.values()) lines.push(bsBuiltBay(location.arc, parts));
  }
  return lines;
}

/** The unit as BattleSpace holds it: as printed, canon, OFFICIAL with the issue and page. */
export function magazineLargeBsRecord(spec: MagazineLargeSpec): AeroRecord {
  const design: BsDesign = {
    page: spec.page,
    name: spec.chassis,
    ...(spec.model === "" ? {} : { designation: spec.model }),
    kind: spec.kind,
    type: spec.kind === "jumpship" ? "JumpShip" : "WarShip",
    introduced: spec.introduced,
    mass: spec.tons,
    dimensions: { length: spec.length, sailDiameter: spec.sailDiameter },
    fuelTons: spec.fuelTons,
    fuelPoints: tidy(spec.fuelTons * spec.fuelPointsPerTon),
    tonsPerBurnDay: spec.tonsPerBurnDay,
    ...(spec.safeThrust === undefined ? {} : { safeThrust: spec.safeThrust }),
    ...(spec.overthrust === undefined ? {} : { maxThrust: spec.overthrust }),
    armor: Object.fromEntries(spec.armor),
    ...(spec.heatSinks === undefined ? {} : { heatSinks: spec.heatSinks }),
    sailIntegrity: spec.sailIntegrity,
    kfDriveIntegrity: spec.kfDriveIntegrity,
    weapons: magazineLargeBsBays(spec),
    dropShipCapacity: spec.dropShips,
    dockingCollars: spec.dockingCollars,
    gravDeck: String(spec.gravDecks),
    crew: spec.crew,
    extras: { ...spec.extras, ...(spec.si === undefined ? {} : { "Structural Integrity": String(spec.si) }) },
    notes: spec.notes,
  };
  const record = bsRecordOf(design);
  record.id = magazineDesignId(spec);
  record.name = { chassis: spec.chassis, model: spec.model };
  record.year = issueInUniverseYear(spec.issue);
  if (spec.si !== undefined) record.si = spec.si;
  if (spec.armamentTotals !== undefined) record.notes.armamentTotals = `The page's totals of the armament, as printed apart from its lists: ${spec.armamentTotals}.`;
  markAeroOfficial(record, battletechnologyBook(spec.issue), spec.page);
  return record;
}

// ---- Where each edition holds them ---------------------------------------------------------------------------------------------------

/** Whether an edition's model can hold the craft's kind and weight as a unit of its own (the type row exists and the weight is inside the band; the band's step is a check, not a bar). */
function holds(editionId: string, spec: Pick<MagazineLargeSpec, "kind" | "tons">): boolean {
  if (editionId === BATTLESPACE) return true;
  const row = aeroTypesFor(editionId).find((one) => one.type === spec.kind);
  if (row === undefined) return false;
  const { min, max } = aeroFigures(row).weight;
  return (min === undefined || spec.tons >= min) && (max === undefined || spec.tons <= max);
}

/** The editions that offer the craft, by the one ruling of the magazine designs: canon in the FASA-era books printed in or after the issue year (BattleSpace, 1993, and AeroTech 2, 2000, among
 * them), apocryphal (Licensed non-canon, never OFFICIAL) in every later book. BattleSpace always holds the craft as printed; another book holds it only where its type row and weight band allow. */
export function magazineLargeEditionsOf(spec: Pick<MagazineLargeSpec, "issue" | "kind" | "tons">): { canon: string[]; apocryphal: string[] } {
  const split = magazineEditionsOf(issueYear(spec.issue), AERO_EDITIONS);
  const offered = (id: string): boolean => id === BATTLESPACE || holds(id, spec);
  return { canon: split.canon.filter(offered), apocryphal: split.apocryphal.filter(offered) };
}

const SECTIONS = { jumpship: "JumpShips", warship: "WarShips" } as const;

/** The craft an edition offers, as rows of the ready-made list. */
export function magazineLargeListFor(editionId: string): readonly ReadyMadeDesign[] {
  const out: ReadyMadeDesign[] = [];
  for (const spec of MAGAZINE_LARGE_DESIGNS) {
    const { canon, apocryphal } = magazineLargeEditionsOf(spec);
    const isCanon = canon.includes(editionId);
    if (!isCanon && !apocryphal.includes(editionId)) continue;
    out.push({
      id: magazineDesignId(spec),
      name: nameOf(spec),
      sheet: spec.page,
      book: battletechnologyBook(spec.issue),
      section: SECTIONS[spec.kind],
      slips: spec.slips,
      ...(isCanon ? {} : { official: false, apocryphal: true as const }),
    });
  }
  return out;
}

// ---- A later edition's unit ------------------------------------------------------------------------------------------------------------

/** The Armor Facing Table's conversion of the page's sections (AeroTech 2 p. 50; Revised p. 71): each facing is its section's armor, a third of the side armor and the SI, over ten, fractions up. The
 * nose and aft take a third of the sides' mean, each side facing a third of its own side's. */
export function convertedFacings(spec: MagazineLargeSpec, si: number): Record<string, number> {
  const value = (section: string): number => spec.armor.find(([name]) => name === section)?.[1] ?? 0;
  const side = (hand: "Right" | "Left"): number => value(`${spec.armor.some(([name]) => name.startsWith("Cargo")) ? "Cargo" : "Middle"} ${hand}`);
  const mean = (side("Right") + side("Left")) / 2;
  const facing = (armor: number, third: number): number => up((armor + third / 3 + si) / 10);
  return {
    NO: facing(value("Command Nose"), mean),
    FR: facing(value("Command Right"), side("Right")),
    FL: facing(value("Command Left"), side("Left")),
    AR: facing(value("Engine Right"), side("Right")),
    AL: facing(value("Engine Left"), side("Left")),
    AF: facing(value("Engine (Aft)"), mean),
  };
}

const sizeOf = (name: string): string => /\d+/.exec(name)?.[0] ?? /small|medium|large|light|heavy/i.exec(name)?.[0].toLowerCase() ?? name.toLowerCase();

/** The unit an edition other than BattleSpace holds: converted by that edition's rules (OFFICIAL in a FASA-era book, Licensed non-canon after), with what it cannot hold named in its notes. */
export function magazineLargeRecord(spec: MagazineLargeSpec, editionId: string, catalog: Catalog): AeroRecord {
  const record = newAeroRecord(
    { id: magazineDesignId(spec), chassis: spec.chassis, model: spec.model, unitType: spec.kind, techBase: "inner-sphere", year: null, tons: spec.tons, safeThrust: spec.kind === "warship" ? (spec.safeThrust ?? 0) : 0.2 },
    editionId,
  );
  const si = spec.kind === "warship" ? (spec.si ?? 1) : 1;
  if (spec.kind === "warship" && spec.si !== undefined) record.si = spec.si;
  record.fuelTons = spec.fuelTons;
  record.armor = { type: "standard", tons: spec.armorTons, points: convertedFacings(spec, si) };
  record.heatSinks = { type: "single", count: spec.kind === "jumpship" ? 130 : 0 };
  record.crew = spec.crew;
  record.systems = { "docking-hardpoint": spec.dockingCollars, ...(spec.kind === "jumpship" ? { "grav-deck-medium": spec.gravDecks } : {}) };
  record.bays = [{ kind: "small-craft", capacity: spec.kind === "jumpship" ? 16 : 21, doors: spec.kind === "jumpship" ? 4 : 7 }];

  // Weapons: each printed location into the edition's arc by the Weapon Location Table, then into bays of one class (and one size where the edition does not let sizes mix), at most the bay limit.
  const where = locationsOf({ editionId, unitType: spec.kind, shape: undefined });
  const limit = capitalFigureOf(CAPITAL_FIGURES.bayLimit, editionId, CRAFT_FIGURES.bayLimit) ?? 70;
  const mixed = capitalFigureOf(CAPITAL_FIGURES.mixedSizes, editionId, CRAFT_FIGURES.mixedSizes) ?? false;
  const mounts: AeroMount[] = [];
  const lost: string[] = [];
  let bayNumber = 0;
  for (const location of spec.locations) {
    const place = atArcOut(location.arc, where.arcs, where.wingsFireAft);
    const groups = new Map<string, { attack: number; bay: string }>();
    for (const [weaponId, count] of location.weapons) {
      const weapon = bsWeaponById(weaponId);
      const id = weapon === undefined ? undefined : bsCatalogIdsOf(weapon, "inner-sphere")[0];
      const row = id === undefined ? undefined : catalog.byId(id);
      if (weapon === undefined || id === undefined || row === undefined) {
        lost.push(`${String(count)} x ${weaponId} (${location.printed}; no catalog row)`);
        continue;
      }
      if (place === undefined) {
        lost.push(`${String(count)} x ${weapon.name} (${location.printed}; the ${aeroTypesFor(editionId).find((t) => t.type === spec.kind)?.label ?? spec.kind} has no ${location.arc === "RBS" || location.arc === "LBS" ? "broadside" : location.arc} arc)`);
        continue;
      }
      const figures = aeroWeaponFigures(catalog, id, editionId) ?? aeroCatalogFigures(catalog, id);
      const attack = (typeof figures?.attack === "number" ? figures.attack : 0) * (capitalScale(row) ? 10 : 1);
      const cls = figures?.bayClass ?? row.bayClass ?? "";
      for (let i = 0; i < count; i += 1) {
        const key = `${cls}|${mixed ? "" : sizeOf(row.name)}`;
        let group = groups.get(key);
        if (group === undefined || group.attack + attack > limit) {
          bayNumber += 1;
          group = { attack: 0, bay: `bay-${String(bayNumber)}` };
          groups.set(key, group);
        }
        group.attack += attack;
        mounts.push({ id: `m${String(mounts.length + 1)}`, equipmentId: id, name: row.name, arc: place.arc, bay: group.bay });
      }
    }
  }
  record.mounts = mounts;

  record.notes = { printed: spec.notes };
  if (spec.armamentTotals !== undefined) record.notes.armamentTotals = `The page's totals of the armament, as printed apart from its lists: ${spec.armamentTotals}.`;
  record.notes.armor = `The page prints eight armor sections; ${aeroTypesFor(editionId).find((t) => t.type === spec.kind)?.label ?? "the craft"} has six facings. They are converted by the Armor Facing Table (AeroTech 2 p. 50; Revised p. 71): each facing is the page's section, a third of the side section's armor and the Structural Integrity (${String(si)}), over ten, fractions up. The page's own values, eight sections at ${String(spec.armorPointsPerTon)} points a ton, are on the BattleSpace section.`;
  const held: string[] = [];
  if (spec.kind === "jumpship") {
    held.push("the maneuver drive of 1.0 G and its 13,500 tons (a JumpShip has only a station-keeping drive of 1.2 percent of its mass, and only a WarShip a maneuvering one: Strategic Operations: Advanced Aerospace Rules p. 135; AeroTech 2 p. 44)");
    held.push("the 160,000-ton K-F drive and the page's tons table (the K-F drive is 95 percent of the mass and the other parts are worked out by the rules)");
  } else {
    held.push("the weapons the side box totals but the page does not list (the record carries the listed ones)", "the heat sinks, which the page does not print", "the K-F Drive Integrity 20 and the 650 tons of fuel's burn-day figure, which the rules work out");
  }
  if (lost.length > 0) held.unshift(`the weapons in arcs this edition's ${spec.kind === "jumpship" ? "JumpShip" : "WarShip"} lacks: ${lost.join("; ")}`);
  record.notes.notHeld = `${editionId === DEFAULT_AERO_EDITION ? "The current rules" : "This edition"} cannot hold the craft as printed. It is flagged as printed on the BattleSpace section; here it is converted, and what it cannot hold is left out: ${held.join("; ")}.`;
  // Never undated: the issue's masthead year, in every edition (owner ruling 2026-12-11); set before the mark, which names the unit as it stands.
  record.year = issueInUniverseYear(spec.issue);
  if (magazineLargeEditionsOf(spec).canon.includes(editionId)) {
    markAeroOfficial(record, battletechnologyBook(spec.issue), spec.page);
  } else {
    record.rulesLevel = "licensed-noncanon";
  }
  return record;
}

/** The unit of a design by the id its list offers, for the editions that hold it (undefined where the id is not one of these craft). */
export function magazineLargeOf(designId: string, editionId: string, catalog: Catalog): AeroRecord | undefined {
  const spec = MAGAZINE_LARGE_DESIGNS.find((one) => magazineDesignId(one) === designId);
  if (spec === undefined) return undefined;
  return editionId === BATTLESPACE ? magazineLargeBsRecord(spec) : magazineLargeRecord(spec, editionId, catalog);
}
