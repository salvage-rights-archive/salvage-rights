// The 'Mech record and the pure functions over it: slot layout, weights, structure, armor limits, walking MP.
// A 'Mech is plain data; there is no class. None of these functions throws on a record they do not understand: a key
// that is not in a chassis table, a configuration with no fixed layout or a mount the catalog does not know gives
// the best answer available, with null (or supported: false) where it cannot know.
import type { CustomQuirk, UnitQuirk } from "../data/quirks";
import type { PilotSpa } from "../data/co-spas";
import type { UnitPilot } from "./unit-pilot";
import {
  ARMOR,
  COCKPITS,
  ENGINE_TYPES,
  ENGINE_WEIGHTS,
  GYROS,
  HEAD_MAX_ARMOR,
  FRANKENMECH,
  HEAD_STRUCTURE,
  HEAT_SINK_RULES,
  HEAT_SINKS,
  INTERNAL_STRUCTURE,
  LAM,
  MECH_TYPES,
  MYOMER,
  PATCHWORK_ARMOR,
  partIn,
  SHEET,
  STRUCTURE_TYPES,
  STRUCTURE_WEIGHT,
  SUPERHEAVY,
} from "../data/chassis";
import type { ArmorType, ConfigurationRow, IndustrialRules, MechType, MechTypeRow, PrimitiveRules, RulesLevel, StructureRow, SuperheavyRules } from "../data/chassis";
import { REAR_ARMOR_OWN_MAXIMUM, ruleInForce } from "../data/alternative-rules";
import type { EditionRules } from "../data/master-rules";
import { stemOf } from "./munitions";
import { HEAVIER_STRUCTURE, heavierArmorMaximum, heavierStructureOf } from "../data/heavier-structure";
import { customLevel, levelThreeFor, rulesetOf } from "../data/rulesets";
import { QUAD_LAM, QUAD_LAM_GEAR, QUAD_LAM_MIN_JETS } from "../data/quad-lam";
import type { Catalog } from "./catalog";
import type { OmniLinkCore } from "./omni-core";
import { ARMLESS_TRIPOD, HEDGEHOG_STRUCTURE } from "../data/hedgehog";

// MLL and MRL are the middle legs of the fan-made hexapod (Thunder's six-legged 'Mech, rules/hexapod.ts).
export type LocationCode = "HD" | "CT" | "LT" | "RT" | "LA" | "RA" | "LL" | "RL" | "CL" | "FLL" | "FRL" | "MLL" | "MRL" | "RLL" | "RRL" | "LM" | "RM" | "CM";
export const LOCATION_NAMES: Record<LocationCode, string> = {
  HD: "Head",
  CT: "Center Torso",
  LT: "Left Torso",
  RT: "Right Torso",
  LA: "Left Arm",
  RA: "Right Arm",
  LL: "Left Leg",
  RL: "Right Leg",
  CL: "Center Leg",
  FLL: "Front Left Leg",
  FRL: "Front Right Leg",
  MLL: "Middle Left Leg",
  MRL: "Middle Right Leg",
  RLL: "Rear Left Leg",
  RRL: "Rear Right Leg",
  // The mountings the armless tripod's legs hang from (data/hedgehog.ts).
  LM: "Left Mount",
  RM: "Right Mount",
  CM: "Center Mount",
};

/** A location's display name; a code we do not know prints as itself in quotes, never as "undefined". */
export function locationName(code: string): string {
  return Object.hasOwn(LOCATION_NAMES, code) ? LOCATION_NAMES[code as LocationCode] : `"${code}"`;
}

export type TechBase = "inner-sphere" | "clan";

/** Torso, head and leg mounts may be set to fire to the rear; an arm weapon takes the arc of its arm (TechManual p.57), unless the
 * edition's book lets an arm fire rearward (The BattleTech Compendium p. 23). */
export function canFireRear(location: LocationCode | null, rules?: EditionRules): boolean {
  return location !== null && (rules?.rearArms === true || (location !== "LA" && location !== "RA"));
}

export interface Mount {
  id: string;
  equipmentId: string | null; // null: not in our table
  part?: "structure" | "armor"; // a slot taken by the structure or armor type, not by an equipment item
  armorFor?: LocationCode; // with patchwork armor: the location whose armor type this slot is for, and where it has to sit
  name: string;
  techBase: TechBase;
  location: LocationCode | null;
  slot: number | null; // zero-based first slot; null when not placed
  /** Slots the item takes when the catalog has no row for it: what the source said. Layout reads it only then. */
  slots?: number;
  linkedTo?: string;
  /** The id of the hand-held weapon (Maximum Tech pp. 79-80) that holds this item: it is carried in the weapon, so it has no location and no slot of the 'Mech, and weighs and costs inside the weapon. */
  heldIn?: string;
  /** On an armored component linked to no item: the fixed part its slots armor (as the file names it: Gyro, Fusion Engine, Cockpit, Hip), for the Battle Value of the part. */
  armors?: string;
  /** The size the player chose for an item sold by size (a jump pack's tons, a mechanical jump booster's Jumping MP): see `EquipmentRow.amount`. */
  amount?: number;
  /** A Land-Air Mech bomb bay's load (a LAM_ORDNANCE id, data/lam-tables.ts): what the bay carries, and so what a critical hit to it does (IO:AE p. 105). Absent: empty. */
  ordnance?: string;
  /** A special munition's bin (a row with `feeds`): the standard ammunition row it is loaded as, whose shots a ton it carries (Total Warfare
   * p. 140), where a file names the launcher ("IS Ammo LRM-15 Artemis-capable" is loaded as LRM 15 ammunition). Absent: the unit's launchers say. */
  loadedAs?: string;
  /** Design quirks of this weapon, by code (data/quirks.ts), so they move, copy and go with it. Absent: none. */
  quirks?: string[];
  /** The item fires to the rear. Only torso, leg and head mounts may (TechManual p.57; see `canFireRear`); the Battle Value rules, the sheet and both importers read it. */
  rear?: true;
  /** Set only on a resolved OmniMech configuration (rules/omni.ts): the mount is a pod item, not fixed equipment of the base. */
  pod?: true;
  /** A weapon split over two adjacent locations (TechManual p.57): `slots` of its slots lie in this second location from `slot` on, and
   * the rest in `location` from the mount's own `slot`. Absent on every other mount, and on every record saved before splits existed.
   * `splitOf` reads it; the split check says whether the item may split and where. */
  split?: { location: LocationCode; slot: number; slots: number };
  /** The parts past the `split` of an item laid over more than two locations, as MegaMek lets its largest items lie (a Thumper artillery
   * piece's 15 slots over both side torsos and the center torso). The book allows two (TechManual p.57) and the split check says so; the
   * record keeps what the file says. Read only beside a well-formed `split`. */
  spread?: { location: LocationCode; slot: number; slots: number }[];
}

/** A mount's second part, when its `split` is well formed: a location code, a first slot and a whole number of slots of at least one.
 * Anything else reads as no split, so a damaged record lays out as an unsplit one. */
export function splitOf(mount: Mount): Mount["split"] {
  return partOf(mount.split);
}

/** A mount's parts past its split (`spread`), the well-formed ones; none without a well-formed split. */
export function spreadOf(mount: Mount): NonNullable<Mount["spread"]> {
  const spread: unknown = mount.spread;
  if (!splitOf(mount) || !Array.isArray(spread)) return [];
  return spread.flatMap((p: unknown) => {
    const part = partOf(p);
    return part ? [part] : [];
  });
}

function partOf(split: unknown): Mount["split"] {
  if (typeof split !== "object" || split === null) return undefined;
  const { location, slot, slots } = split as Record<string, unknown>;
  const whole = (n: unknown): n is number => typeof n === "number" && Number.isInteger(n);
  return typeof location === "string" && Object.hasOwn(LOCATION_NAMES, location) && whole(slot) && slot >= 0 && whole(slots) && slots >= 1
    ? { location: location as LocationCode, slot, slots }
    : undefined;
}

/** Each location a mount's slots lie in, with its first slot and its count there: one part, or two for a split weapon whose `split`
 * leaves at least one slot in its own location. `taken` is the mount's whole count (`slotsTaken`). */
export function mountParts(mount: Mount, taken: number): { location: LocationCode | null; slot: number | null; count: number }[] {
  const split = splitOf(mount);
  const more = spreadOf(mount);
  const away = (split?.slots ?? 0) + more.reduce((sum, p) => sum + p.slots, 0);
  if (!split || away >= taken) return [{ location: mount.location, slot: mount.slot, count: taken }];
  return [
    { location: mount.location, slot: mount.slot, count: taken - away },
    { location: split.location, slot: split.slot, count: split.slots },
    ...more.map((p) => ({ location: p.location, slot: p.slot, count: p.slots })),
  ];
}

/** The locations whose slots a split weapon may share (TechManual p.57: two adjacent locations, never a leg): an arm and its side torso, a
 * side torso and the center torso. The head is not counted as adjacent; see the split check. */
const SPLIT_PAIRS: readonly (readonly [LocationCode, LocationCode])[] = [
  ["LA", "LT"],
  ["RA", "RT"],
  ["LT", "CT"],
  ["RT", "CT"],
];
export const canSplitBetween = (a: LocationCode | null, b: LocationCode | null): boolean => SPLIT_PAIRS.some(([x, y]) => (a === x && b === y) || (a === y && b === x));

/** Whether the edition lets a row's item be split between two locations: the catalog's mark, the edition's extra stems, or, where the
 * book names the only items that may (the Third Edition's AC/20, p. 43), that list alone. */
export const maySplitRow = (row: { id: string; splittable?: boolean }, rules: EditionRules | undefined): boolean =>
  rules?.splitOnly === undefined
    ? row.splittable === true || (rules?.splitExtra ?? []).includes(stemOf(row.id))
    : rules.splitOnly.includes(stemOf(row.id));

/** The location whose firing arc a mount uses: its own, except that a weapon split between an arm and its side torso takes the torso's,
 * the more restrictive of the two (TechManual p.57). */
export function arcLocation(mount: Mount): LocationCode | null {
  const split = splitOf(mount);
  return split && (mount.location === "LA" || mount.location === "RA") && split.location !== "LA" && split.location !== "RA" ? split.location : mount.location;
}

/** Whether a mount may be set to fire to the rear: every location it lies in must allow it (`canFireRear`, with the edition's rules where
 * an arm may fire rearward), so a weapon split into an arm may not where the arm alone may not. */
export const mountCanFireRear = (mount: Mount, rules?: EditionRules): boolean =>
  canFireRear(mount.location, rules) && canFireRear(splitOf(mount)?.location ?? mount.location, rules);

/** The parts a power pack on the shelf keeps (rules/power-packs.ts): its engine, its heat sinks as the chassis lists them, the mounts that go with it,
 * the 'Mech's model while it is installed, and the figures a source prints for the 'Mech with it. */
export interface PowerPackParts {
  model: string;
  engine: { type: string; rating: number };
  heatSinks: { type: string; count: number; extra?: { type: string; count: number }[] };
  mounts: Mount[];
  printed?: { battleValue?: number; cost?: number; rulesLevel?: string; era?: string };
}
/** One pack of a reverse OmniMech. The installed one has no `stored`: its parts are the record's own. */
export interface PowerPack {
  id: string;
  name: string;
  stored?: PowerPackParts;
}

/** What a resolved OmniMech configuration remembers of its chassis, so cost, Battle Value, the checks and the sheet read it as any 'Mech. */
export interface OmniLink extends OmniLinkCore {
  /** The base's sinks of each further kind on a mixed chassis (parallel to `chassis.heatSinks.extra`); pods may add more of those kinds. The engine's critical-free sinks are the lesser of `baseHeatSinks` and its rating divided by 25 (TechManual p.54). */
  baseExtraHeatSinks?: number[];
}

export interface MechRecord {
  schema: 1;
  id: string;
  editionId: string;
  name: { chassis: string; model: string };
  techBase: TechBase | "mixed";
  year: number | null;
  /** The era the unit belongs to (an id from `ERAS` in data/editions.ts). It and `year` are kept consistent by `setYear` and `setEra`
   * (rules/availability.ts); with a year, the era is the one that holds it. Absent on records saved before eras were offered. */
  era?: string;
  /** The rules level the unit is built under (rules/levels.ts). Absent on records saved before levels existed: they read as the
   * lowest level that accepts everything they use. */
  rulesLevel?: RulesLevel;
  /** What kind of 'Mech this is (MECH_TYPES in data/chassis.ts). Absent on records saved before types were offered, and read as a
   * BattleMech; a value that is not one of the types is read the same way. */
  unitType?: MechType;
  /** Present only on a FrankenMech (Campaign Operations p.213; FRANKENMECH in data/chassis.ts), a 'Mech built from donor parts. `tons` is the
   * center torso donor's tonnage. `donors` gives the tonnage of the donor 'Mech each other location came from; a location not listed came from
   * a 'Mech of the record's own tonnage. `structures` gives the structure type a location kept from its donor where it is not the chassis' own:
   * the hybrid internal structure, each location keeping its donor's structure and that structure's slots (Campaign Operations p.213). */
  frankenmech?: { donors?: Partial<Record<LocationCode, number>>; structures?: Partial<Record<LocationCode, string>> };
  /** Present only on a configuration resolved from an OmniMech chassis (rules/omni.ts); absent on every other record. */
  omni?: OmniLink;
  /** What only a BattleTech: Gothic 'Mech has. searchlight: the one searchlight any 'Mech may mount (rulebook p. 90); it has no weight and no slot. */
  gothic?: { searchlight?: boolean };
  /** Whether the player marked this design as published by the game's publisher (rules/official.ts). Absent reads as not official. */
  official?: OfficialMark;
  /** The figure the player types on a sheet that prints a Combat Value in place of a Battle Value (the Rules of Warfare: its p. 102 sends the
   * player to the sheet, and the book prints no method). Only the edition whose `balance` is the Combat Value line reads it; it is never worked out. */
  combatValue?: number;
  tons: number;
  configuration: string; // "biped" | "quad" | "tripod" | the source's own word
  /** A paper-doll variant for a 'Mech whose mode folds a rotor across its back (a VTOLAM); absent on other records. */
  paperDoll?: "vtolam";
  chassis: {
    engine: { type: string; rating: number };
    gyro: string;
    cockpit: string;
    /** Advanced Fire Control on an IndustrialMech whose cockpit is not the industrial one (a tripod or torso-mounted cockpit), as an importer read it. The industrial cockpit carries it as its own variant. */
    fireControl?: boolean;
    structure: string;
    /** The tech base of a structure type printed for both bases (standard) on a mixed record, as an importer read it. Absent means the
     * structure type's own base, or Inner Sphere for a standard one. Only the Clan reading changes anything (automatic CASE, TM p.210). */
    structureTech?: "inner-sphere" | "clan";
    /** A mixed unit's chassis base, as a unit file gives it ("Mixed (Clan Chassis)"): kept so the file is written back with it. */
    base?: "inner-sphere" | "clan";
    armorType: string;
    myomer: string;
    /** `type` and `count` are the main kind and hold the engine's free sinks. `extra` lists further kinds (an Inner Sphere double with a
     * Clan double on a mixed technology record; other mixes only where `heatSinkMixAllowed` says); none of their sinks is engine-integral. */
    heatSinks: { type: string; count: number; extra?: { type: string; count: number }[] };
  };
  armor: Partial<Record<LocationCode, { front: number; rear?: number }>>;
  /** Patchwork armor (Tactical Operations: AUE p.189): the armor type of each location that differs from `chassis.armorType`. Absent
   * means one type all over, as in every record saved before the option existed. */
  patchwork?: Partial<Record<LocationCode, string>>;
  /** Which arm actuators a biped's arm has. Absent (or an arm absent from it) means the lower arm and the hand are both there. */
  arms?: Partial<Record<"LA" | "RA", { lowerArm: boolean; hand: boolean }>>;
  /** The construction options Maximum Tech, Revised offers at Level Three (data/master-rules.ts `levelThree.options`): a utility 'Mech (p. 64), an armless 'Mech (p. 62), the critical space limits (p. 63), armored components of the
   * engine and the cockpit (p. 62). Absent: none. Only an edition that lists them reads it; a very light or low-tech 'Mech is known by its tonnage and its engine. */
  levelThree?: { utility?: boolean; armless?: boolean; limits?: boolean; fractional?: boolean; armored?: { engine?: boolean; cockpit?: boolean } };
  /** The alternative rules the player switched on for this design (data/alternative-rules.ts), by id: a rule an earlier book printed and the edition's own does not, used at Licensed non-canon.
   * An id this version does not know is kept. Absent: none, and the design is built by the edition's rules alone. */
  alternativeRules?: string[];
  /** The swappable power packs of a reverse OmniMech (docs/house-rule-reverse-omnimech.md, Fan-made): exactly one, the installed pack, has no stored parts. Absent: the engine is built in, as on any other 'Mech. */
  powerPacks?: PowerPack[];
  /** What our "as designed" house rule keeps of an old design that breaks its book's construction rules (docs/house-rule-solaris7-mechs.md, Fan-made): the tons it is over or under its
   * tonnage, and the names its findings start with for an item in a barred place or slots that are missing ("CASE", "Endo Steel"). Read by the checks alone, at Fan-made and above. Absent: none. */
  asDesigned?: { overTons?: number; unusedTons?: number; kept?: string[] };
  /** The percent of its tonnage, 1 to 4, that the 'Mech gives to its structure on top of the usual share, for more armor (data/heavier-structure.ts, Fan-made). Absent: none. */
  heavierStructure?: number;
  /** The play tier the design is built at, under an edition whose book grades its game (Battledroids: basic, advanced, expert; data/battledroids-tiers.ts). Absent: Expert, the tier of the design rules. */
  tier?: string;
  mounts: Mount[];
  /** Design quirks of the whole unit (data/quirks.ts). A code this version does not know is kept. Absent: none. */
  quirks?: UnitQuirk[];
  /** The definitions of the custom quirks this unit uses. Absent: none. */
  customQuirks?: CustomQuirk[];
  /** The pilot's Campaign Operations special pilot abilities (data/co-spas.ts). They go with the unit; the pilot's skills stay the player's question of the moment. An id this version does not know is kept. Absent: none. */
  pilotSpas?: PilotSpa[];
  /** The pilot given to the unit (rules/unit-pilot.ts): the sheet's Warrior Data and the Battle Value calculator start from its skills. Absent: none, and the sheet's block stays blank. */
  pilot?: UnitPilot;
  notes: { overview?: string; capabilities?: string; deployment?: string; variants?: string; notables?: string };
  /** Mordel's picture of the unit, as imported. */
  imageUrl?: string;
  /** The player's own picture of the unit, scaled and encoded by `readPicture`; shown in place of Mordel's. */
  picture?: { dataUrl: string };
  source?: MordelSource | BookSource;
}

/** What an importer or a book's data produced, kept so that "changed since" compares with it and not with a newer importer. */
export type SourceBaseline = Pick<MechRecord, "name" | "notes" | "tons" | "year" | "techBase" | "configuration" | "chassis" | "armor" | "arms" | "patchwork" | "mounts" | "quirks">;

/** A design imported from mordel.net. */
export interface MordelSource {
  kind: "mordel";
  unitType: string;
  id: number;
  designer: string;
  fetchedAt: string;
  original: unknown;
  values: { battleValue?: number; cost?: number; rulesLevel?: string; era?: string };
  baseline?: SourceBaseline;
}

/** A design typed from a book's own sheet (the Gothic box 'Mechs): the page it was read from and the figures the book prints, kept so
 * the editor can show them beside ours. `baseline` is the design as typed. */
export interface BookSource {
  kind: "book";
  cite: { book: string; page: number };
  values: MordelSource["values"];
  baseline?: SourceBaseline;
}

/** What the player states about whether the publisher put this design out (rules/official.ts reads it; the app never sets it on its own,
 * except for a Mordel unit that Mordel itself marks canon). */
export interface OfficialMark {
  status: "official" | "not-official";
  /** The book it was published in (a title from BOOKS in data/editions.ts, or the player's own words). An official mark needs one. */
  book?: string;
  page?: number;
  /** The design as it was when marked (`designKey`); the mark holds only while the design still matches. */
  design?: string;
}

/** What one equipment item needs from the catalog for layout and weight. Task 2's catalog supplies it. */
export interface MountFacts {
  tons: number;
  slots: number;
  /** True for an energy weapon (laser, PPC, flamer...): an IndustrialMech with an internal combustion or fuel cell engine carries power amplifiers for its weight. */
  energy?: true;
  /** Set on a superheavy 'Mech's heat sink or ammunition: how many of the same `key` one cell holds (IO:AE printed p.157). */
  pack?: { key: string; capacity: number };
}
export type FactsOf = (mount: Mount, record: MechRecord) => MountFacts | undefined;

export interface SlotCell {
  kind: "fixed" | "mount" | "empty";
  label: string;
  mountId?: string;
  /** On a superheavy 'Mech's cell that holds several heat sinks or rounds of ammunition: the mounts in it, the kind and the most it holds. */
  packed?: { key: string; capacity: number; mountIds: string[] };
  /** Names of other mounts that also cover this slot (a clash). They are not drawn in it, but the slot panel names them. */
  alsoLabels?: string[];
}
export interface Layout {
  supported: boolean; // false when the configuration has no fixed layout
  locations: LocationCode[];
  slots: Partial<Record<LocationCode, SlotCell[]>>;
  unplaced: Mount[]; // mounts that take slots and have no (usable) place
  conflicts: { location: LocationCode; slot: number; mountIds: string[] }[];
  overflow: { location: LocationCode; mountId: string }[];
  partSlots: { part: "structure" | "armor"; needed: number; present: number }[];
}

export interface WeightLine {
  label: string;
  tons: number | null; // null: could not be worked out
}

// ---------------------------------------------------------------------------------------------------------------
// Lookups that only see a table's own keys, so a key like "constructor" is unknown rather than a surprise.
// ---------------------------------------------------------------------------------------------------------------
function own<T>(table: Record<string | number, T>, key: string | number): T | undefined {
  return Object.hasOwn(table, key) ? table[key] : undefined;
}

/** The type's row in MECH_TYPES; an absent or unknown type is the BattleMech's row. */
export function mechTypeOf(record: Pick<MechRecord, "unitType">): MechTypeRow {
  return MECH_TYPES.find((row) => row.id === record.unitType) ?? (MECH_TYPES[0] as MechTypeRow);
}
/** The IndustrialMech construction rules when the record is an IndustrialMech, else undefined. */
export const industrialRulesOf = (record: Pick<MechRecord, "unitType">): IndustrialRules | undefined => mechTypeOf(record).industrial;

/** The Primitive 'Mech rules (IO:AE pp.116-118) when the record is a Primitive BattleMech or IndustrialMech, else undefined. */
export const primitiveRulesOf = (record: Pick<MechRecord, "unitType">): PrimitiveRules | undefined => mechTypeOf(record).primitive;
/** The heat sinks of a type an engine of this rating holds without slots: one for every 25 of the rating (TechManual p. 53), two of the compact kind. */
export const sinksEngineHolds = (rating: number, type: string): number => Math.floor(rating / HEAT_SINK_RULES.ratingPerHeldSink) * (own(HEAT_SINKS.types, type)?.engineHoldsTimes ?? 1);
/** The engine rating the engine is built to: a Primitive 'Mech's rating times 1.2, rounded up to the next rating in the Master Engine Table (IO:AE printed
 * p.117), which sets the engine's weight and cost, the gyro's weight and the heat sinks it holds; any other 'Mech's is the rating itself. The speed is the
 * rating as entered over the tonnage. A rating that is not a number is returned as it is. */
export function engineRatingOf(record: Pick<MechRecord, "unitType" | "chassis">): number {
  const rating = record.chassis.engine.rating;
  const rules = primitiveRulesOf(record);
  if (!rules || !Number.isFinite(rating) || rating <= 0) return rating;
  return Math.ceil(Math.round(rating * rules.ratingFactor * 1e4) / 1e4 / rules.ratingStep) * rules.ratingStep;
}

/** Whether a Primitive 'Mech is RetroTech: one built after the last true Primitives, which takes weapons, equipment and jump jets of any era on the same frame (IO:AE p.116). */
export const isRetroTech = (record: Pick<MechRecord, "unitType"> & { year: number | null }): boolean => record.year !== null && record.year > (primitiveRulesOf(record)?.retroAfter ?? Infinity);

/** Whether a Primitive 'Mech may be of this tech base: Inner Sphere, or Mixed for RetroTech with Clan weapons, built after 2850 (IO:AE p.116). */
export function primitiveBaseAllowed(record: Pick<MechRecord, "unitType" | "techBase"> & { year: number | null }): boolean {
  const rules = primitiveRulesOf(record);
  if (!rules || rules.techBases.some((base) => base === record.techBase)) return true;
  return record.techBase === "mixed" && record.year !== null && record.year > rules.clanWeapons.after;
}

/** Whether a RetroTech 'Mech is too primitive for a piece of Clan equipment: any but a weapon, its ammunition, or a weapon's accessory. */
export const clanTooAdvanced = (record: Pick<MechRecord, "unitType">, row: { id: string; kind: string; techBase?: string }): boolean => {
  const rules = primitiveRulesOf(record);
  return rules !== undefined && row.techBase === "clan" && row.kind !== "weapon" && row.kind !== "ammunition" && !rules.clanWeapons.accessories.includes(row.id.replace(/-clan$/, ""));
};

/** The rating a Primitive 'Mech's speed asks for, from the raised one a MegaMek file keeps (its engine line holds the engine as built, 1.2 times over): the speed the file gives says it, else
 * the walking speed whose raised rating is the file's. `agrees` is false where the file's engine is neither the raised rating nor the plain one. */
export function primitiveSpeedRating(built: number, tons: number, walk: number | undefined, unitType: MechRecord["unitType"]): { rating: number; raised: number; agrees: boolean } | undefined {
  const raise = (rating: number) => engineRatingOf({ unitType, chassis: { engine: { rating } } } as Pick<MechRecord, "unitType" | "chassis">);
  if (walk !== undefined && walk > 0) {
    const rating = walk * tons;
    return { rating, raised: raise(rating), agrees: built === raise(rating) || built === rating };
  }
  for (let rating = tons; rating <= built; rating += tons) if (raise(rating) === built) return { rating, raised: built, agrees: true };
  return undefined;
}

/** The superheavy rules (IO:AE pp.153-157) when the 'Mech is above the weight of a standard one, else undefined. A superheavy 'Mech is a
 * BattleMech or IndustrialMech of more than 100 tons; the weight check says whether the number is one the rules allow. */
export const superheavyOf = (record: Pick<MechRecord, "tons">): SuperheavyRules | undefined => (record.tons > SUPERHEAVY.standardMaxTons ? SUPERHEAVY : undefined);
/** The share of a standard slot count a superheavy 'Mech's cell holds, rounded up; a standard 'Mech's count is its own. */
export const slotsFor = (record: Pick<MechRecord, "tons">, standard: number): number => (superheavyOf(record) ? Math.ceil(Math.round(standard * SUPERHEAVY.slotFactor * 1e6) / 1e6) : standard);
/** The structure points of a tonnage: TechManual's table, or the superheavy one above 100 tons. */
/** The Internal Structure row for a tonnage: the shared table, with the edition's own rows over it where its book prints any (BattleTech, Second
 * Edition's 60 and 65 ton legs, p. 38; Battledroids' 5-ton row, p. 24). An edition's row for a tonnage the shared table has not is the whole row. */
export const structureRowOf = (tons: number, editionId?: string): StructureRow | undefined => {
  const base = own(INTERNAL_STRUCTURE.rows, tons) ?? (tons > SUPERHEAVY.standardMaxTons ? own(SUPERHEAVY.structure.rows, tons) : undefined);
  const mine = editionId === undefined ? undefined : own(rulesetOf(editionId).rules?.structure?.rows ?? {}, tons);
  if (mine === undefined) return base;
  return base === undefined ? (mine as StructureRow) : { ...base, ...mine };
};
/** The critical slots a structure type takes on this 'Mech: the superheavy table's where it prints one (endo steel 7, endo composite 4), else half
 * the type's own there, as every item takes (a Clan endo steel's 7 make 4), and the type's own on any other 'Mech. */
export function structureSlotsOf(record: Pick<MechRecord, "tons" | "chassis" | "heavierStructure">): number {
  const type = own(STRUCTURE_TYPES.types, record.chassis.structure);
  if (!type) return 0;
  return superheavyOf(record) ? (own(SUPERHEAVY.structure.slots, record.chassis.structure) ?? slotsFor(record, type.slots)) : type.slots + heavierSlots(record, type.slots);
}

/** The slots a Heavier Internal Structure adds to a structure or armor type: two where the type takes any (data/heavier-structure.ts). */
export const heavierSlots = (record: Pick<MechRecord, "heavierStructure">, slots: number): number => (slots > 0 && heavierStructureOf(record) > 0 ? HEAVIER_STRUCTURE.extraSlots : 0);

/** Whether a BattleMech runs on the TechManual's internal combustion engine, which our Custom levels allow (owner, 2026-12-23): it is built as an
 * IndustrialMech with that engine is, with no free heat sinks and with power amplifiers for its energy weapons (TechManual pp. 71 and 74). */
export const customCombustion = (record: Pick<MechRecord, "unitType" | "chassis"> & { editionId?: string; rulesLevel?: RulesLevel }): boolean =>
  record.chassis.engine.type === "ice" && industrialRulesOf(record) === undefined && primitiveRulesOf(record) === undefined && customLevel(rulesetOf(record.editionId), record.rulesLevel);

/** Heat sinks that cost no tonnage: ten with a fusion engine, and for an IndustrialMech what its engine type gives (TechManual p.71). */
export function freeHeatSinks(record: Pick<MechRecord, "unitType" | "chassis">): number {
  if (own(ENGINE_TYPES.types, record.chassis.engine.type)?.iceMech === true) return 0; // an internal combustion 'Mech adds all its heat sinks (Maximum Tech p. 64)
  if (customCombustion(record)) return 0;
  if (own(HEAT_SINKS.types, record.chassis.heatSinks.type)?.notInEngine) return 0; // a prototype double cannot sit in an engine (IO:AE p.65)
  const free = (primitiveRulesOf(record) ?? industrialRulesOf(record))?.freeHeatSinks;
  return free === undefined ? HEAT_SINK_RULES.freeWithEngine : (own(free, record.chassis.engine.type) ?? HEAT_SINK_RULES.freeWithEngine);
}

/** The engine and the cockpit a record armors (Maximum Tech p. 62), each with the slots it protects: the engine's slots in the center and side torsos, the cockpit's one. */
export function armoredParts(record: Pick<MechRecord, "chassis" | "levelThree">): { engine?: { slots: number }; cockpit?: { slots: number } } {
  const armored = record.levelThree?.armored;
  const engine = own(ENGINE_TYPES.types, record.chassis.engine.type);
  return {
    ...(armored?.engine === true && engine ? { engine: { slots: engine.ct + 2 * engine.side } } : {}),
    ...(armored?.cockpit === true ? { cockpit: { slots: 1 } } : {}),
  };
}

/** Every heat sink on the chassis, both kinds: the number that dissipates heat and counts for Battle Value. */
export const totalHeatSinks = (heatSinks: MechRecord["chassis"]["heatSinks"]): number => heatSinks.count + (heatSinks.extra ?? []).reduce((n, g) => n + g.count, 0);

/** The one cockpit a body type must have (a tripod's, a superheavy 'Mech's), or undefined where the type's own rules choose. A superheavy
 * BattleMech and IndustrialMech each have theirs, and every superheavy tripod the 5-ton one (IO:AE printed pp.156, 159). */
export function requiredCockpit(record: Pick<MechRecord, "tons" | "configuration" | "unitType">): string | undefined {
  const config = (Object.hasOwn(SHEET.configurations, record.configuration) ? (SHEET.configurations as Record<string, ConfigurationRow>)[record.configuration] : undefined);
  if (superheavyOf(record)) {
    if (record.configuration === "tripod") return SUPERHEAVY.cockpits.tripod;
    return mechTypeOf(record).industrial ? SUPERHEAVY.cockpits.industrialmech : SUPERHEAVY.cockpits.mech;
  }
  return config?.cockpit;
}

/** The configuration's row in the chassis tables, or undefined for a body type we have no layout for. */
export function configurationOf(name: string): ConfigurationRow | undefined {
  return Object.hasOwn(SHEET.configurations, name) ? (SHEET.configurations as Record<string, ConfigurationRow>)[name] : undefined;
}

/** A configuration's name as the build form and editor show it, with its rules level when that is not the standard one:
 * `Tripod (advanced rules)`. A key we do not know prints as itself. */
export function configurationLabel(name: string): string {
  const row = configurationOf(name);
  return row ? (row.rulesLevel === "standard" ? row.name : `${row.name} (${row.rulesLevel} rules)`) : name;
}

/** Where an armor type's slots must go on this configuration, if it has to go in particular places; a body type the type has
 * no spread of its own for takes the biped's. */
export function armorSpread(armor: ArmorType | undefined, configuration: string): Partial<Record<LocationCode, number>> | undefined {
  return armor?.slotsIn && (own(armor.slotsIn, configuration) ?? armor.slotsIn.biped);
}

/** The armor type a location wears: its patchwork choice, else the chassis' armor type (Tactical Operations: AUE p.189). */
export function armorTypeAt(record: Pick<MechRecord, "chassis" | "patchwork">, location: LocationCode): string {
  const choice = record.patchwork && own(record.patchwork, location) ? record.patchwork[location] : undefined;
  return choice ?? record.chassis.armorType;
}

/** Whether any location wears another armor type than the chassis': only then do the patchwork weight, slot and Battle Value rules apply. */
export const patchworkActive = (record: Pick<MechRecord, "chassis" | "patchwork">): boolean =>
  Object.values(record.patchwork ?? {}).some((type) => type !== undefined && type !== record.chassis.armorType);

/** Every armor type the record uses, the chassis' first. */
export function armorTypesUsed(record: Pick<MechRecord, "chassis" | "patchwork">): string[] {
  return [...new Set([record.chassis.armorType, ...Object.values(record.patchwork ?? {}).filter((t): t is string => t !== undefined)])];
}

/** The critical slots a location's armor type takes when armor is patchwork (the Patchwork Armor Table); undefined for a type the table does not list. */
export function patchworkSlotsFor(type: string, editionId?: string): number | undefined {
  const own_ = editionId !== undefined && PATCHWORK_ARMOR.editions !== undefined && Object.hasOwn(PATCHWORK_ARMOR.editions, editionId) ? own(PATCHWORK_ARMOR.editions[editionId] ?? {}, type) : undefined;
  return own_ ?? own(PATCHWORK_ARMOR.slots, type);
}

/** The tons of armor in one location when armor is patchwork: its points times the type's weight per point (1 over its points per ton),
 * rounded up to the half ton for the location. Null for a type we have no row for or points that are not a number. */
export function patchworkTons(type: string, points: number): number | null {
  const row = own(ARMOR.types, type);
  return row && Number.isFinite(points) ? ceilHalf(points / (ARMOR.basePointsPerTon * row.multiplier)) : null;
}

/** The layout a configuration shares (a Land-Air 'Mech is a biped here); an unknown one is its own name. */
export function bodyOf(name: string): string {
  return configurationOf(name)?.body ?? name;
}

/** The arm actuator settings that count: a body without arms (a quad) has none, whatever a saved record still holds. An unknown body
 * keeps what it has. */
export function armsOf(record: Pick<MechRecord, "configuration" | "arms"> & { levelThree?: MechRecord["levelThree"] }): MechRecord["arms"] {
  // An armless 'Mech has no arm actuators to set (Maximum Tech p. 62).
  if (record.levelThree?.armless === true) return undefined;
  const config = configurationOf(record.configuration);
  return config && !("LA" in config.size) ? undefined : record.arms;
}

/** Changes a record's body, and drops the arm actuator settings the new body has no arms for. */
export function setConfiguration(draft: MechRecord, configuration: string): void {
  draft.configuration = configuration;
  if (armsOf(draft) !== draft.arms) delete draft.arms;
}

/** Conversion equipment of a Land-Air 'Mech, a percentage of its tonnage rounded up to a whole ton (IO:AE p.108) or to the next half ton where
 * the book rounds that way (The BattleTech Compendium p.105); null for any other configuration. */
export function conversionTons(record: MechRecord): number | null {
  const body = own(LAM.conversionPercent, record.configuration) ?? configurationOf(record.configuration)?.conversionPercent;
  if (body === undefined || !(record.tons > 0)) return null;
  if (configurationOf(record.configuration)?.conversionHalfTon === true) return ceilHalf((record.tons * body) / 100);
  // A book that prints its own conversion share gives that figure, in its own rounding (The BattleTech Compendium p. 105; IO:AE p. 108).
  const lam = rulesetOf(record.editionId).rules?.lam;
  const exact = (record.tons * (lam?.conversionPercent ?? body)) / 100;
  return lam?.rounding === "half-ton" ? ceilHalf(exact) : Math.ceil(Math.round(exact * 1e6) / 1e6);
}

/** Rounds up to the next half ton, ignoring float noise. */
function ceilHalf(x: number): number {
  return Math.ceil(Math.round(x * 2 * 1e6) / 1e6) / 2;
}
const tidy = (x: number) => Math.round(x * 1000) / 1000;

/** The tons of armor for a number of points of a type with this multiplier. TechManual rounds up to the half ton; a book whose armor
 * rounds to the nearest point (Master Rules, Revised p. 119) takes the smallest half ton whose points, rounded, reach the figure. */
function armorTonsFor(record: Pick<MechRecord, "editionId">, points: number, multiplier: number): number {
  const perTon = ARMOR.basePointsPerTon * multiplier;
  if (rulesetOf(record.editionId).rules?.armorRounding !== "nearest") return ceilHalf(points / perTon);
  if (points <= 0) return 0; // no points weigh nothing, and never minus zero
  let t = ceilHalf((points - 0.5) / perTon);
  while (Math.round(t * perTon + 1e-9) < points) t += 0.5;
  while (t > 0 && Math.round((t - 0.5) * perTon + 1e-9) >= points) t -= 0.5;
  return t;
}

/** Engine weight: the printed column for the type times its stated factor, rounded up to a half ton, with an edition's own figure for a rating over
 * the shared table (Battledroids' 170 engine, p. 23). null if unknown. */
export function engineTons(type: string, rating: number, fractional = false, editionId?: string): number | null {
  const engine = own(ENGINE_TYPES.types, type);
  if (engine?.weightTable) return own(engine.weightTable, rating) ?? null;
  const mine = editionId === undefined ? undefined : own(rulesetOf(editionId).rules?.engineWeight ?? {}, rating);
  const standard = mine ?? own(ENGINE_WEIGHTS.rows, rating);
  // Fractional accounting (Maximum Tech p. 57) keeps the fraction, to two decimals.
  return engine && standard !== undefined ? (fractional ? Math.round(standard * engine.weightFactor * 100) / 100 : ceilHalf(standard * engine.weightFactor)) : null;
}

/** Structure weight: a tenth of the tonnage, times the type's factor, rounded up to a half ton; a tripod's is then 10 percent
 * heavier before that one rounding (IO:AE printed p.159; owner's ruling, 2026-12-22, by the printed Ares). null if unknown. */
export function structureTons(type: string, tons: number, configuration = "biped", utilityShare: number | undefined = undefined, fractional = false, editionId?: string, heavier = 0): number | null {
  const structure = own(STRUCTURE_TYPES.types, type);
  if (!structure || !structureRowOf(tons, editionId)) return null;
  // A superheavy 'Mech's structure weighs twice what the type's share of a standard one does (IO:AE printed p.155: 20, 10, 15 and 40 percent).
  // A utility 'Mech allocates a fixed share of its tonnage to internal structure, whatever the type (Maximum Tech p. 64, the share is the edition's data).
  const heavy = tons > SUPERHEAVY.standardMaxTons ? SUPERHEAVY.structure.weightMultiplier : 1;
  const share = utilityShare === undefined ? tons * STRUCTURE_WEIGHT.fractionOfTons * structure.weightFactor * heavy : tons * utilityShare;
  const exact = share * (1 + (configurationOf(configuration)?.structureExtra ?? 0)) + (tons * heavier) / 100; // a fan-made Heavier Internal Structure adds whole percents of the tonnage
  return fractional ? Math.round(exact * 100) / 100 : ceilHalf(exact); // fractional accounting keeps the fraction (Maximum Tech p. 57)
}

/** The tonnage of the donor 'Mech a location came from: the record's own, unless a FrankenMech names another donor. */
export const donorTons = (record: Pick<MechRecord, "tons" | "frankenmech">, loc: LocationCode): number => (loc === "CT" ? undefined : record.frankenmech?.donors?.[loc]) ?? record.tons;

/** A FrankenMech's hybrid internal structure: each location carries its share of its donor's structure weight (Campaign Operations p.213),
 * the eight added and rounded up to a half ton. null if a donor's tonnage or the structure type is not in the tables. */
function frankenStructureTons(record: MechRecord): number | null {
  const share = FRANKENMECH.structureShare;
  let sum = 0;
  for (const loc of Object.keys(structurePoints(record)) as LocationCode[]) {
    const donor = structureTons(record.frankenmech?.structures?.[loc] ?? record.chassis.structure, donorTons(record, loc), "biped", undefined, false, record.editionId);
    if (donor === null) return null;
    sum += donor * (loc === "HD" || loc === "CT" || loc === "LT" || loc === "RT" ? share[loc] : share.limb);
  }
  return sum > 0 ? ceilHalf(tidy(sum)) : null;
}

// ---------------------------------------------------------------------------------------------------------------
// Layout
// ---------------------------------------------------------------------------------------------------------------

export const ARM_FULL = { lowerArm: true, hand: true };
const ARM_LABELS = { lowerArm: "Lower Arm Actuator", hand: "Hand Actuator" } as const;

/** One label per slot ("" for none) for every location, from the fixed parts of the chassis. */
function fixedLabels(record: MechRecord, config: NonNullable<ReturnType<typeof configurationOf>>) {
  const labels: Partial<Record<LocationCode, string[]>> = {};
  const set = (loc: LocationCode, slot: number, label: string) => {
    const cells = labels[loc];
    if (cells && slot >= 0 && slot < cells.length) cells[slot] = label;
  };
  const size: Partial<Record<LocationCode, number>> = config.size;
  const fixed: Partial<Record<LocationCode, readonly string[]>> = config.fixed;
  for (const loc of Object.keys(size) as LocationCode[]) labels[loc] = Array<string>(size[loc] ?? 0).fill("");
  for (const loc of Object.keys(fixed) as LocationCode[]) fixed[loc]?.forEach((label, i) => set(loc, i, label));

  const cockpitRow = own(COCKPITS.types, record.chassis.cockpit);
  const cockpit = cockpitRow && partIn(cockpitRow, record.editionId); // the book of the record's edition may place a cockpit's sensors and life support differently
  if (cockpit) {
    cockpit.cockpit.forEach((n, i) => set("HD", n - 1, cockpit.cockpitLabels?.[i] ?? "Cockpit"));
    for (const n of cockpit.sensors) set("HD", n - 1, "Sensors");
    for (const n of cockpit.lifeSupport) set("HD", n - 1, "Life Support");
  }

  // Center torso: the first engine cells, then the gyro, then the rest of the engine, as the published record sheets
  // print it (see SHEET in data/chassis.ts).
  const engine = own(ENGINE_TYPES.types, record.chassis.engine.type);
  const gyro = own(GYROS.types, record.chassis.gyro);
  const above = Math.min(SHEET.engineAbove, engine ? slotsFor(record, engine.ct) : SHEET.engineAbove);
  const gyroSlots = gyro?.slots ?? own(GYROS.types, "standard")?.slots ?? 4;
  if (engine) {
    // A superheavy 'Mech's engine takes half the cells of a standard one, rounded up (IO:AE printed p.156).
    const ct = slotsFor(record, engine.ct), side = slotsFor(record, engine.side);
    for (let i = 0; i < Math.min(above, ct); i++) set("CT", i, engine.label);
    for (let i = 0; i < ct - above; i++) set("CT", above + gyroSlots + i, engine.label);
    for (let i = 0; i < side; i++) {
      set("LT", i, engine.label);
      set("RT", i, engine.label);
    }
  }
  if (gyro) for (let i = 0; i < gyro.slots; i++) set("CT", above + i, gyro.label);

  // A Land-Air 'Mech's landing gear and avionics: one cell in each listed location, the first free one (IO:AE p.108). A book that adds nothing but
  // its own lines to the BattleMech rules has no such parts (The BattleTech Compendium p.105).
  if (own(LAM.conversionPercent, record.configuration) !== undefined && rulesetOf(record.editionId).rules?.lam?.plain !== true) {
    for (const part of LAM.parts) {
      for (const loc of part.locations) {
        const free = labels[loc]?.indexOf("") ?? -1;
        if (free >= 0) set(loc, free, part.label);
      }
    }
  }

  // A quad Land-Air 'Mech's conversion gear: one slot of the head, the first free one (data/quad-lam.ts).
  if (record.configuration === QUAD_LAM) {
    const free = labels[QUAD_LAM_GEAR.location]?.indexOf("") ?? -1;
    if (free >= 0) set(QUAD_LAM_GEAR.location, free, QUAD_LAM_GEAR.label);
  }

  // Cockpit parts that live outside the head (a torso-mounted cockpit): the first free slots, after the engine and gyro.
  if (cockpit?.elsewhere) {
    for (const [loc, parts] of Object.entries(cockpit.elsewhere) as [LocationCode, string[]][]) {
      for (const part of parts) {
        const free = labels[loc]?.indexOf("") ?? -1;
        if (free >= 0) set(loc, free, part);
      }
    }
  }

  // An arm without its lower arm actuator has no hand either, unless the book lets each actuator go on its own (The BattleTech Manual p. 80);
  // the freed cells are ordinary empty slots.
  const armsFree = rulesetOf(record.editionId).rules?.armActuatorsFree === true;
  for (const arm of ["LA", "RA"] as const) {
    const has = armsOf(record)?.[arm];
    if (!has) continue;
    const lacking = [has.lowerArm ? "" : ARM_LABELS.lowerArm, (armsFree ? has.hand : has.lowerArm && has.hand) ? "" : ARM_LABELS.hand];
    labels[arm]?.forEach((label, i) => {
      if (lacking.includes(label)) set(arm, i, "");
    });
  }
  return labels;
}

/** How many slots a mount takes: one for a structure or armor slot, else the catalog's count, else what the source said, else one. */
export function slotsTaken(mount: Mount, record: MechRecord, factsOf: FactsOf): number {
  if (mount.part) return 1;
  if (mount.heldIn !== undefined) return 0; // carried in a hand-held weapon, not in the 'Mech
  // The fan-made tripod vehicle's conversion gear takes one slot in each of the tripod's three legs.
  if (mount.equipmentId === "conversion-gear-is" && record.configuration === "tripod") return 3;
  const slots = factsOf(mount, record)?.slots ?? mount.slots ?? 1;
  // A superheavy 'Mech's equipment takes half the cells it would on a standard one, rounded up (IO:AE printed p.157).
  return slotsFor(record, slots);
}

export function layout(record: MechRecord, factsOf: FactsOf): Layout {
  const partSlots: Layout["partSlots"] = [];
  const structure = own(STRUCTURE_TYPES.types, record.chassis.structure);
  if (structure) {
    const present = record.mounts.filter((m) => m.part === "structure").length;
    // A FrankenMech's hybrid structure keeps the slots its donors had (Campaign Operations p.213), so what it has is what it needs.
    const hybrid = Object.keys(record.frankenmech?.structures ?? {}).length > 0;
    partSlots.push({ part: "structure", needed: hybrid ? present : structureSlotsOf(record), present });
  }
  const armor = own(ARMOR.types, record.chassis.armorType);
  if (patchworkActive(record)) {
    // Patchwork: each location's type takes its own slots in that location (the Patchwork Armor Table); a type the table lacks takes none.
    const here = configurationOf(record.configuration);
    const needed = (here ? (Object.keys(here.size) as LocationCode[]) : []).reduce((sum, loc) => sum + slotsFor(record, patchworkSlotsFor(armorTypeAt(record, loc), record.editionId) ?? 0), 0);
    partSlots.push({ part: "armor", needed, present: record.mounts.filter((m) => m.part === "armor").length });
  } else if (armor) {
    // A type with a place for each slot takes as many as the configuration's places add up to (a tripod's third leg takes some).
    const spread = armorSpread(armor, record.configuration);
    const needed = spread ? Object.values(spread).reduce((sum, n) => sum + slotsFor(record, n), 0) : slotsFor(record, armor.slots) + heavierSlots(record, armor.slots);
    partSlots.push({ part: "armor", needed, present: record.mounts.filter((m) => m.part === "armor").length });
  }

  const config = configurationOf(record.configuration);
  if (!config) return { supported: false, locations: [], slots: {}, unplaced: [], conflicts: [], overflow: [], partSlots };

  // An armless 'Mech has no arm locations: it has no slots there, and an item placed there is left unplaced (Maximum Tech p. 62).
  const armless = record.levelThree?.armless === true;
  const locations = (Object.keys(config.size) as LocationCode[]).filter((loc) => !(armless && (loc === "LA" || loc === "RA")));
  const labels = fixedLabels(record, config);
  const slots: Partial<Record<LocationCode, SlotCell[]>> = {};
  for (const loc of locations) {
    slots[loc] = (labels[loc] ?? []).map((label): SlotCell => (label ? { kind: "fixed", label } : { kind: "empty", label: "" }));
  }

  const unplaced: Mount[] = [];
  const overflow: Layout["overflow"] = [];
  const clashes = new Map<string, { location: LocationCode; slot: number; mountIds: string[] }>();
  for (const mount of record.mounts) {
    const taken = slotsTaken(mount, record, factsOf);
    if (taken <= 0) continue;
    // A split weapon has two parts; it is unplaced unless both have a location of this body and a first slot.
    const parts = mountParts(mount, taken).map((part) => ({ ...part, cells: part.location ? own(slots as Record<string, SlotCell[]>, part.location) : undefined }));
    if (parts.some((p) => !p.location || !p.cells || p.slot === null || !Number.isInteger(p.slot) || p.slot < 0)) {
      unplaced.push(mount);
      continue;
    }
    const pack = taken === 1 ? factsOf(mount, record)?.pack : undefined;
    for (const { location, slot: first, count, cells } of parts) {
      if (!location || !cells || first === null) continue;
      // An item's slots need not touch: one that starts in a free slot steps over a fixed part's slot (a torso cockpit's head sensors). One
      // placed on a fixed part (a shield over the actuators) takes the slots in a row and clashes where it lands.
      const stepOver = cells[first]?.kind === "empty";
      let index = first - 1;
      for (let i = 0; i < count; i++) {
        index += 1;
        while (stepOver && i > 0 && cells[index]?.kind === "fixed") index += 1;
        const cell = cells[index];
        if (!cell) {
          overflow.push({ location, mountId: mount.id });
          break;
        }
        // A superheavy 'Mech's cell holds several heat sinks, or rounds of one kind of ammunition, as the book allows: the item joins what is there.
        const held = cell.packed;
        if (pack && cell.kind === "mount" && held?.key === pack.key && held.mountIds.length < held.capacity) {
          held.mountIds.push(mount.id);
          cell.label = `${mount.name} (x${held.mountIds.length})`;
          continue;
        }
        if (cell.kind !== "empty") {
          const key = `${location}:${index}`;
          const clash = clashes.get(key) ?? { location, slot: index, mountIds: [] };
          if (cell.mountId && !clash.mountIds.includes(cell.mountId)) clash.mountIds.push(cell.mountId);
          clash.mountIds.push(mount.id);
          clashes.set(key, clash);
          cells[index] = { ...cell, alsoLabels: [...(cell.alsoLabels ?? []), mount.name] };
          continue;
        }
        cells[index] = { kind: "mount", label: mount.rear ? `${mount.name} (R)` : mount.name, mountId: mount.id, ...(pack && pack.capacity > 1 ? { packed: { key: pack.key, capacity: pack.capacity, mountIds: [mount.id] } } : {}) };
      }
    }
  }
  const conflicts = [...clashes.values()].sort(
    (a, b) => locations.indexOf(a.location) - locations.indexOf(b.location) || a.slot - b.slot,
  );
  return { supported: true, locations, slots, unplaced, conflicts, overflow, partSlots };
}

// ---------------------------------------------------------------------------------------------------------------
// Weights
// ---------------------------------------------------------------------------------------------------------------

/** A heat sink placed in a location: its weight is in the heat sinks line. Compact and laser sinks have a weight of their own in the catalog under Master Rules, Revised. */
const PLACED_SINK = /^(?:double-|compact-|laser-)?heat-sink-(?:is|clan)$/;

export function weights(record: MechRecord, factsOf: FactsOf): { lines: WeightLine[]; total: number | null } {
  const { chassis } = record;
  const lines: WeightLine[] = [];

  lines.push({ label: "Structure", tons: record.frankenmech ? frankenStructureTons(record) : structureTons(chassis.structure, record.tons, record.configuration, record.levelThree?.utility === true ? levelThreeFor(rulesetOf(record.editionId), record.rulesLevel)?.options.utility.structureShare : undefined, record.levelThree?.fractional === true, record.editionId, heavierStructureOf(record)) });
  const conversion = conversionTons(record);
  if (conversion !== null) lines.push({ label: "Conversion equipment", tons: conversion });
  lines.push({ label: "Engine", tons: engineTons(chassis.engine.type, engineRatingOf(record), record.levelThree?.fractional === true, record.editionId) });

  const gyro = own(GYROS.types, chassis.gyro);
  const rating = engineRatingOf(record);
  lines.push({
    label: "Gyro",
    tons: gyro && Number.isFinite(rating) && rating > 0 ? ceilHalf(Math.ceil(rating / 100) * gyro.multiplier) : null,
  });

  lines.push({ label: "Cockpit", tons: own(COCKPITS.types, chassis.cockpit)?.tons ?? null });

  const extraSinks = Math.max(0, chassis.heatSinks.count - freeHeatSinks(record));
  const tonsEach = (type: string) => own(HEAT_SINKS.types, type)?.tonsEach ?? HEAT_SINK_RULES.tonsEach;
  // The further kinds of a mixed record are never integral to the engine, so every one of their sinks weighs.
  const sinkTons = (chassis.heatSinks.extra ?? []).reduce((sum, g) => sum + g.count * tonsEach(g.type), extraSinks * tonsEach(chassis.heatSinks.type));
  lines.push({ label: "Heat sinks", tons: Number.isFinite(sinkTons) ? sinkTons : null });

  const armorType = own(ARMOR.types, chassis.armorType);
  const points = Object.values(record.armor).reduce((sum, a) => sum + (a ? a.front + (a.rear ?? 0) : 0), 0);
  // Patchwork armor weighs each location on its own, rounded up to the half ton there (Tactical Operations: AUE p.189).
  const perLocation = patchworkActive(record)
    ? (Object.entries(record.armor) as [LocationCode, { front: number; rear?: number } | undefined][]).map(([loc, a]) => patchworkTons(armorTypeAt(record, loc), a ? a.front + (a.rear ?? 0) : 0))
    : undefined;
  lines.push({
    label: "Armor",
    tons: perLocation
      ? perLocation.some((t) => t === null) ? null : tidy(perLocation.reduce((sum: number, t) => sum + (t ?? 0), 0))
      : armorType && Number.isFinite(points) ? (record.levelThree?.fractional === true ? Math.round((points / (ARMOR.basePointsPerTon * armorType.multiplier)) * 100) / 100 : armorTonsFor(record, points, armorType.multiplier)) : null,
  });

  let energyTons = 0;
  for (const mount of record.mounts) {
    if (PLACED_SINK.test(mount.equipmentId ?? "")) continue; // the heat sinks line has weighed it
    if (mount.part || mount.heldIn !== undefined) continue; // its weight is in the structure or armor line, or in the hand-held weapon that holds it
    const facts = factsOf(mount, record);
    if (!facts) lines.push({ label: mount.name, tons: null });
    else if (facts.tons > 0) lines.push({ label: mount.name, tons: facts.tons });
    if (facts?.energy) energyTons += facts.tons;
  }
  // An IndustrialMech with an internal combustion or fuel cell engine carries power amplifiers for its energy weapons (TechManual p.74).
  const amplifier = industrialRulesOf(record)?.powerAmplifier ?? (customCombustion(record) ? { engines: ["ice"], share: 0.1 } : undefined);
  if (amplifier?.engines.includes(chassis.engine.type) && energyTons > 0) {
    lines.push({ label: "Power amplifiers", tons: ceilHalf(energyTons * amplifier.share) });
  }
  // A low-tech internal combustion 'Mech carries a ton of power amplifiers for each 10 tons of energy weapons, or part of 10 (Maximum Tech p. 64).
  if (own(ENGINE_TYPES.types, chassis.engine.type)?.iceMech === true && energyTons > 0) lines.push({ label: "Power amplifiers", tons: Math.ceil(energyTons / (levelThreeFor(rulesetOf(record.editionId), record.rulesLevel)?.options.ice.amplifierEvery ?? 10)) });
  // Armored components of the engine and the cockpit (Maximum Tech p. 62): half a ton for each slot, the cockpit a ton.
  const armored = armoredParts(record);
  if (armored.engine) lines.push({ label: "Armored engine", tons: armored.engine.slots * 0.5 });
  if (armored.cockpit) lines.push({ label: "Armored cockpit", tons: 1 });

  const total = lines.some((l) => l.tons === null) ? null : tidy(lines.reduce((sum, l) => sum + (l.tons ?? 0), 0));
  return { lines, total };
}

// ---------------------------------------------------------------------------------------------------------------
// Structure, armor limits, speed
// ---------------------------------------------------------------------------------------------------------------

export function structurePoints(record: MechRecord): Partial<Record<LocationCode, number>> {
  const row = structureRowOf(record.tons, record.editionId);
  if (!row) return {};
  // An armless 'Mech has no arm structure or armor (Maximum Tech p. 62).
  const armless = record.levelThree?.armless === true;
  const points: Partial<Record<LocationCode, number>> = { HD: superheavyOf(record) ? SUPERHEAVY.structure.headPoints : HEAD_STRUCTURE.points, CT: row.ct, LT: row.side, RT: row.side };
  if (record.configuration === ARMLESS_TRIPOD) {
    // It has no side torsos; each mounting has an arm's points, and the body the figure its sheet prints at its tonnage.
    delete points.LT;
    delete points.RT;
    points.LM = points.RM = points.CM = row.arm;
    if (record.tons === HEDGEHOG_STRUCTURE.tons) points.CT = HEDGEHOG_STRUCTURE.CT;
  }
  // Every limb of a configuration we lay out: the arms take the arm column, every leg the leg column. A tripod's third leg has
  // the same points as its other two (IO:AE printed p.159).
  // A hexapod's six legs each have an arm's points (data/hexapod.ts, Thunder's rule E).
  const config = configurationOf(record.configuration);
  for (const loc of Object.keys(config?.size ?? {}) as LocationCode[]) {
    if (armless && (loc === "LA" || loc === "RA")) continue;
    if (!(loc in points)) points[loc] = loc === "LA" || loc === "RA" || config?.legStructure === "arm" ? row.arm : row.leg;
  }
  // A FrankenMech keeps the structure of each location's donor, so its armor limit follows the donor (Campaign Operations p.213).
  if (record.frankenmech?.donors) {
    for (const loc of Object.keys(points) as LocationCode[]) {
      const donor = own(INTERNAL_STRUCTURE.rows, donorTons(record, loc));
      if (donor && loc !== "HD") points[loc] = loc === "CT" ? donor.ct : loc === "LT" || loc === "RT" ? donor.side : loc === "LA" || loc === "RA" ? donor.arm : donor.leg;
    }
  }
  return points;
}

/** Whether the rear of a torso has a maximum of its own, the same as its front, with no limit on the two together: the edition's book prints that (`EditionRules.rearArmorOwnMaximum`), or
 * the record uses it as an alternative rule at a level that reaches it (data/alternative-rules.ts). False for every design that sets nothing: front and rear share one maximum. */
export const rearArmorOwnMaximum = (record: Pick<MechRecord, "editionId" | "alternativeRules" | "rulesLevel">): boolean => ruleInForce(REAR_ARMOR_OWN_MAXIMUM, rulesetOf(record.editionId), record);

/** The locations whose armor has a front and a rear. */
const TORSOS: readonly LocationCode[] = ["CT", "LT", "RT"];

/** The most armor the whole 'Mech may carry: every location's maximum, and a torso's a second time where its rear has a maximum of its own. */
export function armorCapacity(record: MechRecord): number {
  const max = maxArmor(record);
  const own = rearArmorOwnMaximum(record);
  return (Object.entries(max) as [LocationCode, number][]).reduce((sum, [loc, n]) => sum + n + (own && TORSOS.includes(loc) ? n : 0), 0);
}

/** The most armor each location may carry: 9 on the head, twice the structure points elsewhere. A torso's figure covers its front and rear together, or each of the two where the rear has a
 * maximum of its own (`rearArmorOwnMaximum`). */
export function maxArmor(record: MechRecord): Partial<Record<LocationCode, number>> {
  const max: Partial<Record<LocationCode, number>> = {};
  const heavier = heavierStructureOf(record);
  for (const [loc, points] of Object.entries(structurePoints(record)) as [LocationCode, number][]) {
    max[loc] = loc === "HD" ? (superheavyOf(record) ? SUPERHEAVY.structure.headMaxArmor : HEAD_MAX_ARMOR.points) : heavierArmorMaximum(points * 2, heavier);
  }
  return max;
}

/** The armor points a number of tons buys: the armor type's points per ton (16 times its multiplier), a part point lost (TechManual pp.54-55). Null for an armor type we have no row for. */
export function armorPointsForTons(record: MechRecord, tons: number): number | null {
  const type = own(ARMOR.types, record.chassis.armorType);
  if (!type || !Number.isFinite(tons) || tons < 0) return null;
  const exact = tons * ARMOR.basePointsPerTon * type.multiplier + 1e-9;
  return rulesetOf(record.editionId).rules?.armorRounding === "nearest" ? Math.round(exact) : Math.floor(exact); // p. 119: the nearest point, not a part point lost
}

/**
 * A starting spread of armor points over the locations. This is our own helper, not a book rule; the player edits every figure afterwards.
 * Each location gets a share in proportion to its maximum (`maxArmor`); the head takes as near 9 as the total allows; a torso's share is
 * split about 3:1 front to rear; points left over go one at a time to the center torso, then the side torsos, then the legs, then the arms
 * and the head. No location passes its maximum, and the total is the points asked for, or every location's maximum if that is less.
 */
export function allocateArmor(record: MechRecord, points: number): MechRecord["armor"] {
  const max = maxArmor(record);
  const codes = Object.keys(max) as LocationCode[];
  const cap = (loc: LocationCode) => max[loc] ?? 0;
  const total = Math.max(0, Math.min(Math.floor(Number.isFinite(points) ? points : 0), codes.reduce((sum, loc) => sum + cap(loc), 0)));
  const share: Partial<Record<LocationCode, number>> = {};
  const head = codes.includes("HD") ? Math.min(cap("HD"), total) : 0;
  if (head > 0) share.HD = head;
  const rest = codes.filter((loc) => loc !== "HD");
  const restMax = rest.reduce((sum, loc) => sum + cap(loc), 0);
  const restPoints = Math.min(total - head, restMax);
  for (const loc of rest) share[loc] = restMax > 0 ? Math.floor((restPoints * cap(loc)) / restMax) : 0;
  let left = total - Object.values(share).reduce((sum, n) => sum + n, 0);
  const isLeg = (loc: LocationCode) => !["HD", "CT", "LT", "RT", "LA", "RA"].includes(loc);
  const order = [...(["CT", "LT", "RT"] as const), ...codes.filter(isLeg), "LA" as const, "RA" as const, "HD" as const].filter((loc) => codes.includes(loc));
  while (left > 0) {
    const open = order.filter((loc) => (share[loc] ?? 0) < cap(loc));
    if (open.length === 0) break;
    for (const loc of open) {
      if (left === 0) break;
      share[loc] = (share[loc] ?? 0) + 1;
      left--;
    }
  }
  const armor: MechRecord["armor"] = { ...record.armor };
  for (const loc of codes) {
    const n = share[loc] ?? 0;
    if (loc === "CT" || loc === "LT" || loc === "RT") {
      const rear = Math.floor((n + 1) / 4);
      armor[loc] = { front: n - rear, rear };
    } else {
      armor[loc] = { front: n };
    }
  }
  // Where a torso's rear has a maximum of its own, points beyond the shared spread fill each torso's front and then its rear, the center torso first.
  let extra = rearArmorOwnMaximum(record) ? Math.max(0, Math.min(Math.floor(Number.isFinite(points) ? points : 0), armorCapacity(record)) - total) : 0;
  for (const side of ["front", "rear"] as const) {
    for (const loc of TORSOS) {
      const entry = armor[loc];
      if (extra <= 0 || entry === undefined || !codes.includes(loc)) continue;
      const add = Math.max(0, Math.min(extra, cap(loc) - (entry[side] ?? 0)));
      armor[loc] = { ...entry, [side]: (entry[side] ?? 0) + add };
      extra -= add;
    }
  }
  return armor;
}

export function walkMP(record: MechRecord): number | null {
  const { rating } = record.chassis.engine;
  if (!(record.tons > 0) || !Number.isFinite(rating)) return null;
  // A FrankenMech divides the rating by its tonnage and rounds down (Campaign Operations p.213); any other 'Mech needs it to divide evenly.
  const mp = record.frankenmech ? Math.floor(rating / record.tons) : rating / record.tons;
  return Number.isInteger(mp) && mp > 0 ? mp : null;
}

export interface NewMechOptions {
  chassis: string;
  model: string;
  tons: number;
  /** Walking MP; the engine rating is tons times this. */
  walk: number;
  techBase: TechBase | "mixed";
  configuration: keyof typeof SHEET.configurations;
  year: number | null;
  /** The rules level to build under; standard when absent. */
  rulesLevel?: RulesLevel;
  /** What kind of 'Mech; a BattleMech when absent. */
  unitType?: MechType;
}

/**
 * A bare design to build on: standard parts throughout, a fusion engine sized for the walking speed, the ten heat
 * sinks every 'Mech starts with, every location at zero armor and no equipment. The rules check says what it lacks.
 */
export function newRecord(options: NewMechOptions, editionId: string, id: string): MechRecord {
  const industrial = industrialRulesOf({ unitType: options.unitType }) !== undefined;
  const primitive = primitiveRulesOf({ unitType: options.unitType });
  const record: MechRecord = {
    schema: 1,
    id,
    editionId,
    name: { chassis: options.chassis, model: options.model },
    techBase: options.techBase,
    year: options.year,
    rulesLevel: options.rulesLevel ?? "standard",
    unitType: mechTypeOf({ unitType: options.unitType }).id,
    tons: options.tons,
    configuration: options.configuration,
    chassis: {
      engine: { type: "standard", rating: options.tons * options.walk },
      gyro: superheavyOf({ tons: options.tons }) ? "superheavy" : "standard",
      // An IndustrialMech's own frame and cockpit (TechManual pp.67 and 69); armor "standard" is its Heavy Industrial. A tripod, a superheavy
      // 'Mech and a QuadVee have a cockpit of their own.
      cockpit: requiredCockpit({ tons: options.tons, configuration: options.configuration, unitType: options.unitType }) ?? primitive?.parts.cockpit[0] ?? (industrial ? "industrial" : "standard"),
      structure: industrial ? "industrial" : "standard",
      armorType: primitive?.parts.armor[0] ?? "standard",
      myomer: "standard",
      heatSinks: { type: "single", count: HEAT_SINK_RULES.freeWithEngine },
    },
    armor: {},
    mounts: [],
    notes: {},
  };
  for (const loc of Object.keys(structurePoints(record)) as LocationCode[]) {
    record.armor[loc] = ["CT", "LT", "RT"].includes(loc) ? { front: 0, rear: 0 } : { front: 0 };
  }
  // The heat sinks the engine cannot hold wait unplaced, for the builder to give each a slot. A book that prints a count instead of the rating / 25
  // rule holds that many of its free sinks (the Second Edition's engine holds all ten, p. 39).
  const engineHolds = rulesetOf(record.editionId).rules?.sinksInEngine;
  const held = engineHolds === undefined ? Math.floor(engineRatingOf(record) / HEAT_SINK_RULES.ratingPerHeldSink) : Math.min(record.chassis.heatSinks.count, engineHolds);
  for (let n = 1; n <= HEAT_SINK_RULES.freeWithEngine - held; n += 1) {
    record.mounts.push({
      id: `heat-sink-${n}`,
      equipmentId: options.techBase === "clan" ? "heat-sink-clan" : "heat-sink-is",
      name: "Heat Sink",
      techBase: options.techBase === "clan" ? "clan" : "inner-sphere",
      location: null,
      slot: null,
    });
  }
  // A QuadVee has tracks in all four legs to start (IO:AE printed p.128); they wait unplaced, and the player may swap them for wheels.
  if (record.configuration === "quadvee") {
    for (let n = 1; n <= 4; n += 1) record.mounts.push({ id: `tracks-${n}`, equipmentId: "tracks-clan", name: "Tracks", techBase: "clan", location: null, slot: null });
  }
  // A Land-Air 'Mech needs at least LAM.minJumpMP jump jets (IO:AE p.108); they wait unplaced like the heat sinks. A book that prints no minimum
  // starts the design with none (The BattleTech Compendium p.105).
  if (own(LAM.conversionPercent, record.configuration) !== undefined || record.configuration === QUAD_LAM) {
    const jets = record.configuration === QUAD_LAM ? QUAD_LAM_MIN_JETS : rulesetOf(record.editionId).rules?.lam?.plain === true ? 0 : LAM.minJumpMP;
    for (let n = 1; n <= jets; n += 1) {
      record.mounts.push({ id: `jump-jet-${n}`, equipmentId: options.techBase === "clan" ? "jump-jet-clan" : "jump-jet-is", name: "Jump Jet", techBase: options.techBase === "clan" ? "clan" : "inner-sphere", location: null, slot: null });
    }
  }
  return record;
}

/** The tech base the slot mounts of a chassis part carry: the record's, except on a mixed record, where the part's own (Clan endo steel
 * on a mixed record is a Clan part, with the Clan slot count its row holds). */
export const partMountBase = (part: { techBase?: "inner-sphere" | "clan" | "both" }, record: TechBase | "mixed"): TechBase =>
  record === "mixed" ? (part.techBase === "clan" ? "clan" : "inner-sphere") : record;

/** Sets the chassis myomer and brings the mounts that stand for it (MASC: one; Triple-Strength Myomer: six) to the count the book asks: missing ones are
 * added unplaced, so the weight and slots show at once; the previous myomer's unplaced mounts go, placed ones stay for the player to decide. One edit. */
export function setMyomer(draft: MechRecord, type: string, catalog: Pick<Catalog, "byId">): void {
  const rowOf = (key: string) => {
    const id = Object.hasOwn(MYOMER.types, key) ? MYOMER.types[key]?.catalogId : undefined;
    return id === undefined ? undefined : catalog.byId(id);
  };
  const before = rowOf(draft.chassis.myomer);
  const row = rowOf(type);
  draft.chassis.myomer = type;
  if (before && before.id !== row?.id) draft.mounts = draft.mounts.filter((m) => !(m.equipmentId === before.id && m.location === null));
  if (!row || row.perMech === undefined) return;
  let have = draft.mounts.filter((m) => m.equipmentId === row.id).length;
  for (let n = 1; have < row.perMech; n++) {
    const id = `myomer-${n}`;
    if (draft.mounts.some((m) => m.id === id)) continue;
    draft.mounts.push({ id, equipmentId: row.id, name: row.name, techBase: row.techBase, location: null, slot: null });
    have++;
  }
}

/** A new record with the change applied to a copy; the original and its nested parts are untouched. */
export function editRecord(record: MechRecord, change: (draft: MechRecord) => void): MechRecord {
  const draft = structuredClone(record);
  change(draft);
  return draft;
}
