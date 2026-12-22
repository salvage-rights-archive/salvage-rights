// The formulas: the items whose weight or slots the books scale with the unit. A catalog row names one in its `tons` or
// `slots` (a string); `resolveFormula` evaluates it. Most are one line of the SCALED table: a share of the unit's tonnage
// (or of its engine's weight, or of a size the player chose), a rounding rule and optional extras, so a new ratio item is
// a table entry, not a function. The few that read other mounts or a printed band are plain functions. Pure; nothing throws.
import { CONTROL_SYSTEM_WEIGHTS, controlSystemTons } from "../data/control-systems";
import { rulesetOf } from "../data/rulesets";
import { bodyOf, engineRatingOf, engineTons, walkMP } from "./mech";
import type { Catalog, EquipmentRow } from "./catalog";
import { HEAT_SINK_RULES } from "../data/chassis";
import type { MechRecord, Mount } from "./mech";

/**
 * Whether an armored component armors the cockpit, which takes a ton of armor where any other part takes half a ton a slot. Every edition that has the rule says so: Maximum Tech p. 62 ("The only
 * exception is the cockpit, which takes 1 ton of armor"; 1999 and Revised alike), Tactical Operations p. 282 and TO:AUE p. 95. The current books count a command console as part of the cockpit
 * ("cockpit systems (including Cockpit Command Consoles)", added to Tactical Operations by errata), the ton being added once to the cockpit's weight; Maximum Tech names the cockpit alone, so a
 * console there pays by the slot. The price stays 150,000 a slot everywhere (Maximum Tech p. 87, TO:AUE p. 217).
 */
export const armorsCockpit = (mount: Pick<Mount, "armors" | "linkedTo">, record: Pick<MechRecord, "mounts" | "editionId">): boolean => {
  if (mount.linkedTo === undefined) return /cockpit/i.test(mount.armors ?? "");
  return rulesetOf(record.editionId).rules === undefined && record.mounts.some((m) => m.id === mount.linkedTo && m.equipmentId?.startsWith("cockpit-command-console") === true);
};

export type Formula = (row: EquipmentRow, record: MechRecord, catalog: Catalog, mount?: Mount) => number;

type Rounding = "ceil" | "ceil-half" | "round";
/** value = of / divide (or of x times), rounded, plus `add`. `of` is what it scales with; `quad` replaces the divisor on a quad
 * ('Mech); `perAmount` multiplies by the size the player chose for the mount (Jump MP, tons), default 1. */
interface Scaled {
  of: "tons" | "engine";
  divide?: number;
  times?: number;
  quad?: number;
  round: Rounding;
  add?: number;
  perAmount?: true;
}
const ceilHalf = (x: number) => Math.ceil(x * 2 - 1e-9) / 2;
const ROUND: Record<Rounding, (x: number) => number> = { ceil: (x) => Math.ceil(x - 1e-9), "ceil-half": ceilHalf, round: Math.round };

function scaled(spec: Scaled): Formula {
  return (_row, record, _catalog, mount) => {
    const base = spec.of === "tons" ? record.tons : (engineTons(record.chassis.engine.type, engineRatingOf(record)) ?? 0);
    const divisor = bodyOf(record.configuration) === "quad" && spec.quad !== undefined ? spec.quad : spec.divide;
    const raw = divisor !== undefined ? base / divisor : base * (spec.times ?? 1);
    return ROUND[spec.round](raw * (spec.perAmount ? (mount?.amount ?? 1) : 1)) + (spec.add ?? 0);
  };
}

/** Weight-class bands, as the books print them: light 10-35, medium 40-55, heavy 60-75, assault 80 and over. */
const weightClass = (tons: number) => (tons <= 35 ? 1 : tons <= 55 ? 2 : tons <= 75 ? 3 : 4);

function directFireTons(record: MechRecord, catalog: Catalog): number {
  let total = 0;
  for (const mount of record.mounts) {
    const row = mount.equipmentId === null ? undefined : catalog.byId(mount.equipmentId);
    if (row?.directFire) total += catalog.factsOf(mount, record)?.tons ?? 0;
  }
  return total;
}

/** The weight of a jump jet: the Jump Jets Table's bands (TechManual p. 51), or the one figure an edition prints at every tonnage (Battledroids, p. 24). */
const jumpJet: Formula = (_row, record) => rulesetOf(record.editionId).rules?.jumpJet?.tonsPerMp ?? (record.tons <= 55 ? 0.5 : record.tons <= 85 ? 1 : 2);

const SCALED: Record<string, Scaled> = {
  // MASC (TechManual p. 52): 5 percent of the tonnage (Inner Sphere) or 4 percent (Clan), rounded normally; slots the same.
  "masc-is": { of: "tons", divide: 20, round: "round" },
  "masc-clan": { of: "tons", times: 0.04, round: "round" },
  // Hatchet (TM p. 220) and sword slots (p. 237); claws and talons (TO:AUE p. 100), lance and mace (p. 100): one ton and one slot
  // for every 15, 20 or 10 tons of the 'Mech, rounded up.
  "ceil-tons-15": { of: "tons", divide: 15, round: "ceil" },
  "ceil-tons-20": { of: "tons", divide: 20, round: "ceil" },
  "ceil-tons-10": { of: "tons", divide: 10, round: "ceil" },
  // Sword weight (TM p. 237); retractable blade (p. 237): the same plus half a ton for the mechanism, and one more slot.
  "sword-tons": { of: "tons", divide: 20, round: "ceil-half" },
  "blade-tons": { of: "tons", divide: 20, round: "ceil-half", add: 0.5 },
  "blade-slots": { of: "tons", divide: 20, round: "ceil", add: 1 },
  // Actuator Enhancement System (TO:AUE p. 90): tonnage over 35 (over 50 on a quad), up to the half ton, for each component.
  "aes-tons": { of: "tons", divide: 35, quad: 50, round: "ceil-half" },
  // Partial wing (p. 104): 7 percent of the tonnage (Inner Sphere) or 5 percent (Clan), up to the half ton, for the whole wing.
  "partial-wing-is": { of: "tons", times: 0.07, round: "ceil-half" },
  "partial-wing-clan": { of: "tons", times: 0.05, round: "ceil-half" },
  // Mechanical jump boosters (p. 104): 5 percent of the tonnage for every Jumping MP chosen, up to the half ton, for all legs.
  "jump-booster": { of: "tons", times: 0.05, round: "ceil-half", perAmount: true },
  // Tracks and environmental sealing (TechManual pp. 213, 249): a tenth of the unit, up to the half ton. Extended fuel tank (p. 244): a tenth of the engine.
  "tenth-tons": { of: "tons", divide: 10, round: "ceil-half" },
  // Lobster claws (BattleTechnology issue 09, p. 59): 20 percent of the 'Mech's weight, up to the half ton.
  "lobster-claws": { of: "tons", times: 0.2, round: "ceil-half" },
  "limited-amphibious-tons": { of: "tons", divide: 25, round: "ceil-half" },
  // A QuadVee's wheels: 15 percent of the unit, rounded up to the half ton (IO:AE printed p.128).
  "wheels-tons": { of: "tons", times: 0.15, round: "ceil-half" },
  // IndustrialMech environmental sealing (TechManual printed p.70, Enviro-Sealing table): 10 percent, rounded up to the full ton.
  "ceil-tenth-tons": { of: "tons", divide: 10, round: "ceil" },
  "fuel-tank-tons": { of: "engine", divide: 10, round: "ceil-half" },
  // Booby trap (p. 108): a tenth of the 'Mech, up to the half ton.
  "booby-trap": { of: "tons", divide: 10, round: "ceil-half" },
  "chain-drape": { of: "tons", divide: 10, round: "ceil-half" },
  // Drone operating system (TO:AUE p. 118): a tenth of the unit, up to the half ton, plus the half-ton sensor system the rules require with it, counted as part of the item.
  "drone-os-tons": { of: "tons", divide: 10, round: "ceil-half", add: 0.5 },
  // Supercharger (p. 156): a tenth of the engine's weight, up to the half ton.
  supercharger: { of: "engine", divide: 10, round: "ceil-half" },
  // VTOL jet booster (TO:AUE p. 162): a tenth of the vehicle's engine weight, up to the half ton; the vehicle editor works it from its own engine (itemFacts).
  "vtol-booster-tons": { of: "engine", divide: 10, round: "ceil-half" },
  // Tandem rotor (fan-made, docs/house-rule-thin-atmosphere.md): the second rotor head and its sync shaft, 2.5 percent of the VTOL on top of the 10 percent rotor, up to the half ton.
  "tandem-rotor-tons": { of: "tons", times: 0.025, round: "ceil-half" },
  // Armored motive system (TO:AUE p. 95): 15 percent (Inner Sphere) or 10 percent (Clan) of the vehicle, quarter tons rounded up to the half ton.
  "armored-motive-is": { of: "tons", times: 0.15, round: "ceil-half" },
  "armored-motive-clan": { of: "tons", times: 0.1, round: "ceil-half" },
};

export const FORMULAS: Record<string, Formula> = {
  ...Object.fromEntries(Object.entries(SCALED).map(([name, spec]) => [name, scaled(spec)])),
  // Solaris7 Custom Weaponry (Fan-made; docs/solaris7-weapons-figures.md). Each is the page's own rule; the rounding is ours where the page gives none.
  // Katana II (page 2657): 7 tons on a 100-ton 'Mech, so 7 percent of the tonnage, to the half ton.
  "s7-katana-ii-tons": (_row, record) => ceilHalf(record.tons * 0.07),
  // Heat Lance (page 2466): 1.5 tons for every 10 tons of 'Mech, or part of 10.
  "s7-heat-lance-tons": (_row, record) => Math.ceil(record.tons / 10 - 1e-9) * 1.5,
  // 'Mech Drill (page 2061): 1 ton and 1 slot on a light 'Mech, 2 on a medium, 3 on a heavy, 5 on an assault.
  "s7-drill-tons": (_row, record) => [1, 2, 3, 5][weightClass(record.tons) - 1] ?? 5,
  // Ram-fist Power-punch (page 2012) weighs four jump jets of the 'Mech's weight; the Ram-Kick Power-Kick (page 2007) two.
  "s7-ram-fist-tons": (row, record, catalog, mount) => 4 * jumpJet(row, record, catalog, mount),
  "s7-ram-kick-tons": (row, record, catalog, mount) => 2 * jumpJet(row, record, catalog, mount),
  // Aquamech propulsion (page 1298): 1 ton for each Running MP (the Walking MP times 1.5, rounded up).
  "s7-running-mp-tons": (_row, record) => Math.ceil((walkMP(record) ?? 0) * 1.5),
  // Emergency cryogenic coolant (page 2178): the weight of the weapons that make more than 3 heat, over 10, rounded normally; its slots by weight class
  // (light 9, medium 12, heavy 16, assault 19: the page's per-location counts summed).
  "s7-cryo-tons": (_row, record, catalog) => {
    let hot = 0;
    for (const mount of record.mounts) {
      const row = mount.equipmentId === null ? undefined : catalog.byId(mount.equipmentId);
      if (row?.kind === "weapon" && (row.heat ?? 0) > 3) hot += catalog.factsOf(mount, record)?.tons ?? 0;
    }
    return Math.max(1, Math.round(hot / 10));
  },
  "s7-cryo-slots": (_row, record) => [9, 12, 16, 19][weightClass(record.tons) - 1] ?? 19,
  // Conversion gear (docs/fan-tro-transformables.md): the chosen share of the unit's mass, rounded up to the half ton.
  "conversion-gear-tons": (row, record, _catalog, mount) => ceilHalf((record.tons * (mount?.amount ?? row.amount?.min ?? 10)) / 100),
  // Jump pack (TO:AUE p. 105): the tons the player chose.
  "chosen-tons": (row, _record, _catalog, mount) => mount?.amount ?? row.amount?.min ?? 0,
  // One slot for each ton of the chosen size or fraction of one (cargo, communications equipment and fuel tanks on a 'Mech, TM pp. 212, 239, 244).
  "ceil-amount": (row, _record, _catalog, mount) => Math.ceil(mount?.amount ?? row.amount?.min ?? 0),
  // Jump Jets table (TM p. 51): per jet, by 'Mech tonnage band 10-55, 60-85, 90-100.
  "jump-jet": jumpJet,
  // Improved jump jets (p. 51): twice the standard weight per jet (two slots, in the data).
  "improved-jump-jet": (row, record, catalog, mount) => 2 * jumpJet(row, record, catalog, mount),
  // Targeting computer (p. 238): the weight of the record's direct-fire weapons over 4 (Inner Sphere) or 5 (Clan), rounded up.
  "targeting-computer-is": (_row, record, catalog) => Math.ceil(directFireTons(record, catalog) / 4),
  "targeting-computer-clan": (_row, record, catalog) => Math.ceil(directFireTons(record, catalog) / 5),
  // Ladder (TechManual p. 245): 100 kg for each 20 meters of length, or part of 20, to a longest of 100 meters.
  "ladder-tons": (row, _record, _catalog, mount) => Math.ceil((mount?.amount ?? row.amount?.min ?? 0) / 20) / 10,
  // A fuel tank takes a slot for each ton of its weight, or part of one (TechManual p. 244).
  "fuel-tank-slots": (row, record, catalog, mount) => Math.ceil(FORMULAS["fuel-tank-tons"]?.(row, record, catalog, mount) ?? 0),
  // Turret (TechManual p. 98, Combat Vehicle construction): a tenth of the weight of everything mounted in it, up to the half ton. What is
  // mounted in a turret is every mount whose `linkedTo` is the turret mount's id; a turret inside a turret is not counted, nor the armored
  // component that armors the turret itself (it is linked to the turret too, and is weighed from the turret's slots, not held in it).
  "turret-tons": (_row, record, catalog, mount) => {
    if (!mount) return 0;
    let held = 0;
    for (const other of record.mounts) {
      if (other.linkedTo !== mount.id || other.id === mount.id) continue;
      const row = other.equipmentId === null ? undefined : catalog.byId(other.equipmentId);
      if (row?.tons === "turret-tons" || row?.tons === "extendable-turret-tons" || row?.tons === "armored-component-tons") continue;
      held += catalog.factsOf(other, record)?.tons ?? 0;
    }
    return ceilHalf(held / 10) || 0; // an empty turret is 0, not -0
  },
  // Extendable turret (Thunder's idea, data/extendable-turret.ts rule B): a fifth of the weight of the weapons linked to it, rounded up to the half ton
  // (the rounding is ours). Another turret linked to it is not counted, as in "turret-tons".
  "extendable-turret-tons": (_row, record, catalog, mount) => {
    if (!mount) return 0;
    let held = 0;
    for (const other of record.mounts) {
      if (other.linkedTo !== mount.id || other.id === mount.id) continue;
      const row = other.equipmentId === null ? undefined : catalog.byId(other.equipmentId);
      if (row?.tons === "turret-tons" || row?.tons === "extendable-turret-tons" || row?.tons === "armored-component-tons") continue;
      held += catalog.factsOf(other, record)?.tons ?? 0;
    }
    return ceilHalf(held / 5) || 0;
  },
  // Hand-held weapon (Maximum Tech pp. 79-80): the weight of everything it holds (its weapons, single heat sinks and ammunition), and of the armor it mounts, a sixteenth of a ton a point up to the half ton
  // (our reading of p. 79: the armor is weighed as a 'Mech's is). What it holds is every mount whose `heldIn` is the weapon's id.
  "hand-held-tons": (_row, record, catalog, mount) => {
    if (!mount) return 0;
    let held = 0;
    for (const other of record.mounts) {
      if (other.heldIn !== mount.id) continue;
      // A single heat sink weighs its ton here; the catalog row carries none, the chassis rule giving the sinks of a 'Mech theirs.
      held += (other.equipmentId !== null && catalog.byId(other.equipmentId)?.kind === "heat-sink" ? HEAT_SINK_RULES.tonsEach : catalog.factsOf(other, record)?.tons) ?? 0;
    }
    return Math.round((held + ceilHalf((mount.amount ?? 0) / 16)) * 1000) / 1000;
  },
  // Armored component (TO:AUE p. 95, Armored Components): half a ton for every slot of the component it armors, at least half a ton. The component is the
  // mount it is linked to; one linked to no item stands for that many slots of a fixed part (engine, gyro, cockpit, an actuator), its `amount`, at least one.
  // The cockpit is the exception in every edition: a ton, once (see `armorsCockpit`).
  "armored-component-tons": (_row, record, catalog, mount) => {
    const armored = record.mounts.find((m) => m.id === mount?.linkedTo);
    if (mount && armorsCockpit(mount, record)) return record.mounts.find((m) => m.equipmentId?.startsWith("armored-component") && armorsCockpit(m, record))?.id === mount.id ? 1 : 0;
    const slots = armored ? (catalog.factsOf(armored, record)?.slots ?? 0) : Math.max(1, mount?.amount ?? 1);
    return Math.max(0.5, slots * 0.5);
  },
  // Dumper (TechManual p. 243): 5 percent of the cargo it is assigned to, up to the half ton. The cargo is the mount it is linked to.
  "dumper-tons": (_row, record, catalog, mount) => {
    const cargo = record.mounts.find((m) => m.id === mount?.linkedTo);
    return ceilHalf((cargo ? (catalog.factsOf(cargo, record)?.tons ?? 0) : 0) * 0.05) || 0;
  },
  // Maximum Tech, Revised (Level Three), a vehicle's additions. Amphibious equipment (p. 68): a tenth of the vehicle's structure, itself a tenth of its tons up to the half ton, and so up to the half ton again (our reading of
  // p. 68, which prints no rounding: every weight in the book rounds to the half ton).
  "amphibious-tons": (_row, record) => ceilHalf(ceilHalf(record.tons / 10) / 10),
  // Vehicle jump jets (p. 70) weigh as a 'Mech's jets of the vehicle's tonnage, a jet for each Jumping MP chosen.
  "vehicle-jump-tons": (row, record, catalog, mount) => jumpJet(row, record, catalog, mount) * Math.max(1, mount?.amount ?? row.amount?.min ?? 1),
  // The drone carrier's sensor package (p. 71): 2 tons and half a ton for each drone it controls.
  "drone-carrier-tons": (row, _record, _catalog, mount) => 2 + 0.5 * Math.max(1, mount?.amount ?? row.amount?.min ?? 1),
  // The smart robotic control system (IO:AE pp. 134-135): nothing on a unit under 10 tons; else a share of its tonnage by unit type (5 percent for 'Mechs,
  // vehicles, fighters and small craft), up to the half ton.
  // The other control systems read the same tables (data/control-systems.ts), by the unit type where the record has one.
  ...Object.fromEntries(Object.keys(CONTROL_SYSTEM_WEIGHTS).map((name): [string, Formula] => [name, (_row, record, _catalog, mount) => controlSystemTons(name, record.tons, (record as { unitType?: string }).unitType, mount?.amount) ?? 0])),
  // AES slots (TO:AUE p. 90): one per weight class of the 'Mech.
  "aes-slots": (_row, record) => weightClass(record.tons),
};

/** The damage of a physical weapon as the record sheet prints it: the wielder's tonnage over a divisor, rounded up to the whole point.
 * Hatchet: tons over 5 (TechManual p. 220). Sword: tons over 10, plus 1 (p. 237). Retractable blade: tons over 10 (p. 237).
 * Claws: tons over 7 (TO:AUE p. 100). Mace: tons over 4 (TO:AUE p. 216, the combat data table's 1/4T). */
export function physicalDamage(kind: "hatchet" | "sword" | "blade" | "claws" | "mace" | "lance", tons: number): number {
  const up = (divisor: number) => Math.ceil(tons / divisor - 1e-9);
  return kind === "hatchet" || kind === "lance" ? up(5) : kind === "sword" ? up(10) + 1 : kind === "claws" ? up(7) : kind === "mace" ? up(4) : up(10);
}

/** What Talons add to one kick (TO:AUE printed p.103): the kick is the unit's tonnage over 5 rounded up, doubled by Triple-Strength Myomer, and the Talons make it 1.5
 * times that, rounded to the nearest whole number with .5 up. The kick without them is the part that is not Talons', so the figure is the difference. */
export function talonsAddedDamage(tons: number, tsm: boolean): number {
  const kick = Math.ceil(tons / 5 - 1e-9) * (tsm ? 2 : 1);
  return Math.floor(kick * 1.5 + 0.5 + 1e-9) - kick;
}

/** The value of a formula for a mount; undefined when the name is not a formula. */
export function resolveFormula(name: string, row: EquipmentRow, record: MechRecord, catalog: Catalog, mount?: Mount): number | undefined {
  return Object.hasOwn(FORMULAS, name) ? FORMULAS[name]?.(row, record, catalog, mount) : undefined;
}
