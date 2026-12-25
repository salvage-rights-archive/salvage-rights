/**
 * Searching a wrecked 'Mech for parts (maps/options/mech-salvage.ts; Stardate Vol. 3 No. 4, pp. 220-222): what its sheet has left, one
 * die for each part, and the hours the recovery takes. The wreck keeps the list, so it is searched once.
 */
import { rollValue } from "@salvage-rights/shared";
import type { Play, Played } from "./board-actions";
import { engineHits, gyroState, locationGone, mountLost, sinksLost, type CritSlot, type SlotKind } from "./critical";
import { armourLeft, isOut } from "./damage";
import type { HexCoord } from "./format";
import { SALVAGE_CITE, SALVAGE_ID, salvageOf } from "./options/mech-salvage";
import { rulesForUnit, type PlayRules, type Settings } from "./play-options";
import type { BoardUnit, SalvagedPart } from "./units";

export type SalvageOrder = { kind: "salvage"; at: HexCoord };

/** The rule's settings where it is in force for the wreck, else null. */
export const salvageFor = (rules: PlayRules, unit: BoardUnit): Settings | null => rulesForUnit(rules, unit).find((one) => one.option.id === SALVAGE_ID)?.settings ?? null;

/** Why the side cannot search this unit now, or null when it can. */
export function salvageProblem(units: readonly BoardUnit[], wreck: BoardUnit, seat: 0 | 1, rules: PlayRules): string | null {
  const settings = salvageFor(rules, wreck);
  if (settings === null) return "'Mech salvage is not switched on.";
  if (wreck.role !== "mech" || wreck.locations === undefined || wreck.slots === undefined) return `${wreck.name} is not a 'Mech with a record sheet.`;
  if (!isOut(wreck)) return `${wreck.name} is still in the fight.`;
  if (wreck.salvage !== undefined) return `${wreck.name} has been searched already.`;
  if ((settings.field ?? 1) >= 0.5) {
    const enemy = units.find((unit) => unit.side !== seat && !isOut(unit)) ?? units.map((unit) => unit.riders?.unit).find((unit) => unit !== undefined && unit.side !== seat && !isOut(unit));
    if (enemy !== undefined) return `${enemy.name} is still in the fight, and only the side that holds the field can search a wreck.`;
  }
  return null;
}

/** The fixed parts counted by their undamaged slots, in the order the magazine lists them (p. 220). */
const HEAD: readonly [SlotKind, string][] = [["lifeSupport", "life support"], ["sensors", "sensors"], ["cockpit", "cockpit"]];
const LIMBS: readonly [SlotKind, string][] = [
  ["hip", "hips"],
  ["upperLeg", "upper leg actuators"],
  ["lowerLeg", "lower leg actuators"],
  ["foot", "foot actuators"],
  ["shoulder", "shoulders"],
  ["upperArm", "upper arm actuators"],
  ["lowerArm", "lower arm actuators"],
  ["hand", "hand actuators"],
];

/** What is left of the wreck, part by part, before any die; parts with nothing left are not listed. */
export function partsLeft(unit: BoardUnit): { part: string; points: number }[] {
  const sound: CritSlot[] = Object.entries(unit.slots ?? {}).flatMap(([code, list]) => (locationGone(unit, code) ? [] : (list ?? []).filter((slot) => slot.hit !== true)));
  const kind = ([one, part]: readonly [SlotKind, string]): { part: string; points: number } => ({ part, points: sound.filter((slot) => slot.kind === one).length });
  const items = (kinds: readonly SlotKind[]): { part: string; points: number }[] => {
    const found = new Map<string, number>();
    for (const slot of sound) {
      if (!kinds.includes(slot.kind) || slot.mount === undefined || mountLost(unit, slot.mount)) continue;
      found.set(slot.label, (found.get(slot.label) ?? 0) + 1);
    }
    return [...found].map(([part, points]) => ({ part, points }));
  };
  const structure = Object.values(unit.locations ?? {}).reduce((sum, state) => sum + (state?.structure ?? 0), 0);
  const gyro = gyroState(unit);
  const hasGyro = Object.values(unit.slots ?? {}).some((list) => (list ?? []).some((slot) => slot.kind === "gyro"));
  const centre = !locationGone(unit, "CT");
  return [
    { part: "armor", points: armourLeft(unit) },
    { part: "internal structure", points: structure },
    { part: "heat sinks", points: Math.max(0, (unit.sinks ?? 0) - sinksLost(unit)) },
    { part: "engine", points: centre ? Math.max(0, 3 - engineHits(unit)) : 0 },
    { part: "gyro", points: centre && hasGyro ? Math.max(0, (gyro.heavy ? 3 : 2) - gyro.hits) : 0 },
    ...HEAD.map(kind),
    ...items(["weapon"]),
    ...items(["ammo"]),
    ...LIMBS.map(kind),
    ...items(["jumpJet", "equipment"]),
  ].filter((one) => one.points > 0);
}

/** A searched wreck's list in words: the parts of use, then what was junk. */
export function salvageWords(parts: readonly SalvagedPart[]): string {
  const good = parts.filter((one) => one.got > 0);
  const junk = parts.filter((one) => one.got === 0).map((one) => one.part);
  const total = good.reduce((sum, one) => sum + one.got, 0);
  const list = good.map((one) => `${one.part} ${String(one.got)} of ${String(one.left)}`).join(", ");
  return `${good.length === 0 ? "Nothing on it is of use" : `Salvage: ${list}. ${String(total)} points, an hour's work for one technician each`}${junk.length === 0 ? "" : `; junk: ${junk.join(", ")}`}.`;
}

/** Searches the wreck: a die for each part left, and one for the hours it takes (pp. 221-222). */
export function salvageOrder(play: Play, order: SalvageOrder, wreck: BoardUnit, seat: 0 | 1): Played {
  const { units, turn, rules, names } = play;
  const problem = salvageProblem(units, wreck, seat, rules);
  if (problem !== null) return { error: problem };
  let seed = turn.seed;
  const die = (): number => {
    const roll = rollValue(seed, 6);
    seed = roll.seed;
    return roll.value + 1;
  };
  const salvage: SalvagedPart[] = partsLeft(wreck).map(({ part, points }) => ({ part, left: points, got: salvageOf(points, die()) }));
  const hours = die();
  return {
    units: units.map((unit) => (unit.column === order.at.column && unit.row === order.at.row ? { ...unit, salvage } : unit)),
    turn: { ...turn, seed },
    lines: [`${names[seat]} searches the wreck of ${wreck.name}, ${String(hours)} ${hours === 1 ? "hour" : "hours"} of work (${SALVAGE_CITE}, pp. 221-222). ${salvageWords(salvage)}`],
  };
}
