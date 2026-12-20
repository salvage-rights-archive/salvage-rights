// Battle armor construction: what a suit weighs, how its slots are used, what it can move and do. Every figure is read from
// data/battlearmor.ts (the TechManual tables) and the equipment catalog; this file only does the arithmetic. Nothing here throws on a record it
// does not understand: an unknown weight class, armor type, manipulator or item is counted as nothing and reported in `unknown`, so the rules
// check can say so. Weights are kilograms.
import {
  APDS_MAGAZINE,
  BA_BOOSTERS,
  MODULAR_ADAPTOR,
  manipulatorKg,
  MOTIVE,
  isMotive,
  SHOTS_PER_SLOT,
  SQUAD,
  SQUAD_SUPPORT,
  WEAPON_LIMITS,
  armorTypeOf,
  manipulatorOf,
  weightClassOf,
} from "../../data/battlearmor";
import type { BaLocation, ManipulatorRow, WeightClassRow } from "../../data/battlearmor";
import type { Catalog, EquipmentRow } from "../catalog";
import { tidy } from "../walk";
import type { BaMount, BaRecord } from "./record";

/** The locations a body has: a humanoid has two arms and a body, a quad only a body (printed p. 163). */
export const locationsOf = (body: string): BaLocation[] => (body === "quad" ? ["body"] : ["ra", "la", "body"]);
export const LOCATION_NAMES: Record<BaLocation, string> = { ra: "Right Arm", la: "Left Arm", body: "Body" };
export const locationName = (code: string): string => (Object.hasOwn(LOCATION_NAMES, code) ? LOCATION_NAMES[code as BaLocation] : `"${code}"`);

/** An item of the catalog's missile launchers, which carry ammunition counted in shots. */
export const carriesShots = (row: EquipmentRow | undefined): boolean => row?.ammoKgPerShot !== undefined;
export const isBooster = (row: EquipmentRow | undefined): boolean => row?.id.startsWith("ba-jump-booster") === true;
export const isWing = (row: EquipmentRow | undefined): boolean => row?.id.startsWith("ba-partial-wing") === true;
export const isClamps = (row: EquipmentRow | undefined): boolean => row?.id.startsWith("ba-magnetic-clamps") === true;
export const isMechanicalBooster = (row: EquipmentRow | undefined): boolean => row?.id.startsWith("ba-mechanical-jump-booster") === true;
export const isMyomerBooster = (row: EquipmentRow | undefined): boolean => row?.id.startsWith("ba-myomer-booster") === true;
export const isTubeArtillery = (row: EquipmentRow | undefined): boolean => row?.id.startsWith("ba-tube-artillery") === true;
/** A missile launcher or Narc, which a detachable weapon pack may not carry (TO:AUE p. 99). */
export const isMissileWeapon = (row: EquipmentRow | undefined): boolean => row !== undefined && /^ba-(lrm|srm|mrm|advanced-srm|rocket-launcher)-|narc/.test(row.id);
export const isApMount = (row: EquipmentRow | undefined): boolean => row?.id.startsWith("ba-ap-mount") === true;
export const isMissionEquipment = (row: EquipmentRow | undefined): boolean => row?.id.startsWith("ba-mission-equipment") === true;
export const isApds = (row: EquipmentRow | undefined): boolean => row?.id.startsWith("ba-apds") === true;
/** An infantry weapon carried as an anti-personnel weapon, in a mount or a glove. */
export const isApWeapon = (mount: Pick<BaMount, "apm">, row: EquipmentRow | undefined): boolean => mount.apm === true && row?.infantry !== undefined;
/** An anti-personnel mount takes only the infantry weapons of the Standard type (TechManual pp. 170, 262). */
export const fitsApMount = (row: EquipmentRow): boolean => row.infantry?.mode === "Standard";
/** An armored glove takes any infantry weapon that is not a melee one and needs a crew of fewer than two (TechManual p. 271). */
export const fitsArmoredGlove = (row: EquipmentRow): boolean => row.infantry !== undefined && row.infantry.mode !== "Melee" && Number.parseInt(row.infantry.crew, 10) < 2;
/** The Ground MP a myomer booster gives a suit of the weight class (0 for a class the book does not name). */
export const myomerBonus = (weightClass: string): number => (Object.hasOwn(BA_BOOSTERS.myomerGroundBonus, weightClass) ? (BA_BOOSTERS.myomerGroundBonus[weightClass] ?? 0) : 0);

/** Kilograms, with float noise off (the catalog stores tons). */
const kgOfTons = (tons: number): number => tidy(tons * 1000);
/** The shots a launcher mount carries: what it was given, never below zero. */
export const shotsOf = (mount: Pick<BaMount, "shots">): number => Math.max(0, Math.floor(mount.shots ?? 0));
/** The slots a launcher's ammunition takes: one for each four shots, rounded up. */
export const ammoSlots = (shots: number): number => Math.ceil(shots / SHOTS_PER_SLOT);

export interface MountFigures {
  row: EquipmentRow;
  /** The item's own weight and ammunition weight, in kilograms, and its slots including ammunition (`baseSlots` without it). */
  itemKg: number;
  ammoKg: number;
  slots: number;
  baseSlots: number;
}
/** `weightClass` is the suit's, for the one item whose weight follows it: the mechanical jump booster weighs twice a jump jet of the class (TO:AUE p. 225). */
export function figuresOf(mount: BaMount, catalog: Catalog, editionId: string, weightClass?: string): MountFigures | undefined {
  const row = mount.equipmentId === null ? undefined : catalog.rowFor(mount.equipmentId, editionId);
  if (!row || typeof row.tons !== "number" || typeof row.slots !== "number") return undefined;
  // An anti-personnel weapon and its ammunition never count toward the suit's weight (TechManual p. 271); the mount is what takes the slot.
  if (isApWeapon(mount, row)) return { row, itemKg: 0, ammoKg: 0, slots: 0, baseSlots: 0 };
  if (isMissionEquipment(row)) return { row, itemKg: Math.max(0, mount.size ?? 0), ammoKg: 0, slots: row.slots, baseSlots: row.slots };
  // The point defense system's extra magazines weigh but take no slot.
  if (isApds(row)) return { row, itemKg: kgOfTons(row.tons), ammoKg: Math.ceil(shotsOf(mount) / APDS_MAGAZINE.shots) * APDS_MAGAZINE.kg, slots: row.slots, baseSlots: row.slots };
  // A "shot" of ammunition is what the book weighs per shot: for a missile launcher one missile, for the tube artillery one two-round clip (TO:AUE p. 96).
  const shots = carriesShots(row) ? shotsOf(mount) : 0;
  const cls = isMechanicalBooster(row) && weightClass !== undefined ? weightClassOf(weightClass) : undefined;
  const whole = cls ? tidy(BA_BOOSTERS.mechanicalJumpWeightFactor * cls.jump.kgPerMp) : kgOfTons(row.tons);
  const ammoKg = tidy(shots * (row.ammoKgPerShot ?? 0));
  // A weapon in a detachable weapon pack: three quarters of its weight, to the next 5 kg; the pack takes the one slot (TO:AUE p. 99).
  if (mount.pack === true && row.kind === "weapon" && !isMissileWeapon(row)) return { row, itemKg: Math.ceil(tidy((whole + ammoKg) * BA_BOOSTERS.dwp.weightFactor) / BA_BOOSTERS.dwp.roundKg) * BA_BOOSTERS.dwp.roundKg, ammoKg: 0, slots: 1 + (shots > 0 ? ammoSlots(shots) : 0), baseSlots: 1 };
  return { row, itemKg: whole, ammoKg, slots: row.slots + (shots > 0 ? ammoSlots(shots) : 0), baseSlots: row.slots };
}

// ---- Who carries what ---------------------------------------------------------------------------------------------------------
// An item with a `trooper` is that suit's alone. A squad support weapon is one trooper's too, but every suit gives up weight and slots for it
// (TechManual p. 270), so for construction it is on every suit, whatever `trooper` says.

/** The troopers the squad is worked out with: one to six. */
export const troopersOf = (record: Pick<BaRecord, "troopers">): number => Math.min(SQUAD.max, Math.max(1, Math.round(record.troopers)));
const isOwn = (mount: BaMount): boolean => mount.trooper !== undefined && !mount.squadSupport;
/** True where the suits do not all carry the same. */
export const hasOwnLoads = (record: Pick<BaRecord, "mounts">): boolean => record.mounts.some(isOwn);
/** An item of a trooper the squad does not have: no suit carries it. */
export const isStray = (record: Pick<BaRecord, "troopers">, mount: BaMount): boolean => isOwn(mount) && !(Number.isInteger(mount.trooper) && (mount.trooper ?? 0) >= 1 && (mount.trooper ?? 0) <= troopersOf(record));
const asShared = (mount: BaMount): BaMount => {
  const shared = { ...mount };
  delete shared.trooper;
  return shared;
};
/** The record as one trooper's suit (from 1): what every suit carries and what is that trooper's own. */
export const suitOf = (record: BaRecord, trooper: number): BaRecord => ({ ...record, mounts: record.mounts.filter((m) => !isOwn(m) || m.trooper === trooper).map(asShared) });
/** The record with only what every suit carries. */
export const sharedOf = (record: BaRecord): BaRecord => ({ ...record, mounts: record.mounts.filter((m) => !isOwn(m)).map(asShared) });

/** What each suit carries of a squad support weapon and its ammunition: half for an Inner Sphere suit, two fifths for a Clan one, up to the next kilogram. */
export const squadShareKg = (wholeKg: number, techBase: BaRecord["techBase"]): number => Math.ceil(tidy((wholeKg * SQUAD_SUPPORT.percent[techBase]) / 100));

export interface SlotUse {
  capacity: number;
  /** Slots taken by armor, by items and by missile ammunition. */
  armor: number;
  items: number;
  ammo: number;
  used: number;
}
export interface WeightLine {
  label: string;
  kg: number;
}
export interface Moves {
  ground: number;
  jump: number;
  vtol: number;
  umu: number;
}
export interface Capabilities {
  swarm: boolean;
  leg: boolean;
  mechanized: boolean;
}
export interface BaBuild {
  weightClass: WeightClassRow | undefined;
  lines: WeightLine[];
  totalKg: number;
  /** The class's most and least; undefined for an unknown class. */
  maxKg: number | undefined;
  minKg: number | undefined;
  moves: Moves;
  slots: Partial<Record<BaLocation, SlotUse>>;
  /** Anti-'Mech weapons in each location, against `WEAPON_LIMITS`. */
  weapons: Partial<Record<BaLocation, number>>;
  capabilities: Capabilities;
  /** Slots the armor takes in all, and what the player has placed (a plan that does not add up is advice, not a refusal). */
  armorSlotsNeeded: number;
  armorSlotsPlaced: number;
  /** Names of parts the tables do not have, for the rules check. */
  unknown: string[];
  /** Each suit's weight, where the suits do not all carry the same. `totalKg` and `lines` are then the heaviest suit's. */
  suits?: { trooper: number; totalKg: number }[];
}

const manipulatorsOf = (record: BaRecord): { la: ManipulatorRow | undefined; ra: ManipulatorRow | undefined } => ({ la: manipulatorOf(record.manipulators.la), ra: manipulatorOf(record.manipulators.ra) });

/** What the Battle Armor Capabilities Table (printed p. 167, errata v8.0) lets a suit do, from its class, body, manipulators and motive. */
export function capabilitiesOf(record: BaRecord, mounts: { row: EquipmentRow }[]): Capabilities {
  if (record.body === "quad") return { swarm: false, leg: false, mechanized: false };
  const cls = record.weightClass;
  const { la, ra } = manipulatorsOf(record);
  const groups = [la?.group, ra?.group];
  const count = (group: string) => groups.filter((g) => g === group).length;
  const gloves = count("glove");
  const basics = count("basic");
  const claws = count("claw");
  const clamps = mounts.some((m) => isClamps(m.row));
  // Anti-'Mech attacks: two gloves, two basic manipulators or a claw (light and PA(L)); two basic or a claw (medium); none above.
  const antiMech = cls === "pal" || cls === "light" ? gloves >= 2 || basics >= 2 || claws >= 1 : cls === "medium" ? basics >= 2 || claws >= 1 : false;
  // Mechanized: one basic manipulator is enough for a medium or heavy suit; magnetic clamps stand in for manipulators (Inner Sphere, heavy or lighter).
  const byManipulators = cls === "pal" || cls === "light" ? gloves >= 2 || basics >= 1 || claws >= 1 : cls === "medium" || cls === "heavy" ? basics >= 1 || claws >= 1 : false;
  const mechanized = byManipulators || (clamps && cls !== "assault" && cls !== undefined);
  const umu = record.motive.kind === "umu";
  return { swarm: antiMech && !umu, leg: antiMech, mechanized };
}

/** The tech base of the suit's armor: its own where a mixed suit wears the other's, which then follows that base's construction rules (TO:AUE p. 189). */
export const armorBaseOf = (record: Pick<BaRecord, "techBase" | "armor">): BaRecord["techBase"] => record.armor.techBase ?? record.techBase;

/** Works out the whole suit. Where troopers carry different things, each suit is worked out on its own: the weight is the heaviest suit's, each
 * location shows the fullest suit's, and the movement is what every suit has. Never throws. */
export function build(record: BaRecord, catalog: Catalog): BaBuild {
  if (!hasOwnLoads(record)) return buildSuit(record, catalog);
  const suits = Array.from({ length: troopersOf(record) }, (_, i) => ({ trooper: i + 1, build: buildSuit(suitOf(record, i + 1), catalog) }));
  const all = suits.map((s) => s.build);
  const heaviest = all.reduce((most, b) => (b.totalKg > most.totalKg ? b : most));
  const shared = buildSuit(sharedOf(record), catalog);
  const slots: BaBuild["slots"] = {};
  const weapons: BaBuild["weapons"] = {};
  for (const loc of locationsOf(record.body)) {
    slots[loc] = all.map((b) => b.slots[loc]).reduce((most, use) => ((use?.used ?? 0) > (most?.used ?? 0) ? use : most));
    const count = Math.max(...all.map((b) => b.weapons[loc] ?? 0));
    if (count > 0) weapons[loc] = count;
  }
  return {
    ...heaviest,
    slots,
    weapons,
    moves: shared.moves,
    capabilities: shared.capabilities,
    unknown: [...new Set(all.flatMap((b) => b.unknown))],
    suits: suits.map((s) => ({ trooper: s.trooper, totalKg: s.build.totalKg })),
  };
}

/** One suit that carries every mount of the record. */
export function buildSuit(record: BaRecord, catalog: Catalog): BaBuild {
  const cls = weightClassOf(record.weightClass);
  const lines: WeightLine[] = [];
  const unknown: string[] = [];
  const add = (label: string, kg: number) => {
    if (kg !== 0) lines.push({ label, kg: tidy(kg) });
  };

  if (cls) add("Chassis", cls.chassisKg[record.techBase]);
  else unknown.push(`weight class "${record.weightClass}"`);

  // Ground MP above the free ones weighs; fewer than the free ones weigh nothing.
  const free = cls ? (record.body === "quad" ? (cls.ground.free.quad ?? cls.ground.free.humanoid) : cls.ground.free.humanoid) : record.ground;
  if (cls) add(`Ground MP above ${String(free)}`, Math.max(0, record.ground - free) * cls.ground.kgPerMp);

  const kind = record.motive.kind;
  const motiveMp = Math.max(0, record.motive.mp);
  if (cls && kind !== "none") {
    const known = isMotive(kind) ? kind : undefined;
    const system = known ? cls[known] : undefined;
    if (known && system) add(`${MOTIVE[known].label} (${String(motiveMp)} MP)`, motiveMp * system.kgPerMp);
    else unknown.push(`motive system "${kind}" (not offered to this class)`);
  }

  const { la, ra } = manipulatorsOf(record);
  for (const [side, id, row] of [["left", record.manipulators.la, la], ["right", record.manipulators.ra, ra]] as const) {
    if (!row) unknown.push(`manipulator "${id}"`);
    else add(`${row.label}, ${side} arm`, manipulatorKg(row, record.manipulators[side === "left" ? "laSize" : "raSize"]));
    if (record.manipulators[side === "left" ? "laAdaptor" : "raAdaptor"]) add(`${MODULAR_ADAPTOR.label}, ${side} arm`, MODULAR_ADAPTOR.kg);
  }

  const armor = armorTypeOf(record.armor.type);
  const points = Math.max(0, record.armor.points);
  if (!armor) unknown.push(`armor type "${record.armor.type}"`);
  else {
    // A type the tech base does not build weighs nothing here; the armor check reports it once.
    const kgPerPoint = armor.kg[armorBaseOf(record)];
    if (kgPerPoint !== undefined) add(`${armor.label} armor, ${String(points)} points`, points * kgPerPoint);
  }

  const used: { mount: BaMount; figures: MountFigures }[] = [];
  const own: { mount: BaMount; slots: number }[] = [];
  for (const mount of record.mounts) {
    const figures = figuresOf(mount, catalog, record.editionId, record.weightClass);
    if (!figures && mount.asDesigned) {
      add(mount.name, mount.asDesigned.kg);
      own.push({ mount, slots: mount.asDesigned.slots });
      continue;
    }
    if (!figures) {
      unknown.push(mount.name || mount.equipmentId || "an item");
      continue;
    }
    used.push({ mount, figures });
    const name = figures.row.name.replace(/ \(Battle Armor\)$/, "");
    if (mount.squadSupport) {
      add(`${name}, squad support share`, squadShareKg(figures.itemKg + figures.ammoKg, record.techBase));
      continue;
    }
    add(name, figures.itemKg);
    if (figures.ammoKg > 0) add(`${name} ammunition (${String(shotsOf(mount))} shots)`, figures.ammoKg);
  }

  const totalKg = tidy(lines.reduce((sum, line) => sum + line.kg, 0));

  // Slots.
  const slots: Partial<Record<BaLocation, SlotUse>> = {};
  const here = locationsOf(record.body);
  for (const loc of here) {
    const capacity = cls ? (loc === "body" ? (record.body === "quad" ? (cls.slots.quadBody ?? 0) : cls.slots.body) : cls.slots.arm) : 0;
    slots[loc] = { capacity, armor: 0, items: 0, ammo: 0, used: 0 };
  }
  const armorNeeded = armor && points > 0 ? armor.slots : 0;
  const plan = record.armor.slots;
  const planned = plan ? Object.values(plan).reduce((a, n) => a + (Number.isFinite(n) ? Math.max(0, n) : 0), 0) : 0;
  const armorSlotsPlaced = plan === undefined ? armorNeeded : planned;
  for (const loc of here) {
    const use = slots[loc];
    if (!use) continue;
    use.armor = plan === undefined ? (loc === "body" ? armorNeeded : 0) : Math.max(0, plan[loc] ?? 0);
  }
  const weapons: Partial<Record<BaLocation, number>> = {};
  for (const { mount, slots: taken } of own) {
    const use = slots[mount.location as BaLocation];
    if (use) use.items += taken;
  }
  for (const { mount, figures } of used) {
    const use = slots[mount.location as BaLocation];
    const base = figures.baseSlots;
    const ammo = figures.slots - base;
    // An item broken up among locations takes in each what is placed there.
    if (mount.spread) {
      for (const loc of here) {
        const there = slots[loc];
        if (there) there.items += Math.max(0, mount.spread[loc] ?? 0);
      }
    } else if (use) {
      use.items += base;
      use.ammo += ammo;
    }
    // A mine dispenser counts as an anti-'Mech weapon in its location: its standard weapon-mounting rules apply (TO:AUE p. 136, TM p. 170; book panel).
    // A squad support mount counts as one on every suit, whatever it holds (TechManual p. 270, errata v2.2).
    if ((mount.squadSupport || ((figures.row.kind === "weapon" || figures.row.id.startsWith("ba-mine-dispenser")) && !isApWeapon(mount, figures.row))) && use) weapons[mount.location as BaLocation] = (weapons[mount.location as BaLocation] ?? 0) + 1;
  }
  for (const [loc, adaptor] of [["la", record.manipulators.laAdaptor], ["ra", record.manipulators.raAdaptor]] as const) {
    const use = slots[loc];
    if (adaptor && use) use.items += MODULAR_ADAPTOR.slots;
  }
  for (const loc of here) {
    const use = slots[loc];
    if (use) use.used = use.armor + use.items + use.ammo;
  }

  // Movement.
  const boosters = used.filter((u) => isBooster(u.figures.row)).length;
  // The partial wing adds a Jumping MP in atmosphere (TechManual printed p. 266); the figure shown is the atmospheric one.
  // The wing's Jumping MP may exceed the class maximum (TechManual printed p. 166, as for the jump booster): do not cap it.
  const wings = Math.min(1, used.filter((u) => isWing(u.figures.row)).length);
  // A mechanical jump booster is a jump system of 1 Jumping MP; it does not add to jump jets (TO:AUE p. 99), and a partial wing adds to either.
  const mechanical = used.some((u) => isMechanicalBooster(u.figures.row));
  const jets = kind === "jump" ? motiveMp + boosters : 0;
  const moves: Moves = {
    ground: record.ground,
    jump: kind === "jump" || mechanical ? Math.max(jets, mechanical ? 1 : 0) + wings : 0,
    vtol: kind === "vtol" ? motiveMp : 0,
    umu: kind === "umu" ? motiveMp : 0,
  };

  return {
    weightClass: cls,
    lines,
    totalKg,
    maxKg: cls?.maxKg,
    minKg: cls?.minKg,
    moves,
    slots,
    weapons,
    capabilities: capabilitiesOf(record, used.map((u) => ({ row: u.figures.row }))),
    armorSlotsNeeded: armorNeeded,
    armorSlotsPlaced,
    unknown,
  };
}

/** The most anti-'Mech weapons a location may carry (printed p. 170, errata v8.0). */
export const weaponLimit = (body: string, loc: string): number => (loc === "body" ? (body === "quad" ? WEAPON_LIMITS.quadBody : WEAPON_LIMITS.body) : WEAPON_LIMITS.arm);
