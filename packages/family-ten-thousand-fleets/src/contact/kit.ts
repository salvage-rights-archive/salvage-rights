// The infantry kit, from docs/ten-thousand-fleets/16-first-person.md §4. A trooper is not a tank and is not priced
// like one: the table's tonne budget is wrong for a person, so Contact carries a kilogram allowance and a separate
// Requisition price built from the same factors `requisitionValue` uses. Weight is a tactical choice, not a costume:
// everything over the allowance costs movement and makes the trooper easier to hit.
//
// The doc's worked-kit table disagrees with its own item weights (the breacher sums to 18.1 kg, not 22.9), so this
// module follows the item table and the formula. The prices it produces are the authoritative ones.

export type KitRole = "line" | "assault" | "heavy";

/** Carry allowance in kilograms, by role. */
export const CARRY_ALLOWANCE_KG: Readonly<Record<KitRole, number>> = {
  line: 30,
  assault: 40,
  heavy: 50,
};

export const ROLE_LABEL: Readonly<Record<KitRole, string>> = {
  line: "Line",
  assault: "Assault",
  heavy: "Heavy weapons",
};

export type ItemKind = "weapon" | "plate" | "ammo" | "gadget" | "support";

export interface KitItem {
  readonly id: string;
  readonly name: string;
  readonly kind: ItemKind;
  readonly kg: number;
  /** Defence bonus for a plate. */
  readonly defence?: number;
}

export const KIT_ITEMS: Readonly<Record<string, KitItem>> = {
  "infantry-rifle": { id: "infantry-rifle", name: "Infantry rifle", kind: "weapon", kg: 4.0 },
  "flechette-rifle": { id: "flechette-rifle", name: "Flechette rifle", kind: "weapon", kg: 4.2 },
  "marksman-rifle": { id: "marksman-rifle", name: "Marksman rifle", kind: "weapon", kg: 6.8 },
  shotgun: { id: "shotgun", name: "Combat shotgun", kind: "weapon", kg: 3.9 },
  "squad-automatic": { id: "squad-automatic", name: "Squad automatic", kind: "weapon", kg: 7.4 },
  "heavy-machine-gun": { id: "heavy-machine-gun", name: "Heavy machine gun", kind: "weapon", kg: 12.5 },
  "man-portable-missile": {
    id: "man-portable-missile",
    name: "Man-portable missile",
    kind: "weapon",
    kg: 8.5,
  },
  "psionic-rifle": { id: "psionic-rifle", name: "Psionic rifle", kind: "weapon", kg: 5.6 },
  "plate-light": { id: "plate-light", name: "Plate, light", kind: "plate", kg: 8, defence: 1 },
  "plate-medium": { id: "plate-medium", name: "Plate, medium", kind: "plate", kg: 16, defence: 2 },
  "plate-heavy": { id: "plate-heavy", name: "Plate, heavy", kind: "plate", kg: 24, defence: 3 },
  grenade: { id: "grenade", name: "Fragmentation grenade", kind: "gadget", kg: 0.4 },
  mine: { id: "mine", name: "Ground mine", kind: "gadget", kg: 2.6 },
  charge: { id: "charge", name: "Demolition charge", kind: "gadget", kg: 1.8 },
  medkit: { id: "medkit", name: "Medkit", kind: "gadget", kg: 1.5 },
  tripod: { id: "tripod", name: "Tripod", kind: "support", kg: 6.0 },
  sling: { id: "sling", name: "Sling", kind: "support", kg: 0.5 },
};

/** What one reload weighs, and how many rounds it holds. Anything not listed reloads nothing. */
export interface Reload {
  readonly id: string;
  readonly name: string;
  readonly kg: number;
  readonly rounds: number;
  readonly forWeapon: string;
}

export const RELOADS: Readonly<Record<string, Reload>> = {
  "rifle-magazine": { id: "rifle-magazine", name: "Rifle magazine", kg: 0.4, rounds: 30, forWeapon: "infantry-rifle" },
  "flechette-magazine": { id: "flechette-magazine", name: "Flechette magazine", kg: 0.4, rounds: 30, forWeapon: "flechette-rifle" },
  "marksman-magazine": { id: "marksman-magazine", name: "Marksman magazine", kg: 0.6, rounds: 10, forWeapon: "marksman-rifle" },
  "shotgun-shells": { id: "shotgun-shells", name: "Shotgun shells", kg: 0.3, rounds: 8, forWeapon: "shotgun" },
  "saw-drum": { id: "saw-drum", name: "SAW drum", kg: 0.9, rounds: 60, forWeapon: "squad-automatic" },
  "hmg-belt": { id: "hmg-belt", name: "HMG belt", kg: 2.1, rounds: 100, forWeapon: "heavy-machine-gun" },
  "missile-round": { id: "missile-round", name: "Missile round", kg: 1.4, rounds: 1, forWeapon: "man-portable-missile" },
  "psionic-cell": { id: "psionic-cell", name: "Psionic cell", kg: 0.8, rounds: 20, forWeapon: "psionic-rifle" },
};

/** Which reload a weapon uses. */
export const RELOAD_FOR: Readonly<Record<string, string>> = {
  "infantry-rifle": "rifle-magazine",
  "flechette-rifle": "flechette-magazine",
  "marksman-rifle": "marksman-magazine",
  shotgun: "shotgun-shells",
  "squad-automatic": "saw-drum",
  "heavy-machine-gun": "hmg-belt",
  "man-portable-missile": "missile-round",
  "psionic-rifle": "psionic-cell",
};

export interface KitLoadout {
  readonly role: KitRole;
  readonly weaponId: string;
  /** Reloads carried. The one in the weapon counts as the first. */
  readonly reloads: number;
  readonly plateId?: string;
  readonly grenades?: number;
  readonly mines?: number;
  readonly charges?: number;
  readonly medkits?: number;
  readonly tripod?: boolean;
  readonly sling?: boolean;
}

export interface KitLine {
  readonly item: KitItem;
  readonly count: number;
  readonly kg: number;
}

const push = (lines: KitLine[], item: KitItem, count: number): void => {
  if (count <= 0) return;
  lines.push({ item, count, kg: Math.round(item.kg * count * 10) / 10 });
};

/** The loadout itemised, in the order a reader would pack it. */
export const kitLines = (loadout: KitLoadout): readonly KitLine[] => {
  const lines: KitLine[] = [];
  const weapon = KIT_ITEMS[loadout.weaponId];
  if (weapon !== undefined) push(lines, weapon, 1);
  const reloadId = RELOAD_FOR[loadout.weaponId];
  const reload = reloadId === undefined ? undefined : RELOADS[reloadId];
  if (reload !== undefined) {
    push(lines, { id: reload.id, name: reload.name, kind: "ammo", kg: reload.kg }, loadout.reloads);
  }
  const plate = loadout.plateId === undefined ? undefined : KIT_ITEMS[loadout.plateId];
  if (plate !== undefined) push(lines, plate, 1);
  const grenade = KIT_ITEMS.grenade;
  const mine = KIT_ITEMS.mine;
  const charge = KIT_ITEMS.charge;
  const medkit = KIT_ITEMS.medkit;
  if (grenade !== undefined) push(lines, grenade, loadout.grenades ?? 0);
  if (mine !== undefined) push(lines, mine, loadout.mines ?? 0);
  if (charge !== undefined) push(lines, charge, loadout.charges ?? 0);
  if (medkit !== undefined) push(lines, medkit, loadout.medkits ?? 0);
  const tripod = KIT_ITEMS.tripod;
  const sling = KIT_ITEMS.sling;
  if (loadout.tripod === true && tripod !== undefined) push(lines, tripod, 1);
  if (loadout.sling === true && sling !== undefined) push(lines, sling, 1);
  return lines;
};

export const kitWeight = (loadout: KitLoadout): number =>
  Math.round(kitLines(loadout).reduce((total, line) => total + line.kg, 0) * 10) / 10;

export interface Overweight {
  readonly overKg: number;
  /** One MP per started 5 kg over the allowance. */
  readonly mpPenalty: number;
  /** Enemy to-hit bonus for the same reason. */
  readonly toHitPenalty: number;
}

/** §4.1: every started 5 kg over the allowance costs 1 MP and adds 1 to enemy to-hit. */
export const overweight = (loadout: KitLoadout): Overweight => {
  const overKg = Math.max(0, Math.round((kitWeight(loadout) - CARRY_ALLOWANCE_KG[loadout.role]) * 10) / 10);
  const steps = Math.ceil(overKg / 5);
  return { overKg, mpPenalty: steps, toHitPenalty: steps };
};

export type Quality = "green" | "regular" | "veteran" | "elite";

export const QUALITY_FACTOR: Readonly<Record<Quality, number>> = {
  green: 0.8,
  regular: 1.0,
  veteran: 1.2,
  elite: 1.5,
};

/**
 * §4.2: the same factors `requisitionValue` uses — mass in tonnes, the plate's defence bonus, and the gadgets — with
 * the table's quality factor on top.
 */
export const kitPrice = (loadout: KitLoadout, quality: Quality = "regular"): number => {
  const lines = kitLines(loadout);
  const massKg = lines.reduce((total, line) => total + line.kg, 0);
  const plate = loadout.plateId === undefined ? undefined : KIT_ITEMS[loadout.plateId];
  const defence = plate?.defence ?? 0;
  const gadgets = lines
    .filter((line) => line.item.kind === "gadget")
    .reduce((total, line) => total + line.count, 0);
  return Math.round((massKg / 1000 * 800 + defence * 40 + gadgets * 25) * QUALITY_FACTOR[quality]);
};

/** Total rounds carried, for the ammo counter the HUD reads. */
export const roundsCarried = (loadout: KitLoadout): number => {
  const reloadId = RELOAD_FOR[loadout.weaponId];
  const reload = reloadId === undefined ? undefined : RELOADS[reloadId];
  if (reload === undefined) return 0;
  return reload.rounds * loadout.reloads;
};

/** The things §4.3 refuses, as sentences a console can print. Empty means the kit is legal. */
export const kitProblems = (loadout: KitLoadout): readonly string[] => {
  const problems: string[] = [];
  const weapon = KIT_ITEMS[loadout.weaponId];
  if (weapon === undefined) {
    problems.push(`Unknown weapon: ${loadout.weaponId}.`);
    return problems;
  }
  if (weapon.kind !== "weapon") problems.push(`${weapon.name} is not a primary weapon.`);
  if (weapon.kg > 6 && loadout.sling !== true && loadout.tripod !== true) {
    problems.push(`${weapon.name} is over 6 kg and needs a sling (0.5 kg) or its tripod.`);
  }
  if (loadout.weaponId === "heavy-machine-gun" && loadout.tripod !== true) {
    problems.push("The heavy machine gun needs its tripod to fire from the ground.");
  }
  const plate = loadout.plateId === undefined ? undefined : KIT_ITEMS[loadout.plateId];
  if (loadout.plateId !== undefined && plate === undefined) {
    problems.push(`Unknown armour: ${loadout.plateId}.`);
  }
  const reloads = loadout.reloads;
  if (!Number.isInteger(reloads) || reloads < 0) problems.push("Reloads must be a whole number of loads.");
  if (roundsCarried(loadout) > 400) problems.push("More ammunition than the weapon's own bin: 400 rounds is the ceiling.");
  return problems;
};

/** The four-person fireteam a contact deploys: one line, one gunner, one breacher, one anti-armour. */
export const FIRE_TEAM: readonly { readonly name: string; readonly loadout: KitLoadout }[] = [
  {
    name: "Line marine",
    loadout: { role: "line", weaponId: "infantry-rifle", reloads: 6, plateId: "plate-light", grenades: 2, medkits: 1 },
  },
  {
    name: "Gunner",
    // The SAW is over 6 kg, so §4.3 wants a sling on it; the doc's worked kit omits one.
    loadout: { role: "heavy", weaponId: "squad-automatic", reloads: 4, plateId: "plate-medium", sling: true },
  },
  {
    name: "Breacher",
    loadout: { role: "assault", weaponId: "shotgun", reloads: 6, plateId: "plate-light", charges: 2, grenades: 2 },
  },
  {
    name: "Anti-armour",
    loadout: {
      role: "assault",
      weaponId: "man-portable-missile",
      reloads: 2,
      plateId: "plate-light",
      sling: true,
    },
  },
];

export interface FireTeamReport {
  readonly name: string;
  readonly kg: number;
  readonly price: number;
  readonly rounds: number;
  readonly overweight: Overweight;
  readonly problems: readonly string[];
}

export const fireTeamReport = (
  team: readonly { readonly name: string; readonly loadout: KitLoadout }[] = FIRE_TEAM,
  quality: Quality = "regular",
): readonly FireTeamReport[] =>
  team.map((member) => ({
    name: member.name,
    kg: kitWeight(member.loadout),
    price: kitPrice(member.loadout, quality),
    rounds: roundsCarried(member.loadout),
    overweight: overweight(member.loadout),
    problems: kitProblems(member.loadout),
  }));

/** The fireteam's Requisition cost, which has to sit inside a scenario's budget (250–1,200). */
export const fireTeamPrice = (quality: Quality = "regular"): number =>
  fireTeamReport(FIRE_TEAM, quality).reduce((total, member) => total + member.price, 0);
