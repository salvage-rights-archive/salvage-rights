// MechFactory's file, a Windows program of about 1998: a 'Mech as numbers, with a line for every critical slot. The file ends in the design's tons ("Atlas AS7-D.100") and its
// name is nowhere inside, so the file's name gives it. First the tons, then 47 numbers for the kinds of parts, the speed and the armor; three for each item; and near the end eight tables of
// slots. An item is a side (1 the Inner Sphere's, 2 the Clans'), a class and its place in the program's list of that class. Worked out from the 242 designs that came with the program.
import { named } from "./btech";
import { emptySlots, fixed, tell } from "./mech";
import type { BuilderLocation, BuilderMech, Cell, Slots, Tech } from "./mech";

const HEADER = 12;
const NUMBERS = 47;
const TABLE = 65;
/** Everything but the items, which take six bytes each. */
const BARE = 1238;
const TAIL = 12;
/** The first number of the armor: head, then each torso's front and back, the arms and the legs. */
const ARMOR = 23;
const ITEMS = 46;
const ORDER: BuilderLocation[] = ["HD", "LT", "CT", "RT", "LA", "RA", "LL", "RL"];

const each = (sizes: readonly number[], name: (size: string) => string): string[] => sizes.map((size) => name(String(size)));
const AC = [2, 5, 10, 20];
const LRM = [5, 10, 15, 20];
const SRM = [2, 4, 6];
const MRM = [10, 20, 30, 40];
const ARTILLERY = ["Arrow IV", "Long Tom Artillery", "Sniper Artillery", "Thumper Artillery"];
const shots = (names: readonly string[]): string[] => names.map((name) => `${name} (OS)`);
const [LRMS, SRMS, STREAKS, STREAK_LRMS] = [each(LRM, (n) => `LRM ${n}`), each(SRM, (n) => `SRM ${n}`), each(SRM, (n) => `Streak SRM ${n}`), each(LRM, (n) => `Streak LRM ${n}`)];
const [MRMS, THUNDERBOLTS] = [each(MRM, (n) => `MRM ${n}`), each(LRM, (n) => `Thunderbolt ${n}`)];
const GUNS = {
  "inner-sphere": [
    ...each(AC, (n) => `Autocannon/${n}`), "Machine Gun", "Grenade Launcher", "Heavy Flamer", "Gauss Rifle", "Light Gauss Rifle", ...each(AC, (n) => `LB ${n}-X AC`), "Light AC/2", "Light AC/5", ...each(AC, (n) => `Ultra AC/${n}`),
    "Long Tom Cannon", "Sniper Cannon", "Thumper Cannon",
  ],
  clan: ["Gauss Rifle", "Machine Gun", "Grenade Launcher", ...each(AC, (n) => `LB ${n}-X AC`), ...each(AC, (n) => `Ultra AC/${n}`)],
};
const MISSILES = {
  "inner-sphere": [...LRMS, ...SRMS, ...STREAKS, ...ARTILLERY, ...MRMS, ...THUNDERBOLTS, ...shots([...LRMS, ...SRMS, ...STREAKS, ...MRMS, ...THUNDERBOLTS])],
  clan: [...LRMS, ...STREAK_LRMS, ...SRMS, ...STREAKS, ...ARTILLERY, ...shots([...LRMS, ...STREAK_LRMS, ...SRMS, ...STREAKS])],
};
/** The grenade launcher has no ammunition; its place in the list is the half ton for a machine gun. */
const load = (name: string): string => (name === "Grenade Launcher" ? "Machine Gun Ammo (Half Ton)" : `${name} Ammo`);
/** The lists by class: lasers and their kind, guns, the guns' ammunition, missiles, the missiles' ammunition, and equipment. */
const LISTS: Record<Tech, string[][]> = {
  "inner-sphere": [
    ["PPC", "PPC + PPC Capacitor", "Large Laser", "Medium Laser", "Small Laser", "Flamer", "ER PPC", "ER PPC + PPC Capacitor", "ER Large Laser", "ER Medium Laser", "ER Small Laser", "Large Pulse Laser", "Medium Pulse Laser", "Small Pulse Laser", "Large X-Pulse Laser", "Medium X-Pulse Laser", "Small X-Pulse Laser"],
    GUNS["inner-sphere"],
    GUNS["inner-sphere"].map(load),
    MISSILES["inner-sphere"],
    MISSILES["inner-sphere"].slice(0, 22).map(load),
    ["Angel ECM Suite", "Anti-Missile System", "Anti-Missile System Ammo", "A-Pods", "Beagle Active Probe", "Bloodhound Active Probe", "C3 Computer (Master)", "C3 Computer (Slave)", "CASE", "CASE II", "Coolant Pod", "Guardian ECM Suite", "Hatchet", "Laser Anti-Missile System", "Narc Missile Beacon", "Narc Missile Beacon (OS)", "Narc Missile Beacon Ammo", "Sword", "TAG"],
  ],
  clan: [
    ["ER Large Laser", "ER Medium Laser", "ER Small Laser", "ER PPC", "Flamer", "Large Pulse Laser", "Medium Pulse Laser", "Small Pulse Laser", "ER Large Pulse Laser", "ER Medium Pulse Laser", "ER Small Pulse Laser"],
    GUNS.clan,
    GUNS.clan.map(load),
    MISSILES.clan,
    MISSILES.clan.slice(0, 18).map(load),
    ["Active Probe", "Angel ECM Suite", "Anti-Missile System", "Anti-Missile System Ammo", "A-Pods", "CASE II", "Coolant Pod", "ECM Suite", "Laser Anti-Missile System", "Narc Missile Beacon", "Narc Missile Beacon (OS)", "Narc Missile Beacon Ammo", "TAG"],
  ],
};
const PARTS = 7;
/** Class 7, the parts: heat sinks and what the 'Mech is made of are told apart from the items below. */
const SINKS: Record<Tech, Record<number, BuilderMech["sinkKind"]>> = { "inner-sphere": { 1: "Single", 2: "Double", 12: "Compact" }, clan: { 1: "Single", 2: "Double", 11: "Laser" } };
const ARMORS: Record<number, string> = { 6: "Ferro-Fibrous", 7: "Laser-Reflective", 8: "Reactive" };
const PART_ITEMS: Record<Tech, Record<number, string>> = {
  "inner-sphere": { 3: "Jump Jet", 4: "Improved Jump Jet", 9: "MASC", 10: "Targeting Computer", 11: "Triple-Strength Myomer", 13: "Supercharger" },
  clan: { 3: "Jump Jet", 4: "Improved Jump Jet", 9: "MASC", 10: "Targeting Computer", 12: "Supercharger" },
};
/** The parts every 'Mech has, by their numbers below nought. */
const FIXED: Record<number, Cell> = {
  [-1]: fixed("Cockpit"), [-2]: fixed("Sensors"), [-3]: fixed("Life Support"), [-4]: { kind: "engine" }, [-5]: { kind: "gyro" }, [-6]: fixed("Shoulder"), [-7]: fixed("Upper Arm Actuator"), [-8]: fixed("Lower Arm Actuator"),
  [-9]: fixed("Hand Actuator"), [-10]: fixed("Hip"), [-11]: fixed("Upper Leg Actuator"), [-12]: fixed("Lower Leg Actuator"), [-13]: fixed("Foot Actuator"),
};
/** What marks a slot: a weapon that fires to the rear, and the slot of a launcher's Artemis system. */
const [REAR, ARTEMIS] = [1, 8];

const view = (data: Uint8Array): DataView => new DataView(data.buffer, data.byteOffset, data.byteLength);

export function isMechFactory(data: Uint8Array): boolean {
  if (data.length < BARE || (data.length - BARE) % 6 !== 0) return false;
  const at = view(data);
  const [tons, count] = [at.getInt32(0, true), at.getInt16(HEADER + 2 * ITEMS, true)];
  const tables = data.length - TAIL - ORDER.length * TABLE * 2;
  const sizes = ORDER.map((_, i) => at.getInt16(tables + i * TABLE * 2, true));
  return tons >= 10 && tons <= 200 && count === (data.length - BARE) / 6 && [0, 6, 7].every((i) => sizes[i] === 6) && [1, 2, 3].every((i) => sizes[i] === 12) && [4, 5].every((i) => sizes[i] === 6 || sizes[i] === 12);
}

/** The design's name out of its file's: "Atlas AS7-D.100", "Black Hawk A (Nova).50". */
function nameOf(file: string, clan: boolean): { chassis: string; model: string; configured: boolean } {
  const bare = file.replace(/^.*[\\/]/, "").replace(/\.[^.]*$/, "").trim();
  const other = /^(.+?) (\([^)]+\))$/.exec(bare);
  const plain = (other?.[1] ?? bare).replace(/ Prime$/, " - Primary");
  const found = named(plain, clan);
  return { chassis: [found.chassis, other?.[2]].filter(Boolean).join(" "), model: found.model, configured: clan && /^(?:Prime|[A-H])$/.test(found.model) };
}

/** `file`: the file's name, which alone has the design's. */
export function readMechFactory(data: Uint8Array, file = ""): BuilderMech {
  const at = view(data);
  const numbers = Array.from({ length: NUMBERS }, (_, i) => at.getInt16(HEADER + 2 * i, true));
  const of = (i: number): number => numbers[i] ?? 0;
  const tech: Tech = of(1) === 2 ? "clan" : "inner-sphere";
  const { configured, ...name } = nameOf(file, tech === "clan");
  const armor = (i: number): number => of(ARMOR + i);
  const mech: BuilderMech = {
    tool: "MechFactory",
    ...name,
    tons: at.getInt32(0, true),
    walk: of(19),
    jump: of(20),
    tech,
    quad: of(3) === 3,
    omni: configured,
    engine: of(12) === 3 ? "XL" : "Fusion",
    structure: of(10) === 2 ? "Endo Steel" : "Standard",
    armor: of(18) === 2 ? "Ferro-Fibrous" : "Standard",
    heatSinks: of(22),
    sinkKind: of(17) === 2 ? "Double" : "Single",
    points: { HD: armor(0), LT: armor(1), CT: armor(3), RT: armor(5), LA: armor(7), RA: armor(8), LL: armor(9), RL: armor(10) },
    rear: { LT: armor(2), CT: armor(4), RT: armor(6) },
    slots: emptySlots(),
    notes: [],
  };
  let mixed = false;
  const cellAt = (place: number): Cell | null => {
    const [side = 0, kind = 0, number = 0, , mark = 0] = Array.from({ length: 5 }, (_, i) => at.getInt16(place + 2 * i, true));
    if (number < 0) return FIXED[number] ?? null;
    if (number === 0 || kind === 0) return null;
    const its: Tech = side === 2 ? "clan" : "inner-sphere";
    if (its !== tech) mixed = true;
    if (kind === PARTS) {
      const sinks = SINKS[its][number];
      if (sinks) {
        mech.sinkKind = sinks;
        return { kind: "sink", tech: its };
      }
      if (number === 5) return { kind: "structure" };
      const plates = ARMORS[number];
      if (plates) {
        mech.armor = plates;
        return { kind: "armor" };
      }
    }
    const item = mark === ARTEMIS ? "Artemis IV" : kind === PARTS ? PART_ITEMS[its][number] : LISTS[its][kind - 1]?.[number - 1];
    if (item === undefined) tell(mech, `The file holds an item we could not identify, number ${String(number)} of class ${String(kind)}. Choose the right item in the editor.`);
    if (item === "Triple-Strength Myomer") mech.myomer = "Triple-Strength";
    if (item?.includes(" + ")) tell(mech, "The file has a PPC with a capacitor. The PPC is in place; add the PPC Capacitor in the editor.");
    const shown = item?.replace(/ \+ .*$/, "") ?? `Unknown item ${String(kind)}-${String(number)}`;
    const pod = configured && !/^(?:(?:Improved )?Jump Jet|MASC)$/.test(shown);
    return { kind: "item", name: shown, tech: its, ...(mark === REAR ? { rear: true } : {}), ...(pod ? { pod } : {}) };
  };
  const tables = data.length - TAIL - ORDER.length * TABLE * 2;
  const slots: Slots = mech.slots;
  ORDER.forEach((loc, i) => {
    const start = tables + i * TABLE * 2;
    slots[loc] = Array.from({ length: at.getInt16(start, true) }, (_, n) => cellAt(start + 10 + 10 * n));
  });
  if (mixed) mech.tech = "mixed";
  if (![1, 3].includes(of(12))) tell(mech, "The file has an engine of a kind we have not seen in a file yet. The design has the usual one; choose the right kind in the editor.");
  if (![1, 3].includes(of(3))) tell(mech, "The file has a body of a kind we have not seen in a file yet. The design is read as a two-legged 'Mech.");
  if (name.chassis === "") tell(mech, "The design's name is only in the name of its file. Type it in the editor.");
  if (mech.omni) tell(mech, "The file does not say what is in a pod. Its weapons, ammunition and equipment are read as pods, its jump jets and heat sinks as part of the base; change what differs in the editor.");
  return mech;
}
