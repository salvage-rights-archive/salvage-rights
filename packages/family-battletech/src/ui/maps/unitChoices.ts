/**
 * The units a player can put on the map board, read from the saved records: what each record gives the board. The page
 * offers these, and the board's checks (maps/board-check.ts) are tested against what this makes.
 */
import { coolantPacks } from "../../data/coolant-pack";
import { heavierStructureOf } from "../../data/heavier-structure";
import { NARROW_HULLS, type NarrowHullId } from "../../data/narrow-hull";
import { modeName, wearMode } from "../../maps/modes";
import type { ModeSheet } from "../../maps/modes";
import { binDamage, slotsFrom } from "../../maps/critical";
import { locationsFrom } from "../../maps/damage";
import { vehicleLocations } from "../../maps/vehicles";
import { armourFor, bodyOf, weightOf, type BoardUnit, type Facing, type MechBody, type UnitRole } from "../../maps/units";
import { readWeapons, type BoardWeapon, type WeaponMount } from "../../maps/weapons";
import type { Catalog } from "../../rules/catalog";
import { platoonOf, type Platoon } from "../../rules/infantry/platoon";
import { troopWeapon } from "../../maps/platoon-fire";
import { arcLocation, splitOf, structurePoints, type MechRecord } from "../../rules/mech";
import { resolveConfiguration } from "../../rules/omni";
import { hasPowerPacks, packRecords } from "../../rules/power-packs";
import { armorLocations, isFusion, structurePoints as vehicleStructure, type VehicleRecord } from "../../rules/vehicle/vehicle";
import { equipmentItems, heatSinkCapacity, jumpMP } from "../../rules/walk";
import type { HeldUnit } from "../../scenarios/loader";
import type { InfantryEntry } from "../infantry/storage";
import type { SavedEntry } from "../storage";
import type { VehicleEntry } from "../vehicle/storage";

/** What the page needs to name a unit's kind: its role, weight, body and tonnage. */
export type UnitKind = Pick<BoardUnit, "role" | "weight" | "body" | "tons">;

/** A saved unit the page offers to put on the board: a unit with its library key, name and movement points. */
export interface UnitChoice extends UnitKind {
  /** The saved unit's key: "mech:<id>" ("mech:<id>@<pack>" for another power pack of it), "omni:<id>", "vehicle:<id>" or "infantry:<id>". */
  key: string;
  name: string;
  /** The movement points the unit has for a turn. */
  move: number;
  /** The weapons its record carries, with the range bands of the equipment table. */
  weapons?: BoardWeapon[];
  /** What a 'Mech's record gives the board: Jumping MP, heat sinks, whether it may flip its arms, armor and structure by location, critical slots. */
  mech?: Pick<BoardUnit, "jump" | "sinks" | "canFlip" | "locations" | "slots" | "powerPack" | "heavyFrame" | "hotEngine" | "improvedJets" | "extTurret">;
  /** What a vehicle's or platoon's record gives the board: armor and structure by location, motive and crew state, troopers. */
  extra?: Pick<BoardUnit, "vehicle" | "locations" | "troopers">;
  /** A unit a scenario holds off the board: it brings its pilot, damage and side with it. */
  held?: HeldUnit;
  /** True for a record with Conversion Gear: one mode of a transformable unit, named by `modeName`. */
  conv?: true;
  modeName?: string;
  /** Every mode of its transformable unit (withModes), when the library holds two or more of them. */
  modes?: ModeSheet[];
  /** The record whose sheet the transformable unit keeps in every mode (withModes). */
  modeBase?: UnitChoice;
}

/** Whether a record mounts Conversion Gear (docs/fan-tro-transformables.md): one mode of a transformable unit. A thin record may carry no mounts. */
const hasConversionGear = (mounts: unknown): boolean => Array.isArray(mounts) && mounts.some((mount: { equipmentId?: unknown }) => mount.equipmentId === "conversion-gear-is");

/** The weapons that make a unit an artillery piece: the four towed pieces, the cannons, the missiles and a battle armor tube. */
const ARTILLERY = /(^arrow-iv|^thumper|^sniper|^long-tom|^cruise-missile|^mortar|-artillery)/;
const isArtillery = (equipmentId: string | null | undefined): boolean => equipmentId !== null && equipmentId !== undefined && ARTILLERY.test(equipmentId);

/** A 'Mech walks as many hexes as its engine rating divided by its tonnage, rounded down. */
const walkOf = (rating: number | undefined, tons: number): number =>
  rating !== undefined && Number.isFinite(rating) && tons > 0 ? Math.max(1, Math.floor(rating / tons)) : 4;

/** The engine rating of a saved 'Mech or OmniMech chassis, when the record carries one. */
const engineRating = (record: unknown): number | undefined => {
  const rating = (record as { engine?: { rating?: unknown } } | null | undefined)?.engine?.rating;
  return typeof rating === "number" ? rating : undefined;
};

/** A platoon's movement points by how it gets about. */
const platoonMove = (motive: string): number => (motive === "jump" ? 3 : motive === "motorized" ? 2 : 1);

/** A 'Mech choice: the body is left off a two-legged 'Mech, which is the usual one. */
function mechChoice(key: string, name: string, tons: number, body: MechBody, move: number, weapons: BoardWeapon[], mech?: UnitChoice["mech"]): UnitChoice {
  return {
    key,
    name,
    tons,
    role: "mech",
    weight: weightOf(tons),
    move,
    ...(body === "biped" ? {} : { body }),
    ...(weapons.length === 0 ? {} : { weapons }),
    ...(mech === undefined ? {} : { mech }),
  };
}

/** The weapons a unit's record carries, read from the equipment table. A table that cannot be read leaves none. */
export function weaponsFor(mounts: unknown, catalog: Catalog | null): BoardWeapon[] {
  if (catalog === null || !Array.isArray(mounts)) return [];
  return readWeapons(mounts as WeaponMount[], (id) => catalog.byId(id));
}

/** Runs a reading of the record, or gives undefined when the record is not one the rule can read. */
function tryRead<T>(read: () => T): T | undefined {
  try {
    return read();
  } catch {
    return undefined;
  }
}

/**
 * What a 'Mech's record gives the board: Jumping MP (one for each jump jet, p. 53), heat sinks, whether it may flip its
 * arms (p. 106: no hand and no lower arm actuator in either arm, and no weapon split between torso and arm), and its
 * armor and internal structure by location (p. 121). Its weapons fire from the location whose arc they use: a weapon
 * split between an arm and its torso fires as a torso weapon.
 */
function mechFromRecord(record: MechRecord, catalog: Catalog | null): { weapons: BoardWeapon[]; mech: NonNullable<UnitChoice["mech"]> } {
  const mounts = record.mounts.map((mount) => ({ id: mount.id, equipmentId: mount.equipmentId, location: arcLocation(mount), ...(mount.rear === true ? { rear: true } : {}) }));
  // A coolant backpack rules out jumping (data/coolant-pack.ts).
  const jump = catalog === null || coolantPacks(record) > 0 ? undefined : tryRead(() => jumpMP(equipmentItems(record, catalog).items, record));
  const sinks = tryRead(() => heatSinkCapacity(record)) ?? undefined;
  const bare = (arm: "LA" | "RA"): boolean => {
    const actuators = record.arms?.[arm];
    return actuators !== undefined && !actuators.lowerArm && !actuators.hand;
  };
  const armSplit = record.mounts.some((mount) => {
    const split = splitOf(mount);
    return split !== undefined && [mount.location, split.location].some((code) => code === "LA" || code === "RA");
  });
  const canFlip = bodyOf(record.configuration) === "biped" && record.levelThree?.armless !== true && bare("LA") && bare("RA") && !armSplit;
  const locations = tryRead(() => locationsFrom(record.armor, structurePoints(record))) ?? undefined;
  const slots = catalog === null ? undefined : (tryRead(() => slotsFrom(record, catalog)) ?? undefined);
  // An extendable turret (data/extendable-turret.ts): its location, its mount and the weapons linked to it.
  // Matched by id here: importing data/extendable-turret into the map board's code splits the bundle so that React loads twice.
  const turret = record.mounts.find((mount) => /^extendable-turret-(is|clan)$/.test(mount.equipmentId ?? "") && mount.location !== null);
  const extTurret = turret === undefined || turret.location === null ? undefined : { location: turret.location, mount: turret.id, weapons: record.mounts.filter((mount) => mount.linkedTo === turret.id).map((mount) => mount.id) };
  return {
    weapons: weaponsFor(mounts, catalog),
    mech: {
      ...(jump === undefined || jump <= 0 ? {} : { jump }),
      ...(sinks === undefined ? {} : { sinks }),
      ...(canFlip ? { canFlip } : {}),
      ...(Object.hasOwn(NARROW_HULLS, record.configuration) ? { hull: record.configuration as NarrowHullId } : {}),
      ...(hasPowerPacks(record) ? { powerPack: true } : {}),
      ...(heavierStructureOf(record) > 0 ? { heavyFrame: true } : {}),
      ...(/xxl/.test(record.chassis.engine.type) ? { hotEngine: true } : {}),
      ...(record.mounts.some((mount) => /^improved-jump-jet-(is|clan)$/.test(mount.equipmentId ?? "")) ? { improvedJets: true } : {}),
      ...(extTurret === undefined ? {} : { extTurret }),
      ...(locations === undefined ? {} : { locations }),
      ...(slots === undefined ? {} : { slots }),
    },
  };
}

/** The player's saved 'Mechs and OmniMech chassis, by name. A chassis is named after its primary configuration. */
export function mechChoices(entries: readonly SavedEntry[], catalog: Catalog | null): UnitChoice[] {
  const choices: UnitChoice[] = [];
  for (const entry of entries) {
    if (entry.game !== "classic") continue;
    // A reverse OmniMech is offered once with each of its power packs: the choice is made before the game.
    for (const { pack, record } of entry.record === undefined ? [] : packRecords(entry.record)) {
      const title = `${record.name.chassis} ${record.name.model}`.trim();
      const name = pack === undefined ? title : `${title} (${pack.name})`;
      const read = tryRead(() => mechFromRecord(record, catalog));
      choices.push(
        mechChoice(
          pack?.stored === undefined ? `mech:${entry.id}` : `mech:${entry.id}@${pack.id}`,
          name,
          record.tons,
          bodyOf(record.configuration),
          walkOf(engineRating(record.chassis), record.tons),
          read?.weapons ?? weaponsFor(record.mounts, catalog),
          read?.mech,
        ),
      );
      const last = choices[choices.length - 1];
      if (last && hasConversionGear(record.mounts)) Object.assign(last, { conv: true as const, modeName: modeName("mech", undefined) });
    }
    if (entry.record !== undefined) continue;
    const chassis = entry.chassis;
    if (chassis === undefined) continue;
    const prime = chassis.configurations.find((configuration) => configuration.id === chassis.primaryId)?.code;
    const name = [chassis.name.chassis, prime].filter((part): part is string => part !== undefined && part.trim() !== "").join(" ");
    const base = (chassis as { base?: { chassis?: unknown } }).base;
    const omni = chassis.configurations.find((configuration) => configuration.id === chassis.primaryId);
    const resolved = tryRead(() => resolveConfiguration(chassis, chassis.primaryId));
    const read = resolved === undefined ? undefined : tryRead(() => mechFromRecord(resolved, catalog));
    choices.push(
      mechChoice(
        `omni:${entry.id}`,
        name,
        chassis.tons,
        bodyOf(chassis.body),
        walkOf(engineRating(base?.chassis), chassis.tons),
        read?.weapons ?? weaponsFor(omni?.mounts ?? [], catalog),
        read?.mech,
      ),
    );
  }
  return choices;
}

/**
 * What a vehicle's record gives the board (pp. 192-198): armor by location and a tenth of its tons of structure in each
 * (TechManual p. 98), its motive type and engine, and the damage all its ammunition would do (p. 194). Our reading: every
 * bin is full; Gauss rounds and one-shot weapons do not explode.
 */
function vehicleFromRecord(record: VehicleRecord, catalog: Catalog | null): NonNullable<UnitChoice["extra"]> {
  const codes = armorLocations(record);
  const locations = vehicleLocations(codes, record.armor.points, vehicleStructure(record));
  let ammo = 0;
  for (const mount of record.mounts) {
    const row = mount.equipmentId === null || catalog === null ? undefined : catalog.byId(mount.equipmentId);
    if (row === undefined || catalog === null) continue;
    ammo += binDamage(row, (id) => catalog.byId(id), mount.amount).boom;
  }
  const hasCase = record.mounts.some((mount) => /^case/.test(mount.equipmentId ?? ""));
  return {
    locations,
    vehicle: {
      motive: record.motive,
      fusion: isFusion(record.engine.type),
      cruise: record.cruise,
      ...(ammo > 0 ? { ammo } : {}),
      ...(hasCase ? { case: true } : {}),
      ...(record.mounts.some((mount) => mount.equipmentId === "tandem-rotor-is") ? { tandemRotor: true } : {}),
      ...(record.mounts.some((mount) => /^(flotation-hull|limited-amphibious|fully-amphibious)-(is|clan)$/.test(mount.equipmentId ?? "")) ? { amphibious: true } : {}),
    },
  };
}

/** The player's saved combat vehicles: a VTOL is its own token, and a vehicle with artillery is an artillery piece. */
export function vehicleChoices(entries: readonly VehicleEntry[], catalog: Catalog | null): UnitChoice[] {
  const choices: UnitChoice[] = [];
  for (const entry of entries) {
    const record = entry.record;
    if (record === undefined) continue;
    const role: UnitRole = record.motive === "vtol" ? "vtol" : record.mounts.some((mount) => isArtillery(mount.equipmentId)) ? "artillery" : "vehicle";
    choices.push({
      key: `vehicle:${entry.id}`,
      name: `${record.name.chassis} ${record.name.model}`.trim(),
      tons: record.tons,
      role,
      weight: weightOf(record.tons),
      move: Math.max(1, Number.isFinite(record.cruise) ? record.cruise : 4),
      ...(weaponsFor(record.mounts, catalog).length === 0 ? {} : { weapons: weaponsFor(record.mounts, catalog) }),
      ...(() => {
        const extra = tryRead(() => vehicleFromRecord(record, catalog));
        return extra === undefined ? {} : { extra };
      })(),
      ...(hasConversionGear(record.mounts) ? { conv: true as const, modeName: modeName(role, record.motive) } : {}),
    });
  }
  return choices;
}

/**
 * Joins the modes of each transformable unit (records with Conversion Gear and the same name). The unit has one sheet in
 * every mode, as a Land-Air 'Mech and a QuadVee have: the 'Mech record's where it is built as a 'Mech, else the vehicle
 * record with the most locations (a VTOL mode's, with its rotor). The other records give only how each mode moves.
 */
export function withModes(choices: readonly UnitChoice[]): UnitChoice[] {
  const groups = new Map<string, UnitChoice[]>();
  for (const choice of choices) if (choice.conv && choice.modeName) groups.set(choice.name, [...(groups.get(choice.name) ?? []), choice]);
  return choices.map((choice) => {
    const group = choice.conv ? (groups.get(choice.name) ?? []) : [];
    if (new Set(group.map((g) => g.modeName)).size < 2) return choice;
    const count = (g: UnitChoice): number => Object.keys(g.mech?.locations ?? g.extra?.locations ?? {}).length;
    const base = group.find((g) => g.role === "mech") ?? [...group].sort((x, y) => count(y) - count(x))[0] ?? choice;
    const sheets: ModeSheet[] = group.map((g) => ({
      name: g.modeName ?? "",
      role: g.role,
      move: g.move,
      ...(g.mech?.jump === undefined ? {} : { jump: g.mech.jump }),
      ...(g.extra?.vehicle === undefined ? {} : { vehicle: g.extra.vehicle }),
      ...(base.role === "mech" && g.extra?.locations?.rot !== undefined ? { rotor: g.extra.locations.rot } : {}),
    }));
    return { ...choice, modeBase: base, modes: sheets.filter((s, i) => sheets.findIndex((t) => t.name === s.name) === i) };
  });
}

/** A platoon's weapons on the board: its own, as one attack (Total Warfare p. 214), and its field gun with the crew it needs (TO:AUE p. 123). */
function platoonWeapons(platoon: Platoon, catalog: Catalog): BoardWeapon[] {
  const { primary, secondary, secondaryTroopers, primaryTroopers, ruling, rangeMods } = platoon;
  const names = [primaryTroopers > 0 ? primary?.name : undefined, secondaryTroopers > 0 ? secondary?.name : undefined].filter((name) => name !== undefined);
  const own =
    names.length === 0 || platoon.totalDamage <= 0
      ? []
      : [
          troopWeapon(names.join(" and "), platoon.totalDamage, {
            mods: [...rangeMods],
            ...(platoon.heavyBurst ? { burst: true as const } : {}),
            ...((ruling?.infantry?.flags ?? "").includes("N") ? { soft: true as const } : {}),
            ...(platoon.moveOrShoot ? { still: true as const } : {}),
          }),
        ];
  const gun = platoon.fieldGun !== undefined && platoon.fieldGuns > 0 ? readWeapons([{ equipmentId: platoon.fieldGun.id }], (id) => catalog.byId(id)) : [];
  return [...own, ...gun.map((weapon) => ({ ...weapon, crew: platoon.gunCrew }))];
}

/**
 * The player's saved infantry platoons, and a platoon that carries artillery. A platoon carries its troopers (p. 212), its
 * armor kit's damage divisor (TO:AUE p. 129), whether it is mechanized (p. 216), its weapons and its record's movement.
 */
export function infantryChoices(entries: readonly InfantryEntry[], catalog: Catalog | null): UnitChoice[] {
  const choices: UnitChoice[] = [];
  for (const entry of entries) {
    const record = entry.record;
    if (record === undefined) continue;
    const platoon = catalog === null ? undefined : tryRead(() => platoonOf(record, catalog));
    const weapons = platoon === undefined || catalog === null ? [] : platoonWeapons(platoon, catalog);
    choices.push({
      key: `infantry:${entry.id}`,
      name: `${record.name.chassis} ${record.name.model}`.trim(),
      tons: 0,
      role: isArtillery(record.primary) ? "artillery" : "infantry",
      move: platoon?.mp ?? platoonMove(record.motive),
      ...(weapons.length === 0 ? {} : { weapons }),
      ...(() => {
        const troopers = platoon?.troopers ?? record.squads * record.perSquad;
        if (!Number.isFinite(troopers) || troopers <= 0) return {};
        return { extra: { troopers: { left: troopers, full: troopers, divisor: platoon?.divisor ?? 1, mechanized: platoon?.motive?.mechanized === true, ...(platoon === undefined ? {} : { hit: platoon.perTrooper }) } } };
      })(),
    });
  }
  return choices;
}

/** The unit a choice puts on a hex: fresh, with nothing spent and no damage. A transformable unit takes its one sheet and the chosen mode. */
export function unitFromChoice(unit: UnitChoice, side: 0 | 1, at: { column: number; row: number }, facing: Facing): BoardUnit {
  const base = unit.modeBase;
  const sheets = unit.modes;
  if (base !== undefined && sheets !== undefined && unit.modeName !== undefined && base.modeName !== undefined) {
    const plain: UnitChoice = { ...base, key: unit.key };
    delete plain.modes;
    delete plain.modeBase;
    const fresh = unitFromChoice(plain, side, at, facing);
    const rotor = sheets.find((s) => s.rotor !== undefined)?.rotor;
    const own: BoardUnit = { ...fresh, name: `${base.name} (${base.modeName})`, modes: { sheets: structuredClone(sheets), now: base.modeName, ...(rotor ? { rotor: { ...rotor } } : {}) } };
    const chosen = sheets.find((s) => s.name === unit.modeName);
    if (chosen === undefined || chosen.name === base.modeName) return own;
    return { ...wearMode(own, chosen), name: `${base.name} (${chosen.name})` };
  }
  return {
    id: unit.key,
    name: unit.name,
    tons: unit.tons,
    side,
    column: at.column,
    row: at.row,
    facing,
    role: unit.role,
    move: unit.move,
    spent: 0,
    armour: armourFor(unit.tons),
    damage: 0,
    ...(unit.weapons === undefined ? {} : { weapons: unit.weapons }),
    ...(unit.weight === undefined ? {} : { weight: unit.weight }),
    ...(unit.body === undefined ? {} : { body: unit.body }),
    ...(unit.mech ?? {}),
    ...(unit.extra ?? {}),
  };
}
