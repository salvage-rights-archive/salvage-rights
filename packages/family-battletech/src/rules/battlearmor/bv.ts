// Battle armor Battle Value and C-bill cost. Battle Value follows TechManual Battle Value v4.1 pp. 310-311 (the method), with the tables printed
// pp. 315-317 (the shared Speed Factor and Target Modifier tables of data/bv.ts, the unit size modifiers below); cost follows TechManual p. 281 for the
// structure, pp. 296-297 for equipment (data/cost.ts) and p. 285 for the final formula. Fractions are kept to the end, then rounded half up.
import { BATTLE_ARMOR_BV, TARGET_MODIFIER } from "../../data/bv";
import { BA_BOOSTERS, COST_FIGURES, GROUND_MP_COST, MODULAR_ADAPTOR, SQUAD_SUPPORT, armorTypeOf, isMotive, manipulatorCost, manipulatorOf, weightClassOf } from "../../data/battlearmor";
import { INFANTRY_WEAPON_BV } from "../../data/infantry-bv";
import type { Catalog, EquipmentRow } from "../catalog";
import { costRulesOf, priceOf } from "../cost";
import { listedUnits, rulesetOf } from "../../data/rulesets";
import { listedSuitBv1, listedSuitCost } from "../listed-units";
import { skillMultiplier, speedFactor } from "../bv";
import { roundHalfUp, tidy } from "../walk";
import { dispenserBv, chosenMunition, grenadeExtraBv } from "../munitions";
import { buildSuit, carriesShots, figuresOf, hasOwnLoads, isApWeapon, isMyomerBooster, isMechanicalBooster, myomerBonus, shotsOf, suitOf, troopersOf } from "./construct";
import type { BaMount, BaRecord } from "./record";

/** The Battle Armor Unit Size Modifier Table (printed p. 316): troopers in the unit, 1 to 6. */
export const SIZE_MODIFIER = [1.0, 2.2, 3.6, 5.2, 7.0, 9.0];
/** Claws that aid a Swarm attack add to the weapon rating (v4.1 p. 310): magnets 3 a pair, vibro-claws 1 each (table p. 317). */
const SWARM_CLAW_BV: Record<string, number> = { "battle-claw-magnets": 1.5, "heavy-claw-magnets": 1.5, "battle-claw-vibro": 1, "heavy-claw-vibro": 1 };
/** Missile systems, which the direct-fire rating leaves out. */
const MISSILE = /^ba-(lrm|srm|mrm|advanced-srm|rocket-launcher)-|^ba-compact-narc-|^ba-pop-up-mine-/;
/** The Defensive Factor Modifier Table adds for a Camo System item (the armor types add theirs: data/battlearmor.ts). */
const CAMO_ITEM_FACTOR = 0.2;
const BATTLE_ARMOR_FACTOR = 0.1;

interface Entry {
  bv: number;
  ammoBv?: number;
  defensive?: boolean;
}
const ENTRIES = new Map<string, Entry>();
for (const group of BATTLE_ARMOR_BV) for (const [id, bv, ammoBv, options] of group.rows) ENTRIES.set(id, { bv, ...(ammoBv === undefined ? {} : { ammoBv }), ...(options?.defensive ? { defensive: true } : {}) });

export interface BaBv {
  /** One suit's defensive and offensive ratings and total, before rounding; the average of the suits where they do not all carry the same. */
  defensive: number;
  offensive: number;
  perSuit: number;
  /** The unit's Battle Value at Gunnery 4, Anti-'Mech 5, and with the record's skills. */
  base: number;
  total: number;
  steps: { label: string; value: number }[];
  /** Items counted as nothing because no BV table lists them. */
  unvalued: string[];
  /** Under an edition that lists suits: how the printed figure is read, in our words (the Arrow IV and TAG rule). */
  notes?: string[];
}

/** The highest Target Movement Modifier the suit can present: ground, jump (+1) and VTOL (+1) (v4.1 Defensive Factors Table note). */
function targetModifier(hexes: number, bonus: number): number {
  const band = TARGET_MODIFIER.bands.find(([most]) => hexes <= most);
  return (band?.[1] ?? 0) + bonus;
}

export function battleValue(record: BaRecord, catalog: Catalog): BaBv {
  // An edition whose book lists fixed suits values the suit from its table (p. 155): Battle Value 1, not the TechManual's. A suit with no printed figure totals nothing and says why in `unvalued`.
  const units = listedUnits(rulesetOf(record.editionId));
  if (units) {
    const listed = listedSuitBv1(record, units);
    const steps = listed.base === undefined ? [] : [{ label: `Printed figure for ${String(listed.standard)} troopers`, value: listed.base }, ...(listed.troopers === listed.standard ? [] : [{ label: `Scaled to ${String(listed.troopers)} troopers`, value: roundHalfUp((listed.base / listed.standard) * listed.troopers) }])];
    return { defensive: 0, offensive: 0, perSuit: 0, base: listed.base ?? 0, total: listed.bv ?? 0, steps, unvalued: listed.unvalued === undefined ? [] : [listed.unvalued], notes: listed.notes };
  }
  const count = troopersOf(record);
  // No printed rule values a squad whose troopers carry different things (TechManual p. 172 expects them alike but for the squad support weapon).
  // Each suit is rated with its own load and the ratings are averaged before the squad size step (the owner confirmed this 2026-12-09).
  const mixed = hasOwnLoads(record);
  const suits = mixed ? Array.from({ length: count }, (_, i) => suitValue(suitOf(record, i + 1), catalog)) : [suitValue(record, catalog)];
  const mean = (of: (s: SuitValue) => number): number => suits.reduce((sum, s) => sum + of(s), 0) / suits.length;
  const defensiveRating = mean((s) => s.defensive);
  const weaponRating = mean((s) => s.weapons);
  const offensiveRating = mean((s) => s.offensive);
  const each = mixed ? ", the average of the suits" : "";
  const steps: BaBv["steps"] = [
    { label: `Defensive rating${each}`, value: tidy(defensiveRating) },
    { label: `Weapon rating${each}`, value: tidy(weaponRating) },
    { label: `Speed factor${each}`, value: tidy(mean((s) => s.speed)) },
    { label: `Offensive rating${each}`, value: tidy(offensiveRating) },
  ];
  const unvalued = mixed ? [...new Set(suits.flatMap((s) => s.unvalued))] : (suits[0]?.unvalued ?? []);

  const perSuit = defensiveRating + offensiveRating;
  const size = SIZE_MODIFIER[count - 1] ?? 1;
  // Incendiary grenades: half the launcher's BV for each trooper, added to the unit's base BV before the skill multiplier (TO:AUE p. 198, book panel; a doubtful reading).
  const grenades = mean((s) => s.grenades) * count;
  if (grenades > 0) steps.push({ label: "Incendiary grenades (a doubtful reading of TO:AUE p. 198)", value: tidy(grenades) });
  const base = roundHalfUp(perSuit * size + grenades);
  const skill = skillMultiplier({ gunnery: record.skills.gunnery, piloting: record.skills.antiMech });
  return { defensive: tidy(defensiveRating), offensive: tidy(offensiveRating), perSuit: tidy(perSuit), base, total: roundHalfUp((perSuit * size + grenades) * skill), steps, unvalued };
}

interface SuitValue {
  defensive: number;
  weapons: number;
  speed: number;
  offensive: number;
  /** The incendiary grenades' addition for this trooper. */
  grenades: number;
  unvalued: string[];
}

/** The ratings of a suit that carries every mount of the record. */
function suitValue(record: BaRecord, catalog: Catalog): SuitValue {
  const b = buildSuit(record, catalog);
  const unvalued: string[] = [];
  const armor = armorTypeOf(record.armor.type);
  // A squad support weapon is one in the squad: each suit is rated with its share of it (v4.1 p. 310).
  const shareOf = (mount: BaMount): number => (mount.squadSupport ? 1 / troopersOf(record) : 1);

  // Step 1: defensive rating.
  const points = Math.max(0, record.armor.points);
  let defensive = points * (armor?.bvPerPoint ?? 2.5) + 1;
  const mounts = record.mounts.flatMap((mount) => {
    const figures = figuresOf(mount, catalog, record.editionId, record.weightClass);
    // A mine dispenser is worth a 10-point minefield of its mine type (TO:AUE p. 195, note P), not a table line (rules/munitions.ts).
    const mine = dispenserBv(figures?.row.id.startsWith("ba-mine-dispenser") ? chosenMunition(figures.row, mount.munition, catalog, record.editionId) : undefined);
    return figures ? [{ mount, row: figures.row, entry: mine === undefined ? ENTRIES.get(figures.row.id) : { bv: mine } }] : [];
  });
  for (const m of mounts) if (m.entry?.defensive) defensive += m.entry.bv * shareOf(m.mount);
  // The mechanical jump booster adds 1 Ground MP, counted in the Defensive and Speed Factors (TO:AUE pp. 98, 192).
  const ground = b.moves.ground + (mounts.some((m) => isMechanicalBooster(m.row)) ? 1 : 0);
  const tmm = Math.max(targetModifier(ground, 0), b.moves.jump > 0 ? targetModifier(b.moves.jump, TARGET_MODIFIER.jumpBonus) : 0, b.moves.vtol > 0 ? targetModifier(b.moves.vtol, 1) : 0, b.moves.umu > 0 ? targetModifier(b.moves.umu, 0) : 0);
  const camoItem = mounts.some((m) => m.row.id.startsWith("ba-camo-system"));
  const factor = 1 + tmm / 10 + BATTLE_ARMOR_FACTOR + (armor?.bvFactor ?? 0) + (camoItem ? CAMO_ITEM_FACTOR : 0);
  const defensiveRating = defensive * factor;
  // Step 2: offensive rating.
  let direct = 0;
  // The direct-fire weapons in the arms: the ones a swarming trooper fires (Total Warfare p. 223).
  let inArms = 0;
  let missile = 0;
  let other = 0;
  for (const { mount, row, entry } of mounts) {
    // An anti-personnel weapon takes the infantry weapon's figure and is not an anti-'Mech weapon (TechManual BV v4.1 p. 310).
    if (isApWeapon(mount, row)) {
      const figure = INFANTRY_WEAPON_BV[row.id] ?? INFANTRY_WEAPON_BV[row.id.replace(/-(is|clan)$/, "")];
      if (figure === undefined) unvalued.push(row.name);
      else other += figure * shareOf(mount);
      continue;
    }
    if (!entry) {
      if (row.kind === "weapon") unvalued.push(row.name);
      continue;
    }
    if (entry.defensive) continue;
    const share = shareOf(mount);
    if (MISSILE.test(row.id)) {
      missile += entry.bv * share;
      if (carriesShots(row) && entry.ammoBv !== undefined) missile += ((shotsOf(mount) * (row.ammoKgPerShot ?? 0)) / 1000) * entry.ammoBv * share;
    } else if (row.kind === "weapon") {
      direct += entry.bv * share;
      if (mount.location === "la" || mount.location === "ra") inArms += entry.bv * share;
    } else other += entry.bv * share;
  }
  const claws = record.body === "humanoid" ? (SWARM_CLAW_BV[record.manipulators.la] ?? 0) + (SWARM_CLAW_BV[record.manipulators.ra] ?? 0) : 0;
  // The Battle Value text counts all direct-fire weapons (v4.1 p. 310); a design may choose that.
  const antiMech = b.capabilities.swarm ? (record.swarmAllDirectFire ? direct : inArms) + claws : 0;
  const weaponRating = direct + missile + antiMech + other;
  const speed = speedFactor(Math.max(ground, b.moves.jump, b.moves.vtol, b.moves.umu));
  const grenades = mounts.reduce((sum, m) => sum + (m.entry && /^ba-(heavy|micro)-grenade-launcher-/.test(m.row.id) ? grenadeExtraBv(chosenMunition(m.row, m.mount.munition, catalog, record.editionId), m.entry.bv) * shareOf(m.mount) : 0), 0);
  return { defensive: defensiveRating, weapons: weaponRating, speed, offensive: weaponRating * speed, grenades, unvalued };
}

export interface BaCostLine {
  label: string;
  cost: number;
}
export interface BaCost {
  lines: BaCostLine[];
  /** One suit's structure and equipment, its training, and the unit's total. Where the suits do not all carry the same, `perSuit` and the equipment line are the average. */
  perSuit: number;
  total: number;
  unpriced: string[];
  /** Under an edition whose book lists fixed suits: the book and page of the table that prices this unit (Maximum Tech's for a submersible suit). */
  cite?: { book: string; page: number };
  /** Where the equipment priced beside it is printed, when the unit carries any. */
  optionCite?: { book: string; page: number };
}

export function unitCost(record: BaRecord, catalog: Catalog): BaCost {
  // An edition whose book lists fixed suits prices the suit from its table (p. 150).
  const ruleset = rulesetOf(record.editionId);
  const units = listedUnits(ruleset);
  // What prices it: the edition's own tables, or the book it borrows them from (the Third Edition's are the 1998 Master Rules').
  const pricing = costRulesOf(record.editionId)?.cost;
  if (units && pricing !== undefined) {
    const listed = listedSuitCost(record, units, pricing);
    return { lines: listed.lines.map((l) => ({ label: l.what, cost: l.amount })), perSuit: 0, total: listed.total ?? 0, unpriced: listed.total === undefined ? ["the suit"] : [], cite: listed.cite, ...(listed.optionCite === undefined ? {} : { optionCite: listed.optionCite }) };
  }
  const cls = weightClassOf(record.weightClass);
  const lines: BaCostLine[] = [];
  const unpriced: string[] = [];
  let structure = 0;
  if (cls) {
    structure += cls.cost.chassis;
    const free = record.body === "quad" ? (cls.ground.free.quad ?? cls.ground.free.humanoid) : cls.ground.free.humanoid;
    structure += Math.max(0, record.ground - free) * GROUND_MP_COST;
    const kind = record.motive.kind;
    if (isMotive(kind)) structure += record.motive.mp * (cls.cost[kind] ?? 0);
  }
  const { la, ra, laSize, raSize, laAdaptor, raAdaptor } = record.manipulators;
  for (const [id, size, adaptor] of [[la, laSize, laAdaptor], [ra, raSize, raAdaptor]] as const) {
    const row = manipulatorOf(id);
    if (row) structure += manipulatorCost(row, size);
    if (adaptor) structure += MODULAR_ADAPTOR.cost;
  }
  structure += Math.max(0, record.armor.points) * (armorTypeOf(record.armor.type)?.costPerPoint ?? 0);
  if (record.techBase === "clan") structure *= COST_FIGURES.clanMultiplier;
  lines.push({ label: "Structure, motive, manipulators and armor", cost: tidy(structure) });
  const mixed = hasOwnLoads(record);
  const troopers = mixed ? troopersOf(record) : Math.max(1, Math.round(record.troopers));
  // Each suit's own gear is added up.
  const loads = (mixed ? Array.from({ length: troopers }, (_, i) => suitOf(record, i + 1)) : [record]).map((suit) => equipmentOf(suit, catalog));
  const equipment = loads.reduce((sum, load) => sum + load.cost, 0) / loads.length;
  unpriced.push(...(mixed ? [...new Set(loads.flatMap((load) => load.unpriced))] : (loads[0]?.unpriced ?? [])));
  lines.push({ label: mixed ? "Weapons and equipment, the average of the suits" : "Weapons and equipment", cost: tidy(equipment) });
  const training = COST_FIGURES.trainingCost[record.techBase];
  lines.push({ label: "Training", cost: training });
  const perSuit = structure + equipment + training;
  return { lines, perSuit: tidy(perSuit), total: tidy(perSuit * troopers), unpriced };
}

/** The price of everything a suit that carries every mount of the record has in its locations. */
function equipmentOf(record: BaRecord, catalog: Catalog): { cost: number; unpriced: string[] } {
  const cls = weightClassOf(record.weightClass);
  const unpriced: string[] = [];
  let equipment = 0;
  for (const mount of record.mounts) {
    const row = mount.equipmentId === null ? undefined : catalog.rowFor(mount.equipmentId, record.editionId);
    const price = row ? priceOf(row) : undefined;
    // The items whose price follows the suit: a myomer booster is 75,000 for each Ground MP it gives, a mechanical jump booster costs a jump jet of the class, and a reusable drop
    // chute makes the drop chute it is fitted to cost twice as much in all (TO:AUE p. 225; a standard one if the suit carries none).
    if (row && isMyomerBooster(row) && typeof price?.price === "object" && "perAmount" in price.price) {
      equipment += price.price.perAmount * myomerBonus(record.weightClass);
      continue;
    }
    if (row && mount.pack === true && typeof price?.price === "number") {
      equipment += price.price + BA_BOOSTERS.dwp.extraCost;
      continue;
    }
    if (row && isMechanicalBooster(row) && cls) {
      equipment += cls.cost.jump;
      continue;
    }
    if (row?.id.startsWith("ba-drop-chute-reusable")) {
      const fitted = record.mounts.map((m) => (m.equipmentId === null ? undefined : catalog.rowFor(m.equipmentId, record.editionId))).find((r) => r !== undefined && /^ba-drop-chute-(standard|camouflage|stealth)-/.test(r.id));
      const chute = fitted ? priceOf(fitted) : priceOf({ id: "ba-drop-chute-standard-is" } as EquipmentRow);
      // The reusable chute makes the chute it is fitted to cost twice as much in all (book panel, TO:AUE p. 225): it adds one more chute price, or two standard ones if none is fitted.
      if (typeof chute?.price === "number") {
        equipment += (fitted ? 1 : 2) * chute.price;
        continue;
      }
    }
    if (!row || typeof price?.price !== "number") {
      unpriced.push(mount.name || mount.equipmentId || "an item");
      continue;
    }
    equipment += price.price;
  }
  // A squad support mount costs its weapon and 5,000 more (TechManual p. 298); every suit has the mount.
  equipment += record.mounts.filter((m) => m.squadSupport).length * SQUAD_SUPPORT.cost;
  return { cost: equipment, unpriced };
}
