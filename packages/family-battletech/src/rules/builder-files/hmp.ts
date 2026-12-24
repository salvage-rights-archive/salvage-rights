// Heavy Metal Pro's 'Mech file (.hmp, "V5.00"): a header, the armor, a weapon list, then twelve slots for each of eight locations, then the write-up, the gyro and cockpit, and the
// definitions of the items the player made up. The layout is confirmed by MegaMek's old HMP loader (facts only: the byte order and the meaning of the numbers) and by reading
// 3,000 saved files back to the same bytes; most numbers below were checked against MegaMek's own unit file for the same canon design. Light and heavy ferro-fibrous,
// compact heat sinks, the heavy-duty gyro and some cockpits come from the loader alone.
// The first Heavy Metal (1997 to 1999, "V3.92" and "V4.01") wrote the same file with a shorter header, no names in the weapon list and other numbers for ammunition; its files
// have endings of their own (".__!", "._A!"). Read on 853 of them, each to its last byte; the weapon table its 4.01 update carries has the numbers we use.
import { HMP_CLAN, HMP_IS, HMP_MIXED, HMP_PARTS } from "./codes";
import { describeOwn, fromLibrary, plain } from "./heavy-metal-library";
import { customItems } from "./hmv";
import type { CustomItem } from "./hmv";
import type { HmpPartTech } from "./codes";
import { Bytes, codedItem, emptySlots, fixed, tell } from "./mech";
import type { BuilderLocation, BuilderMech, Cell, Coded, Tech } from "./mech";

const LOCATIONS: BuilderLocation[] = ["LA", "LT", "LL", "RA", "RT", "RL", "HD", "CT"];
const ENGINES: Record<number, string> = { 0: "Fusion", 1: "XL", 2: "XXL", 3: "Compact", 4: "ICE", 5: "Light" };
const STRUCTURES: Record<number, string> = { 0: "Standard", 1: "Endo Steel", 2: "Composite", 3: "Reinforced", 4: "Industrial" };
/** The armor kinds by number. Number 7 is patchwork: eleven more numbers follow, one for each place armor goes. */
const ARMORS: Record<number, string> = { 0: "Standard", 1: "Ferro-Fibrous", 2: "Reactive", 3: "Reflective", 4: "Hardened", 5: "Light Ferro-Fibrous", 6: "Heavy Ferro-Fibrous", 8: "Stealth" };
const PATCHWORK = 7;
const SINKS: Record<number, BuilderMech["sinkKind"]> = { 0: "Single", 1: "Double", 2: "Compact", 3: "Laser" };
/** Number 2 is MASC, which the file also shows as an item in the slots; the myomer itself is the standard one. */
const MYOMERS: Record<number, string | undefined> = { 0: undefined, 1: "Triple-Strength", 2: undefined };
const GYROS: Record<number, string> = { 0: "Standard", 1: "XL", 2: "Compact", 3: "Heavy-Duty" };
const COCKPITS: Record<number, string> = { 0: "Standard", 1: "Torso-Mounted", 2: "Small", 3: "Command Console" };
/** Slots that are the chassis' own, whatever the tech base. 42 is the second cockpit line of a command console. */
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
  42: "Cockpit",
};
/** The slots of the armor, whatever its kind (the kind is the header's): standard-weight ferro-fibrous, reactive, reflective, light, heavy and stealth. */
const ARMOR_SLOTS = new Set([21, 28, 29, 33, 34, 35]);
const AMMO = 400;
const BLUE_SHIELD = 36;
/** The first of the items the designer added by hand, and the names of ours that some of them are. */
const CUSTOM = 431;
const CUSTOM_NAMES: Record<string, string> = { c3slave: "C3 Computer (Slave)", c3slaveunit: "C3 Computer (Slave)", c3master: "C3 Computer (Master)", c3mastercomputer: "C3 Computer (Master)" };
/** In the first Heavy Metal an ammunition's number is its weapon's plus this, and no weapon's is as high as the first of them. */
const OLD_AMMO = 150;
/** There a half ton of machine gun ammunition has a number of its own, the same for both tech bases. */
const OLD_HALF_TON = 351;
/** The first Heavy Metal's 'Mech file; its list of a folder's files (MECH.BIN) starts with the same letters. */
export const isOldHmp = (data: Uint8Array, head: string): boolean => /^V[34]\.\d\d/.test(head) && data[6] === 0 && (data[5] === 1 || data[5] === 2);
/** Where a weapon's number is not the same on a Clan base as 400 less its ammunition's: the Clan base's own long-range-missile ammunition, and the torpedo ammunition of the Inner Sphere on it, are not in step. */
const NO_AMMO_STEP = new Set([496, 497, 498, 499, 626, 627, 628, 629, 630, 631]);

/** The weapon a number stands for: the chassis' own tech base first, then the other's on a mixed-tech 'Mech (numbers from 247 up are the same on both bases). */
function weaponOf(code: number, base: Tech, mixed: boolean): Coded | undefined {
  const [own, other, shift] = base === "clan" ? [HMP_CLAN, HMP_IS, HMP_MIXED.innerSphere] : [HMP_IS, HMP_CLAN, HMP_MIXED.clan];
  return own.get(code) ?? (mixed ? (code >= 247 ? other.get(code) : other.get(code - shift)) : undefined);
}

/** A file that ends before the list, or has something else there, has none. */
function designersItems(r: Bytes): CustomItem[] {
  try {
    r.skip(20);
    r.text();
    return customItems(r);
  } catch {
    return [];
  }
}

export function readHmp(data: Uint8Array): BuilderMech {
  const r = new Bytes(data);
  const old = r.chars(5) !== "V5.00";
  r.skip(12);
  const tons = r.u16();
  const chassis = r.text();
  const model = r.text();
  const year = r.u16();
  const rulesLevel = r.u16();
  r.skip(4 + 2 + (old ? 8 : 20)); // cost, battle value, unused
  if (!old) r.text();
  const techCode = r.u16();
  const bases = techCode === 2 ? Array.from({ length: 7 }, () => r.u16()) : [techCode];
  const base: Tech = bases[0] === 1 ? "clan" : "inner-sphere";
  const mixed = techCode === 2;
  /** A mixed-tech file's seven words: the chassis, then the engine, heat sinks, physical weapons, myomer, targeting computer and armor. */
  const techOf = (at: number): Tech => (mixed ? (bases[at] === 1 ? "clan" : "inner-sphere") : base);
  const partTechOf: Record<HmpPartTech, Tech> = { base, physical: techOf(3), targeting: techOf(5), myomer: techOf(4) };
  const body = r.u16();
  const structure = r.u16();
  const rating = r.u16();
  const engine = r.u16();
  const walk = r.u16();
  const jump = r.u16();
  const heatSinks = r.u16();
  const sinkCode = r.u16();
  const armor = r.u16();
  const patchworkKinds = armor === PATCHWORK ? Array.from({ length: 11 }, () => r.u16()) : [];
  r.skip(2);
  const points = { HD: 0, CT: 0, LT: 0, RT: 0, LA: 0, RA: 0, LL: 0, RL: 0 };
  let jumpJets = 0;
  for (const loc of LOCATIONS) {
    points[loc] = r.u16();
    if (loc === "RT") {
      r.skip(2);
      // In the old file this is the next leg's internal structure.
      jumpJets = old ? (r.skip(2), 0) : r.u16();
    } else r.skip(loc === "CT" ? 2 : 4);
  }
  const rear = { LT: r.u16(), RT: r.u16(), CT: r.u16() };
  const myomer = r.u16();
  /** How many of a weapon a location mounts facing the rear. */
  const rearward = new Map<string, number>();
  for (let left = r.u16(); left > 0; left -= 1) {
    const [quantity, code, place] = [r.u16(), r.u16(), r.u16()];
    r.skip(4);
    if (!old) r.text();
    const loc = LOCATIONS[place - 9];
    if (loc) rearward.set(`${loc} ${String(code)}`, quantity);
  }
  const cells = LOCATIONS.map((loc) => [loc, Array.from({ length: 12 }, () => [r.u16(), r.u16()] as const)] as const);
  // After the slots: four unknown bytes, the write-up (six texts), two private notes and eight more unknown bytes; then, in a file that says it was made for the advanced rules, the gyro and the cockpit.
  r.skip(4);
  for (let i = 0; i < 8; i += 1) r.text();
  r.skip(8);
  const advanced = !old && r.at + 4 <= r.length ? [r.u16(), r.u16()] : [];
  const [gyro, cockpit] = rulesLevel > 2 ? advanced : [];
  // Then 20 unknown bytes, the targeting system by name, and the items the designer added by hand.
  const customs = old ? [] : designersItems(r);

  const omni = body === 10 || body === 11;
  // The old program has an OmniMech's configuration at the end of its name: "Vulture A", "Fire Falcon P".
  const configured = old && omni && model.trim() === "" ? /^(.+?)[ -]+(P(?:rime|RIME)?(?:ary|ARY)?|[A-Z])$/.exec(chassis.trim()) : null;
  const letter = configured?.[2] ?? "";
  const named = configured ? { chassis: configured[1] ?? chassis, model: letter.startsWith("P") ? "Prime" : letter } : { chassis, model };
  const mech: BuilderMech = {
    tool: old ? "Heavy Metal" : "Heavy Metal Pro",
    ...named,
    tons,
    walk,
    jump,
    ...(year >= 1950 ? { year } : {}),
    tech: mixed ? "mixed" : base,
    quad: body === 1 || body === 11,
    omni,
    engine: ENGINES[engine] ?? "Fusion",
    ...(rating > 0 ? { rating } : {}),
    structure: STRUCTURES[structure] ?? "Standard",
    armor: ARMORS[armor] ?? "Standard",
    ...(MYOMERS[myomer] ? { myomer: MYOMERS[myomer] } : {}),
    ...(gyro !== undefined && GYROS[gyro] && gyro !== 0 ? { gyro: GYROS[gyro] } : {}),
    ...(cockpit !== undefined && COCKPITS[cockpit] && cockpit !== 0 ? { cockpit: COCKPITS[cockpit] } : {}),
    heatSinks,
    sinkKind: SINKS[sinkCode] ?? "Single",
    points,
    rear,
    slots: emptySlots(),
    notes: [],
    ...(mixed ? { partTech: { structure: techOf(0), engine: techOf(1), sinks: techOf(2), armor: techOf(6) } } : {}),
  };
  if (armor === PATCHWORK) {
    const order: (BuilderLocation | "LTR" | "RTR" | "CTR")[] = ["LA", "LT", "LL", "RA", "RT", "RL", "HD", "CT", "LTR", "RTR", "CTR"];
    mech.armor = "Patchwork";
    mech.patchwork = {};
    order.forEach((where, at) => {
      const kind = ARMORS[patchworkKinds[at] ?? 0];
      if (!kind && where.length === 2) tell(mech, `We do not know the armor type (number ${String(patchworkKinds[at])}) of the ${where}, so it is read as standard.`);
      if (where.length === 2 && mech.patchwork) mech.patchwork[where as BuilderLocation] = kind ?? "Standard";
    });
  } else if (!(armor in ARMORS)) tell(mech, `We do not know the file's armor type (number ${String(armor)}), so it is read as standard.`);
  if (!(engine in ENGINES)) tell(mech, `We do not know the file's engine type (number ${String(engine)}), so it is read as standard fusion.`);
  if (!(structure in STRUCTURES)) tell(mech, `We do not know the file's structure type (number ${String(structure)}), so it is read as standard.`);
  if (!(sinkCode in SINKS)) tell(mech, `We do not know the file's heat sink type (number ${String(sinkCode)}), so it is read as single.`);
  if (gyro !== undefined && !(gyro in GYROS)) tell(mech, `We do not know the file's gyro type (number ${String(gyro)}), so it is read as standard.`);
  if (cockpit !== undefined && !(cockpit in COCKPITS)) tell(mech, `We do not know the file's cockpit type (number ${String(cockpit)}), so it is read as standard.`);
  if (jumpJets > 1) tell(mech, `We do not know the file's jump jet type (number ${String(jumpJets)}), so its jump jets are read as standard ones.`);
  if (body === 3) tell(mech, "The file says this 'Mech has no arms; it is read with arms, so take them off in the editor.");

  const ammo = (code: number, rounds: number): Cell | undefined => {
    if (!old && base === "clan" && NO_AMMO_STEP.has(code)) return undefined;
    const weapon = weaponOf(code - (old ? OLD_AMMO : AMMO), base, mixed);
    // A one-shot launcher has no ammunition of its own, and neither has a laser: the number is then not an ammunition's.
    if (!weapon || /\((?:I-)?OS\)/.test(weapon.name)) return undefined;
    if (weapon.name.startsWith("LB ")) tell(mech, `Check the ${weapon.name} Ammo: the file does not say whether it is slug or cluster ammunition.`);
    if (weapon.name === "Arrow IV") tell(mech, "Check the Arrow IV Ammo: the file does not say whether the missiles are homing.");
    if (weapon.name.startsWith("ATM ")) tell(mech, "Check the ATM ammunition: the file does not say which bins are standard, extended-range or high-explosive.");
    const half = /Machine Gun$/.test(weapon.name) && rounds === 100;
    const name = `${weapon.name} Ammo${half ? " (Half Ton)" : ""}`;
    return { kind: "item", name, tech: weapon.tech };
  };
  /** `at`: which of the item's slots it is. */
  const customCell = (own: CustomItem, ammunition: boolean, loc: BuilderLocation, at: number): Cell => {
    const library = fromLibrary(own, base, loc);
    if (library) return { kind: "item", name: ammunition ? library.ammo : (library.cells[at % library.cells.length] ?? own.name), tech: library.tech };
    const name = CUSTOM_NAMES[plain(own.name)] ?? own.name;
    if (name === own.name && !ammunition) tell(mech, `${own.name} (${own.tons === 1 ? "1 ton" : `${String(own.tons)} tons`}, ${own.slots === 1 ? "1 slot" : `${String(own.slots)} slots`}${describeOwn(own)}) is an item the designer added to Heavy Metal Pro by hand. Check which item of ours it stands for in the editor.`);
    return { kind: "item", name: ammunition ? `${name} Ammo` : name, tech: base };
  };
  const jumpJetName = jumpJets === 1 ? "Improved Jump Jet" : "Jump Jet";
  for (const [loc, slots] of cells) {
    const seen = new Map<number, number>();
    mech.slots[loc] = slots.map(([code, extra]): Cell | null => {
      if (code === 0) return null;
      if (old && code === OLD_HALF_TON) return { kind: "item", name: "Machine Gun Ammo (Half Ton)", tech: base };
      if (old && code > OLD_AMMO + 50) return ammo(code, 0) ?? codedItem(mech, new Map(), code);
      if (code === BLUE_SHIELD && loc === "HD") {
        tell(mech, "The file puts a slot of the Blue Shield in the head. Ours takes none there, so that slot is left empty.");
        return null;
      }
      const part = FIXED[code];
      if (part) return fixed(part);
      if (code === 9 || code === 10 || code === 37) return { kind: "sink" };
      if (code === 15) return { kind: "engine" };
      if (code === 16) return { kind: "gyro" };
      if (code === 20) return { kind: "structure" };
      if (ARMOR_SLOTS.has(code)) {
        // Patchwork armor: the slot says which kind it holds.
        const kind = code === 35 ? "Stealth" : code === 33 ? "Light Ferro-Fibrous" : code === 34 ? "Heavy Ferro-Fibrous" : code === 28 ? "Reactive" : code === 29 ? "Reflective" : "Ferro-Fibrous";
        return mech.patchwork ? { kind: "armor", type: kind } : { kind: "armor" };
      }
      const shared = HMP_PARTS.get(code);
      if (shared) return { kind: "item", name: code === 11 ? jumpJetName : shared.name, tech: partTechOf[shared.by] };
      const weapon = weaponOf(code, base, mixed);
      // The slot's second number is 1 on a weapon that faces the rear.
      if (weapon?.doubt) tell(mech, `Check the ${weapon.name}: ${weapon.doubt}.`);
      if (weapon) return { kind: "item", name: weapon.name, tech: weapon.tech, ...(extra === 1 || rearward.has(`${loc} ${String(code)}`) ? { rear: true } : {}) };
      const own = old ? undefined : (customs[code - CUSTOM] ?? customs[code - CUSTOM - AMMO]);
      if (own) {
        const at = seen.get(code) ?? 0;
        seen.set(code, at + 1);
        return customCell(own, code >= CUSTOM + AMMO, loc, at);
      }
      return (code > AMMO ? ammo(code, extra & 0x7ff) : undefined) ?? codedItem(mech, new Map(), code);
    });
  }
  return mech;
}
