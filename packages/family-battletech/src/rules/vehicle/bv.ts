// Battle Value of a Combat Vehicle: TechManual's method in the Battle Value v4.1 replacement pages ("Calculating Vehicle BV"), with the Unit
// Type Modifiers, Defensive Factors and Speed Factor tables (printed pp. 315-316) and the item values in data/bv.ts, which the 'Mech method
// shares. Nothing here throws: an item the book prints no BV for is left out of the total and listed in `unvalued`, and `complete` says so.
import { VEHICULAR_STEALTH } from "../../data/chassis";
import { ADVANCED_BV_MODIFIERS, ARMOR_BV_MODIFIER, ARTEMIS_IDS, BV_METHOD, BV_RULE_ITEMS, CAPACITOR, LAUNCHER_MUNITIONS, TARGET_MODIFIER, TARGETING_COMPUTER_IDS, UNFIXED, UNLISTED_IS_ZERO } from "../../data/bv";
import { AIRBORNE_MOTIVES, VEHICLE_BV, VEHICLE_BV2_NO_BV, VEHICLE_CHASSIS_BV, motiveOf } from "../../data/vehicle";
import { BV1_LEVEL_THREE } from "../../data/bv1";
import { CONTROL_SYSTEM_BV_MULTIPLIERS } from "../../data/control-systems";
import { apocryphalIn } from "../../data/rulesets";
import { ammoBvEntryOf, bvEntryOf, defensiveMunitionBv, launcherAmmo, launcherMunitionEntry, munitionAmmoEntry, munitionModifier, retroStreakCap, skillMultiplier, speedFactor } from "../bv";
import { conversionGearBvFactor, conversionGearShareOf } from "../conversion-gear";
import type { DerivedBv } from "../bv";
import { bvWithMunition, chosenMunition, grenadeExtraBv } from "../munitions";
import type { PilotSkills } from "../bv";
import { isModularArmor, modularPoints } from "../advanced-armor";
import type { Catalog } from "../catalog";
import { own, roundHalfUp, stemOf, tidy } from "../walk";
import { assignedArmor, itemFacts, playMovement, rowOf, structurePoints } from "./vehicle";
import type { VehicleRecord } from "./vehicle";
import { armorLocations } from "./vehicle";

export interface VehicleBvLine {
  label: string;
  value: number;
  note?: string;
}
export interface VehicleBvResult {
  total: number;
  defensive: number;
  offensive: number;
  skillMultiplier: number;
  lines: VehicleBvLine[];
  /** Items the book prints no BV for: left out of the total. */
  unvalued: string[];
  complete: boolean;
  /** Battle Value 1 only (rules/vehicle/bv1.ts): the sum rounded before the skill multiplier, as the book rounds it, and the items it gives no BV of their own, each with the page that says so. */
  baseBv?: number;
  noBv?: string[];
  /** Battle Value 1 under an edition with Level Three rules, when one of them changes the figure: the Level Two figure and why it is the one the book's unit tables print. */
  levelThreeNote?: string;
  /** The items valued by an older edition's rule rather than a printed figure (plan 1998, task 5), with the working and cites. */
  derived?: DerivedBv[];
  derivedItems?: string[];
}

type Moving = Pick<VehicleRecord, "cruise" | "motive"> & Partial<Pick<VehicleRecord, "editionId" | "rulesLevel" | "mounts">> & { armor?: { type: string } };
/** The most hexes the vehicle moves: its Flank MP, or the boosted speed of a supercharger or VTOL jet booster, which the Defensive and Speed Factors both use (TO:AUE p. 194). */
export const fastestMP = (record: Omit<Moving, "motive">): number => {
  const move = playMovement(record);
  return Math.max(move.flank, move.boosted?.flank ?? 0);
};

/** Target Movement Modifier for the hexes moved at flank (Total Warfare p. 117), and 1 more for a VTOL or WiGE (Total Warfare pp. 55 and 117; TechManual p. 316 note). A vehicle with
 * vehicular stealth armor uses the modifiers of a 'Mech with stealth armor (TO:AUE p. 192), which add the stealth armor's long-range modifier of 2; modular armor does not take it
 * off, since stealth is counted as if it worked at full effect (same page). */
export function targetModifier(record: Moving): number {
  const hexes = fastestMP(record);
  const band = TARGET_MODIFIER.bands.find(([most]) => hexes <= most)?.[1] ?? 0;
  const stealth = record.armor?.type === VEHICULAR_STEALTH.id ? BV_METHOD.stealthTargetModifier : 0;
  return band + (AIRBORNE_MOTIVES.includes(record.motive as never) ? TARGET_MODIFIER.jumpBonus : 0) + stealth;
}
/** Defensive Factor: 1 + the modifier over 10 (the table's rows run 1.0 to 1.8, then 1 + modifier / 10). */
export const defensiveFactor = (record: Moving): number => 1 + targetModifier(record) / 10;

export function vehicleBv(record: VehicleRecord, catalog: Catalog, pilot: PilotSkills = { gunnery: 4, piloting: 5 }): VehicleBvResult {
  const lines: VehicleBvLine[] = [];
  const unvalued: string[] = [];
  const derived: DerivedBv[] = [];
  const derivedItems: string[] = [];
  const apocrypha = apocryphalIn(record.editionId);
  const motive = motiveOf(record.motive);
  // Defensive Battle Rating.
  const armor = assignedArmor(record) + modularPoints(record.mounts); // modular armor adds its points at the armor modifier of the armor beside it (TO:AUE p. 192)
  const locations = armorLocations(record).length;
  const structure = structurePoints(record) * locations;
  let defensiveEquipment = 0;
  let defensiveAmmo = 0;
  // Offensive: each weapon's unmodified BV, by firing place.
  const weapons: { id: string; location: string; bv: number; direct: boolean }[] = [];
  const ammoBins: { weapon: string; bv: number }[] = [];
  /** The guidance systems of each place, by what each multiplies its launcher by, and the PPC capacitors of each place. */
  const guidance: { location: string; id: string; factor: number }[] = [];
  const capacitors: string[] = [];
  let targetingComputer = false;
  let otherEquipment = 0;
  let retroStreak = 0;
  let grenades = 0;
  // The weapons on the unit, for a munition that takes its figure from the launcher that fires it.
  const launcherRows = record.mounts.flatMap((m) => {
    const r = rowOf(m, record, catalog);
    return r === undefined || r.kind !== "weapon" ? [] : [r];
  });
  for (const m of record.mounts) {
    const row = rowOf(m, record, catalog);
    if (row === undefined) {
      unvalued.push(m.name || "an unnamed item");
      continue;
    }
    const facts = itemFacts(m, record, catalog);
    if (facts.ammo) {
      // Retro-Streak ammunition adds to the Defensive Battle Value; the Dead-Fire, improved ATM and fuel-air munitions count as the ammunition of the launcher that fires them (IO:AE p. 190).
      const defensiveMunition = defensiveMunitionBv(row);
      if (defensiveMunition !== undefined) {
        retroStreak += defensiveMunition * (facts.tons ?? 0);
        continue;
      }
      const special = munitionAmmoEntry(row, launcherRows);
      if (special !== undefined) {
        if (typeof special === "string") unvalued.push(row.name);
        else ammoBins.push({ weapon: special.id, bv: (special.ammoBv ?? 0) * (facts.tons ?? 0) });
        continue;
      }
      const apo = apocrypha.get(row.id);
      // An older book's round is valued as a ton of the standard ammunition of the launcher it fits (plan 1998, task 5).
      const entry = ammoBvEntryOf(row.id) ?? launcherMunitionEntry(row, launcherRows, m.loadedAs) ?? (apo === undefined || row.feeds === undefined ? undefined : launcherAmmo(row, launcherRows.map((launcher) => ({ row: launcher }))));
      if (typeof entry === "string") {
        unvalued.push(entry);
        continue;
      }
      if (entry?.ammoBv === undefined) {
        if (entry === undefined) unvalued.push(row.name);
        continue;
      }
      const value = entry.ammoBv * (facts.tons ?? 0) * (1 + munitionModifier(row, m.name, record.editionId)); // with the Alternative Munitions Table's extra (TO:AUE p. 198)
      if (entry.options.defensiveAmmo) defensiveAmmo += value;
      else ammoBins.push({ weapon: entry.id, bv: value });
      if (apo !== undefined) {
        derived.push({ name: row.name, points: value, working: `valued as a ton of the standard ammunition of the ${catalog.byId(entry.id)?.name ?? entry.id}`, cites: [{ book: apo.listed.book, page: apo.listed.page }, LAUNCHER_MUNITIONS.cite] });
        derivedItems.push(row.name);
      }
      continue;
    }
    if (isModularArmor(row.id)) continue; // its points are in the armor total; it has no Battle Value of its own
    if (own(CONTROL_SYSTEM_BV_MULTIPLIERS, stemOf(row.id)) !== undefined) continue; // no value of its own: it multiplies the total, below
    // Cargo space has no Battle Value either: the book's Hephaestus example (BV v4.1 p. 308, `VEHICLE_BV2_NO_BV`) counts none for the 4 tons its base keeps.
    if (VEHICLE_BV2_NO_BV.stems.includes(stemOf(row.id))) continue;
    const guides = own(ARTEMIS_IDS, row.id);
    if (guides !== undefined) {
      guidance.push({ location: m.location, id: row.id, factor: guides });
      continue;
    }
    if (CAPACITOR.ids.includes(row.id)) {
      capacitors.push(m.location);
      continue;
    }
    if (TARGETING_COMPUTER_IDS.includes(row.id)) {
      targetingComputer = true;
      continue;
    }
    const entry = bvEntryOf(row.id);
    // A mine dispenser is worth a minefield of its mine type, a grenade launcher its own BV and what its grenade adds (rules/munitions.ts).
    const chosen = chosenMunition(row, m.munition, catalog, record.editionId);
    const bv = bvWithMunition(chosen, entry?.bv);
    if (entry !== undefined) grenades += grenadeExtraBv(chosen, entry.bv);
    if (bv === undefined) {
      // Equipment from TechManual or TO:AUE in none of the BV tables counts 0 (TO:AUE p. 192), unless a reason of its own says its value is missing.
      if (own(UNFIXED, row.id) !== undefined || chosen !== undefined || !UNLISTED_IS_ZERO.books.includes(row.cite.book)) unvalued.push(row.name);
      continue;
    }
    if (entry?.options.defensive) defensiveEquipment += bv;
    else if (row.kind === "weapon") weapons.push({ id: row.id, location: m.location, bv, direct: row.directFire === true });
    else otherEquipment += bv;
  }
  // A PPC and its capacitor are worth the table's figure for the pair (TO:AUE p. 194), one capacitor to a PPC of the same place.
  const charged = new Set<object>();
  for (const location of capacitors) {
    const host = weapons.find((w) => w.location === location && !charged.has(w) && own(CAPACITOR.bv, w.id) !== undefined);
    if (host === undefined) continue;
    charged.add(host);
    host.bv = own(CAPACITOR.bv, host.id) ?? host.bv;
  }
  // Artemis IV and V on the missile launchers of the same place, Apollo on the MRM racks, one system to a launcher: a share more of the launcher, not of its ammunition.
  const guided = new Set<object>();
  for (const { location, id, factor: gain } of guidance) {
    const fits = id.startsWith("mrm-") ? /^mrm-\d+-/ : /^(lrm|srm|mml|lrt|srt)-\d+-(is|clan)$/;
    const host = weapons.find((w) => w.location === location && !guided.has(w) && fits.test(w.id));
    if (host === undefined) continue;
    guided.add(host);
    host.bv *= gain;
  }
  if (targetingComputer) for (const w of weapons) if (w.direct) w.bv *= VEHICLE_BV.targetingComputer;
  // An older edition's targeting system (Maximum Tech, Revised p. 91): its share applies to the direct-fire weapons it links.
  const apoTargeting = record.mounts.map((m) => rowOf(m, record, catalog)).find((row) => row !== undefined && apocrypha.has(row.id) && BV1_LEVEL_THREE.variableRange.ids.includes(row.id));
  if (apoTargeting !== undefined) {
    const apoEntry = apocrypha.get(apoTargeting.id);
    const factor = 1 + BV1_LEVEL_THREE.variableRange.share;
    for (const w of weapons) if (w.direct) w.bv *= factor;
    derived.push({ name: apoTargeting.name, points: 0, working: `${apoTargeting.name}: x${factor} on its direct-fire weapons (Maximum Tech, Revised p. 91)`, cites: [{ book: apoEntry?.listed.book ?? apoTargeting.cite?.book ?? "", page: apoEntry?.listed.page ?? apoTargeting.cite?.page ?? 0 }, { book: BV1_LEVEL_THREE.book, page: BV1_LEVEL_THREE.pages.mech }] });
    derivedItems.push(apoTargeting.name);
  }
  // Rear-firing weapons count half; where the forward-arc ones are worth less, they are halved instead. A turret (the second and the chin turret as well) is in no
  // arc and its weapons count whole (TechManual Battle Value v4.1, Turret-Mounted Weapons; v4.0 had them face forward); a sponson's weapons are side-mounted ones (TO:AUE p. 160).
  const turreted = (w: { location: string }) => w.location === "t" || w.location === "t2" || w.location === "ch";
  const rear = weapons.filter((w) => w.location === "b").reduce((s, w) => s + w.bv, 0);
  const forward = weapons.filter((w) => w.location !== "b" && !turreted(w)).reduce((s, w) => s + w.bv, 0);
  const halved = forward < rear ? (w: { location: string }) => w.location !== "b" && !turreted(w) : (w: { location: string }) => w.location === "b";
  let weaponBv = 0;
  const unmodifiedByModel = new Map<string, number>();
  for (const w of weapons) {
    weaponBv += halved(w) ? w.bv * VEHICLE_BV.rearFactor : w.bv;
    const entry = bvEntryOf(w.id);
    unmodifiedByModel.set(w.id, (unmodifiedByModel.get(w.id) ?? 0) + (entry?.bv ?? 0));
  }
  // Ammunition counts up to the BV of the weapons it feeds (all of that model together).
  const ammoByModel = new Map<string, number>();
  for (const bin of ammoBins) ammoByModel.set(bin.weapon, (ammoByModel.get(bin.weapon) ?? 0) + bin.bv);
  let ammoBv = 0;
  for (const [weapon, value] of ammoByModel) ammoBv += Math.min(value, unmodifiedByModel.get(weapon) ?? 0);
  defensiveEquipment += Math.min(retroStreak, retroStreakCap(launcherRows));
  const amsCap = defensiveEquipment; // anti-missile ammunition counts up to the systems themselves
  const defensiveAmmoCounted = Math.min(defensiveAmmo, amsCap);

  // The armor type modifier (TM p. 315; TO:AUE p. 192 extends it to every unit but infantry); a type the tables do not list counts 1.
  // A Blue Shield adds 0.2 to it and to the structure's (TO:AUE pp. 192-193).
  const blueShield = record.mounts.some((m) => m.equipmentId !== null && BV_RULE_ITEMS.blueShield.ids.includes(m.equipmentId)) ? BV_RULE_ITEMS.blueShield.modifier : 0;
  const armorModifier = tidy((own(ARMOR_BV_MODIFIER.values, record.armor.type) ?? own(ADVANCED_BV_MODIFIERS.armor, record.armor.type)?.value ?? 1) + blueShield);
  const structureModifier = 1 + blueShield;
  const defensiveBase = armor * VEHICLE_BV.armorFactor * armorModifier + structure * VEHICLE_BV.structureFactor * structureModifier + defensiveEquipment + defensiveAmmoCounted;
  // The chassis modifications add to the unit type modifier (TO:AUE p. 193), each once.
  const chassisAdd = [...new Set(record.mounts.map((m) => stemOf(m.equipmentId ?? "")))].reduce((sum, s) => sum + (own(VEHICLE_CHASSIS_BV.add, s) ? (VEHICLE_CHASSIS_BV.add[s] ?? 0) : 0), 0);
  const typeModifier = tidy((motive?.bvModifier ?? 1) + chassisAdd);
  const factor = defensiveFactor(record);
  const defensive = defensiveBase * typeModifier * factor;
  lines.push(
    { label: "Armor points", value: armor * VEHICLE_BV.armorFactor * armorModifier, note: `${String(armor)} x ${String(VEHICLE_BV.armorFactor)}${armorModifier === 1 ? "" : ` x ${String(armorModifier)} (armor type)`}` },
    { label: "Structure points", value: structure * VEHICLE_BV.structureFactor * structureModifier, note: `${String(structure)} x ${String(VEHICLE_BV.structureFactor)}${structureModifier === 1 ? "" : ` x ${String(structureModifier)} (Blue Shield)`}` },
    { label: "Defensive equipment", value: defensiveEquipment + defensiveAmmoCounted },
    { label: "Unit type modifier", value: typeModifier },
    { label: "Defensive factor", value: tidy(factor), note: `${fastestMP(record) > playMovement(record).flank ? "boosted " : ""}flank ${String(fastestMP(record))} MP` },
    { label: "Defensive Battle Rating", value: tidy(defensive) },
  );
  const weaponRating = weaponBv + ammoBv + otherEquipment + record.tons / VEHICLE_BV.tonsDivisor;
  const speed = speedFactor(fastestMP(record));
  const offensive = weaponRating * speed;
  lines.push(
    { label: "Weapons, ammunition and equipment", value: tidy(weaponBv + ammoBv + otherEquipment) },
    { label: "Tons over 2", value: record.tons / VEHICLE_BV.tonsDivisor },
    { label: "Speed factor", value: speed },
    { label: "Offensive Battle Rating", value: tidy(offensive) },
  );
  const multiplier = skillMultiplier(pilot);
  // Incendiary grenades add half the launcher's BV to the unit's base BV, before the skill multiplier (TO:AUE p. 198: a doubtful reading, the book names one-shot weapons).
  if (grenades > 0) lines.push({ label: "Incendiary grenades", value: tidy(grenades), note: "half each launcher's BV, added to the base BV (a doubtful reading of TO:AUE p. 198)" });
  // A robotic or drone control system multiplies the whole BV (IO:AE p. 190); one drives a unit, so the lowest of those it carries.
  const controlSystem = record.mounts.reduce((least, m) => Math.min(least, (m.equipmentId === null ? undefined : own(CONTROL_SYSTEM_BV_MULTIPLIERS, stemOf(m.equipmentId))) ?? 1), 1);
  if (controlSystem !== 1) lines.push({ label: "Control system", value: controlSystem, note: "robotic or drone control system: the whole Battle Value (IO:AE p. 190)" });
  const gearFactor = conversionGearBvFactor(conversionGearShareOf(record.mounts, catalog));
  if (gearFactor !== 1) lines.push({ label: "Conversion gear", value: gearFactor, note: `+${String(Math.round((gearFactor - 1) * 100))}% of the unit's Battle Value` });
  const total = roundHalfUp((defensive + offensive + grenades) * controlSystem * gearFactor * multiplier);
  return { total, defensive: tidy(defensive), offensive: tidy(offensive), skillMultiplier: multiplier, lines, unvalued, complete: unvalued.length === 0, ...(derivedItems.length === 0 ? {} : { derived, derivedItems }) };
}
