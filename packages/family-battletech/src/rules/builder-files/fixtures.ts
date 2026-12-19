// One made-up design written the way each old builder writes its file, for the tests. The Test Walker TW-1 is a 20-ton 'Mech, 5/8/0, with 10 single heat sinks, 4 tons
// of standard armor, four Medium Lasers (the left torso's faces the rear), an LRM 5 and a ton of its ammunition: exactly 20 tons.
import type { BuilderLocation } from "./mech";

type Word = "life" | "sensors" | "cockpit" | "shoulder" | "upper" | "lower" | "hand" | "hip" | "thigh" | "shin" | "foot" | "engine" | "gyro" | "sink" | "laser" | "lrm" | "ammo";
const arm: Word[] = ["shoulder", "upper", "lower", "hand", "laser"];
const leg: Word[] = ["hip", "thigh", "shin", "foot"];
const WALKER: Record<BuilderLocation, Word[]> = {
  HD: ["life", "sensors", "cockpit", "sink", "sensors", "life"],
  CT: ["engine", "engine", "engine", "gyro", "gyro", "gyro", "gyro", "engine", "engine", "engine", "sink", "sink"],
  LT: ["sink", "lrm", "ammo", "laser"],
  RT: ["sink", "sink", "laser"],
  LA: arm,
  RA: arm,
  LL: leg,
  RL: leg,
};
const ARMOR = { HD: 9, CT: 8, LT: 7, RT: 7, LA: 5, RA: 5, LL: 8, RL: 8, LTR: 2, RTR: 2, CTR: 3 };
const size = (loc: BuilderLocation) => (loc === "HD" || loc === "LL" || loc === "RL" ? 6 : 12);
const slotsOf = (loc: BuilderLocation): (Word | undefined)[] => Array.from({ length: size(loc) }, (_, i) => WALKER[loc][i]);

class Out {
  bytes: number[] = [];
  u8(...values: number[]): this {
    this.bytes.push(...values);
    return this;
  }
  u16(...values: number[]): this {
    for (const v of values) this.bytes.push(v & 255, v >> 8);
    return this;
  }
  chars(text: string, length = text.length): this {
    for (let i = 0; i < length; i += 1) this.bytes.push(text.charCodeAt(i) || 0);
    return this;
  }
  text(text: string): this {
    return this.u16(text.length).chars(text);
  }
  f64(value: number): this {
    this.bytes.push(...new Uint8Array(new Float64Array([value]).buffer));
    return this;
  }
  /** A Turbo Pascal real. */
  real(value: number): this {
    if (value === 0) return this.u8(0, 0, 0, 0, 0, 0);
    const exponent = Math.floor(Math.log2(value));
    const fraction = Math.round((value / 2 ** exponent - 1) * 2 ** 39);
    return this.u8(exponent + 129, ...[0, 1, 2, 3, 4].map((i) => Math.floor(fraction / 256 ** i) % 256));
  }
  get data(): Uint8Array<ArrayBuffer> {
    return new Uint8Array(this.bytes);
  }
}

/** A .mek file. `laser` is the number it gives its Medium Lasers, so a test can use one we do not know. */
export function mekFile(laser = 94): Uint8Array<ArrayBuffer> {
  const CODES: Record<Word, number> = { life: 1, sensors: 2, cockpit: 3, shoulder: 4, upper: 5, lower: 6, hand: 7, hip: 8, thigh: 9, shin: 10, foot: 11, gyro: 12, engine: 13, sink: 76, laser, lrm: 123, ammo: 23 };
  const words = Object.keys(CODES) as Word[];
  const out = new Out().chars("BM").chars("Test Walker", 26).chars("TW-1", 16).u16(20, 5, 0, 10);
  out.u16(ARMOR.HD, ARMOR.LA, ARMOR.LT, ARMOR.CT, ARMOR.RT, ARMOR.RA, ARMOR.LL, ARMOR.RL, ARMOR.LTR, ARMOR.CTR, ARMOR.RTR);
  for (const loc of ["HD", "LA", "LT", "CT", "RT", "RA", "LL", "RL"] as const) for (const word of slotsOf(loc)) out.u16(word ? words.indexOf(word) + 1 : 0);
  for (const word of words) out.u16(CODES[word], 0);
  while (out.bytes.length < 530) out.u8(0);
  return out.data;
}

export function hmpFile(): Uint8Array<ArrayBuffer> {
  const CODES: Record<Word, number> = { life: 12, sensors: 13, cockpit: 14, shoulder: 1, upper: 2, lower: 3, hand: 4, hip: 5, thigh: 6, shin: 7, foot: 8, gyro: 16, engine: 15, sink: 9, laser: 56, lrm: 96, ammo: 496 };
  const places = ["LA", "LT", "LL", "RA", "RT", "RL", "HD", "CT"] as const;
  const out = new Out().chars("V5.00", 17).u16(20).text("Test Walker").text("TW-1").u16(3025, 1, 0, 0, 0);
  while (out.bytes.length < 17 + 2 + 13 + 6 + 2 + 8 + 20) out.u8(0);
  out.text("").u16(0, 0, 0, 100, 0, 5, 0, 10, 0, 0, 0);
  for (const loc of places) out.u16(ARMOR[loc], ...(loc === "CT" ? [0] : [0, 0]));
  out.u16(ARMOR.LTR, ARMOR.RTR, ARMOR.CTR, 0);
  // Quantity, number, place, rounds, the ammunition's place; place 10 is the left torso, facing the rear.
  out.u16(3).u16(1, 56, 1, 0, 0).text("").u16(1, 56, 10, 0, 0).text("").u16(1, 96, 2, 24, 2).text("");
  for (const loc of places) for (let i = 0; i < 12; i += 1) out.u16(WALKER[loc][i] ? CODES[WALKER[loc][i] as Word] : 0, WALKER[loc][i] === "ammo" ? 0x800 + 24 : 0);
  return out.data;
}

export function dbmFile(): Uint8Array<ArrayBuffer> {
  const LABELS: Partial<Record<Word, string>> = { life: "Life Support", sensors: "Sensors", cockpit: "Cockpit", shoulder: "Shoulder", upper: "Upper Arm Actuator", lower: "Lower Arm Actuator", hand: "Hand Actuator", hip: "Hip", thigh: "Upper Leg Actuator", shin: "Lower Leg Actuator", foot: "Foot Actuator" };
  const CODES: Partial<Record<Word, number>> = { engine: 1011, gyro: 1012, sink: 1004, laser: 22, lrm: 36, ammo: 52 };
  const out = new Out().chars("Drawing Board Mech", 25).u16(2, 0).text("Test Walker").text("TW-1").text("").u16(20).f64(20).f64(0);
  const header = Array.from({ length: 50 }, () => 0);
  for (const [at, value] of [[0, 5], [1, 8], [2, 10], [23, 4], [24, 10], [30, 64]] as const) header[at] = value;
  out.u16(...header);
  out.u16(ARMOR.LA, ARMOR.LT, ARMOR.LL, ARMOR.RL, ARMOR.RT, ARMOR.RA, ARMOR.CT, ARMOR.HD, ARMOR.LTR, ARMOR.RTR, ARMOR.CTR, 0);
  for (const [place, loc] of (["LA", "LT", "LL", "RL", "RT", "RA", "CT", "HD"] as const).entries())
    for (const [slot, word] of slotsOf(loc).entries()) {
      const rear = loc === "LT" && word === "laser";
      out.text((word && LABELS[word]) ?? "").u16(slot, place).u16(0, 0, 0, 0, 0, 0, rear ? 65535 : 0, 0, 0).text(word && CODES[word] ? "0" : "-1").u16((word && CODES[word]) ?? 65535);
    }
  return out.data;
}

/** A .bmi file. `pods`: an OmniMech whose four lasers, launcher and ammunition are the first of its seven configurations, with one heat sink more. */
export function bmiFile(pods = false): Uint8Array<ArrayBuffer> {
  const FIXED: Partial<Record<Word, number>> = { life: 5, sensors: 4, cockpit: 1, shoulder: 8, upper: 9, lower: 10, hand: 11, hip: 12, thigh: 13, shin: 14, foot: 15, engine: 6, gyro: 7 };
  const ITEMS: Partial<Record<Word, [code: number, tons: number]>> = { sink: [700, 0], laser: [101, 1], lrm: [300, 2], ammo: [900, 1] };
  const places = ["HD", "CT", "RT", "LT", "RA", "LA", "RL", "LL"] as const;
  const out = new Out().u8(7, 9).text("Test Walker TW-1");
  for (let i = 0; i < 6; i += 1) out.text("");
  out.u16(1).text("Test Yards").u16(0).u8(pods ? 8 : 0, 0, 10, 20, 5, 0).real(4);
  out.u8(ARMOR.HD, ARMOR.CT, ARMOR.CTR, ARMOR.LT, ARMOR.LTR, ARMOR.LA, ARMOR.LL);
  const block = (own: (word: Word) => boolean, shown: (word: Word) => boolean) => {
    const records: [code: number, place: number, tons: number][] = [];
    const slots: [code: number, record: number][] = [];
    for (const [place, loc] of places.entries())
      for (const word of slotsOf(loc)) {
        const item = word && ITEMS[word];
        if (!word || !shown(word)) slots.push([0, 0]);
        else if (!item) slots.push([FIXED[word] ?? 0, 65535]);
        else if (!own(word)) slots.push([item[0], 65535]);
        else {
          slots.push([item[0], records.length]);
          records.push([item[0], place + (loc === "LT" && word === "laser" ? 8 : 0), item[1]]);
        }
      }
    out.u8(0, 0, records.length);
    for (const [code, place, tons] of records) out.u16(code, place, 1).real(tons);
    for (const [code, record] of slots) out.u16(code, record);
  };
  const pod = (word: Word) => word === "laser" || word === "lrm" || word === "ammo";
  if (!pods) block(() => true, () => true);
  else {
    block((word) => !pod(word), (word) => !pod(word));
    block(pod, () => true);
    for (let i = 0; i < 6; i += 1) block(() => false, (word) => !pod(word));
  }
  out.u16(1).text("A test of the old yards.");
  return out.data;
}

const SSW_PLACES = { laser: "(IS) Medium Laser", lrm: "(IS) LRM-5", ammo: "(IS) @ LRM-5" };
export const SSW = `<?xml version="1.0" encoding ="UTF-8"?>
<mech name="Test Walker" model="TW-1" tons="20" omnimech="FALSE" solaris7id="0">
  <techbase manufacturer="Unknown">Inner Sphere</techbase>
  <year restricted="FALSE">3025</year>
  <motive_type>Biped</motive_type>
  <structure techbase="2"><type>Standard Structure</type></structure>
  <engine rating="100" lsstart="-1" rsstart="-1" techbase="2">Fusion Engine</engine>
  <gyro techbase="2">Standard Gyro</gyro>
  <cockpit><type ejectionseat="FALSE" commandconsole="FALSE">Standard Cockpit</type></cockpit>
  <armor techbase="2"><type>Standard Armor</type>${Object.entries(ARMOR).map(([loc, n]) => `<${loc.toLowerCase()}>${String(n)}</${loc.toLowerCase()}>`).join("")}</armor>
  <baseloadout fcsa4="FALSE">
    <actuators lla="TRUE" lh="TRUE" rla="TRUE" rh="TRUE"/>
    <heatsinks number="10" techbase="2"><type>Single Heat Sink</type>${(["HD", "CT", "LT", "RT"] as const).flatMap((loc) => WALKER[loc].flatMap((word, i) => (word === "sink" ? [`<location index="${String(i)}">${loc}</location>`] : []))).join("")}</heatsinks>
${(["LT", "RT", "LA", "RA"] as const).flatMap((loc) => WALKER[loc].flatMap((word, i) => (word === "laser" || word === "lrm" || word === "ammo" ? [`    <equipment><name manufacturer="">${loc === "LT" && word === "laser" ? "(R) " : ""}${SSW_PLACES[word]}</name><type>x</type><location index="${String(i)}">${loc}</location></equipment>`] : []))).join("\n")}
  </baseloadout>
  <fluff><overview>:tab:A test of the old yards.:br:</overview></fluff>
</mech>
`;
export const sswFile = (text = SSW): Uint8Array<ArrayBuffer> => new TextEncoder().encode(text) as Uint8Array<ArrayBuffer>;
