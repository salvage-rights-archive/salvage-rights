// What the rules check says of a unit's design quirks. Quirks are optional rules, so nothing here is ever an error: a warning where a
// book forbids the choice, a note where positive quirks outweigh negative ones. The restrictions are those the quirk entries state
// (BattleMech Manual pp. 82-89; Campaign Operations pp. 225-235).
import { PHYSICAL_BV } from "../data/bv";
import { RULES_LEVELS } from "../data/chassis";
import type { RulesLevel } from "../data/chassis";
import type { CustomQuirk, QuirkNeed, QuirkRow, QuirkUnit, UnitQuirk } from "../data/quirks";
import { editionName } from "../data/editions";
import { needsEnergy } from "./catalog";
import type { Catalog, EquipmentRow } from "./catalog";
import type { Finding } from "./checks";
import { levelAtLeast } from "./levels";
import { armsOf, walkMP } from "./mech";
import type { MechRecord } from "./mech";
import { apocryphalOffered, quirkOf, quirkPoints, quirkRow, quirksOffered, writtenFor } from "./quirks";
import type { QuirkEntry } from "./quirks";
import type { VehicleRecord } from "./vehicle/vehicle";

export interface QuirkWeapon {
  energy: boolean;
  missile: boolean;
  /** The most damage in one Damage Value grouping, and of the whole attack; absent where the table prints no number. */
  group?: number;
  total?: number;
}

export interface QuirkSubject {
  editionId: string;
  unit: QuirkUnit;
  quirks?: UnitQuirk[];
  custom?: CustomQuirk[];
  rulesLevel?: RulesLevel;
  name?: { chassis: string; model: string };
  mounts: { id: string; name: string; equipmentId: string | null; quirks?: string[]; location?: string | null; pod?: boolean; weapon?: QuirkWeapon; notWeapon?: true }[];
  facts: { tons: number; clan: boolean; walk?: number; jump?: number; cockpit?: string; engine?: string; motive?: string; quad?: boolean; omni?: boolean; arms?: Partial<Record<"LA" | "RA", { lowerArm: boolean; hand: boolean }>> };
}

/** "20" is 20 either way; "1/Msl" is the cluster (5 of an LRM, 2 of an SRM) and the salvo; "10/8/5" the most it does. */
export function weaponDamage(row: EquipmentRow | undefined): { group?: number; total?: number } {
  const text = row?.damage ?? "";
  const size = Number(/(\d+)(?:-x)?(?:-(?:ac|artemis))?-(?:is|clan)$/.exec(row?.id ?? "")?.[1] ?? NaN);
  const missile = /^(\d+)\/Msl/.exec(text);
  if (missile) {
    const each = Number(missile[1]);
    if (!Number.isFinite(size)) return {};
    return { group: each === 1 ? Math.min(size, 5) : each, total: each * size };
  }
  const shots = /^(\d+)\/Shot/i.exec(text);
  if (shots) {
    const each = Number(shots[1]);
    return { group: each, total: each * (/^rotary/.test(row?.id ?? "") ? 6 : 2) };
  }
  const first = /^(\d+)/.exec(text);
  return first ? { group: Number(first[1]), total: Number(first[1]) } : {};
}

function weaponOf(equipmentId: string | null, catalog: Catalog): QuirkWeapon | undefined {
  const row = equipmentId === null ? undefined : catalog.byId(equipmentId);
  if (row?.kind !== "weapon") return undefined;
  return { energy: needsEnergy(row) || /^vehicle-flamer-/.test(row.id), missile: /(^|, )M(,|$)/.test(row.type ?? ""), ...weaponDamage(row) };
}

/** Known equipment that does no damage and has no range, so no weapon quirk can mean anything on it. */
function notWeaponOf(equipmentId: string | null, catalog: Catalog): { notWeapon?: true } {
  const row = equipmentId === null ? undefined : catalog.byId(equipmentId);
  return row && row.kind !== "weapon" && row.range === undefined && row.damage === undefined && !Object.hasOwn(PHYSICAL_BV.rows, row.id) ? { notWeapon: true } : {};
}

export function mechQuirkSubject(record: MechRecord, catalog: Catalog): QuirkSubject {
  const walk = walkMP(record) ?? undefined;
  const jump = record.mounts.filter((m) => m.equipmentId !== null && catalog.byId(m.equipmentId)?.kind === "jump-jet").length;
  const arms = armsOf(record);
  return {
    editionId: record.editionId,
    unit: record.unitType === "industrialmech" ? "industrialmech" : "mech",
    quirks: record.quirks,
    custom: record.customQuirks,
    rulesLevel: record.rulesLevel,
    name: record.name,
    mounts: record.mounts.map((m) => ({ id: m.id, name: m.name, equipmentId: m.equipmentId, quirks: m.quirks, location: m.location, pod: m.pod, weapon: weaponOf(m.equipmentId, catalog), ...notWeaponOf(m.equipmentId, catalog) })),
    facts: {
      tons: record.tons,
      clan: record.techBase === "clan" || record.chassis.base === "clan",
      walk,
      jump,
      cockpit: record.chassis.cockpit,
      engine: record.chassis.engine.type,
      quad: /quad/.test(record.configuration),
      omni: record.omni !== undefined || record.unitType === "omnimech",
      ...(arms ? { arms } : {}),
    },
  };
}

export function vehicleQuirkSubject(record: VehicleRecord, catalog: Catalog): QuirkSubject {
  return {
    editionId: record.editionId,
    unit: "vehicle",
    quirks: record.quirks,
    custom: record.customQuirks,
    rulesLevel: record.rulesLevel,
    name: record.name,
    mounts: record.mounts.map((m) => ({ id: m.id, name: m.name, equipmentId: m.equipmentId, quirks: m.quirks, location: m.location, pod: m.pod, weapon: weaponOf(m.equipmentId, catalog), ...notWeaponOf(m.equipmentId, catalog) })),
    facts: { tons: record.tons, clan: record.techBase === "clan", engine: record.engine.type, motive: record.motive, omni: record.omni !== undefined },
  };
}

const entries = (subject: QuirkSubject): QuirkEntry[] => {
  const all = subject.mounts.reduce((sum, m) => sum + (m.weapon?.total ?? 0), 0);
  return [
    ...(subject.quirks ?? []).map((q): QuirkEntry => ({ id: q.id, scope: "unit", damage: all > 0 ? all : undefined })),
    ...subject.mounts.flatMap((m) => (m.quirks ?? []).map((id): QuirkEntry => ({ id, scope: "weapon", damage: m.weapon?.group, weapon: m.equipmentId ?? m.name }))),
  ];
};

export const quirkTotals = (subject: QuirkSubject): { positive: number; negative: number } => quirkPoints(entries(subject), subject.unit, subject.custom);

type Test = [broken: (s: QuirkSubject, has: (id: string) => boolean) => boolean, message: string];

const groundFusion = (s: QuirkSubject) => s.facts.motive !== "vtol" && !/ice|fuel-cell/.test(s.facts.engine ?? "");
const arm = (s: QuirkSubject, side: "LA" | "RA") => s.facts.arms?.[side] ?? { lowerArm: true, hand: true };
const armed = (s: QuirkSubject, direct: boolean) => s.mounts.some((m) => (m.location === "LA" || m.location === "RA") && m.weapon !== undefined && !(direct && m.weapon.missile));
const barrel = (side: "LA" | "RA", name: string): Test => [(s) => s.facts.quad === true || !arm(s, side).lowerArm || arm(s, side).hand, `${name} needs an arm with a lower arm actuator and no hand.`];
const fists = (side: "LA" | "RA", name: string): Test => [(s) => s.facts.quad === true || !arm(s, side).hand, `${name} needs a hand actuator in that arm.`];
const tracksOrWheels = (name: string): Test => [(s) => s.facts.motive !== "tracked" && s.facts.motive !== "wheeled", `${name} is for tracked and wheeled vehicles only.`];
const vtolOnly = (name: string): Test => [(s) => s.facts.motive !== "vtol", `${name} is for VTOLs only.`];

const CRAMPED_MESSAGE = "Cramped Cockpit cannot be taken with a small cockpit, an interface cockpit or a VRPP-modified torso-mounted cockpit.";

/** What each unit quirk asks of the unit that takes it. Read only where the unit's kind may take the quirk at all. */
const RESTRICTIONS: Record<string, Test> = {
  nimble_jumper: [(s) => s.facts.tons > 55 || (s.facts.jump ?? 0) === 0 || (s.facts.jump ?? 0) < (s.facts.walk ?? 0), "Nimble Jumper is for light and medium 'Mechs with at least as much Jumping MP as Walking MP."],
  compact_mech: [(s, has) => s.facts.tons > 55 || !has("low_profile"), "Compact 'Mech needs Narrow/Low Profile and no more than 55 tons."],
  oversized: [(s) => s.facts.tons < 60, "Oversized is for units of 60 tons or more."],
  // An interface cockpit may not take Cramped Cockpit (IO:AE p. 110, errata v3.01; the same sentence no longer names the Rumble Seat). The VRPP-modified torso-mounted cockpit also bars Cramped Cockpit (p. 110, a separate sentence); it bars the Rumble Seat too, which the tables give to vehicles only, so no Mech holds it.
  cramped_cockpit: [(s) => /small|interface|vrpp/.test(s.facts.cockpit ?? ""), CRAMPED_MESSAGE],
  rumble_seat: [(s) => s.facts.tons < 40, "Rumble Seat is not for light units."],
  directional_torso_mount_360: [(s) => s.facts.quad !== true, "The 360-degree Directional Torso Mount is for quad 'Mechs only."],
  barrel_fists_la: barrel("LA", "Barrel Fist (left arm)"),
  barrel_fists_ra: barrel("RA", "Barrel Fist (right arm)"),
  battle_fists_la: fists("LA", "Battlefists (left hand)"),
  battle_fists_ra: fists("RA", "Battlefists (right hand)"),
  gas_hog: [groundFusion, "Gas Hog cannot be taken by a fusion or fission powered ground or naval unit."],
  fragile_fuel: [(s) => !/ice/.test(s.facts.engine ?? ""), "Fragile Fuel Tank is for vehicles with a combustion engine."],
  low_arms: [(s) => s.facts.quad === true || !armed(s, false), "Low-Mounted Arms needs a weapon in an arm."],
  // An OmniMech's arms may be empty in one configuration and armed in the next (errata).
  overhead_arms: [(s) => s.facts.quad === true || (s.facts.omni !== true && !armed(s, true)), "Overhead Arms needs a direct-fire weapon in an arm."],
  em_inter_whole: [(s) => s.mounts.filter((m) => m.weapon?.energy).length < 2, "EM Interference of the whole unit needs more than one energy weapon."],
  scout_bike: [(s) => (s.facts.motive !== "hover" && s.facts.motive !== "wheeled") || s.facts.tons > 10, "Scout Bike is for hover and wheeled vehicles of up to 10 tons."],
  power_reverse: tracksOrWheels("Power Reverse"),
  trailer_hitch: tracksOrWheels("Trailer Hitch"),
  vtol_rotor_coaxial: vtolOnly("Co-Axial Rotors"),
  vtol_rotor_dual: vtolOnly("Dual Rotors"),
};

const levelName = (level: RulesLevel): string => RULES_LEVELS.find((l) => l.id === level)?.label ?? "Standard";

function hasHardware(s: QuirkSubject, need: QuirkNeed): boolean {
  if (need.jump) return (s.facts.jump ?? 0) > 0;
  if (need.noHands) return s.facts.quad !== true && (!arm(s, "LA").hand || !arm(s, "RA").hand);
  const wanted = new RegExp(need.weapon ?? "");
  const found = s.mounts.filter((m) => m.weapon !== undefined && wanted.test(m.equipmentId ?? "") && (need.in === undefined || need.in.includes(m.location ?? "")));
  return found.length >= (need.count ?? 1);
}

/** What is amiss with an apocryphal quirk on this unit: its level, the models it was written for, and the hardware it rests on. */
function apocryphalComplaints(s: QuirkSubject, row: QuirkRow): string[] {
  const out: string[] = [];
  const level = s.rulesLevel ?? "standard";
  if (!apocryphalOffered(level)) out.push(`${row.name} is an apocryphal quirk, which is Licensed non-canon level; this unit is built at ${levelName(level)} level.`);
  const designs = row.apocryphal?.designs;
  if (designs && !writtenFor(row, s.name)) out.push(`${row.name} was written for the ${designs.map((d) => `${d.chassis} (${d.model})`).join(", ")}; this unit is not one.`);
  const need = row.apocryphal?.needs;
  if (need && writtenFor(row, s.name) && !hasHardware(s, need)) out.push(`${row.name} needs ${need.text}; this unit does not have it.`);
  return out;
}

const NEEDS_AMMUNITION = new Set(["ammo_feed_problems", "static_feed"]);

export function quirkFindings(subject: QuirkSubject): Finding[] {
  const unit = subject.quirks ?? [];
  const mounted = subject.mounts.flatMap((mount) => (mount.quirks ?? []).map((id) => ({ id, mount })));
  if (unit.length === 0 && mounted.length === 0) return [];
  const out: Finding[] = [];
  const say = (level: "warning" | "note", message: string, extra: Partial<Finding> = {}) => {
    if (!out.some((f) => f.message === message)) out.push({ check: "quirks", level, message, ...extra });
  };
  const field = { field: "quirks" };
  if (!quirksOffered(subject.editionId)) {
    say("warning", `${editionName(subject.editionId)} has no design quirks; this unit carries some.`, { where: field });
    return out;
  }
  const has = (id: string) => unit.some((q) => q.id === id);
  const all = [...unit.map((q) => ({ id: q.id, scope: "unit" as const, where: field as Finding["where"], mount: undefined })), ...mounted.map((q) => ({ id: q.id, scope: "weapon" as const, where: { mountId: q.mount.id } as Finding["where"], mount: q.mount }))];
  for (const { id, scope, where, mount } of all) {
    const made = quirkOf(id, scope, subject.custom);
    if (made && !("units" in made)) {
      const level = subject.rulesLevel ?? "standard";
      if (!levelAtLeast(level, "fan-made")) say("warning", `${made.name} is a custom quirk, which is Fan-made level; this unit is built at ${levelName(level)} level.`, { where });
      continue;
    }
    const row = quirkRow(id, scope);
    if (!row) {
      say("warning", `The quirk "${id}" is not one this tool knows; it is kept as it came.`, { where });
      continue;
    }
    const cite = row.cite;
    if (row.apocryphal) {
      for (const message of apocryphalComplaints(subject, row)) say("warning", message, { where, cite });
      continue;
    }
    if (!row.units.includes(subject.unit)) {
      say("warning", `${row.name} cannot be taken by this kind of unit.`, { where, cite });
      continue;
    }
    if (scope === "unit") {
      for (const other of row.excludes ?? []) {
        const second = has(other) ? quirkRow(other, "unit") : undefined;
        // Said once for a pair, in the table's order of the two names.
        if (second && !out.some((f) => f.message === `${second.name} cannot be combined with ${row.name}.`)) say("warning", `${row.name} cannot be combined with ${second.name}.`, { where, cite });
      }
      const test = Object.hasOwn(RESTRICTIONS, id) ? RESTRICTIONS[id] : undefined;
      if (test && test[0](subject, has)) say("warning", test[1], { where, cite });
    } else if (mount) {
      if (mount.notWeapon) say("warning", `${row.name} is a weapon quirk; ${mount.name} is not a weapon.`, { where, cite });
      if (id === "em_interference" && mount.weapon?.energy !== true) say("warning", `${row.name} is for an energy weapon; ${mount.name} is not one.`, { where, cite });
      if (NEEDS_AMMUNITION.has(id) && (mount.weapon === undefined || mount.weapon.energy)) say("warning", `${row.name} is for a weapon that uses ammunition; ${mount.name} is not one.`, { where, cite });
      if (id === "jettison_capable" && mount.pod === true) say("warning", "A pod-mounted weapon cannot be jettison-capable.", { where, cite });
    }
  }
  if (unit.filter((q) => quirkRow(q.id, "unit")?.apocryphal?.equipment).length > 1) say("warning", "A unit has one targeting and tracking system.", { where: field });
  if (mounted.filter((q) => q.id === "jettison_capable").length > 2) say("warning", "A 'Mech may carry no more than two jettison-capable weapons.", { where: field });
  if (new Set(mounted.filter((q) => q.id === "exposed_linkage").map((q) => q.mount.equipmentId ?? q.mount.name)).size > 1) say("warning", "Exposed Weapon Linkage can be taken for one weapon type only.", { where: field });
  if (subject.facts.clan && unit.some((q) => q.id === "good_rep_1" || q.id === "good_rep_2")) say("warning", "Good Reputation is not for Clan machines, and adds nothing to this one's cost.", { where: field, cite: { book: "BattleMech Manual", page: 84 } });
  const totals = quirkTotals(subject);
  if (totals.positive > totals.negative) say("note", `Positive quirks are worth ${String(totals.positive)} points and negative ones ${String(totals.negative)}. The book recommends balancing them, and leaves it to the group.`, { where: field });
  return out;
}

/** The weapons an editor offers quirks for, named by place; two of a kind in one place are numbered so each has a name of its own. */
export function quirkWeapons(subject: QuirkSubject, placeName: (location: string) => string, fixedIds?: ReadonlySet<string>): { id: string; label: string; quirks: string[]; fixed?: boolean }[] {
  const listed = subject.mounts.filter((m) => m.weapon !== undefined || (m.quirks?.length ?? 0) > 0).map((m) => ({ m, name: m.location ? `${m.name} (${placeName(m.location)})` : m.name }));
  const seen = new Map<string, number>();
  return listed.map(({ m, name }) => {
    const nth = (seen.get(name) ?? 0) + 1;
    seen.set(name, nth);
    return { id: m.id, label: nth === 1 ? name : `${name} ${String(nth)}`, quirks: m.quirks ?? [], ...(fixedIds?.has(m.id) ? { fixed: true } : {}) };
  });
}
