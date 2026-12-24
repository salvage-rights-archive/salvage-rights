// Packing a design whose file or page names each item's location but no slot (RemLab's export, a sheet typed as text): the parts every 'Mech has go first, the
// items after them in the order given, and what is only named, such as endo steel, in the slots that stay free.
import { emptySlots, fixed, tell } from "./mech";
import type { BuilderLocation, BuilderMech, Cell } from "./mech";

export const PLACES: Record<string, BuilderLocation> = { H: "HD", HD: "HD", CT: "CT", LT: "LT", RT: "RT", LA: "LA", RA: "RA", LL: "LL", RL: "RL" };
export const LIMBS_FIRST: BuilderLocation[] = ["LL", "RL", "LA", "RA", "LT", "RT", "CT", "HD"];
export const LIMBS_AND_SIDES: BuilderLocation[] = ["LL", "RL", "LA", "RA", "LT", "RT"];

export interface Packer {
  /** How many slots of a location are free. */
  room(loc: BuilderLocation): number;
  /** Fills the first free slots of a location; false, and nothing filled, when they do not suffice. */
  put(loc: BuilderLocation, cell: Cell, length?: number): boolean;
  /** Puts one item where the design has it: "LTR" faces the rear, and "LTLA" is split over the torso and the arm. */
  place(name: string, at: string, cell: Cell, length: number): void;
  /** Spreads a part over the free slots, `each` at most in a location. */
  spread(what: string, cell: Cell, count: number, places?: BuilderLocation[], each?: number): void;
}

/** Empties the design's slots and puts in the cockpit, legs, engine and gyro. The arms' actuators are the caller's. `source`: "file" or "sheet", for the notes. */
export function packer(mech: BuilderMech, source: string): Packer {
  const { quad, engine } = mech;
  mech.slots = emptySlots();
  const { slots } = mech;
  for (const loc of LIMBS_FIRST) slots[loc] = Array.from({ length: loc === "HD" || loc === "LL" || loc === "RL" || (quad && (loc === "LA" || loc === "RA")) ? 6 : 12 }, () => null);
  const free = (loc: BuilderLocation) => slots[loc].flatMap((c, i) => (c === null ? [i] : []));
  const put = (loc: BuilderLocation, cell: Cell, length = 1): boolean => {
    const open = free(loc).slice(0, length);
    if (open.length < length) return false;
    for (const i of open) slots[loc][i] = cell;
    return true;
  };

  const torso = mech.cockpit === "Torso-Mounted";
  const second = mech.cockpit === "Command Console" ? fixed("Cockpit") : null;
  slots.HD = torso
    ? [fixed("Sensors"), fixed("Sensors"), null, null, null, null]
    : mech.cockpit === "Small"
      ? [fixed("Life Support"), fixed("Sensors"), fixed("Cockpit"), fixed("Sensors"), null, null]
      : [fixed("Life Support"), fixed("Sensors"), fixed("Cockpit"), second, fixed("Sensors"), fixed("Life Support")];
  for (const loc of quad ? (["LA", "RA", "LL", "RL"] as const) : (["LL", "RL"] as const)) for (const name of ["Hip", "Upper Leg Actuator", "Lower Leg Actuator", "Foot Actuator"]) put(loc, fixed(name));
  put("CT", { kind: "engine" }, 3);
  put("CT", { kind: "gyro" }, mech.gyro === "Compact" ? 2 : mech.gyro === "XL" ? 6 : 4);
  if (engine !== "Compact") put("CT", { kind: "engine" }, 3);
  const clan = (mech.partTech?.engine ?? mech.tech) === "clan";
  const side = engine === "Light" ? 2 : engine === "XL" ? (clan ? 2 : 3) : engine === "XXL" ? (clan ? 4 : 6) : 0;
  for (const loc of ["LT", "RT"] as const) {
    if (side > 0) put(loc, { kind: "engine" }, side);
    if (torso) put(loc, fixed("Life Support"));
  }
  if (torso) for (const name of ["Cockpit", "Sensors"]) put("CT", fixed(name));

  const misfit = (name: string, at: string) => {
    const known = PLACES[at] ?? PLACES[at.replace(/R$/, "")] ?? /^[LR]T(?:LA|RA|CT)$/.exec(at);
    tell(mech, known ? `${name} does not fit where the ${source} puts it (${at}), so it was left out. Add it in the editor.` : `The ${source} does not say where the ${name} is, so it was left out. Add it in the editor.`);
  };
  return {
    room: (loc) => free(loc).length,
    put,
    place(name, at, cell, length) {
      const split = /^([LR]T)(LA|RA|CT)$/.exec(at);
      if (split) {
        const [first, last] = [split[1] as BuilderLocation, split[2] as BuilderLocation];
        const here = Math.min(length, free(first).length);
        if (free(last).length < length - here) misfit(name, at);
        else {
          put(first, cell, here);
          put(last, cell, length - here);
        }
        return;
      }
      const rear = !PLACES[at] && at.endsWith("R") ? PLACES[at.slice(0, -1)] : undefined;
      const loc = PLACES[at] ?? rear;
      if (!loc || !put(loc, rear && cell.kind === "item" ? { ...cell, rear: true } : cell, length)) misfit(name, at);
    },
    spread(what, cell, count, places = LIMBS_FIRST, each = count) {
      let left = count;
      for (const loc of places) for (let i = 0; i < each && left > 0 && put(loc, cell); i += 1) left -= 1;
      if (left > 0) tell(mech, `The design has no free slot for ${String(left)} of the ${String(count)} slots of its ${what}. Make room in the editor.`);
    },
  };
}
