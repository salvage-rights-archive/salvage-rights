// The rules check for battle armor: findings with the printed page they rest on. Findings are advice, never refusals: nothing is removed from a
// record and nothing throws on one this version does not understand. Messages are our own words and state the numbers.
import { ARMOR_TYPES, BA_BOOSTERS, MANIPULATORS, MODULAR_ADAPTOR, MOTIVE, SQUAD, WEIGHT_CLASSES, armorTypeOf, isMotive, manipulatorOf, weightClassOf } from "../../data/battlearmor";
import type { Cite, Dated } from "../../data/battlearmor";
import type { RulesLevel } from "../../data/chassis";
import type { Catalog, EquipmentRow } from "../catalog";
import { listedUnits, rulesetOf } from "../../data/rulesets";
import { isStarLeagueTech } from "../../data/chassis";
import { checkListed } from "../listed-units";
import { LEVEL_ORDER, equipmentLevel, levelAtLeast, levelIn, levelRow, prototypeNote, raiseForPrototypes } from "../levels";
import type { PrototypeMark } from "../levels";
import { canon, officialLabel } from "../official";
import type { OfficialState } from "../official";
import { yearEraFindings } from "../checks";
import { datesText } from "../time";
import { tidy } from "../walk";
import { baseFits, itemOffered, itemPhase, phaseOf, suitOffered } from "./availability";
import { asEquipment, chosenMunition, choicesFor } from "../munitions";
import { armorBaseOf, build, carriesShots, fitsApMount, fitsArmoredGlove, hasOwnLoads, isApMount, isApWeapon, isClamps, isMissionEquipment, isBooster, isMissileWeapon, isMechanicalBooster, isMyomerBooster, isStray, isTubeArtillery, isWing, locationName, locationsOf, myomerBonus, shotsOf, suitOf, troopersOf, weaponLimit } from "./construct";
import type { BaRecord } from "./record";

export interface BaFinding {
  prototype?: PrototypeMark;
  raisedTo?: RulesLevel;
  check: string;
  level: "error" | "warning" | "note";
  message: string;
  where?: { field?: string; mountId?: string };
  cite?: string;
}

const page = (cite: Cite): string => `${cite.book}, p. ${String(cite.page)}`;
const num = (n: number): string => String(tidy(n));
const TM = (p: number): string => `TechManual, p. ${String(p)}`;

type Check = (record: BaRecord, catalog: Catalog) => BaFinding[];

const AS_DESIGNED = " It is kept as its designer made it, under our \"as designed\" house rule: agree on it with your opponent.";

const typeCheck: Check = (record) => {
  const out: BaFinding[] = [];
  const cls = weightClassOf(record.weightClass);
  if (!cls) out.push({ check: "type", level: "warning", message: `"${record.weightClass}" is not a weight class we know.`, where: { field: "weightClass" } });
  if (cls && record.body === "quad" && cls.id === "pal") out.push({ check: "type", level: "error", message: "A PA(L) suit can only be humanoid.", where: { field: "body" }, cite: TM(162) });
  if (!suitOffered(record.rulesLevel)) out.push({ check: "type", level: "error", message: "Battle armor is not part of Introductory rules; it starts at Standard.", where: { field: "rulesLevel" }, cite: TM(160) });
  if (!(record.troopers >= 1 && record.troopers <= SQUAD.max && Number.isInteger(record.troopers))) {
    out.push({ check: "type", level: "error", message: `A ${record.techBase === "clan" ? "Point" : "squad"} holds one to ${String(SQUAD.max)} troopers; this one has ${num(record.troopers)}.`, where: { field: "troopers" }, cite: page(SQUAD.cite) });
  }
  return out;
};

/** The year, era and tech base against one another and the era table, shared with the 'Mech and AeroTech checks. */
const yearCheck: Check = (record) =>
  yearEraFindings({ year: record.year, era: record.era, techBase: record.techBase, editionId: record.editionId }, record.rulesLevel ?? "standard", "suit").map(({ level, message, where, cite }) => ({
    check: "year",
    level,
    message,
    ...(where?.field === undefined ? {} : { where: { field: where.field } }),
    ...(cite ? { cite: page(cite) } : {}),
  }));

const weightCheck: Check = (record, catalog) => {
  const b = build(record, catalog);
  const out: BaFinding[] = b.unknown.map((what) => ({ check: "weight", level: "warning" as const, message: `We do not have ${what}, so it is not counted in the weight.` }));
  if (b.maxKg === undefined || b.minKg === undefined) return out;
  if (b.totalKg > b.maxKg && tidy(b.totalKg - b.maxKg) <= (record.asDesigned?.overKg ?? 0)) out.push({ check: "weight", level: "note", message: `The suit weighs ${num(b.totalKg)} kg, ${num(b.totalKg - b.maxKg)} kg over the ${num(b.maxKg)} kg a ${b.weightClass?.label ?? ""} suit may weigh.${AS_DESIGNED}` });
  else if (b.totalKg > b.maxKg) out.push({ check: "weight", level: "error", message: `The suit weighs ${num(b.totalKg)} kg, ${num(b.totalKg - b.maxKg)} kg over the ${num(b.maxKg)} kg a ${b.weightClass?.label ?? ""} suit may weigh.`, cite: TM(163) });
  else if (b.totalKg < b.minKg) {
    const lighter = WEIGHT_CLASSES.find((row) => b.totalKg >= row.minKg && b.totalKg <= row.maxKg);
    out.push({ check: "weight", level: "note", message: `At ${num(b.totalKg)} kg the suit is under the ${num(b.minKg)} kg a ${b.weightClass?.label ?? ""} suit starts at${lighter ? `; it would be ${lighter.label}` : ""}.`, cite: TM(161) });
  }
  return out;
};

const motiveCheck: Check = (record, catalog) => {
  const out: BaFinding[] = [];
  const cls = weightClassOf(record.weightClass);
  if (!cls) return out;
  const quad = record.body === "quad";
  const free = quad ? (cls.ground.free.quad ?? cls.ground.free.humanoid) : cls.ground.free.humanoid;
  // A myomer booster raises the most Ground MP, beyond the normal limit (TO:AUE p. 99).
  const has = (is: (r: ReturnType<Catalog["byId"]>) => boolean) => record.mounts.some((m) => is(m.equipmentId === null ? undefined : catalog.byId(m.equipmentId)));
  // The mechanical jump booster adds 1 Ground MP even beyond the normal limit (TO:AUE p. 98); a myomer booster raises the limit (p. 99).
  const boost = has(isMyomerBooster) ? myomerBonus(record.weightClass) : has(isMechanicalBooster) ? 1 : 0;
  const normal = quad ? cls.ground.max.quad : cls.ground.max.humanoid;
  const max = normal === undefined ? undefined : normal + boost;
  if (max !== undefined && record.ground > max) out.push({ check: "motive", level: "error", message: `Ground MP is ${num(record.ground)}; a ${cls.label} ${record.body} suit has at most ${num(max)}.`, where: { field: "ground" }, cite: TM(164) });
  if (record.ground < free) out.push({ check: "motive", level: "warning", message: `A ${cls.label} ${record.body} suit has ${num(free)} ground MP at no weight; this one has ${num(record.ground)}.`, where: { field: "ground" }, cite: TM(164) });
  const kind = record.motive.kind;
  if (kind !== "none") {
    if (quad) out.push({ check: "motive", level: "error", message: "A quad suit may not have jump, VTOL or UMU movement.", where: { field: "motive" }, cite: TM(164) });
    const system = isMotive(kind) ? cls[kind] : undefined;
    if (!system) out.push({ check: "motive", level: "error", message: `A ${cls.label} suit cannot have ${kind} movement.`, where: { field: "motive" }, cite: TM(165) });
    else if (record.motive.mp > system.maxMp) out.push({ check: "motive", level: "error", message: `${num(record.motive.mp)} ${kind} MP is more than the ${num(system.maxMp)} a ${cls.label} suit may have.`, where: { field: "motive" }, cite: TM(165) });
    if (system && record.motive.mp <= 0) out.push({ check: "motive", level: "note", message: "A movement system is chosen with no MP.", where: { field: "motive" } });
    if ((kind === "vtol" || kind === "umu") && record.techBase !== "clan" && record.mixed !== true) out.push({ check: "motive", level: "error", message: `${kind.toUpperCase()} equipment is Clan technology.`, where: { field: "motive" }, cite: TM(165) });
  }
  const boosters = record.mounts.filter((m) => isBooster(m.equipmentId === null ? undefined : catalog.byId(m.equipmentId)));
  if (boosters.length > 0 && kind !== "jump") out.push({ check: "motive", level: "error", message: "A jump booster needs jump jets.", where: { mountId: boosters[0]?.id }, cite: TM(165) });
  if (boosters.length > 1) out.push({ check: "motive", level: "warning", message: "A suit has one jump booster.", where: { mountId: boosters[1]?.id }, cite: TM(165) });
  const wings = record.mounts.filter((m) => isWing(m.equipmentId === null ? undefined : catalog.byId(m.equipmentId)));
  if (wings.length > 0 && kind !== "jump") out.push({ check: "motive", level: "error", message: "A partial wing needs jump jets.", where: { mountId: wings[0]?.id }, cite: TM(266) });
  if (wings.length > 0 && boosters.length > 0) out.push({ check: "motive", level: "error", message: "A partial wing and a jump booster cannot be combined.", where: { mountId: wings[0]?.id }, cite: TM(266) });
  const badWing = wings.find((m) => m.location !== "body");
  if (badWing) out.push({ check: "motive", level: "error", message: "A partial wing can only be mounted in the Body.", where: { mountId: badWing.id }, cite: TM(266) });
  if (wings.length > 0 && (record.body === "quad" || !["pal", "light"].includes(record.weightClass))) out.push({ check: "motive", level: "error", message: "A partial wing fits only humanoid light suits and PA(L) or exoskeleton suits.", where: { mountId: wings[0]?.id }, cite: TM(266) });
  if (wings.length > 1) out.push({ check: "motive", level: "warning", message: "A suit has one partial wing.", where: { mountId: wings[1]?.id }, cite: TM(266) });
  return out;
};

const manipulatorCheck: Check = (record) => {
  const out: BaFinding[] = [];
  const sides = [["left", record.manipulators.la], ["right", record.manipulators.ra]] as const;
  if (record.body === "quad") {
    if (sides.some(([, id]) => id !== "none")) out.push({ check: "manipulators", level: "error", message: "A quad suit has no manipulators.", where: { field: "manipulators" }, cite: TM(166) });
    return out;
  }
  for (const [side, id] of sides) {
    if (!manipulatorOf(id)) out.push({ check: "manipulators", level: "warning", message: `We do not have the manipulator "${id}" (${side} arm).`, where: { field: "manipulators" } });
  }
  for (const row of MANIPULATORS) {
    if (row.pairs && [record.manipulators.la, record.manipulators.ra].filter((id) => id === row.id).length === 1) out.push({ check: "manipulators", level: "error", message: `${row.label} must be mounted in a pair.`, where: { field: "manipulators" }, cite: TM(166) });
  }
  return out;
};

const armorCheck: Check = (record) => {
  const out: BaFinding[] = [];
  const cls = weightClassOf(record.weightClass);
  const armor = armorTypeOf(record.armor.type);
  if (!armor) return [{ check: "armor", level: "warning", message: `"${record.armor.type}" is not an armor type we know.`, where: { field: "armor" } }];
  if (cls && record.armor.points > cls.maxArmor) out.push({ check: "armor", level: "error", message: `${num(record.armor.points)} armor points is more than the ${num(cls.maxArmor)} a ${cls.label} suit may carry.`, where: { field: "armor" }, cite: TM(169) });
  const base = armorBaseOf(record);
  if (armor.kg[base] === undefined) out.push({ check: "armor", level: "error", message: `${armor.label} armor is not built by the ${base === "clan" ? "Clan" : "Inner Sphere"} tech base.`, where: { field: "armor" }, cite: TM(169) });
  if (record.armor.slots) {
    const placed = Object.values(record.armor.slots).reduce((a, n) => a + n, 0);
    const need = record.armor.points > 0 ? armor.slots : 0;
    if (placed !== need) out.push({ check: "armor", level: "warning", message: `The armor takes ${num(need)} weapon slots; ${num(placed)} are placed.`, where: { field: "armor" }, cite: TM(168) });
    if (record.body === "quad" && ((record.armor.slots.la ?? 0) > 0 || (record.armor.slots.ra ?? 0) > 0)) out.push({ check: "armor", level: "warning", message: "A quad suit has only a body to put armor slots in.", where: { field: "armor" } });
  }
  return out;
};

const slotCheck: Check = (record, catalog) => {
  const out: BaFinding[] = [];
  const b = build(record, catalog);
  for (const loc of locationsOf(record.body)) {
    const use = b.slots[loc];
    if (use && use.used > use.capacity) out.push({ check: "slots", level: "error", message: `${locationName(loc)} holds ${num(use.capacity)} slots and ${num(use.used)} are used (armor ${num(use.armor)}, items ${num(use.items)}, ammunition ${num(use.ammo)}).`, cite: TM(163) });
    const count = b.weapons[loc] ?? 0;
    const limit = weaponLimit(record.body, loc);
    if (count > limit) out.push({ check: "slots", level: "error", message: `${locationName(loc)} has ${num(count)} weapons; the limit is ${num(limit)}.`, cite: TM(170) });
  }
  // Anti-personnel mounts (TechManual p. 170): two in an arm or the humanoid body, four in a quad's; an arm with an anti-'Mech weapon has room for one.
  for (const loc of locationsOf(record.body)) {
    const mounts = record.mounts.filter((m) => m.location === loc && isApMount(m.equipmentId === null ? undefined : catalog.byId(m.equipmentId))).length;
    const limit = loc === "body" ? (record.body === "quad" ? 4 : 2) : (b.weapons[loc] ?? 0) > 0 ? 1 : 2;
    if (mounts > limit) out.push({ check: "slots", level: "error", message: `${locationName(loc)} has ${num(mounts)} anti-personnel weapon mounts; it may have ${num(limit)}.`, cite: TM(170) });
  }
  for (const mount of record.mounts) {
    // An anti-personnel weapon may be written with no place of its own.
    if (mount.apm && mount.location === "") continue;
    if (!locationsOf(record.body).includes(mount.location as never)) out.push({ check: "slots", level: "error", message: `${mount.name || "An item"} is in "${mount.location}", which a ${record.body} suit does not have.`, where: { mountId: mount.id } });
  }
  return out;
};

const equipmentCheck: Check = (record, catalog) => {
  const out: BaFinding[] = [];
  const camo = record.mounts.filter((m) => m.equipmentId?.startsWith("ba-camo-system"));
  if (camo.length > 1) out.push({ check: "equipment", level: "error", message: "A suit may mount only one camo system.", where: { mountId: camo[1]?.id }, cite: TM(253) });
  // One parafoil, in the Body (errata v8.0 to p. 266); one remote sensor dispenser (p. 268).
  const parafoils = record.mounts.filter((m) => m.equipmentId?.startsWith("ba-parafoil"));
  if (parafoils.length > 1) out.push({ check: "equipment", level: "error", message: "A suit may mount only one parafoil.", where: { mountId: parafoils[1]?.id }, cite: TM(266) });
  const outsideBody = parafoils.find((m) => m.location !== "body");
  if (outsideBody) out.push({ check: "equipment", level: "error", message: "A parafoil can only be mounted in the Body.", where: { mountId: outsideBody.id }, cite: TM(266) });
  const dispensers = record.mounts.filter((m) => m.equipmentId?.startsWith("ba-remote-sensor-dispenser"));
  if (dispensers.length > 1) out.push({ check: "equipment", level: "error", message: "A suit may mount only one remote sensor dispenser.", where: { mountId: dispensers[1]?.id }, cite: TM(268) });
  // The boosters and the tube artillery of TO:AUE pp. 96 and 98-99: one of each booster, never both, no stealth or mimetic armor with a myomer booster, the artillery in the Body.
  const rowOf = (m: BaRecord["mounts"][number]) => (m.equipmentId === null ? undefined : catalog.byId(m.equipmentId));
  const toAue = (n: number): string => `Tactical Operations: Advanced Units and Equipment, p. ${String(n)}`;
  const mechanical = record.mounts.filter((m) => isMechanicalBooster(rowOf(m)));
  const myomer = record.mounts.filter((m) => isMyomerBooster(rowOf(m)));
  if (mechanical.length > 1) out.push({ check: "equipment", level: "error", message: "A suit may mount only one mechanical jump booster.", where: { mountId: mechanical[1]?.id }, cite: toAue(98) });
  if (myomer.length > 1) out.push({ check: "equipment", level: "error", message: "A suit may mount only one myomer booster.", where: { mountId: myomer[1]?.id }, cite: toAue(98) });
  if (mechanical.length > 0 && myomer.length > 0) out.push({ check: "equipment", level: "error", message: "A mechanical jump booster and a myomer booster cannot be combined.", where: { mountId: myomer[0]?.id }, cite: toAue(98) });
  if (myomer.length > 0 && (record.armor.type.startsWith("stealth") || record.armor.type === "mimetic")) out.push({ check: "equipment", level: "error", message: "A suit with a myomer booster may not wear stealth or mimetic armor.", where: { mountId: myomer[0]?.id }, cite: toAue(98) });
  for (const m of record.mounts.filter((x) => x.pack === true)) {
    const weapon = rowOf(m);
    if (!BA_BOOSTERS.dwp.classes.includes(record.weightClass)) out.push({ check: "equipment", level: "error", message: "Only medium, heavy and assault suits may mount a detachable weapon pack.", where: { mountId: m.id }, cite: toAue(99) });
    else if (weapon?.kind !== "weapon") out.push({ check: "equipment", level: "error", message: "A detachable weapon pack carries a weapon, and this item is not one.", where: { mountId: m.id }, cite: toAue(99) });
    else if (isMissileWeapon(weapon)) out.push({ check: "equipment", level: "error", message: "A detachable weapon pack may carry any battle armor weapon except a missile launcher or a Narc.", where: { mountId: m.id }, cite: toAue(99) });
    if (record.motive.kind === "jump" && record.motive.mp > 0) out.push({ check: "equipment", level: "note", message: "A suit carrying a detachable weapon pack cannot use its Jump MP until the pack is jettisoned.", where: { mountId: m.id }, cite: toAue(99) });
  }
  const tube = record.mounts.find((m) => isTubeArtillery(rowOf(m)) && m.location !== "body");
  if (tube) out.push({ check: "equipment", level: "error", message: "Tube artillery can only be mounted in the Body.", where: { mountId: tube.id }, cite: toAue(96) });
  if (camo.length > 0 && record.armor.type === "mimetic") out.push({ check: "equipment", level: "error", message: "A suit may mount only one camo system, and mimetic armor is one.", where: { mountId: camo[0]?.id }, cite: TM(253) });
  const cargo = record.mounts.filter((m) => isMissionEquipment(rowOf(m)));
  if (cargo.length > 1) out.push({ check: "equipment", level: "error", message: "A suit may mount only one mission equipment item.", where: { mountId: cargo[1]?.id }, cite: TM(262) });
  // Anti-personnel weapons need a mount each; armored gloves hold one more (TechManual pp. 171, 271).
  const personal = record.mounts.flatMap((m) => {
    const row = rowOf(m);
    return row && isApWeapon(m, row) && !m.squadSupport ? [{ m, row }] : [];
  });
  const apMounts = record.mounts.filter((m) => isApMount(rowOf(m))).length;
  const glove = record.body === "humanoid" && [record.manipulators.la, record.manipulators.ra].includes("armored-glove") ? 1 : 0;
  if (personal.length > apMounts + glove) out.push({ check: "equipment", level: "error", message: `${num(personal.length)} anti-personnel weapons need an anti-personnel mount each (an armored glove holds one); the suit has room for ${num(apMounts + glove)}.`, where: { mountId: personal[personal.length - 1]?.m.id }, cite: TM(271) });
  const gloveOnly = personal.filter((p) => !fitsApMount(p.row));
  for (const [i, p] of gloveOnly.entries()) {
    if (i >= glove || !fitsArmoredGlove(p.row)) out.push({ check: "equipment", level: "error", message: `${p.row.name} cannot go in an anti-personnel mount, which takes Standard infantry weapons only${glove ? ", and the armored glove cannot hold it as well" : ""}.`, where: { mountId: p.m.id }, cite: TM(262) });
  }
  for (const mount of record.mounts) {
    const row = mount.equipmentId === null ? undefined : catalog.rowFor(mount.equipmentId, record.editionId);
    if (!row) {
      if (mount.asDesigned) out.push({ check: "equipment", level: "note", message: `${mount.name || "An item"} is not in our table. It counts ${num(mount.asDesigned.kg)} kg and ${num(mount.asDesigned.slots)} ${mount.asDesigned.slots === 1 ? "slot" : "slots"}.${AS_DESIGNED}`, where: { mountId: mount.id } });
      else out.push({ check: "equipment", level: "warning", message: `${mount.name || "An item"} is not in our table.`, where: { mountId: mount.id } });
      continue;
    }
    // A mixed suit may carry either base's equipment (TO:AUE p. 189). A Clan suit takes Star League infantry weapons as its own.
    const lent = record.techBase === "clan" && (isApWeapon(mount, row) ? isStarLeagueTech(row.techBase, row.availability) : itemOffered(row, record, catalog));
    if (row.techBase !== record.techBase && !record.mixed && !lent) out.push({ check: "equipment", level: "error", message: `${row.name} is ${row.techBase === "clan" ? "Clan" : "Inner Sphere"} equipment, on a ${record.techBase === "clan" ? "Clan" : "Inner Sphere"} suit.`, where: { mountId: mount.id }, cite: TM(170) });
    if (carriesShots(row) && shotsOf(mount) === 0) out.push({ check: "equipment", level: "note", message: `${row.name} carries no ammunition.`, where: { mountId: mount.id }, cite: TM(171) });
    // The mine type chosen for a dispenser: one it does not take reads as the standard mine; one the suit may not have is advice, as any item is.
    const choices = choicesFor(row, catalog, record.editionId);
    if (choices.length > 0) {
      const chosen = chosenMunition(row, mount.munition, catalog, record.editionId);
      if (mount.munition !== undefined && !choices.some((c) => c.id === mount.munition)) out.push({ check: "equipment", level: "note", message: `${row.name} names the mine type "${mount.munition}", which it does not take; it counts as ${chosen?.name ?? "the standard mine"}.`, where: { mountId: mount.id }, cite: toAue(137) });
      else if (chosen !== undefined && !itemOffered(asEquipment(chosen, "battlearmor"), record, catalog)) out.push({ check: "equipment", level: "warning", message: `${chosen.name} is not available to this suit's tech base, year or rules level.`, where: { mountId: mount.id }, cite: page(chosen.cite) });
    }
  }
  return out;
};

/** The items a squad support mount may not hold (TechManual p. 171 as the errata v2.2 replaces it: the camo system, extended life support, HarJel, jump
 * booster, magnetic clamps, mission equipment, modular and turret mounts, space operations adaptation and another squad support weapon; those with a row here). */
const barredFromSquadMount = (row: EquipmentRow): boolean => /^ba-(camo-system|extended-life-support|space-operations-adaptation)-/.test(row.id) || isBooster(row) || isClamps(row) || isMissionEquipment(row);

/** Who carries what: the squad support weapon's own rules (TechManual p. 270) and items of a trooper the squad does not have. */
const squadCheck: Check = (record, catalog) => {
  const out: BaFinding[] = [];
  for (const m of record.mounts.filter((x) => isStray(record, x))) {
    out.push({ check: "squad", level: "error", message: `${m.name || "An item"} is carried by trooper ${num(m.trooper ?? 0)}, and the ${record.techBase === "clan" ? "Point" : "squad"} has ${num(troopersOf(record))}. Give it to another trooper or remove it.`, where: { mountId: m.id } });
  }
  const support = record.mounts.filter((m) => m.squadSupport);
  if (support.length > 0 && record.body === "quad") out.push({ check: "squad", level: "error", message: "A quad suit may not mount a squad support weapon.", where: { mountId: support[0]?.id }, cite: TM(270) });
  if (support.length > 1) out.push({ check: "squad", level: "error", message: `A suit may have one squad support weapon mount; this one has ${num(support.length)} items in it.`, where: { mountId: support[1]?.id }, cite: TM(270) });
  for (const m of support) {
    const row = m.equipmentId === null ? undefined : catalog.byId(m.equipmentId);
    if (row && barredFromSquadMount(row)) out.push({ check: "squad", level: "error", message: `A squad support mount may not hold the ${row.name.replace(/ \(Battle Armor\)$/, "")}.`, where: { mountId: m.id }, cite: TM(171) });
  }
  if (hasOwnLoads(record)) out.push({ check: "squad", level: "note", message: "Total Warfare play wants every trooper in a squad alike, except for a squad support weapon. Items one trooper carries are for games that allow them.", cite: TM(172) });
  return out;
};

/** A check of what one suit carries, run on each suit where they differ; a finding not every suit gives names the troopers who do. */
const perSuit = (check: Check): Check => (record, catalog) => {
  if (!hasOwnLoads(record)) return check(record, catalog);
  const count = troopersOf(record);
  const found = new Map<string, { finding: BaFinding; troopers: number[] }>();
  for (let trooper = 1; trooper <= count; trooper += 1) {
    for (const finding of check(suitOf(record, trooper), catalog)) {
      const key = JSON.stringify([finding.message, finding.where]);
      const seen = found.get(key);
      if (!seen) found.set(key, { finding, troopers: [trooper] });
      else if (!seen.troopers.includes(trooper)) seen.troopers.push(trooper);
    }
  }
  return [...found.values()].map(({ finding, troopers }) => (troopers.length === count ? finding : { ...finding, message: `${troopers.length === 1 ? "Trooper" : "Troopers"} ${troopers.join(", ")}: ${finding.message}` }));
};

/** The dates of what the suit uses, against its year: a part the books date later is advice, with its printed years. */
const datesCheck: Check = (record, catalog) => {
  const out: BaFinding[] = [];
  const say = (what: string, row: Dated, where?: BaFinding["where"], techBase = record.techBase) => {
    const phase = phaseOf(row, { ...record, techBase });
    const printed = (techBase === "clan" ? (row.clanAvailability ?? row.availability) : row.availability)[0]?.from;
    const proto = techBase === "clan" ? (row.clanPrototypeYear ?? row.prototypeYear) : row.prototypeYear;
    if (!baseFits(row, techBase)) out.push({ check: "dates", level: "error", message: `${what} is ${row.techBase === "clan" ? "Clan" : "Inner Sphere"} technology only.`, ...(where ? { where } : {}), cite: page(row.datesCite) });
    else if (phase === null && record.year !== null) out.push({ check: "dates", level: "warning", message: `${what} is not available in ${num(record.year)}. ${datesText(proto, printed)}.`, ...(where ? { where } : {}), cite: page(row.datesCite) });
    else if (phase === "prototype") out.push({ check: "dates", level: "note", message: prototypeNote(what, record, datesText(proto, printed)).message, prototype: prototypeNote(what, record, datesText(proto, printed)).prototype, ...(where ? { where } : {}), cite: page(row.datesCite) });
  };
  const cls = weightClassOf(record.weightClass);
  if (cls) say(`${cls.label} battle armor`, cls, { field: "weightClass" });
  const armor = ARMOR_TYPES.find((row) => row.id === record.armor.type);
  if (armor && record.armor.points > 0) say(`${armor.label} armor`, armor, { field: "armor" }, armorBaseOf(record));
  for (const id of new Set([record.manipulators.la, record.manipulators.ra])) {
    const row = MANIPULATORS.find((m) => m.id === id);
    if (row && record.body === "humanoid" && id !== "none") say(row.label, row, { field: "manipulators" });
  }
  if (record.body === "humanoid" && (record.manipulators.laAdaptor || record.manipulators.raAdaptor)) say(MODULAR_ADAPTOR.label, MODULAR_ADAPTOR, { field: "manipulators" });
  const kind = record.motive.kind;
  // A mixed suit may carry either base's movement equipment, with that base's dates (TO:AUE p. 189).
  if (isMotive(kind)) say(MOTIVE[kind].label, MOTIVE[kind], { field: "motive" }, record.mixed === true ? (MOTIVE[kind].techBase ?? record.techBase) : record.techBase);
  for (const mount of record.mounts) {
    const row = mount.equipmentId === null ? undefined : catalog.rowFor(mount.equipmentId, record.editionId);
    if (!row) continue;
    const phase = itemPhase(row, record, catalog);
    if (phase === null && record.year !== null) out.push({ check: "dates", level: "warning", message: `${row.name} is not available in ${num(record.year)}.`, where: { mountId: mount.id }, cite: page(row.cite) });
    else if (phase === "prototype") {
      const said = prototypeNote(row.name, record, datesText(row.prototypeYear, row.availability[0]?.from), row.prototypeLevel);
      out.push({ check: "dates", level: "note", message: said.message, prototype: said.prototype, where: { mountId: mount.id }, cite: page(row.cite) });
    }
  }
  return out;
};

/** The lowest rules level that accepts everything on the suit, against the level the record is at. */
const levelCheck: Check = (record, catalog) => {
  const at: RulesLevel = record.rulesLevel ?? "standard";
  let needed: RulesLevel = "standard";
  const raise = (level: RulesLevel) => {
    if (LEVEL_ORDER.indexOf(level) > LEVEL_ORDER.indexOf(needed)) needed = level;
  };
  const dated = [
    [weightClassOf(record.weightClass), record.techBase],
    [record.armor.points > 0 ? armorTypeOf(record.armor.type) : undefined, armorBaseOf(record)],
  ] as const;
  for (const [row, techBase] of dated) if (row) raise(levelIn(row.rulesLevel ?? "standard", phaseOf(row, { ...record, techBase })));
  for (const mount of record.mounts) {
    const row = mount.equipmentId === null ? undefined : catalog.rowFor(mount.equipmentId, record.editionId);
    if (row) raise(levelIn(equipmentLevel(row), itemPhase(row, record, catalog), row.prototypeLevel));
  }
  return levelAtLeast(at, needed) ? [] : [{ check: "level", level: "error", message: `The suit needs ${levelRow(needed).label} rules and the unit is at ${levelRow(at).label}.`, where: { field: "rulesLevel" } }];
};

/** The design as the mark sees it: everything but the name, notes, picture, level and mark itself. */
export function designKey(record: BaRecord): string {
  const design: Record<string, unknown> = { ...record };
  for (const key of ["name", "notes", "picture", "official", "rulesLevel", "id"]) delete design[key];
  design.mounts = record.mounts.map((m) => canon({ ...m, id: undefined })).sort();
  return canon(design);
}
/** Marks the record OFFICIAL in the named book, keeping the design as it is now. Does nothing without a book. */
export function markOfficial(draft: BaRecord, book: string, pageNumber?: number | null): void {
  const named = book.trim();
  if (!named) return;
  draft.official = { status: "official", book: named, design: designKey(draft), ...(pageNumber !== undefined && pageNumber !== null && Number.isInteger(pageNumber) && pageNumber > 0 ? { page: pageNumber } : {}) };
}
/** OFFICIAL only while the design is the marked one. */
export function officialState(record: BaRecord): OfficialState {
  const mark = record.official;
  const book = mark?.book?.trim();
  if (mark?.status !== "official" || !book || mark.design === undefined) return { official: false };
  if (mark.design !== designKey(record)) return { official: false, changedFrom: book };
  return mark.page === undefined ? { official: true, book } : { official: true, book, page: mark.page };
}
const officialCheck: Check = (record) => {
  const state = officialState(record);
  return !state.official && state.changedFrom !== undefined ? [{ check: "official", level: "note", message: `Marked official, but ${officialLabel(state).detail}.`, where: { field: "official" } }] : [];
};

export const BA_CHECKS: { id: string; run: Check }[] = [
  { id: "type", run: typeCheck }, { id: "year", run: yearCheck }, { id: "weight", run: perSuit(weightCheck) }, { id: "motive", run: perSuit(motiveCheck) }, { id: "manipulators", run: manipulatorCheck }, { id: "armor", run: armorCheck },
  { id: "slots", run: perSuit(slotCheck) }, { id: "squad", run: squadCheck }, { id: "equipment", run: perSuit(equipmentCheck) }, { id: "dates", run: datesCheck }, { id: "level", run: levelCheck }, { id: "official", run: officialCheck },
];

/** Every finding for the suit. Never throws: a check that fails on a record it does not understand gives a note. */
export function checkBa(record: BaRecord, catalog: Catalog): BaFinding[] {
  // An edition whose book lists fixed suits checks the choice of suit, tech base, troopers and weapon set, and nothing of the construction.
  const ruleset = rulesetOf(record.editionId);
  if (listedUnits(ruleset)) return checkListed(record, ruleset, catalog);
  return raiseForPrototypes(record, record.rulesLevel ?? "standard", (rated) => checksOf(rated, catalog));
}

function checksOf(record: BaRecord, catalog: Catalog): BaFinding[] {
  return BA_CHECKS.flatMap((check): BaFinding[] => {
    try {
      return check.run(record, catalog);
    } catch {
      return [{ check: check.id, level: "note" as const, message: `The ${check.id} check could not read this suit.` }];
    }
  });
}
