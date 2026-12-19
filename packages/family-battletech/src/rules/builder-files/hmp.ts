// Heavy Metal Pro's 'Mech file (.hmp, "V5.00"): a header, the armor, a weapon list, then twelve slots for each of eight locations.
import { HMP_CLAN, HMP_IS, HMP_MIXED } from "./codes";
import { Bytes, codedItem, emptySlots, fixed, tell } from "./mech";
import type { BuilderLocation, BuilderMech, Cell, Coded, Tech } from "./mech";

const LOCATIONS: BuilderLocation[] = ["LA", "LT", "LL", "RA", "RT", "RL", "HD", "CT"];
const ENGINES: Record<number, string> = { 0: "Fusion", 1: "XL", 2: "XXL", 4: "ICE", 5: "Light" };
const STRUCTURES: Record<number, string> = { 0: "Standard", 1: "Endo Steel", 2: "Composite", 4: "Industrial" };
const ARMORS: Record<number, string> = { 0: "Standard", 1: "Ferro-Fibrous" };
/** Slots that are the chassis' own, whatever the tech base. */
const FIXED: Record<number, string> = {
  1: "Shoulder",
  2: "Upper Arm Actuator",
  3: "Lower Arm Actuator",
  4: "Hand Actuator",
  5: "Hip",
  6: "Upper Leg Actuator",
  7: "Lower Leg Actuator",
  8: "Foot Actuator",
  12: "Life Support",
  13: "Sensors",
  14: "Cockpit",
};
/** Equipment under a number both tech bases use. */
const SHARED: Record<number, string> = {
  11: "Jump Jet",
  18: "Targeting Computer",
  22: "Triple-Strength Myomer",
  23: "MASC",
  24: "Artemis IV",
  25: "CASE",
  31: "Sword",
  40: "Coolant Pod",
  249: "Lift Hoist",
  431: "CASE",
};
const AMMO = 400;

/** The weapon a number stands for: the chassis' own tech base first, then the other's on a mixed-tech 'Mech. */
function weaponOf(code: number, base: Tech, mixed: boolean): Coded | undefined {
  const [own, other, shift] = base === "clan" ? [HMP_CLAN, HMP_IS, HMP_MIXED.innerSphere] : [HMP_IS, HMP_CLAN, HMP_MIXED.clan];
  return own.get(code) ?? (mixed ? other.get(code - shift) : undefined);
}

export function readHmp(data: Uint8Array): BuilderMech {
  const r = new Bytes(data);
  r.skip(17);
  const tons = r.u16();
  const chassis = r.text();
  const model = r.text();
  const year = r.u16();
  r.skip(2 + 4 + 2 + 20); // rules level, cost, battle value, unused
  r.text();
  const techCode = r.u16();
  const bases = techCode === 2 ? Array.from({ length: 7 }, () => r.u16()) : [techCode];
  const base: Tech = bases[0] === 1 ? "clan" : "inner-sphere";
  const mixed = techCode === 2;
  const body = r.u16();
  const structure = r.u16();
  const rating = r.u16();
  const engine = r.u16();
  const walk = r.u16();
  const jump = r.u16();
  const heatSinks = r.u16();
  const sinkKind = r.u16() === 1 ? "Double" : "Single";
  const armor = r.u16();
  r.skip(2);
  const points = { HD: 0, CT: 0, LT: 0, RT: 0, LA: 0, RA: 0, LL: 0, RL: 0 };
  for (const loc of LOCATIONS) {
    points[loc] = r.u16();
    r.skip(loc === "CT" ? 2 : 4);
  }
  const rear = { LT: r.u16(), RT: r.u16(), CT: r.u16() };
  const myomer = r.u16();
  /** How many of a weapon a location mounts facing the rear. */
  const rearward = new Map<string, number>();
  for (let left = r.u16(); left > 0; left -= 1) {
    const [quantity, code, place] = [r.u16(), r.u16(), r.u16()];
    r.skip(4);
    r.text();
    const loc = LOCATIONS[place - 9];
    if (loc) rearward.set(`${loc} ${String(code)}`, quantity);
  }

  const mech: BuilderMech = {
    tool: "Heavy Metal Pro",
    chassis,
    model,
    tons,
    walk,
    jump,
    ...(year > 0 ? { year } : {}),
    tech: mixed ? "mixed" : base,
    quad: body === 1,
    omni: body === 10,
    engine: ENGINES[engine] ?? "Fusion",
    ...(rating > 0 ? { rating } : {}),
    structure: STRUCTURES[structure] ?? "Standard",
    armor: ARMORS[armor] ?? "Standard",
    ...(myomer === 1 ? { myomer: "Triple-Strength" } : {}),
    heatSinks,
    sinkKind,
    points,
    rear,
    slots: emptySlots(),
    notes: [],
  };
  if (!(engine in ENGINES)) tell(mech, `We do not know the file's engine type (number ${String(engine)}), so it is read as standard fusion.`);
  if (!(structure in STRUCTURES)) tell(mech, `We do not know the file's structure type (number ${String(structure)}), so it is read as standard.`);
  if (!(armor in ARMORS)) tell(mech, `We do not know the file's armor type (number ${String(armor)}), so it is read as standard.`);

  const ammo = (code: number, rounds: number): Cell | undefined => {
    const weapon = weaponOf(code - AMMO, base, mixed);
    if (!weapon) return undefined;
    if (weapon.name.startsWith("LB ")) tell(mech, `Check the ${weapon.name} Ammo: the file does not say whether it is slug or cluster ammunition.`);
    if (weapon.name === "Arrow IV") tell(mech, "Check the Arrow IV (Homing) Ammo: the file does not say whether the missiles are homing.");
    const name = weapon.name === "Arrow IV" ? "Arrow IV (Homing) Ammo" : `${weapon.name} Ammo${weapon.name === "Machine Gun" && rounds === 100 ? " (Half Ton)" : ""}`;
    return { kind: "item", name, tech: weapon.tech };
  };
  for (const loc of LOCATIONS) {
    const cells = Array.from({ length: 12 }, (): Cell | null => {
      const code = r.u16();
      const extra = r.u16();
      const part = FIXED[code];
      const shared = SHARED[code];
      if (code === 0) return null;
      if (part) return fixed(part);
      if (code === 9 || code === 10) return { kind: "sink" };
      if (code === 15) return { kind: "engine" };
      if (code === 16) return { kind: "gyro" };
      if (code === 20) return { kind: "structure" };
      if (code === 21) return { kind: "armor" };
      if (shared) return { kind: "item", name: shared, tech: base };
      const weapon = weaponOf(code, base, mixed);
      if (weapon) return { kind: "item", name: weapon.name, tech: weapon.tech, ...(rearward.has(`${loc} ${String(code)}`) ? { rear: true } : {}) };
      return (code > AMMO ? ammo(code, extra & 0x7ff) : undefined) ?? codedItem(mech, new Map(), code);
    });
    mech.slots[loc] = cells;
  }
  return mech;
}
