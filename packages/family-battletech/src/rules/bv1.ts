// Battle Value 1 of a 'Mech record: the system of BattleTech Master Rules, Revised Edition (FanPro 35000), printed pp. 152-159, with its tables
// in data/bv1.ts. It shares nothing with Battle Value 2 (rules/bv.ts) but the record it reads, the result's shape and the neutral helpers of
// rules/walk.ts. Nothing here throws: an item the tables print no figure for is left out of the total and listed in `unvalued`, and
// `complete` says so. Where the book's text is ambiguous the reading taken is noted at the line as "our reading of p. N".
import { COIL_IDS, coilMultiple } from "../data/video-game-weapons";
import { narrowHullOf } from "../data/narrow-hull";
import {
  ARTEMIS,
  ARTEMIS_AMMO,
  isArtemisAmmo,
  BV1_LEVEL_THREE,
  BV1_LEVEL_THREE_ROWS,
  BV1_PAGES,
  C3,
  CASE_STEMS,
  DEFENSIVE,
  DEFENSIVE_AMMO_STEMS,
  DEFENSIVE_MOVEMENT_FACTOR,
  DEFENSIVE_STEMS,
  artemisFactorOf,
  ENHANCED_MOVEMENT,
  GAUSS,
  HEAT_MULTIPLIER,
  INERT_AMMO,
  MOVEMENT_HEAT,
  NO_BV_OF_THEIR_OWN,
  PHYSICAL,
  REAR_FACTOR,
  SKILL_MULTIPLIER,
  SPEED_FACTOR,
  STEALTH,
  TAG_ARROW,
  TARGET_MOVEMENT,
  TARGETING_COMPUTER,
  bv1AmmoEntry,
  bv1Book,
  bv1Entry,
  bv1LevelThreeBook,
  launcherOfOneShot,
} from "../data/bv1";
import { atLevelThree as atLevelThreeOf, rulesetOf } from "../data/rulesets";
import type { RulesLevel } from "../data/chassis";
import type { BvResult, PilotSkills, Unvalued, WeaponLine } from "./bv";
import type { Catalog, EquipmentRow } from "./catalog";
import { armorsCockpit } from "./formulas";
import { armoredParts, armorTypeAt, armorTypesUsed, totalHeatSinks, walkMP } from "./mech";
import type { LocationCode, MechRecord } from "./mech";
import { equipmentItems, heatSinkCapacity, jumpMP as jumpJets, mascOf, own, roundHalfUp, stemOf, structureTotal, tidy, tsmOf } from "./walk";
import type { Item } from "./walk";

/** Target Movement Modifier of a unit that moved this many hexes (the Attack Modifiers Table, p. 33). */
export function movementModifier(hexes: number): number {
  return TARGET_MOVEMENT.bands.find((band) => hexes <= band.upTo)?.modifier ?? 0;
}

/** Speed Factor of a Running MP + Jumping MP total: the table to 25, the book's formula beyond it (p. 153). */
export function speedFactor1(total: number): number {
  const { table, offset, divisor, exponent, decimals } = SPEED_FACTOR;
  if (total < table.length) return table[Math.max(0, total)] ?? 1;
  const scale = 10 ** decimals;
  return Math.round(((total - offset) / divisor + 1) ** exponent * scale) / scale;
}

/** BV Skill Multiplier (p. 158); a skill outside the table's 0 to 7 is held to its edge, our reading of a table that prints no more. */
export function skillMultiplier1(pilot: PilotSkills): number {
  const clamp = (n: number) => Math.min(7, Math.max(0, Math.round(n)));
  return SKILL_MULTIPLIER.rows[clamp(pilot.gunnery)]?.[clamp(pilot.piloting)] ?? 1;
}

/** The ammunition BV a ton of the weapon a round feeds, when the unit's weapons of the families it feeds (`weaponIds`) all give one figure; else the reason which weapon it feeds is not on the record. */
function fedFigure(feeds: readonly string[], weaponIds: readonly string[], unit: string, page: number, noun = "weapon", editionId?: string): number | string {
  const { book } = bv1Book(editionId);
  const figures = new Set<number>();
  for (const id of weaponIds) {
    const family = /^([a-z]+(?:-[a-z]+)*)-\d+-(is|clan)$/.exec(id)?.[1];
    const figure = family !== undefined && feeds.includes(family) ? bv1Entry(id, editionId)?.ammoBv : undefined;
    if (figure !== undefined) figures.add(figure);
  }
  if (figures.size === 0) return `no ${noun} on this ${unit} for it to feed that the tables of ${book} give an ammunition figure for (p. ${String(page)})`;
  if (figures.size > 1) return `the ${noun}s it could feed have different ammunition figures a ton (${[...figures].sort((a, b) => a - b).join(", ")}), so which one the bin feeds is not on the record (p. ${String(page)})`;
  return [...figures][0] ?? 0;
}

/** Artemis-capable ammunition is worth the per-ton figure of the launcher it feeds (p. 131, note B): the standard launchers of its families on the unit (`launcherIds`). When they differ, or
 * there is none, which launcher the bin feeds is not known, and the answer is the reason it stays unvalued. Both the 'Mech and the vehicle calculation read it. */
export function artemisAmmoBv(feeds: readonly string[], launcherIds: readonly string[], unit = "'Mech", editionId?: string): number | string {
  return fedFigure(feeds, launcherIds, unit, bv1Book(editionId).page(ARTEMIS_AMMO.page) ?? ARTEMIS_AMMO.page, "launcher", editionId);
}

/** Whether Maximum Tech, Revised's Level Three rules apply to a unit of its edition at its level: the edition has the book, and the unit is at the level its list gives, or above. Level Two keeps the Master Rules book's own figures, and so does a Level
 * Three unit lowered to it (every item it holds stays, and the level check names each one): every Level Three rule below, those of special ammunition too, is applied by this one test. */
export function atLevelThree(record: { editionId: string; rulesLevel?: RulesLevel }): boolean {
  return atLevelThreeOf(rulesetOf(record.editionId), record.rulesLevel);
}

/** The note beside a Level Three figure that a Level Three rule changes: what the unit comes to at Level Two, which is what Maximum Tech's unit tables print for a unit already published (p. 6: the tables list "the battle values of all previously
 * published 'Mechs and vehicles", and the worked examples show them reached by the Level Two method), and the pages of the rules that move this figure. Our words. */
export function levelThreeNote(levelTwo: number, pages: Iterable<number>, book: string = BV1_LEVEL_THREE.book): string {
  const listed = [...new Set(pages)].sort((a, b) => a - b);
  const where = listed.length === 0 ? "" : `; the rules that change this figure are on ${listed.length === 1 ? "p." : "pp."} ${listed.join(", ")}`;
  return `At Level Two this unit is ${levelTwo.toLocaleString("en-US")}. The book's unit tables leave Level Three adjustments out, so the figure printed for a published unit is the Level Two one (${book}, p. ${String(BV1_LEVEL_THREE.pages.levels)}${where}).`;
}

/** The Jumping MP a jump pack gives (Maximum Tech p. 81): its weight over the weight of a jet for the 'Mech's class, never more than the Walking MP. Zero below Level Three, where the item has no rule. Shown on the sheet; the Battle Value adds it x 5 to the final figure (p. 92), not as jets. */
export function jumpPackMP(record: MechRecord, catalog: Catalog): number {
  if (!atLevelThree(record)) return 0;
  const walk = walkMP(record) ?? 0;
  return equipmentItems(record, catalog).items.filter((i) => stemOf(i.row.id) === BV1_LEVEL_THREE.jumpPack.stem).reduce((sum, pack) => {
    const perJet = BV1_LEVEL_THREE.jumpPack.tonsPerJet.find((band) => record.tons <= band.upTo)?.tons ?? 2;
    return sum + Math.min(Math.floor((pack.tons ?? 0) / perJet + 1e-9), walk);
  }, 0);
}

/** The ammunition BV a ton of a special round at Level Three (Maximum Tech p. 91): the round's multiplier on the figure of the weapon it feeds (`weaponIds` are the unit's weapons; `hasTag` whether the unit carries a
 * TAG, which the Semi-Guided round's x 6 needs), the LB-X cluster round at 0.75 of its weapon's, the Narc pods at their flat figure. Undefined for a round the table does not name, which the base tables value as before;
 * a string for a round whose weapon the unit does not settle (the reason it is left unvalued). */
export function specialAmmoBv(row: Pick<EquipmentRow, "id">, weaponIds: readonly string[], hasTag: boolean, unit = "'Mech", editionId?: string): number | string | undefined {
  const rules = BV1_LEVEL_THREE.ammo;
  const stem = stemOf(row.id).replace(/-half$/, "");
  if (Object.hasOwn(rules.narcPods, stem)) return rules.narcPods[stem];
  if (/^ammo-lb-\d+-x-cluster$/.test(stem)) {
    const figure = bv1AmmoEntry(row.id, editionId)?.ammoBv;
    return figure === undefined ? undefined : figure * rules.lbxCluster;
  }
  const round = rules.rounds.find((r) => r.stem === stem);
  if (round === undefined) return undefined;
  const figure = fedFigure(round.feeds, weaponIds, unit, rules.page, "weapon", editionId);
  return typeof figure === "number" ? figure * (round.tag === true && !hasTag ? 1 : round.factor) : figure;
}

const heatMultiplier = (id: string): number => {
  for (const rule of [HEAT_MULTIPLIER.ultra, HEAT_MULTIPLIER.streak, HEAT_MULTIPLIER.rotary]) if (rule.pattern.test(id)) return rule.factor;
  return 1;
};

/** Where damage goes on from an arm (the Damage Transfer Diagram): CASE in the torso next inward covers the arm (p. 153). */
const INWARD: Partial<Record<LocationCode, LocationCode>> = { LA: "LT", RA: "RT" };
const ARMS: LocationCode[] = ["LA", "RA"];
const TORSOS: LocationCode[] = ["LT", "RT"];
const BODY: LocationCode[] = ["CT", "HD"];

/** One weapon the offensive rating counts by arc, and the arithmetic done on it. */
interface W {
  item: Item;
  /** The table's figure, and what it is after Artemis IV. */
  table: number;
  bv: number;
  heat: number;
  rear: boolean;
  notes: string[];
}

/** `assumeTag`: work the figure as if a TAG-equipped unit were on the unit's side, which is what a Semi-Guided round's x 6 needs (p. 91); the figure shown beside the plain one. */
export function battleValue1(record: MechRecord, catalog: Catalog, pilot: PilotSkills = { gunnery: 4, piloting: 5 }, options: { assumeTag?: boolean; levelTwo?: boolean } = {}): BvResult {
  const unvalued: Unvalued[] = [];
  const zeroByRule: Unvalued[] = [];
  const additions: { label: string; points: number }[] = [];
  const { chassis } = record;
  // The edition's own book for every cite the figure carries, and no figure for an item its book dropped (plan 1998, task 10).
  const book = bv1Book(record.editionId);
  const page = (basePage: number, key?: string) => book.page(basePage, key) ?? basePage;
  const WHY_NONE = `the tables of ${book.book} (pp. ${String(page(BV1_PAGES.tables))}-${String(page(158))}) print no BV1 figure for it`;
  const { items, unknown } = equipmentItems(record, catalog);
  for (const mount of unknown) unvalued.push({ mountId: mount.id, name: mount.name, why: "not in our equipment table" });
  const has = (ids: string[]) => items.some((i) => ids.includes(i.row.id));
  /** Tons in a bin; a bin whose weight is not known counts as a ton. */
  const binTons = (tons: number | undefined) => (tons !== undefined && tons > 0 ? tons : 1);
  const clan = record.techBase === "clan";
  const stealth = chassis.armorType === "stealth";
  const levelThree = atLevelThree(record);
  // The Level Three book as this edition names it (Maximum Tech, 1999 under the 1998 edition), so no note names the Revised companion.
  const threeBook = bv1LevelThreeBook(record.editionId);
  let specialAmmoUsed = false;
  /** Whether the unit carries one of the Level Three items, at a level that has its rule. */
  const hasThree = (ids: string[]) => levelThree && has(ids);

  // ---- Movement (pp. 20-21, 145, 148, 153) -------------------------------------------------------------------------------------
  const walk = walkMP(record) ?? Math.max(0, Math.floor(chassis.engine.rating / Math.max(1, record.tons)));
  const tsm = tsmOf(record, items) !== undefined;
  const mascFound = mascOf(record, items);
  // A record that names MASC as its myomer has it as surely as one that mounts it: either counts (our reading of p. 145).
  const masc = mascFound.named || mascFound.mounts.length > 0;
  const L3 = BV1_LEVEL_THREE;
  const hardened = levelThree && armorTypesUsed(record).includes("hardened"); // Maximum Tech p. 90: hardened armor anywhere takes 1 from the Running MP of the whole 'Mech
  const supercharged = hasThree(L3.superchargerIds);
  const runPenalty = hardened ? L3.hardened.runPenalty : 0; // taken from every running figure below, MASC's and the supercharger's too (p. 90: it "reduces the 'Mech's Running MP")
  const runMP = Math.ceil(walk * 1.5) - runPenalty;
  const jumpMP = jumpJets(items, record);
  // The highest Target Movement Modifier: running (MASC doubles the Walking MP; triple-strength myomer adds 1 to it first) or jumping, which adds 1.
  // A supercharger works like MASC (Maximum Tech p. 84), so it doubles the Walking MP; with MASC both give 2.5 times, rounded down (p. 84); the factor takes the greatest possible movement (p. 91).
  const superRun = supercharged ? (masc ? Math.floor(walk * 2.5) : walk * ENHANCED_MOVEMENT.mascRunFactor) : 0;
  const fastest = Math.max(runMP, masc ? walk * ENHANCED_MOVEMENT.mascRunFactor - runPenalty : 0, superRun - runPenalty, tsm ? Math.ceil((walk + ENHANCED_MOVEMENT.tsmWalkBonus) * 1.5) - runPenalty : 0);
  const targetModifier = Math.max(movementModifier(fastest), jumpMP > 0 ? movementModifier(jumpMP) + TARGET_MOVEMENT.jumpBonus : 0);
  const hidden = hasThree(L3.nullSignature.ids); // the null-signature system adds 0.5 to the factor (p. 92)
  const hull = (narrowHullOf(record.configuration)?.bvModifier ?? 0) / 10; // a fan-made Narrow Hull (data/narrow-hull.ts): 0.1 for each point it is harder to hit
  const factor = hull + (DEFENSIVE_MOVEMENT_FACTOR.factors[Math.min(targetModifier, DEFENSIVE_MOVEMENT_FACTOR.factors.length - 1)] ?? 1) + (hidden ? L3.nullSignature.factor : 0) + (levelThree && record.levelThree?.armless === true ? L3.armless.factor : 0);
  // The most heat movement can make in a turn: running, or jumping (p. 21). An extra-extralight engine runs at 6 and doubles a jump's heat, at least 6 (p. 58); improved jump jets halve a jump's heat, a point for every 2 hexes or
  // part of 2, at least 3 (p. 81), counted as standard jets are otherwise (p. 92). With both, the improved jets' figure is doubled (our reading of pp. 58 and 81, which do not say how the two meet).
  const hot = levelThree && L3.movementHeat.hotEngines.includes(chassis.engine.type);
  const jets = items.filter((i) => i.row.kind === "jump-jet");
  const allImproved = jets.length > 0 && jets.every((i) => stemOf(i.row.id) === L3.movementHeat.improvedStem);
  const jumpHeat = levelThree && allImproved ? Math.max(L3.movementHeat.improvedMinimum, Math.ceil(jumpMP / L3.movementHeat.improvedPerPoint)) : Math.max(MOVEMENT_HEAT.jumpMinimum, jumpMP * MOVEMENT_HEAT.jumpPerHex);
  const movementHeat = Math.max(hot ? L3.movementHeat.running : MOVEMENT_HEAT.running, jumpMP > 0 ? (hot ? Math.max(L3.movementHeat.jumpMinimum, jumpHeat * L3.movementHeat.jumpFactor) : jumpHeat) : 0);

  // ---- Weapons: every item the tables give a figure, by firing arc -----------------------------------------------------------------
  const isDefensive = (id: string) => DEFENSIVE_STEMS.includes(stemOf(id));
  const isPhysical = (id: string) => Object.hasOwn(PHYSICAL.rows, stemOf(id));
  const weapons: W[] = [];
  /** Every weapon's heat but an anti-missile system's (see below), the physical weapons included. */
  const heatOf: { item: Item; heat: number }[] = [];
  for (const item of items) {
    const { row, mount } = item;
    if (row.kind !== "weapon") continue;
    const noHeat = "its heat is not printed, so the heat steps cannot be worked out";
    // A COIL (fan-made) hits harder and runs hotter the faster its 'Mech runs.
    const multiple = COIL_IDS.includes(row.id) ? coilMultiple(movementModifier(fastest)) : 1;
    const heat = (row.heat ?? 0) * heatMultiplier(row.id) * multiple;
    if (row.id === L3.capacitor.id) continue; // valued with the PPC it charges, below
    // An anti-missile system's heat is not counted: the book calls it defensive equipment (p. 152) and counts the heat of the weapons a 'Mech fires (p. 153). Our reading
    // before was that it fires too; the Battle Value printed for the Grim Reaper GRM-R-PR29 in Maximum Tech, Revised (p. 99) is reached only without its 1 heat.
    if (!isDefensive(row.id)) heatOf.push({ item, heat });
    if (isDefensive(row.id) || isPhysical(row.id)) continue;
    const launcher = launcherOfOneShot(row.id);
    const entry = bv1Entry(launcher ?? row.id, record.editionId);
    const figure = launcher ? entry?.oneShotBv : entry?.bv;
    // One line for a weapon, with every reason that applies.
    if (figure === undefined) {
      unvalued.push({ mountId: mount.id, name: mount.name, why: row.heat === undefined ? `${WHY_NONE}, and ${noHeat}` : WHY_NONE });
      continue;
    }
    if (row.heat === undefined) unvalued.push({ mountId: mount.id, name: mount.name, why: noHeat });
    const value = figure * multiple;
    weapons.push({ item, table: value, bv: value, heat, rear: mount.rear === true, notes: multiple === 1 ? [] : [`a COIL at a run of ${String(fastest)}: x${String(multiple)}, heat too`] });
  }

  // Artemis IV raises the BV of the launcher it serves, not its ammunition: the launcher it is linked to, else the first standard LRM or SRM launcher in its location (a head
  // Artemis serves a center torso launcher, p. 131). Each launcher has its own.
  const served = new Set<W>();
  for (const { mount, row } of items.filter((i) => ARTEMIS.ids.includes(i.row.id) || (levelThree && L3.artemisV.ids.includes(i.row.id)))) {
    const host =
      weapons.find((w) => w.item.mount.id === mount.linkedTo) ??
      weapons.find((w) => !served.has(w) && ARTEMIS.launchers.test(w.item.row.id) && (w.item.mount.location === mount.location || (mount.location === "HD" && w.item.mount.location === "CT")));
    if (host && ARTEMIS.launchers.test(host.item.row.id) && !served.has(host)) {
      served.add(host);
      const artemisFactor = L3.artemisV.ids.includes(row.id) ? L3.artemisV.factor : artemisFactorOf(row.id); // the Artemis V is 30 percent (Maximum Tech p. 90), the Artemis IV 20
      host.bv = host.table * artemisFactor;
      host.notes.push(`${row.name}: x${String(artemisFactor)}`);
    } else unvalued.push({ mountId: mount.id, name: mount.name, why: "not linked to a launcher it can serve, so its bonus is not counted" });
  }

  // A PPC or ER PPC with a capacitor in its location is one weapon worth the pair's figure, and 5 heat more when charged (Maximum Tech p. 90).
  const pairedWith = new Set<W>();
  for (const { mount } of items.filter((i) => levelThree && i.row.id === L3.capacitor.id)) {
    const ppc = weapons.find((w) => !pairedWith.has(w) && w.item.mount.location === mount.location && Object.hasOwn(L3.capacitor.pairs, w.item.row.id));
    if (ppc !== undefined) {
      pairedWith.add(ppc);
      const figure = L3.capacitor.pairs[ppc.item.row.id] ?? ppc.table;
      ppc.table = figure;
      ppc.bv = figure;
      ppc.heat += L3.capacitor.heat;
      const heatEntry = heatOf.find((h) => h.item === ppc.item);
      if (heatEntry) heatEntry.heat += L3.capacitor.heat;
      ppc.notes.push(`with a capacitor: ${String(figure)}`);
    }
  }
  const multiTrac = hasThree(L3.multiTracIi.ids); // rear weapons count in full in the weapons and the heat (p. 91)
  // Rear-mounted weapons count half; if their total BV is higher than that of the other firing arcs (an arm's weapons among them), the rear arc is taken as the front and the
  // others as the rear (p. 153). The arc counted as the rear is the one whose weapons count half and whose heat is ignored (our reading of p. 153).
  const rearBv = weapons.filter((w) => w.rear).reduce((sum, w) => sum + w.bv, 0);
  const otherBv = weapons.filter((w) => !w.rear).reduce((sum, w) => sum + w.bv, 0);
  const swapped = !multiTrac && rearBv > otherBv;
  const asRear = (rear: boolean) => !multiTrac && (swapped ? !rear : rear);
  const effective = (w: W) => (asRear(w.rear) ? w.bv * REAR_FACTOR : w.bv);
  for (const w of weapons) {
    if (asRear(w.rear)) w.notes.push(swapped && !w.rear ? "forward arc taken as the rear, the rear weapons being worth more: half" : "rear-firing: half");
  }

  // ---- Defensive Battle Rating (pp. 152-153) -----------------------------------------------------------------------------------
  // Hardened armor counts 4 a point, not 2, in the locations that wear it, a patchwork 'Mech's too (Maximum Tech pp. 90-91).
  const armor = (Object.entries(record.armor) as [LocationCode, { front: number; rear?: number } | undefined][]).reduce((sum, [loc, a]) => sum + (a ? a.front + (a.rear ?? 0) : 0) * (levelThree && armorTypeAt(record, loc) === "hardened" ? L3.hardened.armorFactor : DEFENSIVE.armorFactor), 0);
  const structureFactor = own(DEFENSIVE.structureFactor, chassis.engine.type) ?? (levelThree ? own(L3.engineMultipliers, chassis.engine.type) : undefined);
  if (structureFactor === undefined) unvalued.push({ name: `engine type "${chassis.engine.type}"`, why: "no printed internal structure rate; counted as a standard engine's 1.5" });
  const structureKind = (levelThree ? own(L3.structure, chassis.structure) : undefined) ?? 1; // reinforced doubles the structure's BV, composite halves it (p. 92)
  const structure = structureTotal(record) * (structureFactor ?? DEFENSIVE.structureFactor.standard ?? 1.5) * structureKind;

  // Defensive equipment: anti-missile systems with their ammunition, anti-personnel pods and ECM suites (p. 152). No cap is printed on the ammunition (our reading of p. 152).
  let defensiveEquipment = 0;
  for (const { mount, row, tons } of items) {
    if (row.kind === "ammunition") {
      if (DEFENSIVE_AMMO_STEMS.includes(stemOf(row.id).replace(/-half$/, ""))) defensiveEquipment += (bv1AmmoEntry(row.id, record.editionId)?.ammoBv ?? 0) * binTons(tons);
    } else if (isDefensive(row.id)) {
      const entry = bv1Entry(row.id, record.editionId);
      if (entry) defensiveEquipment += entry.bv;
      else unvalued.push({ mountId: mount.id, name: mount.name, why: WHY_NONE });
    }
  }

  // Level Three additions to the base Defensive Battle Rating (Maximum Tech pp. 91-92): component armor 5 a slot (an armored item weighs half a ton a slot), the torso-mounted cockpit's center torso armor times 2,
  // enhanced imaging's -25, the command console's 25 and the heavy-duty gyro's 30.
  const parts = levelThree ? armoredParts(record) : {}; // the engine and cockpit the record armors (p. 62) count by the slots they protect
  const componentSlots = (!levelThree ? [] : items).filter((i) => stemOf(i.row.id) === "armored-component").reduce((sum, i) => sum + (armorsCockpit(i.mount, record) ? Math.max(1, i.mount.amount ?? 1) : Math.round((i.tons ?? 0) / 0.5)), 0) + (parts.engine?.slots ?? 0) + (parts.cockpit?.slots ?? 0);
  const ei = hasThree(L3.eiIds);
  const torso = levelThree && chassis.cockpit === "torso-mounted";
  const levelThreeDefensive =
    componentSlots * L3.componentArmorPerSlot +
    (torso ? ((record.armor.CT?.front ?? 0) + (record.armor.CT?.rear ?? 0)) * L3.cockpits.torsoArmorFactor : 0) +
    (ei ? L3.cockpits.eiDefensive : 0) +
    (hasThree(L3.commandConsoleIds) ? L3.cockpits.commandConsole : 0) +
    (levelThree && chassis.gyro === "heavy-duty" ? L3.heavyDutyGyro : 0);
  // Explosive ammunition (20 a ton) and Gauss rifles (a ton each), by where they are: a Clan 'Mech's only in the center torso, legs and head; an Inner Sphere XL 'Mech's anywhere;
  // any other Inner Sphere 'Mech's in the center torso, legs and head, in a torso with no CASE, and in an arm with no CASE in it or the torso next inward (p. 153).
  const xl = chassis.engine.type.startsWith("xl");
  const caseAt = (loc: LocationCode | undefined) => loc !== undefined && items.some((i) => i.mount.location === loc && CASE_STEMS.includes(stemOf(i.row.id)));
  const exposed = (loc: LocationCode | null): boolean => {
    if (loc === null || BODY.includes(loc) || (!TORSOS.includes(loc) && !ARMS.includes(loc))) return true; // center torso, head, legs, or not placed
    if (clan) return false;
    if (xl) return true;
    return TORSOS.includes(loc) ? !caseAt(loc) : !(caseAt(loc) || caseAt(INWARD[loc]));
  };
  let explosive = 0;
  for (const { mount, row, tons } of items) {
    const ammo = row.kind === "ammunition" && !INERT_AMMO.stems.includes(stemOf(row.id).replace(/-half$/, ""));
    const caseIiHere = levelThree && mount.location !== null && items.some((i) => i.mount.location === mount.location && L3.caseIi.ids.includes(i.row.id));
    if (ammo && caseIiHere) explosive += L3.caseIi.perTon * binTons(tons); // CASE II: 5 a ton, not 20 (Maximum Tech p. 92)
    else if (ammo && exposed(mount.location)) explosive += DEFENSIVE.explosivePerTon * binTons(tons);
    if (row.kind === "weapon" && GAUSS.stems.includes(stemOf(row.id)) && exposed(mount.location)) explosive += DEFENSIVE.explosivePerTon * DEFENSIVE.gaussTons;
  }

  // Maximum potential heat: every weapon fired and the hottest movement, the heat of the rear-firing arc ignored (p. 153).
  const pods = !levelThree ? 0 : items.filter((i) => L3.coolantPod.ids.includes(i.row.id)).length * L3.coolantPod.capacity; // each coolant pod adds 1 to the heat sink capacity (Maximum Tech p. 92)
  const sinks = (heatSinkCapacity(record) ?? totalHeatSinks(chassis.heatSinks)) + pods;
  const nullHeat = (!levelThree ? [] : items.filter((i) => L3.nullSignature.ids.includes(i.row.id))).reduce((sum, i) => sum + (i.row.heat ?? 0), 0); // the null-signature system's heat joins the maximum (p. 92)
  const weaponHeat = heatOf.reduce((sum, h) => sum + (asRear(h.item.mount.rear === true) ? 0 : h.heat), 0) + nullHeat; // a paired PPC's capacitor heat is in the weapon's own
  const maximumHeat = weaponHeat + movementHeat;
  const heatSubtraction = Math.max(0, maximumHeat - sinks) * DEFENSIVE.heatPoint;
  const before = armor + structure + record.tons + defensiveEquipment + levelThreeDefensive;
  const subtotal = Math.max(DEFENSIVE.floor, before - explosive - heatSubtraction);
  const defensiveRating = subtotal * factor;

  // ---- Offensive Battle Rating (pp. 153-154) -----------------------------------------------------------------------------------
  const lines: WeaponLine[] = weapons.map((w) => ({
    mountId: w.item.mount.id,
    name: w.item.mount.name,
    unmodifiedBv: w.table,
    modifiedBv: effective(w),
    heat: w.heat,
    counted: asRear(w.rear) ? "rear half" : "full",
    notes: w.notes,
  }));
  const weaponTotal = weapons.reduce((sum, w) => sum + effective(w), 0);
  // A targeting computer is worth a fifth of the lasers, PPCs, Gauss rifles and autocannon it links, rear ones halved, no ammunition (note E, p. 158).
  const linked = weapons.filter((w) => TARGETING_COMPUTER.linked.some((pattern) => pattern.test(w.item.row.id)));
  // Variable-range targeting adds 10 percent and enhanced imaging 5 "in the same way as a targeting computer" (Maximum Tech p. 91; the computer's own fifth is added below), so to the weapons a computer counts, not to missiles: a unit with
  // both imaging and a computer has "a total +25 percent", the 5 and the computer's 20 on those same weapons. Our reading of p. 91.
  const levelThreeWeapons = linked.reduce((sum, w) => sum + effective(w), 0) * ((hasThree(L3.variableRange.ids) ? L3.variableRange.share : 0) + (ei ? L3.cockpits.eiWeaponShare : 0));
  const targetingComputer = has(TARGETING_COMPUTER.ids) ? linked.reduce((sum, w) => sum + effective(w), 0) * TARGETING_COMPUTER.share : 0;

  let ammunition = 0;
  const hasTag = options.assumeTag === true || items.some((i) => book.tagIds.includes(i.row.id));
  for (const { mount, row, tons } of items) {
    if (row.kind !== "ammunition" || DEFENSIVE_AMMO_STEMS.includes(stemOf(row.id).replace(/-half$/, ""))) continue;
    // Special ammunition at Level Three: the table's multiplier on the weapon's round (Maximum Tech p. 91).
    const special = levelThree ? specialAmmoBv(row, weapons.map((w) => w.item.row.id), hasTag, "'Mech", record.editionId) : undefined;
    if (typeof special === "number") {
      ammunition += special * binTons(tons);
      specialAmmoUsed = true;
      continue;
    }
    if (typeof special === "string") {
      unvalued.push({ mountId: mount.id, name: mount.name, why: special });
      continue;
    }
    const entry = bv1AmmoEntry(row.id, record.editionId);
    if (entry) ammunition += entry.ammoBv * binTons(tons);
    else if (isArtemisAmmo(stemOf(row.id).replace(/-half$/, ""), levelThree)) {
      const figure = artemisAmmoBv(row.feeds ?? [], mount.loadedAs !== undefined ? [mount.loadedAs.replace(/^ammo-/, "")] : weapons.map((w) => w.item.row.id), "'Mech", record.editionId);
      if (typeof figure === "number") ammunition += figure * binTons(tons);
      else unvalued.push({ mountId: mount.id, name: mount.name, why: figure });
    } else unvalued.push({ mountId: mount.id, name: mount.name, why: WHY_NONE });
  }
  // A Semi-Guided round counts 6 only with a TAG-equipped unit on the same side (p. 91), which a record cannot know: the plain figure is used and the other is shown, as the uplink's and the C3 network's are.
  if (levelThree && !hasTag) {
    const semi = items.find((i) => i.row.kind === "ammunition" && BV1_LEVEL_THREE.ammo.rounds.some((r) => r.tag === true && r.stem === stemOf(i.row.id).replace(/-half$/, "")));
    if (semi !== undefined) {
      const withTag = battleValue1(record, catalog, pilot, { assumeTag: true }).total;
      zeroByRule.push({ mountId: semi.mount.id, name: semi.mount.name, why: `counted at 1 here; it counts ${String(BV1_LEVEL_THREE.ammo.rounds.find((r) => r.tag === true)?.factor ?? 6)} with a TAG-equipped unit on the same side, which makes this unit's Battle Value ${String(withTag)} (${threeBook} p. ${String(BV1_LEVEL_THREE.ammo.page)})` });
    }
  }

  // Other offensive equipment: the probes and the physical weapons (a hatchet or sword counts damage times its factor). Items the tables mark as having no BV of their own are noted.
  let equipment = 0;
  const perMechSaid = new Set<string>();
  for (const { mount, row } of items) {
    if (row.kind === "weapon" && !isPhysical(row.id)) continue; // a weapon is counted by arc above
    if (row.kind === "ammunition" || row.kind === "heat-sink" || row.kind === "jump-jet" || isDefensive(row.id)) continue;
    const stem = stemOf(row.id);
    const physical = own(PHYSICAL.rows, stem);
    if (physical) equipment += (Math.ceil(record.tons / physical.tonsPerPoint - 1e-9) + physical.bonus) * physical.factor;
    else if (ARTEMIS.ids.includes(row.id) || (levelThree && L3.artemisV.ids.includes(row.id)) || C3.ids.includes(row.id) || TARGETING_COMPUTER.ids.includes(row.id)) continue; // valued above and below
    else if (NO_BV_OF_THEIR_OWN.stems.includes(stem)) {
      // A myomer is mounted once for each of its slots (rules/walk.ts): the line is said once for the item.
      if (row.perMech !== undefined) {
        if (perMechSaid.has(row.id)) continue;
        perMechSaid.add(row.id);
      }
      zeroByRule.push({ mountId: mount.id, name: mount.name, why: `no BV of its own: it is counted in the defensive and speed figures (p. ${String(page(NO_BV_OF_THEIR_OWN.page))})` });
    }
    else if (book.tagIds.includes(row.id)) zeroByRule.push({ mountId: mount.id, name: mount.name, why: `no BV of its own; with Arrow IV and homing missiles it adds ${String(TAG_ARROW.points)} to the final BV (p. ${String(page(TAG_ARROW.page))})` });
    else if (levelThree && (stem === L3.jumpPack.stem || stem === L3.handHeld.stem)) continue; // valued on the final figure, below
    // The uplink and the command console add to the side, not the unit (pp. 91, 93): a note beside the figure, as the TAG and Arrow IV note is, never a part of it.
    else if (stem === L3.sideBonus.uplinkStem) zeroByRule.push({ mountId: mount.id, name: mount.name, why: `no BV of its own; its side adds ${String(L3.sideBonus.uplink)}, once for the side, not in this figure (${threeBook} p. ${String(L3.pages.mech)})` });
    else if (stem === L3.sideBonus.consoleStem) zeroByRule.push({ mountId: mount.id, name: mount.name, why: `its side adds ${String(L3.sideBonus.commandConsole)}, not in this figure, and an uplink's does not stack with it on a mobile HQ (${threeBook} p. ${String(L3.pages.mech)}); its own ${String(L3.cockpits.commandConsole)} is in the defensive figure` });
    else if (levelThree && own(L3.counted, stem)) zeroByRule.push({ mountId: mount.id, name: mount.name, why: `no BV of its own; counted in the ${L3.counted[stem]?.in ?? ""} (${threeBook} p. ${String(L3.counted[stem]?.page ?? 0)})` });
    else if (L3.noRule.includes(stem)) zeroByRule.push({ mountId: mount.id, name: mount.name, why: `no significant effect on Battle Value (${threeBook} p. ${String(L3.pages.general)})` });
    else {
      const entry = bv1Entry(row.id, record.editionId);
      if (entry) equipment += entry.bv;
      else unvalued.push({ mountId: mount.id, name: mount.name, why: WHY_NONE });
    }
  }

  const base = weaponTotal + targetingComputer + levelThreeWeapons + ammunition + equipment;
  // The heat adjustment (p. 154): when the maximum potential heat, with stealth armor's 10 more, exceeds the heat sinks, X = (sinks x base) / heat, Y = (base - X) / 2, and X + Y is
  // the rating. The 10 for stealth armor is printed in this step alone, so it is not in the defensive subtraction (our reading of pp. 153-154).
  const offensiveHeat = maximumHeat + (stealth ? STEALTH.heat : 0);
  const over = offensiveHeat > sinks;
  const x = (sinks * base) / Math.max(1, offensiveHeat);
  const y = (base - x) / 2;
  const modified = over ? x + y : base;
  // Speed: Running MP + Jumping MP, 1 more with MASC or triple-strength myomer; stealth armor adds 0.2 to the factor (p. 154).
  const speedMP = runMP + jumpMP + (masc || tsm ? ENHANCED_MOVEMENT.speedBonus : 0) + (supercharged ? ENHANCED_MOVEMENT.speedBonus : 0);
  const speed = tidy(speedFactor1(speedMP) + (stealth ? STEALTH.speedFactor : 0));
  const offensiveRating = modified * speed;

  // ---- Final (p. 154, notes A and D pp. 157-158, p. 158) -----------------------------------------------------------------------------
  // C3 master, slave and improved C3: 35 percent of the unit's weapons (no ammunition, defensive equipment or artillery), rear ones halved, on the final BV. The book makes it
  // depend on the fighting group having a complete network; a record is worked as if it did (our reading of note D).
  if (has(C3.ids)) {
    const share = weapons.filter((w) => !C3.artillery.includes(stemOf(w.item.row.id))).reduce((sum, w) => sum + effective(w), 0) * C3.share;
    additions.push({ label: `C3 network: ${String(C3.share * 100)} percent of the weapons' BV, when the force has a complete network (note D, p. ${String(page(C3.page))})`, points: tidy(share) });
  }
  // Arrow IV with homing missiles and a TAG (or an Inner Sphere C3 master) together: 200 points. The book counts the unit's fighting group too; only what is on this record is known.
  const arrow = weapons.some((w) => stemOf(w.item.row.id) === TAG_ARROW.arrowStem);
  const homing = items.some((i) => i.row.kind === "ammunition" && stemOf(i.row.id) === TAG_ARROW.homingAmmoStem);
  if (arrow && homing && has([...book.tagIds])) additions.push({ label: `Arrow IV with homing missiles and a TAG (note A, p. ${String(page(TAG_ARROW.page))})`, points: TAG_ARROW.points });
  // A jump pack is not counted as jets: its Jumping MP times 5 goes on the final BV (Maximum Tech p. 92).
  for (const pack of items.filter((i) => levelThree && stemOf(i.row.id) === L3.jumpPack.stem)) {
    const perJet = L3.jumpPack.tonsPerJet.find((band) => record.tons <= band.upTo)?.tons ?? 2;
    const packMp = Math.min(Math.floor((pack.tons ?? 0) / perJet + 1e-9), walk);
    additions.push({ label: `Jump pack: ${String(packMp)} MP x ${String(L3.jumpPack.perMp)} (${threeBook} p. ${String(L3.pages.mechMore)})`, points: packMp * L3.jumpPack.perMp });
  }
  // A hand-held weapon: the BV of the weapons and ammunition it holds plus the armor it mounts times 2, added straight onto the final BV (Maximum Tech p. 92).
  for (const host of record.mounts.filter((m) => levelThree && m.equipmentId !== null && stemOf(m.equipmentId) === L3.handHeld.stem)) {
    let points = 0;
    for (const held of record.mounts.filter((m) => m.heldIn === host.id)) {
      const heldRow = held.equipmentId === null ? undefined : catalog.rowFor(held.equipmentId, record.editionId);
      if (!heldRow) continue;
      // What it holds with no figure in the tables is left out of the total and said so, not counted as nothing (the single heat sinks and Artemis and TAG have none to give).
      if (heldRow.kind === "weapon") {
        const figure = bv1Entry(heldRow.id, record.editionId)?.bv;
        if (figure === undefined && !L3.handHeld.noFigureStems.includes(stemOf(heldRow.id))) unvalued.push({ mountId: held.id, name: held.name, why: WHY_NONE });
        points += figure ?? 0;
      } else if (heldRow.kind === "ammunition") {
        const figure = bv1AmmoEntry(heldRow.id, record.editionId)?.ammoBv;
        if (figure === undefined) unvalued.push({ mountId: held.id, name: held.name, why: WHY_NONE });
        points += (figure ?? 0) * binTons(catalog.factsOf(held, record)?.tons);
      }
    }
    points += (host.amount ?? 0) * DEFENSIVE.armorFactor;
    additions.push({ label: `Hand-held weapon: what it holds and its armor times ${String(DEFENSIVE.armorFactor)} (${threeBook} p. ${String(L3.pages.mechMore)})`, points });
  }
  const sum = defensiveRating + offensiveRating + additions.reduce((s, a) => s + a.points, 0);
  const baseBv = roundHalfUp(sum);
  // The pages of the Level Three rules this unit is worked with: what changes the figure the book's unit tables print (p. 6), which are Level Two's.
  const pagesUsed = new Set<number>();
  if (levelThree) {
    const rowsIds = BV1_LEVEL_THREE_ROWS.map((r) => r[0]);
    const mech = L3.pages.mech;
    const more = L3.pages.mechMore;
    for (const [on, page] of [
      [hardened, L3.pages.general], [supercharged, mech], [hidden, more], [record.levelThree?.armless === true, more], [hot, L3.movementHeat.enginePage], [allImproved, L3.movementHeat.improvedPage],
      [own(DEFENSIVE.structureFactor, chassis.engine.type) === undefined && own(L3.engineMultipliers, chassis.engine.type) !== undefined && !["compact", "ice-low-tech", "large-ice"].includes(chassis.engine.type), mech],
      [own(L3.structure, chassis.structure) !== undefined, more], [componentSlots > 0, more], [torso || ei || hasThree(L3.commandConsoleIds) || chassis.cockpit === "small", mech], [chassis.gyro === "heavy-duty", more],
      [pods > 0, more], [items.some((i) => L3.caseIi.ids.includes(i.row.id)), more], [multiTrac || hasThree(L3.variableRange.ids), mech], [hasThree(L3.artemisV.ids), L3.pages.rows], [pairedWith.size > 0, L3.pages.rows],
      [weapons.some((w) => rowsIds.includes(w.item.row.id)), L3.pages.rows], [nullHeat > 0, more], [additions.some((a) => a.label.startsWith("Jump pack") || a.label.startsWith("Hand-held")), more], [specialAmmoUsed, mech],
    ] as [boolean, number][]) if (on) pagesUsed.add(page);
  }
  // The skill multiplier comes last and is applied to the rounded Battle Value (our reading of p. 158: the multiplier follows "all other modifiers", the rounding is p. 154's).
  // A small or torso-mounted cockpit uses the Piloting Skill 1 higher, enhanced imaging 1 lower (Maximum Tech p. 91).
  const pilotingShift = (levelThree && chassis.cockpit === "small" ? L3.cockpits.smallPiloting : 0) + (torso ? L3.cockpits.torsoPiloting : 0) + (ei ? L3.cockpits.eiPiloting : 0);
  const multiplier = skillMultiplier1(pilotingShift === 0 ? pilot : { ...pilot, piloting: pilot.piloting + pilotingShift });
  const total = roundHalfUp(baseBv * multiplier);
  // The same unit at Level Two, where none of these rules applies: that is the figure the book's unit tables print for it, and the one the note names when the two differ.
  const levelTwo = levelThree && options.levelTwo !== true ? battleValue1({ ...record, rulesLevel: rulesetOf(record.editionId).levels[0] ?? "standard" }, catalog, pilot, { levelTwo: true }).total : total;
  return {
    total,
    ...(levelTwo === total ? {} : { levelThreeNote: levelThreeNote(levelTwo, pagesUsed, threeBook), levelTwoTotal: levelTwo }),
    baseBv,
    pilot,
    skillMultiplier: multiplier,
    complete: unvalued.length === 0,
    defensive: {
      armor: tidy(armor),
      structure: tidy(structure),
      gyro: 0,
      equipment: defensiveEquipment,
      explosiveAmmo: tidy(explosive),
      subtotal: tidy(subtotal),
      targetModifier,
      factor,
      rating: tidy(defensiveRating),
      tonnage: record.tons,
      heatSubtraction: tidy(heatSubtraction),
    },
    offensive: {
      weapons: lines,
      ammunition: tidy(ammunition),
      equipment: tidy(equipment),
      tonnage: 0,
      weaponRating: tidy(modified),
      heatSinkCapacity: sinks,
      stealthHeat: stealth ? STEALTH.heat : 0,
      heatEfficiency: sinks - movementHeat,
      movementHeat,
      totalWeaponHeat: tidy(weaponHeat),
      runMP,
      jumpMP,
      speedMP,
      speedFactor: speed,
      rating: tidy(offensiveRating),
      targetingComputer: tidy(targetingComputer),
      baseWeaponRating: tidy(base),
      heatAdjusted: over ? { x: tidy(x), y: tidy(y), rating: tidy(modified) } : undefined,
    },
    modifiers: { smallCockpit: false, torsoCockpit: false, tsm, industrialTsm: false, noFireControl: false },
    unvalued,
    zeroByRule,
    additions,
    cite: { book: book.book, firstPage: page(BV1_PAGES.first), lastPage: page(BV1_PAGES.last) },
  };
}
