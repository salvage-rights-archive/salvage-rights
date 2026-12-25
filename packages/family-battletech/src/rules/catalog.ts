// The equipment catalog: lookup, availability by year and edition, and the weight and slots of a mounted item. The table
// itself is plain data in data/equipment/*, written in groups whose `defaults` carry what the items share; `expand`
// turns the groups into rows and `createCatalog` indexes them. Nothing here is specific to a book except the formula
// table, which holds the few items the book scales with the 'Mech.
import { RULES_LEVELS, isStarLeagueTech } from "../data/chassis";
import type { RulesLevel, Span } from "../data/chassis";
import { AMMO_GROUPS, AMMO_OTHER_GROUP, EQUIPMENT_GROUPS, GROUP_ORDER, OTHER_GROUP } from "../data/equipment/groups";
import { apocryphalIn, inGame, lendsStarLeague, lineage, onlyEditionsAllow, reachesListed, rowOffered, rulesetOf } from "../data/rulesets";
import type { GameId } from "../data/rulesets";
import type { UnitId } from "../data/units";
import { DEFAULT_UNITS } from "../data/units";
import { MASTER_RULES_REVISED_ONLY_ROWS, ROW_CHANGES_BY_EDITION } from "../data/equipment/master-rules";
import { PLEIADES_EQUIPMENT } from "../data/pleiades-mechworks";
import { TRANSFORMABLE_EQUIPMENT } from "../data/transformable-gear";
import { EXTENDABLE_TURRET_EQUIPMENT } from "../data/extendable-turret";
import { DARK_PHOENIX_GEAR } from "../data/dark-phoenix";
import { CLAN_2830_GEAR } from "../data/clan-2830";
import { DRAGONS_HOBBIES_GEAR } from "../data/dragons-hobbies";
import { SOLARIS7_MECH_GEAR } from "../data/solaris7-mech-gear";
import { VIDEO_GAME_GEAR } from "../data/video-game-weapons";
import { ORION_GEAR } from "../data/orion-gear";
import { FROGGIE_GEAR } from "../data/froggie-gear";
import { DAMAGE_INC_GEAR, GAUSS_BEAR_GEAR } from "../data/old-site-gear";
import { SOLARIS7_VEHICLE_GEAR } from "../data/solaris7-vehicle-gear";
import { ARCHAEOLOGY_EQUIPMENT } from "../data/archaeology-tro";
import { SHEET_ALIASES, sheetNameVariants } from "../data/equipment/names";
import { PHYSICAL_BV } from "../data/bv";
import { FORMULAS, physicalDamage, resolveFormula } from "./formulas";
import type { FactsOf, LocationCode, MechRecord, Mount, MountFacts, TechBase } from "./mech";
import { SUPERHEAVY } from "../data/chassis";
import { QUAD_LAM } from "../data/quad-lam";
import { bodyOf, superheavyOf, splitOf } from "./mech";

/** The longest range band an aerospace unit's attack reaches, as the weapons table prints it in place of hex ranges. */
export type AeroRange = "Short" | "Medium" | "Long" | "Extreme";
export type EquipmentKind = "weapon" | "ammunition" | "heat-sink" | "jump-jet" | "other";
export type { Span };
/** A conventional infantry weapon's figures as TechManual's infantry weapons table prints them. Infantry damage is per trooper and
 * range is a Base Range (the platoon's to-hit modifiers come from it), so none of it fits `heat`, `damage` or `range`. */
export interface InfantryStats {
  rating: string; // the table's Tech (Rating) letter
  size: "Small" | "Medium";
  mode: "Melee" | "Standard" | "Support";
  damageType: "B" | "E" | "M" | "P";
  flags?: string; // A anti-air, B burst-fire, F flame-based, N non-penetrating
  baseRange: number;
  damage: number; // each trooper
  inferno?: number; // damage each with Inferno ammunition, where the table prints a second line
  ammoKg?: number; // one clip
  shots: string; // as printed: "6", "15/5" (shots and bursts), "1-D" (single-use), "NA"
  crew: string; // the Crew Value as printed: "1", "2", "1E"
  clip?: number | "cells" | "single-use"; // the table's second cost: C-bills per clip, or its asterisks
}
export interface EquipmentRow {
  id: string;
  name: string;
  aliases: string[];
  kind: EquipmentKind;
  techBase: TechBase;
  tons: number | string; // a string names a formula
  slots: number | string;
  availability: Span[];
  /** The year the item's prototype appears, before its production year (`availability[0].from`): the Universal Technology Advancement Table's
   * Prototype column (IO:AE printed pp.29-44), or the P-marked date of the table the row cites. Between the two the item needs Experimental
   * rules (IO:AE printed p.27), or `prototypeLevel` where the books print it at a lower level. Absent: only one date is printed. */
  prototypeYear?: number;
  prototypeLevel?: RulesLevel;
  locations?: LocationCode[]; // where the book says the item may be placed (the biped rule); absent means anywhere
  locationsQuad?: LocationCode[]; // the quad rule, where the book's rule differs from the biped one; [] means not allowed
  splittable?: boolean; // true only where the book lets the item span adjacent locations
  needs?: string; // what the item must be paired with, in the same location: "launcher", "machine-gun"
  /** What a humanoid arm that carries the item gives up (TechManual printed pp.241-248): the hand actuator, or the lower arm and hand actuators. */
  armRemoves?: "hand" | "lower-arm";
  /** True for an item the books count as a heavy energy weapon though it is not in the Energy group: the spot welder, for the power amplifiers of an internal combustion or fuel cell engine (TechManual printed pp.247-248). */
  heavyEnergy?: true;
  /** True when `availability` is not a year the book prints for this tech base (a dash in the book's table, or one date
   * printed for both tech bases). The availability check reports such rows as notes, not errors. `false` on a row whose group says
   * `true` where another book does print its year (the Universal Technology Advancement Table prints the Clan TAG's). */
  yearsInferred?: boolean;
  /** True when `tons` is not printed in any book and was worked out from the published designs that carry the item (the Light Blazer). */
  tonsInferred?: true;
  /** True when the item's Battle Value (data/bv.ts) is not printed in any book and was worked out from the published designs that carry it. */
  bvInferred?: true;
  /** True when the item's price (data/cost.ts) is not printed in any book and matches only Mordel (the heavy plasma rifle). */
  costInferred?: true;
  /** The games that offer the item (data/rulesets.ts); absent means Classic only. */
  games?: GameId[];
  /** A row no current book prints: only a record of a named edition may have it. Hidden wherever the record's edition is not named, never matched by an import name,
   * and an availability error on a record of any other edition (see `rowOffered`). Absent: every edition the game and its list allow. */
  onlyEditions?: string[];
  /** A printed price or rule the tool does not compute, in our words (the Arrow IV Miser reload price and salvage rule); shown beside the row, never read by a check. */
  printedNote?: string;
  /** Ammunition only: the rounds that miss can be reused after the fight. `share` is the part of the missed rounds that comes back (0 to 1) and `costPerTon` the C-bills a ton of them costs to make
   * ready again (BattleTechnology issue 21, p. 47, the Arrow IV Miser: 80% at 200 C-bills a ton). Absent: a missed round is spent. */
  missSalvage?: { share: number; costPerTon: number };
  /** Ammunition only: the C-bills a ton costs to reload, where the page prints a price of its own apart from any edition's cost table (the Arrow IV Miser, 18,000). */
  reloadCostPerTon?: number;
  /** A weapon's hits do less to the ground than the rules give its kind: `fires: false` starts no fires and `rubble: false` makes no rubble (the Arrow IV Miser). Absent: the rules' own for its kind. */
  hitEffects?: { fires?: false; rubble?: false };
  /** The page that gives the item's rules level, where it is not `cite` (a game's overlay sets it), and whether that level is our
   * inference rather than printed. */
  levelCite?: { book: string; page: number };
  levelInferred?: true;
  /** Set on the row an edition that gives levels by list sees: `rulesLevel` is then the level of the list that offers it (Unlimited where none does), not the table level of the book the row comes from. */
  levelListed?: true;
  /** The 'Mech carries exactly this many of the item, each one a separate mount of `slots` slots, placed anywhere or, where
   * `locations` names exactly that many, one in each. `perMechQuad` is the count on a quad where it differs (talons: a slot pair on each of four legs). */
  perMech?: number;
  perMechQuad?: number;
  /** True where `tons` (and the price) is for each hex the item covers, not for the whole item: a landing deck (TO:AUE p. 219, "500xHX"). Buildings only. */
  perHex?: true;
  /** The fixed-count mounts are parts of one item: its weight (a number or a formula) is the whole item's, shared equally between the
   * mounts, and it is priced once. Absent: each mount is a whole item (an actuator enhancement on each leg). */
  splitWeight?: true;
  /** The bodies on which every mount of the item must face the rear: a four-legged 'Mech, and the cockpits named (chassis cockpit ids). */
  rearOnlyOn?: { quad?: true; cockpits?: string[] };
  /** The unit types that may mount the item (data/units.ts); absent means a BattleMech and an IndustrialMech. */
  units?: UnitId[];
  /** What differs for another unit type where the book prints a separate column (weight, slots, heat, damage, range). */
  by?: Partial<Record<UnitId, Partial<Pick<EquipmentRow, "tons" | "slots" | "heat" | "damage" | "range">> & { note?: string; rangeClass?: AeroRange }>>;
  /** Items sold by the size the player chooses (a jump pack's tons, a booster's Jumping MP): the unit, range and step; the choice is `Mount.amount`. */
  amount?: { unit: string; min: number; max?: number; step: number };
  /** Years from which the item is Advanced and from which Standard, where the table prints era-dependent dates. Not filtered on yet. */
  advancedFrom?: number;
  standardFrom?: number;
  /** Ammunition only, for the families that come in two bin sizes: the shots one bin carries (what Mordel prints). */
  shots?: number;
  /** Heat the sheet prints as a roll ("2D6") where the book gives one; `heat` then holds the figure the Battle Value heat count uses. */
  heatRoll?: string;
  /** Play statistics, as the book prints them for one weapon. `heat` is per firing (per shot for the rotary and ultra
   * autocannons); `damage` is the text the record sheet shows ("5", "1/Msl", "25/20/10", "Special"); `type` is the
   * weapons table's Type column; `range` is minimum, short, medium and long in hexes (minimum 0 where the table prints a
   * dash). */
  heat?: number;
  damage?: string;
  type?: string;
  range?: [min: number, short: number, medium: number, long: number];
  /** Artillery whose book prints its longest range in mapsheets (Master Rules, Revised pp. 122-123: "20 Maps"), a whole number above zero. The row has no range bands; the sheet prints
   * this where they would be. Only the rows of an edition that prints it carry it, so no other edition's sheet changes. */
  mapsheets?: number;
  /** Battle armor missile launchers and Narc only: the kilograms one shot of ammunition weighs (TechManual printed pp.347-348, Weight Per Shot). A suit carries the shots it is given, one slot for each four. */
  ammoKgPerShot?: number;
  /** Ammunition only: the shots one ton carries (the Ammo per Ton column of the weapons table). */
  shotsPerTon?: number;
  /** Special munitions only: the launcher families the munition fits. A ton of it carries the shots a ton of that launcher's standard
   * ammunition does (Total Warfare p. 140: all of the slot's shots go to the special munition, except the half-count ones, which are
   * autocannon rounds), so it has no `shotsPerTon` of its own; see `ammoLines`. */
  feeds?: ("lrm" | "srm" | "mml" | "atm" | "ac" | "elrm" | "mg")[];
  /** Special munitions only: the share of the launcher's standard shots a ton carries, where the alternative munitions tables of TO:AUE (pp. 226-229) print an Ammo (per Ton) multiplier of x0.5. Absent: x1. */
  shotsFactor?: number;
  /** A multi-mode launcher (MML) only: what each mode fires, as its own line under the weapon on the record sheet. `range` is as above. */
  modes?: { name: string; damage: string; range: [min: number, short: number, medium: number, long: number] }[];
  /** The weapon bay class an aerospace unit groups the item under, where the books name one (TechManual's Aerospace Weapon Classes, printed p.352; capital laser, PPC, autocannon and Gauss as AeroTech 2 p.101 and AeroTech 2 Revised p.75 print them). Absent: no book read names a class. An older edition that prints a different class holds it in data/aero-weapons.ts. */
  bayClass?: string;
  /** A capital weapon only: the tons of ammunition one shot uses (AeroTech 2 p.101, AeroTech 2 Revised p.75: the Tons Per Shot column, equal in both). */
  tonsPerShot?: number;
  /** The page the play figures came from, when it is not `cite`. */
  playCite?: { book: string; page: number };
  /** Conventional infantry weapons only: the per-trooper figures (see InfantryStats). */
  infantry?: InfantryStats;
  /** A one-shot missile launcher (data/equipment/one-shot.ts): `of` is the launcher it is the one-shot form of, and `improved` marks the improved
   * one-shot kind. Its weight, price and Battle Value follow from that launcher's. */
  oneShot?: { of: string; improved?: true };
  /** A non-missile direct-fire or pulse weapon: its weight counts toward a targeting computer (TechManual p. 238). */
  directFire?: true;
  /** A launcher whose missiles all hit, as a Streak's do (TW p. 138), though its name does not say Streak: the Solaris7 Multihead Rocket Launcher. */
  allHit?: true;
  /** A munition the player chooses for an item rather than mounts: the stems (ids without `-is` or `-clan`) of the items it may be chosen for, a mine
   * type for a mine dispenser, a grenade type for a vehicular grenade launcher (TO:AUE pp. 137, 175-179). The row is never offered as equipment; see rules/munitions.ts. */
  choiceFor?: string[];
  /** What differs under another edition: construction values, or play figures where the edition's play book prints them differently (the Core Rulebook's Type column). Shared values stay in the row. */
  editions?: Record<string, Partial<Pick<EquipmentRow, "tons" | "slots" | "availability" | "locations" | "locationsQuad" | "type" | "heat" | "heatRoll" | "damage" | "range" | "mapsheets" | "shotsPerTon" | "feeds" | "shotsFactor" | "pod" | "podCite">>>;
  /** False for an item an OmniMech cannot carry in a pod: it may only be fixed equipment of the base (or, for MASC and the like, part of the
   * base chassis). Absent means it may be pod-mounted. `podCite` is the page that says so. */
  pod?: false;
  podCite?: { book: string; page: number };
  /** The rules level of the book's table the item comes from; absent means standard (or Introductory, see rules/levels.ts). */
  rulesLevel?: RulesLevel;
  /** Fan-made rows only: who made the item and under what licence, for the credit the screens must show. */
  credit?: string;
  cite: { book: string; page: number };
  checked: "page" | "text";
}
/** The tripod, and the armless one of Stardate's Hedgehog (data/hedgehog.ts), which has the same three legs. */
const threeLegs = (configuration: string): boolean => configuration === "tripod" || configuration === "armless-tripod";

/** How many separate mounts the book requires of the row on a configuration, or undefined when it is not a fixed-count item. */
export function mountsRequired(row: EquipmentRow, configuration: string): number | undefined {
  if (configuration === "quad" || configuration === "quadvee" || configuration === QUAD_LAM) return row.perMechQuad ?? row.perMech;
  // A hexapod takes a quad's rule, and an item that goes once in each of a quad's four legs goes in all six (data/hexapod.ts).
  if (configuration === "hexapod") {
    const quad = row.perMechQuad ?? row.perMech;
    const legs = row.locationsQuad ?? row.locations;
    return quad === 4 && legs?.length === 4 && ["FLL", "FRL", "RLL", "RRL"].every((l) => legs.includes(l as LocationCode)) ? 6 : quad;
  }
  // An item that goes once in each leg (tracks, talons) goes in all three legs of a tripod: the same reading of IO:AE printed p.159 as locationsFor below,
  // where the center leg takes what both side legs take.
  if (threeLegs(configuration) && row.perMech === 2 && row.locations?.length === 2 && row.locations.includes("LL") && row.locations.includes("RL")) return 3;
  return row.perMech;
}
/** True when a row may be mounted on the unit type; a row with no `units` is for a BattleMech or IndustrialMech. */
export const mountableOn = (row: EquipmentRow, unit: UnitId): boolean => row.choiceFor === undefined && (row.units ?? DEFAULT_UNITS).includes(unit);
/** True unless the books say the item cannot be pod-mounted on an OmniMech (see `pod` on EquipmentRow). */
export const podMountable = (row: Pick<EquipmentRow, "pod">): boolean => row.pod !== false;

/** Where the book lets a row go on a configuration; undefined means anywhere. A quad has its own rule where it differs. A tripod
 * mounts equipment as a 'Mech of equal weight does (IO:AE printed p.159), so its center leg is allowed wherever the side legs both are. */
export function locationsFor(row: EquipmentRow, configuration: string): LocationCode[] | undefined {
  if (configuration === "quad" || configuration === "quadvee" || configuration === QUAD_LAM) return row.locationsQuad ?? row.locations;
  // A hexapod mounts as a quad does, and its middle legs take whatever the quad's legs both take (data/hexapod.ts).
  if (configuration === "hexapod") {
    const quad = row.locationsQuad ?? row.locations;
    if (quad === undefined) return undefined;
    const extra: LocationCode[] = (quad.includes("FLL") && quad.includes("FRL")) || (quad.includes("RLL") && quad.includes("RRL")) ? ["MLL", "MRL"] : [];
    return [...quad, ...extra.filter((l) => !quad.includes(l))];
  }
  const listed = row.locations;
  return threeLegs(configuration) && listed?.includes("LL") && listed.includes("RL") ? [...listed, "CL"] : listed;
}

export interface EquipmentGroup {
  defaults: Partial<EquipmentRow>;
  items: (Partial<EquipmentRow> & { id: string; name: string })[];
}

const REQUIRED = ["id", "name", "kind", "techBase", "tons", "slots", "availability", "cite", "checked"] as const;
const KINDS: string[] = ["weapon", "ammunition", "heat-sink", "jump-jet", "other"];
const TECH_BASES: string[] = ["inner-sphere", "clan"];

/** Rows from groups: each item takes its group's defaults and may override them. Throws, naming the id, on a missing
 * required field, a repeated id, an unknown kind or tech base, a `tons` or `slots` string that is not a formula, or an
 * empty or backwards availability, or on play figures that are not numbers in range. `aliases` is optional and defaults to none. */
const PUBLISHED_END = RULES_LEVELS.findIndex((level) => level.id === "licensed-noncanon");
const pastPublished = (level: RulesLevel): boolean => RULES_LEVELS.findIndex((row) => row.id === level) >= PUBLISHED_END;

export function expand(groups: EquipmentGroup[]): EquipmentRow[] {
  const rows: EquipmentRow[] = [];
  const seen = new Set<string>();
  for (const group of groups) {
    for (const item of group.items) {
      const merged: Partial<EquipmentRow> = { aliases: [], ...group.defaults, ...item };
      if (seen.has(item.id)) throw new Error(`equipment id ${item.id} is used twice`);
      seen.add(item.id);
      for (const field of REQUIRED) {
        if (merged[field] === undefined) throw new Error(`equipment ${item.id} has no ${field}`);
      }
      const row = merged as EquipmentRow;
      // A Fan-made (or Licensed non-canon, or Unlimited) row in its prototype years is at its own level, not Experimental, which is below it
      // (owner ruling of 2026-12-21; rules/levels.ts levelIn).
      if (row.prototypeYear !== undefined && row.prototypeLevel === undefined && row.rulesLevel !== undefined && pastPublished(row.rulesLevel)) row.prototypeLevel = row.rulesLevel;
      const bad = (why: string): never => {
        throw new Error(`equipment ${item.id}: ${why}`);
      };
      if (!KINDS.includes(row.kind)) bad(`unknown kind ${row.kind}`);
      if (!TECH_BASES.includes(row.techBase)) bad(`unknown tech base ${row.techBase}`);
      for (const field of ["tons", "slots"] as const) {
        const value = row[field];
        if (typeof value === "string" && !Object.hasOwn(FORMULAS, value)) bad(`${field} names the unknown formula ${value}`);
      }
      if (row.pod === false && row.podCite === undefined) bad("pod is false but no page says so");
      if (!Array.isArray(row.availability) || row.availability.length === 0) bad("availability is empty");
      if (row.availability.some((s) => s.to !== undefined && s.to < s.from)) bad("a span ends before it starts");
      if (row.prototypeYear !== undefined && !(row.prototypeYear < Math.min(...row.availability.map((s) => s.from)))) bad("the prototype year is not before the production year");
      if (row.heat !== undefined && !(Number.isFinite(row.heat) && row.heat >= 0)) bad("heat is not a number of zero or more");
      if (row.range !== undefined) {
        const r = row.range;
        const numbers = Array.isArray(r) && r.length === 4 && r.every((n) => Number.isFinite(n) && n >= 0);
        if (!numbers) bad("range is not four numbers of zero or more");
        else {
          // A 0 is a band the book prints as a dash; the bands that are printed must not decrease.
          const printed = r.slice(1).filter((n) => n > 0);
          if (printed.some((n, i) => i > 0 && n < (printed[i - 1] ?? 0))) bad("range is not short <= medium <= long");
        }
      }
      if (row.mapsheets !== undefined && !(Number.isInteger(row.mapsheets) && row.mapsheets > 0)) bad("mapsheets is not a whole number above zero");
      if (row.shotsPerTon !== undefined && !(Number.isInteger(row.shotsPerTon) && row.shotsPerTon > 0)) bad("shotsPerTon is not a whole number above zero");
      if (row.feeds !== undefined && row.shotsPerTon !== undefined) bad("a special munition takes its launcher's shots, so it has no shotsPerTon");
      if (row.missSalvage !== undefined && !(row.kind === "ammunition" && row.missSalvage.share > 0 && row.missSalvage.share <= 1 && row.missSalvage.costPerTon >= 0)) bad("missSalvage is for ammunition, with a share above 0 and at most 1 and a cost of 0 or more");
      if (row.reloadCostPerTon !== undefined && !(row.kind === "ammunition" && row.reloadCostPerTon > 0)) bad("reloadCostPerTon is for ammunition, above zero");
      rows.push(row);
    }
  }
  return rows;
}

/** Whether an item draws on a unit's power as a heavy energy weapon does, wanting power amplifiers from an engine that is not fusion or fission (and, on a unit with no heat
 * scale, heat sinks): the energy weapons, save the vehicle flamer, which fires as one in play and needs neither (TechManual p. 218), and the heavy flamer, which burns fuel as that one does (Tactical Operations: AUE p. 124). */
export const needsEnergy = (row: EquipmentRow): boolean => !/^(?:vehicle|heavy)-flamer-(?:is|clan)$/.test(row.id) && (row.heavyEnergy === true || (row.kind === "weapon" && groupOf(row).id === "energy"));

export interface Catalog {
  all(): EquipmentRow[];
  byId(id: string): EquipmentRow | undefined;
  /** The row as the edition sees it: its own values with that edition's overrides applied, then its game's overlay. */
  rowFor(id: string, editionId: string): EquipmentRow | undefined;
  /** Exact name, then alias, within the tech base; case, spacing, hyphens, slashes and periods are ignored. A row only some editions print (`onlyEditions`) matches
   * only when `editionId` is one of them; without an edition it never does. */
  match(name: string, techBase: TechBase, editionId?: string): EquipmentRow | undefined;
  /** The rows an edition offers a unit of the type (a BattleMech when no `unit` is given) in a tech base and year: those on its game's
   * list, or every row where `level` reaches the level at which the game lifts its list. */
  offered(editionId: string, want: { techBase: TechBase | "mixed"; year: number | null; unit?: UnitId; level?: RulesLevel }): EquipmentRow[];
  /** In a game without dates (data/rulesets.ts `dated`) every row is available whatever the year. */
  available(row: EquipmentRow, editionId: string, year: number | null): boolean;
  /** True when the item can be had at some time from `from` to `to`, inclusive: one of its spans overlaps the window. A year is the window [year, year]. */
  availableBetween(row: EquipmentRow, editionId: string, from: number, to: number): boolean;
  /** Weight and slots of a mounted item, with formulas and the record's edition applied. */
  factsOf: FactsOf;
}

/** A game's values that differ from the catalog: for each catalog id, only the fields whose value in that game is not the row's as
 * Classic reads it (data/equipment/gothic.ts). A test fails on any field that repeats the row. */
export type GameOverlay = Record<string, Partial<Omit<EquipmentRow, "id" | "games">>>;
export type Overlays = Partial<Record<GameId, GameOverlay>>;

/** What one edition's book changes about which unit types a catalog row is for and what it counts as there, kept in one table for the edition (data/equipment/master-rules.ts) rather than on each row:
 * unit types it adds or takes away, and `by` values for a unit type (merged over the row's own). */
export interface EditionRowChange {
  addUnits?: UnitId[];
  removeUnits?: UnitId[];
  by?: EquipmentRow["by"];
  /** The size the edition lets an item sold by size be chosen in, in place of the row's own (cargo space in tenths of a ton, Master Rules, Revised p. 127). */
  amount?: EquipmentRow["amount"];
}
/** An edition's changes, by catalog id. */
export type EditionChanges = Record<string, Record<string, EditionRowChange>>;

/** The row as one edition sees it: its own values, that edition's overrides on top, the edition's own table of unit changes, then its game's overlay. */
function seenIn(row: EquipmentRow, editionId: string, overlays: Overlays, changes: EditionChanges): EquipmentRow {
  // An older book's item this edition dropped: it is read as the source edition reads it, at Licensed non-canon, cited to the source's list (plan 1998, task 5).
  const apo = apocryphalIn(editionId).get(row.id);
  // An edition declared against another reads the overrides and the table of unit changes of its base where it has none of its own.
  const chain = lineage(apo?.from ?? editionId);
  // The edition's own row wins over its base's: an older book that prints a different figure from the one its next-newer neighbour prints says so
  // by name (the Second Edition's LRM 15 at 3 slots, its book's table, against the 1987 Manual's 2).
  const overrideAt =
    row.editions === undefined ? undefined : Object.hasOwn(row.editions, editionId) ? editionId : chain.find((id) => Object.hasOwn(row.editions ?? {}, id));
  const override = overrideAt === undefined ? undefined : row.editions?.[overrideAt];
  const overlay = overlays[rulesetOf(editionId).game];
  const ours = overlay && Object.hasOwn(overlay, row.id) ? overlay[row.id] : undefined;
  const tableAt = chain.find((id) => Object.hasOwn(changes, id));
  const table = tableAt === undefined ? undefined : changes[tableAt];
  const change = table && Object.hasOwn(table, row.id) ? table[row.id] : undefined;
  const changed: Partial<EquipmentRow> = {};
  if (change) {
    const units = [...(row.units ?? DEFAULT_UNITS), ...(change.addUnits ?? [])].filter((unit, i, all) => all.indexOf(unit) === i && !(change.removeUnits ?? []).includes(unit));
    changed.units = units;
    if (change.amount) changed.amount = change.amount;
    if (change.by) changed.by = Object.fromEntries([...new Set([...Object.keys(row.by ?? {}), ...Object.keys(change.by)])].map((unit) => [unit, { ...(row.by as Record<string, object> | undefined)?.[unit], ...(change.by as Record<string, object>)[unit] }]));
  }
  // An edition whose levels come from its lists (data/rulesets.ts) sees each row at the level of the list that offers it, and at the level its lists open at where none does.
  const ruleset = rulesetOf(editionId);
  const by = ruleset.rules?.levels === "by-list" && ruleset.equipment !== undefined ? ruleset.equipment.get(row.id) : undefined;
  const listed: Partial<EquipmentRow> = apo !== undefined
    ? { rulesLevel: "licensed-noncanon", levelCite: { book: apo.listed.book, page: apo.listed.page }, levelListed: true }
    : ruleset.rules?.levels !== "by-list" || ruleset.equipment === undefined ? {} : by ? { rulesLevel: by.level, levelCite: { book: by.book, page: by.page }, levelListed: true } : { rulesLevel: row.rulesLevel === "fan-made" ? "fan-made" : (ruleset.openAt ?? row.rulesLevel), levelListed: true }; // a Fan-made row keeps its level in every edition (ruling 13)
  return override || ours || change || apo !== undefined || ruleset.rules?.levels === "by-list" ? { ...row, ...override, ...changed, ...ours, ...listed } : row;
}

/** The weapon a round of ammunition is for, whatever its type: the row id without the munition words, so that a superheavy 'Mech's cell may hold two kinds of one weapon's
 * ammunition (IO:AE printed p.157). A heuristic over the catalog's ids; an id with none of the words is its own family. */
const MUNITION_WORDS = /-(cluster|falcon|precision|penetrator|armor-piercing|ap|caseless|tracer|flak|flechette|incendiary|inferno|homing|semi-guided|narc-capable|artemis-capable|swarm-i|swarm|thunder|standard)(?=-(is|clan)$|$)/g;
export const ammoFamily = (id: string): string => id.replace(MUNITION_WORDS, "");

/** The heat sink type key a heat sink row stands for (the chassis' `heatSinks.type`). */
export function heatSinkTypeOf(row: Pick<EquipmentRow, "id" | "techBase">): string {
  if (row.id.startsWith("compact")) return "compact";
  if (row.id.startsWith("laser")) return "laser";
  if (row.id.startsWith("double-heat-sink-prototype")) return "double-prototype";
  if (row.id.startsWith("double-heat-sink-recovered")) return "double-recovered";
  return row.id.startsWith("double") ? (row.techBase === "clan" ? "double-clan" : "double") : "single";
}

const normalize = (name: string) => name.toLowerCase().replace(/[\s\-/.]/g, "");

/**
 * Ammunition goes where its weapon goes: the construction tables print the unit columns (TechManual p. 341 on, the CV column of each; TO:AUE pp. 217-227; IO:AE pp. 211-215) on the weapon's line,
 * not on its ammunition's. An ammunition row that names no units of its own takes its weapon's (the row id less "ammo-" and the munition words); one whose weapon is not in the catalog keeps the default.
 */
export function withAmmoUnits(rows: readonly EquipmentRow[]): EquipmentRow[] {
  const ids = new Map(rows.map((r) => [r.id, r]));
  return rows.map((r) => {
    if (r.kind !== "ammunition" || r.units !== undefined || !r.id.startsWith("ammo-")) return r;
    const weapon = ids.get(r.id.slice("ammo-".length)) ?? ids.get(ammoFamily(r.id).slice("ammo-".length));
    return weapon?.units === undefined || weapon.kind === "ammunition" ? r : { ...r, units: [...weapon.units] };
  });
}

export function createCatalog(given: EquipmentRow[], overlays: Overlays = {}, changes: EditionChanges = {}): Catalog {
  const rows = withAmmoUnits(given);
  const inEdition = (row: EquipmentRow, editionId: string) => seenIn(row, editionId, overlays, changes);
  const byId = new Map(rows.map((r) => [r.id, r]));
  const names = new Map<string, EquipmentRow>();
  const aliases = new Map<string, EquipmentRow>();
  // Every row claims its name, a row only an older edition prints included, so that no two share one; `match` leaves such a row out unless the caller's edition prints it.
  for (const r of rows) {
    const key = `${r.techBase}|${normalize(r.name)}`;
    const claimed = names.get(key);
    if (claimed) throw new Error(`equipment ${claimed.id} and ${r.id} have the same name within a tech base`);
    names.set(key, r);
  }
  for (const r of rows) {
    for (const a of [...r.aliases, ...(Object.hasOwn(SHEET_ALIASES, r.id) ? (SHEET_ALIASES[r.id] ?? []) : [])]) {
      const key = `${r.techBase}|${normalize(a)}`;
      const claimed = names.get(key) ?? aliases.get(key);
      if (claimed && claimed.id !== r.id) throw new Error(`equipment ${claimed.id} and ${r.id} have the same name within a tech base`);
      aliases.set(key, r);
    }
  }

  // An item from an edition whose book prints no dates has no date limit in the edition that dropped it (our reading 1 of plan 1998).
  const undatedApocryphal = (row: EquipmentRow, editionId: string): boolean => {
    const apo = apocryphalIn(editionId).get(row.id);
    return apo !== undefined && !rulesetOf(apo.from).dated;
  };
  const availableBetween: Catalog["availableBetween"] = (row, editionId, from, to) =>
    undatedApocryphal(row, editionId) || !rulesetOf(editionId).dated || inEdition(row, editionId).availability.some((s) => s.from <= to && (s.to === undefined || s.to >= from));
  const available: Catalog["available"] = (row, editionId, year) => year === null || availableBetween(row, editionId, year, year);

  const resolve = (value: number | string, row: EquipmentRow, record: MechRecord, mount: Mount): number | undefined => {
    if (typeof value === "number") return value;
    return resolveFormula(value, row, record, catalog, mount);
  };

  const factsOf: FactsOf = (mount, record) => {
    const base = mount.equipmentId === null ? undefined : byId.get(mount.equipmentId);
    if (!base) return undefined;
    const row = inEdition(base, record.editionId);
    // Fractional accounting (Maximum Tech p. 57) counts ammunition by the whole round, a bin of any size taking one slot: the mount's `amount` is its rounds.
    if (record.levelThree?.fractional === true && row.kind === "ammunition" && row.shotsPerTon !== undefined && mount.amount !== undefined && mount.amount >= 0) {
      return { tons: Math.round((Math.floor(mount.amount) / row.shotsPerTon) * 100) / 100, slots: 1 } satisfies MountFacts;
    }
    const whole = resolve(row.tons, row, record, mount);
    const count = mountsRequired(row, record.configuration);
    const tons = whole !== undefined && row.splitWeight && count !== undefined && count > 1 ? whole / count : whole;
    const slots = resolve(row.slots, row, record, mount);
    if (tons === undefined || slots === undefined) return undefined;
    // A superheavy 'Mech's cell holds two heat sinks (four compact, one Clan double) or two rounds of one kind of ammunition (IO:AE printed p.157).
    const capacity = !superheavyOf(record) ? undefined : row.kind === "heat-sink" ? (SUPERHEAVY.heatSinksPerCell[heatSinkTypeOf(row)] ?? 1) : row.kind === "ammunition" ? SUPERHEAVY.ammoPerCell : undefined;
    const pack = capacity !== undefined && capacity > 1 ? { pack: { key: row.kind === "ammunition" ? ammoFamily(row.id) : row.id, capacity } } : {};
    // An energy weapon is what an IndustrialMech's power amplifiers are a share of (the picker's Energy weapons group).
    return needsEnergy(row) ? ({ tons, slots, energy: true, ...pack } satisfies MountFacts) : ({ tons, slots, ...pack } satisfies MountFacts);
  };

  const catalog: Catalog = {
    all: () => rows,
    byId: (id) => byId.get(id),
    rowFor: (id, editionId) => {
      const row = byId.get(id);
      return row && inEdition(row, editionId);
    },
    match: (name, techBase, editionId) => {
      for (const spelling of [name, ...sheetNameVariants(name)]) {
        const key = `${techBase}|${normalize(spelling)}`;
        const found = names.get(key) ?? aliases.get(key);
        if (found && onlyEditionsAllow(found.onlyEditions, editionId)) return found;
      }
      return undefined;
    },
    offered: (editionId, { techBase, year, unit = "mech", level }) => {
      const ruleset = rulesetOf(editionId);
      return rows
        .filter((r) => inGame(r.games, ruleset, level, r.rulesLevel) && rowOffered(r, editionId, level) && reachesListed("equipment", r.id, ruleset, level) && mountableOn(inEdition(r, editionId), unit) && (techBase === "mixed" || r.techBase === techBase || (techBase === "clan" && lendsStarLeague(ruleset) && isStarLeagueTech(r.techBase, r.availability))) && available(r, editionId, year))
        .map((r) => inEdition(r, editionId));
    },
    available,
    availableBetween,
    factsOf,
  };
  return catalog;
}

let loading: Promise<Catalog> | undefined;

/** The real table, loaded on first use so it is not part of a page's first load; expanded once and cached. */
export function loadCatalog(): Promise<Catalog> {
  loading ??= (async () => {
    const [weapons, ammunition, other, gothic, maximumTech, battletechnology, solaris7Weapons, heavyMetal] = await Promise.all([
      import("../data/equipment/weapons"),
      import("../data/equipment/ammunition"),
      import("../data/equipment/other"),
      import("../data/equipment/gothic"),
      import("../data/equipment/maximum-tech"),
      import("../data/equipment/battletechnology"),
      import("../data/solaris7-weapons"),
      import("../data/heavy-metal-gear"),
    ]);
    return createCatalog(expand([...weapons.WEAPONS, ...ammunition.AMMUNITION, ...MASTER_RULES_REVISED_ONLY_ROWS, ...other.OTHER, ...gothic.GOTHIC_EQUIPMENT, ...maximumTech.MAXIMUM_TECH_REVISED_ROWS, ...battletechnology.BATTLETECHNOLOGY_ROWS, ...battletechnology.BATTLETECHNOLOGY_NEW_ROWS, ...battletechnology.OTHER_MAGAZINE_ROWS, ...PLEIADES_EQUIPMENT, ...TRANSFORMABLE_EQUIPMENT, ...EXTENDABLE_TURRET_EQUIPMENT, ...SOLARIS7_VEHICLE_GEAR, ...SOLARIS7_MECH_GEAR, ...DRAGONS_HOBBIES_GEAR, ...CLAN_2830_GEAR, ...DARK_PHOENIX_GEAR, ...VIDEO_GAME_GEAR, ...FROGGIE_GEAR, ...DAMAGE_INC_GEAR, ...GAUSS_BEAR_GEAR, ...ORION_GEAR, ...solaris7Weapons.SOLARIS7_WEAPONS, ...heavyMetal.HEAVY_METAL_GEAR, ...ARCHAEOLOGY_EQUIPMENT]), { gothic: gothic.GOTHIC_OVERLAY }, ROW_CHANGES_BY_EDITION);
  })().catch((error: unknown) => {
    loading = undefined; // let a later call try again
    throw error;
  });
  return loading;
}

// ---------------------------------------------------------------------------------------------------------------
// The record sheet's inventory: what each weapon prints, and the ammunition on board.
// ---------------------------------------------------------------------------------------------------------------
export interface InventoryLine {
  qty: number;
  name: string;
  location: string;
  heat: string;
  damage: string;
  min: string;
  short: string;
  medium: string;
  long: string;
  /** Artillery that has no range bands: its longest range in mapsheets, printed where the bands would be (`mapsheetsText`). The four band figures are "" then. */
  mapsheets?: number;
  /** True for a line under the weapon above it: one mode of a multi-mode launcher, which has only a name, damage and ranges. */
  sub?: true;
}

const DASH = "—";

/** The longest range of artillery as the sheet prints it, in the place of the range bands. */
export const mapsheetsText = (mapsheets: number): string => `Max ${String(mapsheets)} ${mapsheets === 1 ? "mapsheet" : "mapsheets"}`;
const BIPED_ORDER: LocationCode[] = ["HD", "CT", "LT", "RT", "LA", "RA", "LM", "RM", "CM", "LL", "RL", "CL"];
const QUAD_ORDER: LocationCode[] = ["HD", "CT", "LT", "RT", "FLL", "FRL", "MLL", "MRL", "RLL", "RRL"];

/** Position of a location in record-sheet order for the record's configuration; codes outside it sort after the rest. */
function locationRank(record: MechRecord, location: LocationCode | null): number {
  const order = bodyOf(record.configuration) === "quad" || record.configuration === "hexapod" ? QUAD_ORDER : BIPED_ORDER;
  if (location === null) return order.length + 1;
  const at = order.indexOf(location);
  return at === -1 ? order.length : at;
}

/** One line per distinct weapon per location (`qty` the number mounted there), by location in record-sheet order and then
 * by name; unplaced mounts come last with location "—". Mounts of other kinds appear only when their row has a range
 * or a damage. A figure the row lacks, and every figure of an unmatched mount, prints as an em dash; a range band of 0
 * (the book's dash) also prints as one. */
export function inventoryLines(record: MechRecord, catalog: Catalog, heatOf?: (mount: MechRecord["mounts"][number], printed: string) => string): InventoryLine[] {
  const groups = new Map<string, { qty: number; name: string; location: LocationCode | null; second?: LocationCode; rear: boolean; row: EquipmentRow | undefined; heat: string }>();
  for (const mount of record.mounts) {
    if (mount.part) continue;
    const row = mount.equipmentId === null ? undefined : catalog.rowFor(mount.equipmentId, record.editionId);
    if (mount.equipmentId !== null && !row) continue;
    if (row && row.kind !== "weapon" && row.range === undefined && row.damage === undefined) continue;
    // A rear-firing weapon is its own line, in its location written "LT(R)". A split weapon is written with both locations, the one
    // nearer the center torso first ("CT/LT", "LT/LA"), as the published sheets print it.
    const rear = mount.rear === true;
    const split = splitOf(mount)?.location;
    const pair = split === undefined || split === mount.location ? undefined : [mount.location, split].sort((a, b) => locationRank(record, a) - locationRank(record, b));
    const [location, second] = pair ? [pair[0] ?? null, pair[1] ?? undefined] : [mount.location, undefined];
    // A physical weapon that makes no heat (a hatchet, a sword) prints a dash, as the published sheets do; a gun's 0 stays 0.
    const physical = row !== undefined && Object.hasOwn(PHYSICAL_BV.rows, row.id);
    const printed = row?.heatRoll !== undefined ? row.heatRoll : row?.heat === undefined || (physical && row.heat === 0) ? DASH : String(row.heat);
    // `heatOf` is the sheet's own change to one weapon's figure; weapons whose figures then differ are lines of their own.
    const heat = heatOf?.(mount, printed) ?? printed;
    const key = `${location ?? "-"}${second ? `/${second}` : ""}${rear ? "(R)" : ""}|${mount.equipmentId ?? `?${mount.name}`}|${heat}`;
    const group = groups.get(key);
    if (group) group.qty += 1;
    else groups.set(key, { qty: 1, name: row?.name ?? mount.name, location, ...(second ? { second } : {}), rear, row, heat });
  }
  return [...groups.values()]
    .sort((a, b) => locationRank(record, a.location) - locationRank(record, b.location) || Number(a.rear) - Number(b.rear) || a.name.localeCompare(b.name))
    .flatMap(({ qty, name, location: inner, second, rear, row, heat }): InventoryLine[] => {
      const where = inner !== null && second ? `${inner}/${second}` : inner;
      const location = where !== null && rear ? `${where}(R)` : where;
      const bands = (range: EquipmentRow["range"]) => ({
        min: range === undefined || range[0] === 0 ? DASH : String(range[0]),
        short: range === undefined || range[1] === 0 ? DASH : String(range[1]),
        medium: range === undefined || range[2] === 0 ? DASH : String(range[2]),
        long: range === undefined || range[3] === 0 ? DASH : String(range[3]),
      });
      const damageOf = (r: EquipmentRow | undefined) => {
        const physical = r && Object.hasOwn(PHYSICAL_BV.rows, r.id) ? PHYSICAL_BV.rows[r.id]?.damage : undefined;
        return physical === undefined || physical === "talons" ? (r?.damage ?? DASH) : String(typeof physical === "number" ? physical : physicalDamage(physical, record.tons));
      };
      const modes = row?.modes;
      // A multi-mode launcher prints its name and heat, then one line per mode with that mode's damage and ranges.
      const first: InventoryLine = modes
        ? { qty, name, location: location ?? DASH, heat, damage: "", min: "", short: "", medium: "", long: "" }
        : row?.mapsheets !== undefined
          ? { qty, name, location: location ?? DASH, heat, damage: damageOf(row), min: "", short: "", medium: "", long: "", mapsheets: row.mapsheets }
          : { qty, name, location: location ?? DASH, heat, damage: damageOf(row), ...bands(row?.range) };
      return [first, ...(modes ?? []).map((m): InventoryLine => ({ qty: 0, name: m.name, location: "", heat: "", damage: m.damage, ...bands(m.range), sub: true }))];
    });
}

export interface AmmoLine {
  name: string;
  shots: number | null;
  /** A special munition that more than one launcher on the unit could fire, with the shots the bin carries for each; `shots` is null then. */
  choices?: { launcher: string; shots: number }[];
  /** A special munition's short name for the sheet: "Artemis-capable", "ER", "Inferno". */
  short?: string;
}

/** A special munition's name in the sheet's short form: without "Ammo" and the launcher family word. */
const shortMunition = (name: string) => name.replace(/ Ammo$/, "").replace(/ (Missile|LRM|SRM|ATM|Autocannon|Machine Gun)$/, "").replace("-Capable", "-capable");

/** One entry per distinct ammunition item, shots summed over its bins: a row's `shotsPerTon` times the bin's tons, or its
 * own `shots` where that is what the row carries (a half-ton bin row holds its own count). A special munition carries the shots
 * of the standard ammunition of the launcher it feeds (Total Warfare p. 140), found among the unit's launchers: one figure when
 * every launcher it fits gives the same, `choices` when they differ, and `null` when the unit has no launcher it fits. `null`
 * too when the row has no figure. Items come in the order of their first bin. */
export function ammoLines(record: MechRecord, catalog: Catalog): AmmoLine[] {
  const totals = new Map<string, AmmoLine & { tons: number }>();
  // The standard ammunition each special munition's bins are loaded as (`Mount.loadedAs`), where every bin of it says.
  const loaded = new Map<string, Set<string | undefined>>();
  for (const mount of record.mounts) {
    const row = mount.equipmentId === null ? undefined : catalog.rowFor(mount.equipmentId, record.editionId);
    if (row?.kind !== "ammunition") continue;
    const tons = typeof row.tons === "number" ? row.tons : 1;
    const perBin = row.shots ?? (row.shotsPerTon === undefined ? undefined : row.shotsPerTon * tons);
    const entry = totals.get(row.id) ?? { name: row.name, shots: null, tons: 0 };
    entry.tons += tons;
    if (perBin !== undefined) entry.shots = (entry.shots ?? 0) + perBin;
    totals.set(row.id, entry);
    loaded.set(row.id, (loaded.get(row.id) ?? new Set()).add(mount.loadedAs));
  }
  return [...totals.entries()].map(([id, { tons, ...line }]): AmmoLine => {
    const seen = catalog.rowFor(id, record.editionId);
    const feeds = seen?.feeds;
    if (!feeds) return line;
    const as = [...(loaded.get(id) ?? [])];
    const standard = as.length === 1 && as[0] !== undefined ? catalog.rowFor(as[0], record.editionId) : undefined;
    if (standard?.shotsPerTon !== undefined) return { ...line, shots: shotsOf(standard.shotsPerTon, tons, seen?.shotsFactor ?? 1, feeds), short: shortMunition(line.name) };
    const choices = launcherShots(record, catalog, feeds).map((c) => ({ launcher: c.launcher, shots: shotsOf(c.perTon, tons, seen?.shotsFactor ?? 1, feeds) }));
    const distinct = new Set(choices.map((c) => c.shots));
    if (distinct.size === 0) return line;
    return { ...line, shots: distinct.size === 1 ? (choices[0]?.shots ?? null) : null, choices, short: shortMunition(line.name) };
  });
}

/** The shots a bin of a special munition carries: the launcher's standard shots a ton, times the munition's factor, times the tons. A round for a standard autocannon (Master Rules,
 * Revised p. 133: armor-piercing and precision carry half "rounded down") counts whole shots a ton; the missile rounds keep the figure as it was. */
const shotsOf = (perTon: number, tons: number, factor: number, feeds: readonly string[]): number => (feeds.includes("ac") ? Math.floor(perTon * factor) * tons : perTon * tons * factor);

type Feed = NonNullable<EquipmentRow["feeds"]>[number];
/** A launcher a special munition can feed: the family its `feeds` names, the stem of its standard ammunition rows (`ammo-<stem>-<size>-<side>`)
 * and its size. The iATM fires the ATM's ER and HE rounds (IO:AE p. 59) and has standard ammunition of its own. */
export function launcherFamily(id: string): { feed: Feed; stem: string; size: string; side: string } | undefined {
  // The standard machine gun has no size, and its rounds are sold as a bin of so many shots (the armor-piercing round of Solaris7 is for it alone).
  const gun = /^machine-gun-(is|clan)$/.exec(id);
  if (gun) return { feed: "mg", stem: "machine-gun", size: "", side: gun[1] ?? "" };
  const match = /^(lrm|srm|mml|atm|ac|improved-atm|extended-lrm|compact-lrm)-(\d+)-(is|clan)$/.exec(id);
  if (!match) return undefined;
  const stem = match[1] ?? "";
  return { feed: (stem === "improved-atm" ? "atm" : stem === "extended-lrm" ? "elrm" : stem === "compact-lrm" ? "lrm" : stem) as Feed, stem, size: match[2] ?? "", side: match[3] ?? "" };
}

/** The standard ammunition of each launcher on the unit that a special munition of these families fits: the launcher's name and its
 * shots per ton. A multi-mode launcher gives one entry for each mode. */
function launcherShots(record: MechRecord, catalog: Catalog, feeds: NonNullable<EquipmentRow["feeds"]>): { launcher: string; perTon: number }[] {
  const found = new Map<string, { launcher: string; perTon: number }>();
  for (const mount of record.mounts) {
    const parts = launcherFamily(mount.equipmentId ?? "");
    if (!parts || !feeds.includes(parts.feed)) continue;
    const { feed: family, stem, size, side } = parts;
    for (const mode of family === "mml" ? ["lrm", "srm"] : [family]) {
      const ammoId = family === "mml" ? `ammo-mml-${size}-${mode}-${side}` : size === "" ? `ammo-${stem}-${side}` : `ammo-${stem}-${size}-${side}`;
      const bin = catalog.rowFor(ammoId, record.editionId);
      const perTon = bin?.shotsPerTon ?? (bin?.tons === 1 ? bin.shots : undefined);
      // A standard autocannon is named as the sheet names it in its inventory, `Autocannon/10`; an iATM by its own name.
      const launcher = family === "mml" ? `MML ${size} ${mode.toUpperCase()}` : family === "ac" || stem !== family ? (catalog.byId(mount.equipmentId ?? "")?.name ?? `${stem} ${size}`) : `${family.toUpperCase()} ${size}`;
      if (perTon !== undefined) found.set(ammoId, { launcher, perTon });
    }
  }
  return [...found.values()];
}

/** What each ammunition slot of the critical table prints, by mount id: `Ammo (LRM 10) 12`, the shots of one slot (a bin's shots over
 * the slots it takes), as the published sheets have it. A special munition names the launcher it feeds, `Ammo (LRM 15 Artemis-capable) 8`,
 * when the unit has just one that fits; with none or several it prints its own name and no shots. */
export function ammoSlotLabels(record: MechRecord, catalog: Catalog): Map<string, string> {
  const labels = new Map<string, string>();
  for (const mount of record.mounts) {
    const row = mount.equipmentId === null ? undefined : catalog.rowFor(mount.equipmentId, record.editionId);
    if (row?.kind !== "ammunition") continue;
    const slots = Math.max(1, catalog.factsOf(mount, record)?.slots ?? mount.slots ?? 1);
    const tons = typeof row.tons === "number" ? row.tons : 1;
    const launchers = row.feeds ? launcherShots(record, catalog, row.feeds) : [];
    const only = launchers.length === 1 ? launchers[0] : undefined;
    const shots = only ? shotsOf(only.perTon, tons, row.shotsFactor ?? 1, row.feeds ?? []) : (row.shots ?? (row.shotsPerTon === undefined ? undefined : row.shotsPerTon * tons));
    const inner = only ? `${only.launcher} ${shortMunition(row.name)}` : row.name.replace(/ Ammo\b/, "");
    const known = shots !== undefined && (!row.feeds || only !== undefined);
    labels.set(mount.id, known ? `Ammo (${inner}) ${String(Math.round((shots / slots) * 100) / 100)}` : `Ammo (${inner})`);
  }
  return labels;
}


// ---------------------------------------------------------------------------------------------------------------
// Groups for the equipment picker: derived from each row's id by the patterns in data/equipment/groups.ts
// ---------------------------------------------------------------------------------------------------------------
export interface GroupKey {
  id: string;
  label: string;
}
/** The group a row belongs to: ammunition by the weapon family it feeds, everything else by the first pattern its id stem matches. */
export function groupOf(row: Pick<EquipmentRow, "id" | "kind">): GroupKey {
  const bare = row.id.replace(/-(is|clan)$/, "");
  if (row.kind === "ammunition") return AMMO_GROUPS.find((g) => g.match.test(bare.replace(/^ammo-/, ""))) ?? AMMO_OTHER_GROUP;
  return EQUIPMENT_GROUPS.find((g) => g.match.test(bare)) ?? OTHER_GROUP;
}
/** Where a group sits in the list; a group not named in the order goes last. */
export const groupRank = (id: string): number => {
  const at = GROUP_ORDER.indexOf(id);
  return at === -1 ? GROUP_ORDER.length : at;
};
