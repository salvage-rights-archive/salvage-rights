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

export class Out {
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

/** A .mek file. `laser` is the number it gives its Medium Lasers, so a test can use one we do not know. `flags`: the header's bits. `omni`: with the five blocks of an
 * OmniMech, of which the primary holds a rear-facing ER PPC (Clan, two slots) and two heat sinks, B a jump jet in each leg, and the others an arm actuator at most. */
export function mekFile(laser = 94, o: { flags?: number; omni?: boolean } = {}): Uint8Array<ArrayBuffer> {
  const CODES: Record<Word, number> = { life: 1, sensors: 2, cockpit: 3, shoulder: 4, upper: 5, lower: 6, hand: 7, hip: 8, thigh: 9, shin: 10, foot: 11, gyro: 12, engine: 13, sink: 76, laser, lrm: 123, ammo: 23 };
  const words = Object.keys(CODES) as Word[];
  const out = new Out().chars("BM").chars("Test Walker", 26).chars("TW-1", 16).u16(20, 5, 0, 10);
  out.u16(ARMOR.HD, ARMOR.LA, ARMOR.LT, ARMOR.CT, ARMOR.RT, ARMOR.RA, ARMOR.LL, ARMOR.RL, ARMOR.LTR, ARMOR.CTR, ARMOR.RTR);
  for (const loc of ["HD", "LA", "LT", "CT", "RT", "RA", "LL", "RL"] as const) for (const word of slotsOf(loc)) out.u16(word ? words.indexOf(word) + 1 : 0);
  // The list gives each item its location, inverted when it faces the rear; the walker's medium laser in the left torso shares its number with the others here.
  for (const word of words) out.u16(CODES[word], 0);
  while (out.bytes.length < 0x20e) out.u8(0);
  out.u16((o.flags ?? 0) & 0xffff, (o.flags ?? 0) >>> 16);
  if (!o.omni) return out.data;
  const blocks: { sinks?: number; at?: [slot: number, item: number][]; items?: [code: number, place: number][] }[] = [
    { sinks: 2, at: [[52, 1], [53, 1]], items: [[262, 0xffff - 4]] },
    { at: [[8, 1]], items: [[6, 1]] },
    { at: [[70, 1], [76, 2]], items: [[14, 6], [14, 7]] },
    {},
    {},
  ];
  for (const block of blocks) {
    const slots = Array.from({ length: 78 }, () => 0);
    for (const [slot, item] of block.at ?? []) slots[slot] = item;
    const items = Array.from({ length: 74 }, (_, i) => block.items?.[i] ?? [0, 0]);
    out.u16(0, block.sinks ?? 0, ...slots, ...items.flat(), 0, 0);
  }
  return out.data;
}

/** A .mep file. `slots` replaces a slot's line: "LT03" to the item's number and words. */
export function mepFile(o: { name?: string; tech?: string; kind?: string; listed?: string[]; slots?: Record<string, string> } = {}): Uint8Array<ArrayBuffer> {
  const WORDS: Record<Word, string> = { life: "Life Support", sensors: "Sensors", cockpit: "CockPit", shoulder: "Shoulder", upper: "Upper Arm", lower: "Lower Arm", hand: "Hand", hip: "Hip", thigh: "Upper Leg", shin: "Lower Leg", foot: "Foot", gyro: "Gyro", engine: "Engine", sink: "Heat Sink         ", laser: "Medium Laser     ", lrm: "LRM-5            ", ammo: " Ammo LRM-5      " };
  const armor = ([["HD", "HD"], ["LA", "LA"], ["LT", "LF"], ["LTR", "LB"], ["CT", "CF"], ["CTR", "CB"], ["RT", "RF"], ["RTR", "RB"], ["RA", "RA"], ["LL", "LL"], ["RL", "RL"]] as const).map(
    ([loc, key]) => `${key}${String(ARMOR[loc]).padStart(2, "0")}${key.endsWith("B") ? "" : "MAX20INT10"}`,
  );
  const listed = ["LRM-5", " Ammo LRM-5", "Medium Laser", ...(o.listed ?? [])].map((name) => `E01  ${name.padEnd(23)}  5    -    01-03  04-06  07-09    1   1     -   031`);
  let item = 0;
  const slots = (["LA", "RA", "LT", "RT", "CT", "LL", "RL", "HD"] as const).flatMap((loc) =>
    slotsOf(loc).map((word, i) => {
      const at = `${loc}${String(i).padStart(2, "0")}`;
      const own = o.slots?.[at];
      if (own !== undefined) return `${own.slice(0, 3)}${at}${own.slice(3)}`;
      if (!word) return `000${at}-----------------`;
      const loose = ["sink", "laser", "lrm", "ammo"].includes(word);
      if (loose) item += 1;
      return `${loose ? String(item).padStart(3, "0") : "000"}${at}${word === "laser" && loc === "LT" ? "(R) Medium Laser " : WORDS[word]}`;
    }),
  );
  const lines = ["MEP1", `Name:${(o.name ?? "TW-1 Test Walker").padEnd(26)}`, "00", "00", "00", "01", "00", "1234", o.tech ?? "InnerSphere", "3025", o.kind ?? "Biped", " 20 ", "Regular", "Single", "Regular", "Regular", " 5 ", " 0 ", " 10 ", "Energy", " 80", "80", "80", ...armor, `M${String(listed.length).padStart(2, "0")}`, ...listed, "05.00", "06", " 0 ", ...slots, ""];
  return new TextEncoder().encode(lines.join("\r\n")) as Uint8Array<ArrayBuffer>;
}

/** What a test can change in a made-up .hmp file; the numbers are the ones the file uses. `put` sets a slot (location, place, number, second number); `weapons` replaces the weapon list. */
/** A RemLab export, laid out as the program's own template has it. */
export function remlabFile(o: { name?: string; root?: string; tech?: string; kind?: string; legs?: number; arms?: [string, string]; engine?: string; advanced?: string; sinks?: [string, number]; jump?: number; structure?: string; gyro?: string; cockpit?: string; aim?: string; armor?: string; overview?: string; items?: [name: string, at: string][] } = {}): Uint8Array<ArrayBuffer> {
  const root = o.root ?? "mech";
  const tag = (name: string, value: string | number) => `<${name}>${String(value)}</${name}>`;
  const armor = Object.entries({ hd: 9, la: 6, ra: 6, lt: 7, ltr: 2, rt: 7, rtr: 2, ct: 9, ctr: 3, ll: 8, rl: 8 }).map(([key, value]) => tag(key, value)).join("\n\t\t");
  const items = (o.items ?? [["Medium Laser", "RA"]]).map(([name, at], i) => `<item><id>${String(i + 1)}</id><type>${name}</type><loc>${at}</loc><crits>1</crits></item>`).join("");
  return new TextEncoder().encode(`<?xml version="1.0" encoding="iso-8859-1"?>
<${root}>
	<generator>
		<program>REMLAB 2.9.12 BETA</program>
		<url>http://remlab.sourceforge.net/</url>
		<date>Mar 3, 2010</date>
	</generator>
	<chassis>${tag("type", o.name ?? "Test Walker TW-1")}${tag("technology", o.tech ?? "Inner Sphere")}<rules>2</rules><edition>5</edition><era>3058</era>${tag("class", o.kind ?? "BattleMech")}<tonnage>50</tonnage><cost>1</cost><bv>1</bv></chassis>
	<limbs>${tag("legs", o.legs ?? 2)}${tag("leftarm", o.arms?.[0] ?? "Full Arm")}${tag("rightarm", o.arms?.[1] ?? "Full Arm")}</limbs>
	<engine>${tag("type", o.engine ?? "Fusion")}<walking>5</walking>${tag("advanced", o.advanced ?? "none")}</engine>
	<heatsinks>${tag("type", o.sinks?.[0] ?? "Single")}${tag("quantity", o.sinks?.[1] ?? 10)}</heatsinks>
	<jumpjets><type>Standard</type>${tag("quantity", o.jump ?? 0)}</jumpjets>
	<internal>${tag("is", o.structure ?? "Standard")}${tag("gyro", o.gyro ?? "Standard")}${tag("cockpit", o.cockpit ?? "Standard")}${tag("targerting", o.aim ?? "Standard")}</internal>
	<armor>${tag("type", o.armor ?? "Standard")}
		${armor}
	</armor>
	<armament>
${items}
	</armament>
	<history>${tag("overview", o.overview ?? "")}<capabilities></capabilities><deployment></deployment><varients></varients><battle></battle><warriors></warriors></history>
</${root}>`) as Uint8Array<ArrayBuffer>;
}

/** A made-up tank as RemLab's vehicle template writes it, with the mark it never fills in. */
export function remlabVehicle(o: { motive?: string; tech?: string; tons?: number; engine?: string; sinks?: number; armor?: string; turretArmor?: number; front?: string; top?: string; rear?: string; cargo?: number; aim?: string; overview?: string; items?: [name: string, at: string][] } = {}): Uint8Array<ArrayBuffer> {
  const tag = (name: string, value: string | number) => `<${name}>${String(value)}</${name}>`;
  const gear = (name: string, value?: string) => tag(name, value === undefined ? "" : `${value} <br />\n`);
  const items = (o.items ?? [["AC/5", "Turret"], ["Medium Laser", "Front"], ["Ammo (AC/5) 20", "Body"]]).map(([name, at], i) => `<item><id>${String(i)}</id><type>${name}</type><loc>${at}</loc><crits>1</crits></item>`).join("");
  return new TextEncoder().encode(`<?xml version="1.0" encoding="iso-8859-1"?>
<vehicle>
	<generator>
		<program>REMLAB 2.9.12 BETA</program>
		<url>http://remlab.sourceforge.net/</url>
		<date>Mar 3, 2010</date>
	</generator>
	<chassis><type>Test Crawler TC-1</type>${tag("technology", o.tech ?? "Inner Sphere")}<rules>2</rules><edition>5</edition><era>3058</era>${tag("class", o.motive ?? "Tracked")}${tag("tonnage", o.tons ?? 40)}<cost>1</cost><bv>1</bv></chassis>
	<engine>${tag("type", o.engine ?? "Fusion")}<cruise>4</cruise><advanced>{ADVANCED_MP}</advanced></engine>
	<heatsinks>${tag("quantity", o.sinks ?? 10)}</heatsinks>
	<internal>${tag("targerting", o.aim ?? "Standard")}${tag("cargo", (o.cargo ?? 0).toFixed(1))}<crew>3</crew></internal>
	<special>${gear("front", o.front)}${gear("top", o.top)}${gear("rear", o.rear)}<sides></sides></special>
	<armor>${tag("type", o.armor ?? "Standard")}<fr>26</fr><ls>18</ls><rs>18</rs><rr>14</rr>${tag("tu", o.turretArmor ?? 20)}</armor>
	<armament>
${items}
	</armament>
	<history>${tag("overview", o.overview ?? "")}<capabilities></capabilities><deployment></deployment><varients></varients><battle></battle><warriors></warriors></history>
</vehicle>`) as Uint8Array<ArrayBuffer>;
}

const remlabHead = (root: string) => `<?xml version="1.0" encoding="iso-8859-1"?>
<${root}>
	<generator>
		<program>REMLAB 2.9.12 BETA</program>
		<url>http://remlab.sourceforge.net/</url>
		<date>Mar 3, 2010</date>
	</generator>`;
const remlabItems = (items: [name: string, at: string][]) => `<armament>
${items.map(([name, at], i) => `<item><id>${String(i)}</id><type>${name}</type><loc>${at}</loc><crits>1</crits></item>`).join("")}
	</armament>
	<history><overview>Made up for a test.</overview><capabilities></capabilities><deployment></deployment><varients></varients><battle></battle><warriors></warriors></history>`;

/** A made-up building as RemLab's building template writes it: its first element holds another of the same name. */
export function remlabBuilding(o: { kind?: string; cf?: number; hexes?: number; levels?: number; basement?: string; doors?: string; sinks?: number; armor?: number; items?: [name: string, at: string][] } = {}): Uint8Array<ArrayBuffer> {
  const tag = (name: string, value: string | number) => `<${name}>${String(value)}</${name}>`;
  return new TextEncoder().encode(`${remlabHead("structure")}
	<structure><type>Test Redoubt TR-1</type><technology>Inner Sphere</technology><rules>2</rules><edition>5</edition><era>3060</era>${tag("class", o.kind ?? "Fortress")}${tag("cf", o.cf ?? 90)}<cost>1</cost><bv>1</bv></structure>
	<features>${tag("hexes", o.hexes ?? 3)}${tag("levels", o.levels ?? 2)}${tag("basement", o.basement ?? "none")}${tag("doors", o.doors ?? "none")}<turret>Present</turret></features>
	<heatsinks>${tag("quantity", o.sinks ?? 2)}</heatsinks>
	<internal><crew>6</crew></internal>
	<armor><type>Standard</type>${tag("sa", o.armor ?? 48)}</armor>
	${remlabItems(o.items ?? [["AC/5", "Turret"], ["Medium Laser", "North"], ["Medium Laser", "East"], ["Medium Laser", "West"], ["Ammo (AC/5) 20", "North"]])}
</structure>`) as Uint8Array<ArrayBuffer>;
}

/** A made-up fighter as RemLab's fighter template writes it; the class word of a fighter is misspelled there. */
export function remlabFighter(o: { kind?: string; tech?: string; tons?: number; engine?: string; advanced?: string; sinks?: [string, number]; armor?: string; cargo?: number; aim?: string; bomb?: string; lifeboat?: string; passengers?: number; items?: [name: string, at: string][] } = {}): Uint8Array<ArrayBuffer> {
  const tag = (name: string, value: string | number) => `<${name}>${String(value)}</${name}>`;
  return new TextEncoder().encode(`${remlabHead("fighter")}
	<chassis><type>Test Kestrel TK-1</type>${tag("technology", o.tech ?? "Inner Sphere")}<rules>2</rules><edition>5</edition><era>3060</era>${tag("class", o.kind ?? "AeroSpace Figher")}${tag("tonnage", o.tons ?? 50)}</chassis>
	<engine>${tag("type", o.engine ?? "Fusion")}<thrust>6</thrust>${tag("advanced", o.advanced ?? "")}<fuel>5.0</fuel></engine>
	<heatsinks>${tag("type", o.sinks?.[0] ?? "Single")}${tag("quantity", o.sinks?.[1] ?? 12)}</heatsinks>
	<internal><si>6</si>${tag("targerting", o.aim ?? "Standard")}${tag("cargo", (o.cargo ?? 0).toFixed(1))}<crew>3</crew><gunners>1</gunners>${tag("passengers", o.passengers ?? 0)}${tag("lifeboat", o.lifeboat ?? "")}</internal>
	<armor>${tag("type", o.armor ?? "Standard")}<no>40</no><lw>31</lw><rw>30</rw><af>20</af></armor>
	<hardpoints>${tag("hp1", o.bomb ?? "")}<hp2></hp2></hardpoints>
	${remlabItems(o.items ?? [["AC/5", "Nose"], ["Medium Laser", "Left"], ["Medium Laser", "Right"], ["Small Laser", "Aft"], ["Ammo (AC/5) 20", "Body"]])}
</fighter>`) as Uint8Array<ArrayBuffer>;
}

/** A made-up ProtoMech as RemLab writes it: with ten heat sinks too many, and without its ammunition. */
export function remlabProto(o: { sinks?: number; gunArmor?: number; items?: [name: string, at: string][] } = {}): Uint8Array<ArrayBuffer> {
  return new TextEncoder().encode(`${remlabHead("protomech")}
	<chassis><type>Test Proto TP-1</type><technology>Clan</technology><rules>2</rules><edition>5</edition><era>3060</era><class>ProtoMech</class><tonnage>5</tonnage></chassis>
	<engine><type>Fusion</type><cruise>5</cruise><advanced>none</advanced></engine>
	<jumpjets><type>Standard</type><quantity>4</quantity></jumpjets>
	<heatsinks><quantity>${String(o.sinks ?? 12)}</quantity></heatsinks>
	<armor><type>Standard</type><h>2</h><t>7</t><la>1</la><ra>2</ra><l>4</l><mg>${String(o.gunArmor ?? 0)}</mg></armor>
	${remlabItems(o.items ?? [["ER Laser (Small)", "LA"], ["SRM 2", "T"]])}
</protomech>`) as Uint8Array<ArrayBuffer>;
}

export interface HmpOptions {
  /** A file of the first Heavy Metal, which has a shorter header and other numbers for ammunition. */
  old?: boolean;
  name?: [chassis: string, model: string];
  tech?: number;
  mixed?: number[];
  body?: number;
  structure?: number;
  engine?: number;
  sinks?: number;
  armor?: number;
  patchwork?: number[];
  myomer?: number;
  jumpJets?: number;
  rulesLevel?: number;
  gyro?: number;
  cockpit?: number;
  put?: [loc: BuilderLocation, at: number, code: number, extra?: number][];
  weapons?: [quantity: number, code: number, place: number][];
  /** Items the designer added by hand; their numbers start at 431. */
  customs?: [name: string, tons: number, slots: number][];
}

export function hmpFile(o: HmpOptions = {}): Uint8Array<ArrayBuffer> {
  const CODES: Record<Word, number> = { life: 12, sensors: 13, cockpit: 14, shoulder: 1, upper: 2, lower: 3, hand: 4, hip: 5, thigh: 6, shin: 7, foot: 8, gyro: 16, engine: 15, sink: 9, laser: 56, lrm: 96, ammo: o.old ? 246 : 496 };
  const [chassis, model] = o.name ?? ["Test Walker", "TW-1"];
  const places = ["LA", "LT", "LL", "RA", "RT", "RL", "HD", "CT"] as const;
  const rulesLevel = o.rulesLevel ?? 1;
  const out = new Out().chars(o.old ? "V3.92\u0001" : "V5.00", 17).u16(20).text(chassis).text(model).u16(o.old ? 1 : 3025, rulesLevel, 0, 0, 0);
  for (let i = 0; i < (o.old ? 8 : 20); i += 1) out.u8(0);
  if (!o.old) out.text("");
  out.u16(o.tech ?? 0, ...(o.tech === 2 ? (o.mixed ?? [0, 0, 0, 0, 0, 0, 0]) : []));
  out.u16(o.body ?? 0, o.structure ?? 0, 100, o.engine ?? 0, 5, 0, 10, o.sinks ?? 0, o.armor ?? 0, ...(o.patchwork ?? []), 0);
  for (const loc of places) out.u16(ARMOR[loc], ...(loc === "CT" ? [0] : loc === "RT" ? [0, o.old ? 4 : (o.jumpJets ?? 0)] : [0, 0]));
  out.u16(ARMOR.LTR, ARMOR.RTR, ARMOR.CTR, o.myomer ?? 0);
  // Quantity, number, place, rounds, the ammunition's place; place 10 is the left torso, facing the rear.
  const weapons = o.weapons ?? [[1, 56, 1], [1, 56, 10], [1, 96, 2]];
  out.u16(weapons.length);
  for (const [quantity, code, place] of weapons) out.u16(quantity, code, place, code === 96 ? 24 : 0, 0).chars(o.old ? "" : "\0\0");
  const cells = places.map((loc) => Array.from({ length: 12 }, (_, i): [number, number] => [WALKER[loc][i] ? CODES[WALKER[loc][i] as Word] : 0, WALKER[loc][i] === "ammo" ? 0x800 + 24 : 0]));
  for (const [loc, at, code, extra] of o.put ?? []) (cells[places.indexOf(loc)] as [number, number][])[at] = [code, extra ?? 0];
  for (const slots of cells) for (const [code, extra] of slots) out.u16(code, extra);
  // The write-up: four unknown bytes, eight texts and eight more bytes; then, in a file made for the advanced rules, the gyro and the cockpit.
  out.u8(0, 0, 0, 0);
  for (let i = 0; i < 8; i += 1) out.text("");
  out.u8(0, 0, 0, 0, 0, 0, 0, 0);
  if (rulesLevel > 2 || o.customs) out.u16(o.gyro ?? 0, o.cockpit ?? 0).u8(...Array.from({ length: 18 }, () => 0));
  if (o.customs) {
    out.u8(0, 0).text("[ none ]").u16(o.customs.length);
    for (const [name, tons, slots] of o.customs) {
      const weight = new Uint8Array(new Float32Array([tons]).buffer);
      out.u16(6, 0).text(name).text(" ").text("0").u16(0, 0, 0).text("0").u16(0, 0, 0, 0, 0, 0, 0, 0).u8(...weight).u16(slots, 0, 0, 0, 0, 0, 0).text("000").u16(2).text("3050").u16(0, 0, 0);
    }
  }
  return out.data;
}

/** A .hst file, the write-up of a .dbm design; `tail` stands in for the makes of its weapons. */
export function hstFile(texts: Partial<Record<number, string>> = {}, weapons: [code: number, count: number, make: string][] = [[22, 2, "Test Optics"]]): Uint8Array<ArrayBuffer> {
  const all = { 0: "Test Yards", 1: "Testburg", 2: "GM", 3: "Unknown", 4: "TestFrame 20", 5: "Neil 9000", 6: "Unknown", 7: "RCA Mark X", 8: "Der Läufer ist leicht.", 9: "Er schießt.", 10: "Everywhere.", 11: "It won once.", 12: "", ...texts };
  const out = new Out().chars("Drawing Board History File", 30).u16(2);
  for (let i = 0; i < 13; i += 1) out.text(all[i as keyof typeof all] ?? "");
  out.u16(1, weapons.length, 0, 0, 0);
  for (const [code, count, make] of weapons) out.u16(code, count).text(make);
  return out.data;
}

export interface DbmOptions {
  /** The history file the design names. */
  history?: string;
  /** Header numbers by place, over the plain ones. */
  header?: Record<number, number>;
  /** What the engine weighs, by the file. */
  engineTons?: number;
  /** A slot's words and number, over the plain ones. */
  put?: [loc: string, slot: number, label: string, code: number, armored?: boolean][];
}
export function dbmFile(options: DbmOptions = {}): Uint8Array<ArrayBuffer> {
  const LABELS: Partial<Record<Word, string>> = { life: "Life Support", sensors: "Sensors", cockpit: "Cockpit", shoulder: "Shoulder", upper: "Upper Arm Actuator", lower: "Lower Arm Actuator", hand: "Hand Actuator", hip: "Hip", thigh: "Upper Leg Actuator", shin: "Lower Leg Actuator", foot: "Foot Actuator" };
  const CODES: Partial<Record<Word, number>> = { engine: 1011, gyro: 1012, sink: 1004, laser: 22, lrm: 36, ammo: 52 };
  const out = new Out().chars("Drawing Board Mech", 25).u16(2, 0).text("Test Walker").text("TW-1").text(options.history ?? "").u16(20).f64(20).f64(0);
  const header = Array.from({ length: 38 }, () => 0);
  for (const [at, value] of [[0, 5], [1, 8], [2, 10], [23, 4], [24, 10], [30, 64], ...Object.entries(options.header ?? {}).map(([k, v]) => [Number(k), v] as const)] as const) header[at] = value;
  out.u16(...header).f64(options.engineTons ?? 0).u16(0, 0, 0, 0, 0, 0, 0, 0);
  out.u16(ARMOR.LA, ARMOR.LT, ARMOR.LL, ARMOR.RL, ARMOR.RT, ARMOR.RA, ARMOR.CT, ARMOR.HD, ARMOR.LTR, ARMOR.RTR, ARMOR.CTR, 0);
  for (const [place, loc] of (["LA", "LT", "LL", "RL", "RT", "RA", "CT", "HD"] as const).entries())
    for (const [slot, word] of slotsOf(loc).entries()) {
      const rear = loc === "LT" && word === "laser";
      const own = options.put?.find(([where, at]) => where === loc && at === slot);
      out.text(own ? own[2] : ((word && LABELS[word]) ?? "")).u16(slot, place).u16(0, 0, 0, 0, own?.[4] ? 65535 : 0, 0, rear ? 65535 : 0, 0, 0).text(own || (word && CODES[word]) ? "0" : "-1").u16(own ? own[3] : ((word && CODES[word]) ?? 65535));
    }
  return out.data;
}

/** A .bmi file. `pods`: an OmniMech whose four lasers, launcher and ammunition are the first of its seven configurations, and the lasers alone the third; the others are empty. */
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
    for (let i = 1; i < 7; i += 1) block((word) => i === 2 && word === "laser", (word) => !pod(word) || (i === 2 && word === "laser"));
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
/** The same 'Mech as an OmniMech: its base, with a CASE of its own, and the configurations Prime (a flamer) and A (a small laser, and the base's CASE named again). */
export const SSW_OMNI = SSW.replace('omnimech="FALSE"', 'omnimech="TRUE"')
  .replace("  </baseloadout>", `    <equipment><name>CASE</name><location index="10">LT</location></equipment>\n  </baseloadout>`)
  .replace(
    "<fluff>",
    `<loadout name="Prime"><loadout_year>3050</loadout_year><equipment><name>(IS) Flamer</name><location index="6">RA</location></equipment></loadout>
  <loadout name="A"><equipment><name>(IS) Small Laser</name><location index="6">RA</location></equipment><equipment><name>CASE</name><location index="10">LT</location></equipment></loadout>
  <fluff>`,
  );
export const sswFile = (text = SSW): Uint8Array<ArrayBuffer> => new TextEncoder().encode(text) as Uint8Array<ArrayBuffer>;

/** One item of a .saw file. */
export const sawItem = (name: string, type: string, where: string, tons?: number): string =>
  `    <equipment><name manufacturer="">${name}</name><type>${type}</type><location>${where}</location>${tons === undefined ? "" : `<tons>${String(tons)}</tons>`}</equipment>`;
/** A Solaris Armor Werks file. The Test Crawler TC-2 is a 40-ton tracked vehicle, 4/6, fusion, with 6 tons of armor, an AC/5 in its turret, an LRM 10 with Artemis IV in front, a ton of ammunition for each and 2 tons of cargo: exactly 40 tons. */
export const SAW = `<?xml version="1.0" encoding ="UTF-8"?>
<combatvehicle name="Test Crawler" model="TC-2" tons="40" motive="Tracked" omni="FALSE" solaris7id="0" sswimage="">
  <motive type="Tracked" cruise="4" turret="Single Turret" />
  <techbase manufacturer="" location="">Inner Sphere</techbase>
  <year restricted="FALSE">3055</year>
  <structure manufacturer="" techbase="2"><type>Standard Structure</type><mods flotation="false" limitedamph="false" fullamph="false" dunebuggy="false" enviroseal="false" trailer="false" /></structure>
  <engine rating="160" manufacturer="" techbase="2">Fusion Engine</engine>
  <armor manufacturer="" techbase="2"><type>Standard Armor</type><front>26</front><left>18</left><right>18</right><rear>14</rear><primaryturret>20</primaryturret><secondaryturret>0</secondaryturret><rotor>0</rotor></armor>
  <baseloadout fcsa4="TRUE" fcsa5="FALSE" fcsapollo="FALSE" turretlimit="0.0">
    <heatsinks number="10" techbase="2"><type>Single Heat Sink</type></heatsinks>
${[
  sawItem("Autocannon/5", "ballistic", "Turret"),
  sawItem("(IS) LRM-10", "missile", "Front"),
  sawItem("(IS) @ Autocannon/5", "ammunition", "Body"),
  sawItem("(IS) @ LRM-10", "ammunition", "Body"),
  sawItem("Cargo, Standard, Vehicular", "equipment", "Body", 2),
].join("\n")}
  </baseloadout>
  <fluff><overview>:tab:A test of the old yards.:br:</overview></fluff>
</combatvehicle>
`;
/** The same vehicle as an OmniVehicle, with the configurations Prime (a medium laser) and A (two small lasers). */
export const SAW_OMNI = SAW.replace('omni="FALSE"', 'omni="TRUE"').replace(
  "<fluff>",
  `<loadout name="Prime" fcsa4="FALSE"><loadout_year>3056</loadout_year>${sawItem("(IS) Medium Laser", "energy", "Turret")}</loadout>
  <loadout name="A" fcsa4="FALSE">${sawItem("(IS) Small Laser", "energy", "Front").repeat(2)}</loadout>
  <fluff>`,
);
export const sawFile = (text = SAW): Uint8Array<ArrayBuffer> => new TextEncoder().encode(text) as Uint8Array<ArrayBuffer>;

/** What a test changes in the made-up vehicle below. */
export interface HmvParts {
  motive?: number;
  /** 0 Inner Sphere, 1 Clan, 2 mixed: then whose the chassis, engine, armor and targeting computer are. */
  tech?: number;
  mixed?: [number, number, number, number];
  omni?: boolean;
  rating?: number;
  engine?: number;
  armorType?: number;
  /** Turret, front, left, right, rear, second turret. */
  armor?: number[];
  weapons?: [count: number, code: number, place: number, rounds: number][];
  bays?: [tons: number, name: string][];
  computer?: number;
  artemis?: number;
  fractional?: boolean;
  rotors?: number;
  supercharger?: number;
  modification?: number;
  special?: number;
  theaters?: number;
  custom?: [name: string, tons: number, slots?: number][];
}

/** A .hmv file. The Test Crawler TC-1 is a 40-ton tracked vehicle, 4/6, fusion, with 6 tons of armor, an AC/5 in its turret, an SRM 4 and a Machine Gun in front, a ton of ammunition for each, CASE and 4 tons of cargo: exactly 40 tons. */
export function hmvFile(parts: HmvParts = {}): Uint8Array<ArrayBuffer> {
  const f32 = (value: number) => [...new Uint8Array(new Float32Array([value]).buffer)];
  const zeros = (count: number) => Array.from({ length: count }, () => 0);
  const { motive = 8, tech = 0, mixed = [0, 0, 0, 0], omni = false, rating = 160, engine = 1, armorType = 0, armor = [20, 26, 18, 18, 14, 0], custom = [], bays = [[4, "Cargo Bay Capacity"]] } = parts;
  const { weapons = [[1, 63, 0, 20], [1, 104, 1, 25], [1, 79, 1, 200]] } = parts;
  const out = new Out().chars("V2.00").u8(0, 0).u16(motive).u8(...zeros(8), ...f32(40)).text("Test Crawler").text("TC-1");
  out.u16(parts.fractional ? 13 : 1, 3025).u8(...zeros(32)).text(omni ? "GL Omni" : "GL").u16(tech);
  if (tech === 2) out.u16(...mixed);
  out.u8(...zeros(4)).u16(rating, engine, 4, 0, 10, armorType);
  // Structure and armor of each facing; the rear sides have neither, as the vehicle is not a super-heavy.
  for (const points of armor) out.u16(4, points);
  out.u8(...zeros(8)).u16(0, weapons.length);
  for (const [count, code, place, rounds] of weapons) out.u16(count, code).text("Test Yards").u16(place, rounds).u8(...zeros(4));
  out.u16(bays.length);
  for (const [tons, name] of bays) out.u8(...f32(tons)).text(name);
  out.u8(...zeros(12)).u16(65535, parts.computer ?? 0, parts.artemis ?? 0, parts.fractional ? 2 : 1, 0, parts.rotors ?? 0).u8(...zeros(4));
  for (const text of ["A test.", "", "", "", "", "", ""]) out.text(text);
  out.u16(parts.supercharger ?? 0, 0, parts.modification ?? 0, parts.special ?? 0, 0, 0, 0, 0, parts.theaters ?? 0).u8(...zeros(10)).u16(custom.length);
  for (const [name, tons, slots = 0] of custom) out.u8(...zeros(4)).text(name).text("").text("0").u8(...zeros(6)).text("0").u8(...zeros(16), ...f32(tons), slots, ...zeros(13)).text("0").u16(0).text("3050").u8(...zeros(6));
  for (let i = 0; i < 7; i += 1) out.text("(Unknown)");
  return out.data;
}

/** A made-up ProtoMech of Heavy Metal Lite: an SRM 2 in the right arm and an LRM 3 in the torso. Weapons are [number, shots] by place: main gun, right arm, left arm, torso, torso. */
export function hmlFile(o: { weapons?: [code: number, shots: number][] } = {}): Uint8Array<ArrayBuffer> {
  const weapons = o.weapons ?? [[0, 0], [79, 0], [0, 0], [235, 8], [0, 0]];
  const out = new Out().chars("V2.00", 5).u16(1, 5).text("Test Proto").text("TP-1").u16(2);
  out.u16(...Array.from({ length: 16 }, () => 0)).text("P  5 0 4 4 1").u16(0, 0, 45, 5, 4, 2);
  out.u16(3, 2, 1, 1, 7, 4, weapons.filter(([code]) => code !== 0).length);
  for (const [code, shots] of weapons) out.u16(code, 0, shots);
  for (const text of ["Fast and small.", "None", "", "", "", "", "Made up for a test."]) out.text(text);
  return out.data;
}

/** An item of a made-up Heavy Metal Battle Armor suit: its number, place, shots and way of mounting. */
type HmbPart = [code: number, place: number, shots: number, kind: number];
/** A made-up battle suit as Heavy Metal Battle Armor saves it: medium, 3 jump, 9 points of standard armor, a battle claw; its configurations, each with its weight and items. */
export function hmbFile(o: { configs?: { name: string; kg: number; items: HmbPart[]; own?: { name: string; kg: number; slots: number } }[]; armor?: [type: number, points: number]; manipulators?: [number, number]; turret?: [number, number] } = {}): Uint8Array<ArrayBuffer> {
  const configs = o.configs ?? [
    { name: "[Base]", kg: 800, items: [[50, 1, 0, 1]] },
    { name: "Laser", kg: 1000, items: [[56, 1, 30, 1]] },
    { name: "SRM", kg: 900, items: [[77, 1, 4, 1]] },
  ];
  const zeros = (n: number) => Array.from({ length: n }, () => 0);
  const quad = o.turret ? 1 : 0;
  const out = new Out().chars("HMBAV1.00").text("Test Suit").u16(1032, ...zeros(5));
  out.u16(2, quad ? 0 : 1, 0, quad, quad ? 2 : 1, quad ? 0 : 3, configs.length > 1 ? 0 : 65535, configs.length - 1, 1);
  for (const [i, { name, kg, items, own }] of configs.entries()) {
    if (i > 0) out.u16(1);
    out.text(name).u16(2, 3060, ...zeros(16)).text("IB 2 0 1").u16(kg, kg, ...zeros(4), 0, 0, ...(o.manipulators ?? (quad ? [0, 0] : [4, 0])), items.length);
    for (const [code, place, shots, kind] of items) {
      out.u16(code, 0).text("(Unknown)").u16(place, shots, 0, kind);
      if (kind === 4) out.u16(177);
    }
    out.u16(own ? 1 : 0);
    if (own) {
      out.text(own.name).text("S").u16(2, 0, 0, 0, 0).text("").text("").text("0/0/0/0").u16(1, 0).text(own.name).u16(1, 2, 0, 0x4000).text("2").u16(0, 1, 2, 4, 6);
      out.u16(own.kg, own.slots, ...zeros(7)).text("3060").u16(...zeros(8)).text(" ").text(" ");
    }
  }
  const [armor, points] = o.armor ?? [0, 9];
  out.u16(armor, 0, 0, 0, 0, 0x3f00, points, ...(o.turret ?? []));
  for (const text of ["A suit for tests.", " ", " ", " ", " ", " ", "Made up for a test."]) out.text(text);
  return out.data;
}

interface JbtPart {
  tag: string;
  loc: string;
  slot: number;
  rear?: boolean;
  crits?: number;
  weight?: number;
}

/** The Test Walker as Jeff's BattleTech Tools saves it, with other parts or of the other side when asked. */
export function jbtSave(o: { tech?: "is" | "clan"; parts?: JbtPart[] } = {}): Record<string, unknown> {
  const parts: JbtPart[] = o.parts ?? [
    { tag: "medium-laser", loc: "la", slot: 4 },
    { tag: "medium-laser", loc: "ra", slot: 4 },
    { tag: "medium-laser", loc: "rt", slot: 2 },
    { tag: "medium-laser", loc: "lt", slot: 3, rear: true },
    { tag: "lrm-5", loc: "lt", slot: 1 },
    { tag: "ammo-lrm-5", loc: "lt", slot: 2 },
  ];
  const sinks: JbtPart[] = [3, 4, 5, 6, 7, 8].map((slot) => ({ tag: "heat-sink", loc: "rt", slot }));
  return {
    name: "Test Walker",
    model: "TW-1",
    tech: o.tech ?? "is",
    tonnage: 20,
    walkSpeed: 5,
    jumpSpeed: 0,
    mechType: "biped",
    omnimech: false,
    additionalHeatSinks: 0,
    heat_sink_type: "single",
    armor_type: "standard",
    is_type: "standard",
    engineType: "standard",
    gyro: "standard",
    era: "star-league",
    features: [],
    armor_allocation: { head: 9, centerTorso: 8, centerTorsoRear: 3, leftTorso: 7, leftTorsoRear: 2, rightTorso: 7, rightTorsoRear: 2, leftArm: 5, rightArm: 5, leftLeg: 8, rightLeg: 8 },
    allocation: [...parts, ...sinks].map((part, i) => ({ uuid: `u${String(i)}`, tag: part.tag, loc: part.loc, slot: part.slot, crits: part.crits ?? 1 })),
    equipment: parts.map((part, i) => ({ uuid: `u${String(i)}`, tag: part.tag, weight: part.weight ?? 1, rear: part.rear ?? false })),
  };
}

/** A design as OmniMech Lab saves it: by default the 20-ton test 'Mech, its equipment by the program's ids. */
export function omniLabSave(o: { items?: [id: string, loc: string, slot: number, pod?: boolean][]; more?: Record<string, unknown> } = {}): Record<string, unknown> {
  const items = o.items ?? [
    ["is-medium-laser", "LA", 4],
    ["is-medium-laser", "RA", 4],
    ["is-lrm-5", "LT", 0],
    ["ammo-lrm-5", "LT", 1],
    ...[0, 1, 2, 3, 4, 5].map((slot): [string, string, number] => ["is-heat-sink", "RT", slot]),
  ];
  return {
    id: "mech-1",
    name: "Test Walker",
    chassis: "Test Walker",
    variant: "TW-1",
    unitType: "BATTLEMECH",
    motiveType: "BIPED",
    techBase: "INNER_SPHERE",
    year: 3025,
    tonnage: 20,
    internalStructureType: "STANDARD",
    engineType: "FUSION",
    engineRating: 100,
    gyroType: "STANDARD",
    cockpitType: "STANDARD",
    heatSinkType: "SINGLE",
    heatSinkCount: 10,
    jumpJetsCount: 0,
    armorType: "STANDARD",
    armorPoints: { HD: { front: 9 }, CT: { front: 8, rear: 3 }, LT: { front: 7, rear: 2 }, RT: { front: 7, rear: 2 }, LA: { front: 5 }, RA: { front: 5 }, LL: { front: 8 }, RL: { front: 8 }, CTR: { front: 10 } },
    criticalLocations: {},
    inventory: items.map(([equipmentId, location, slotIndex, isOmniPod], i) => ({ instanceId: `inv-${String(i)}`, equipmentId, location, slotIndex, ...(isOmniPod ? { isOmniPod } : {}) })),
    ...o.more,
  };
}

/** What a made-up design of Btech's says; the rest is as in `btechDesign`. */
export interface BtechDesign {
  name?: string;
  tons?: number;
  tech?: number;
  walk?: number;
  sinks?: number;
  /** The two bytes of marks. */
  marks?: [number, number];
  /** Head, side torso, leg, arm, side rear, center, center rear. */
  armor?: number[];
  items?: [code: number, place: number][];
}
/** One design of a Btech library, of 50 tons that weighs what it should: standard parts, 9.5 tons of armor. */
export const btechDesign = (o: BtechDesign = {}): number[] => {
  const bytes = Array<number>(293).fill(0x55);
  const name = [...new TextEncoder().encode(o.name ?? "Test Walker TW-1"), 0];
  bytes.splice(0, 1, 3);
  bytes.splice(1, name.length, ...name);
  bytes.splice(0x41, 13, o.tons ?? 50, o.tech ?? 0, o.walk ?? 4, o.sinks ?? 15, ...(o.marks ?? [0x1c, 0x0e]), ...(o.armor ?? [9, 17, 22, 15, 6, 17, 6]));
  const items = [...(o.items ?? [[14, 5], [121, 5], [4, 1], [4, 2]]).flatMap(([code, place]) => [code % 256, code >> 8, place % 256, place >> 8]), 0xff, 0xff];
  bytes.splice(0x4e, items.length, ...items);
  return bytes;
};

/** A MechFactory file of a 50-ton 'Mech: `slots` puts [side, class, number, item, mark] in a location's free slots, in the file's order of locations. */
export function mechFactoryFile(o: { tech?: number; marks?: Record<number, number>; slots?: Record<number, number[][]> } = {}): Uint8Array {
  const numbers = Array<number>(47).fill(1);
  Object.assign(numbers, { 0: 0, 1: o.tech ?? 1, 2: o.tech ?? 1, 19: 4, 20: 0, 21: 0, 22: 10 }, o.marks);
  numbers.splice(23, 11, 9, 17, 6, 17, 6, 17, 6, 15, 15, 22, 22);
  numbers[46] = 1;
  const own = [[-3, -2, -1, 0, -2, -3], [], [-4, -4, -4, -5, -5, -5, -5, -4, -4, -4], [], [-6, -7, -8, -9], [-6, -7, -8, -9], [-10, -11, -12, -13], [-10, -11, -12, -13]];
  const tables = own.flatMap((parts, i) => {
    const cells = [...parts.map((part) => [0, 0, part, 0, 0]), ...(o.slots?.[i] ?? [])];
    const size = [0, 6, 7].includes(i) ? 6 : 12;
    return [size, 0, 0, 0, 0, ...Array.from({ length: 12 }, (_, n) => cells[n] ?? [0, 0, n < size ? 0 : -14, 0, 0]).flat()];
  });
  const words = [50, 0, 0, 0, 0, 0, ...numbers, 1, 1, 4, ...Array<number>(40).fill(0), ...tables, 0, 0x4040, 0, 0, 0, 0];
  return new Uint8Array(Int16Array.from(words).buffer);
}

/** A made-up design of The Mech Editor's; the rest is as in `mechEditorDesign`. */
export interface MechEditorDesign {
  name?: string;
  tons?: number;
  walk?: number;
  sinks?: number;
  /** A mark by its place in the record. */
  marks?: Record<number, number>;
  /** Head, center, center rear, side, side rear, arm, nothing, leg. */
  armor?: number[];
  items?: [code: number, tons: number, place: number][];
}
/** Six bytes of Turbo Pascal's: the power of two, then the rest of the number, its first bits last. */
const pascalReal = (value: number): number[] => {
  if (value === 0) return [0, 0, 0, 0, 0, 0];
  const power = Math.floor(Math.log2(value));
  const part = Math.round((value / 2 ** power - 1) * 2 ** 15);
  return [power + 129, 0, 0, 0, part % 256, part >> 8];
};
const words = (...numbers: number[]): number[] => numbers.flatMap((n) => [n % 256, n >> 8]);
/** One design of a library, of 50 tons that weighs what it should: standard parts, 9.5 tons of armor. */
export const mechEditorDesign = (o: MechEditorDesign = {}): number[] => {
  const bytes = Array<number>(386).fill(0);
  const name = [...new TextEncoder().encode(o.name ?? "TW-1 Test Walker")];
  bytes.splice(0, name.length + 1, name.length, ...name);
  bytes.splice(0x15, 6, ...pascalReal(o.tons ?? 50));
  bytes.splice(0x1f, 2, ...words(o.walk ?? 4));
  bytes.splice(0x23, 2, ...words(o.sinks ?? 15));
  bytes.splice(0x26, 16, ...words(...(o.armor ?? [9, 17, 6, 17, 6, 15, 0, 22])));
  const items = o.items ?? [[15, 14, 2], [38, 1, 2], [3, 1, 4], [3, 1, 5]];
  for (let i = 0; i < 25; i += 1) {
    const [code, tons, place] = items[i] ?? [100, 0, 0];
    bytes.splice(0x3a + 13 * i, 13, ...words(code), ...pascalReal(tons), ...words(1, 0), place);
  }
  bytes.splice(0x17f, 3, 1, 1, 1);
  for (const [at, mark] of Object.entries(o.marks ?? {})) bytes[Number(at)] = mark;
  return bytes;
};

/** A part of a Mech Designer file: name, kind, number, count, tons. */
export type DesignerPart = [name: string, kind: number, code: number, count: number, tons: number];
/** A Mech Designer file of a 50-ton 'Mech: `parts` follow those every design has, from number 34 on, and `slots` puts their numbers behind the fixed ones of a location. */
export function mechDesignerFile(o: { parts?: DesignerPart[]; slots?: Partial<Record<"HD" | "RA" | "LA" | "RL" | "LL" | "RT" | "LT" | "CT", number[]>>; sinks?: number; jump?: number; legs?: number } = {}): Uint8Array {
  const places = ["Head", "Right Arm", "Left Arm", "Right Leg", "Left Leg", "Right Torso", "Left Torso", "Center Torso"];
  const parts: DesignerPart[] = [
    ...places.map((name, i): DesignerPart => [name, 4, i, 0, [9, 15, 15, 22, 22, 17, 17, 17][i] ?? 0]),
    ...places.map((name, i): DesignerPart => [`${name} - Internal`, 4, 8 + i, 6, [3, o.legs ?? 8, o.legs ?? 8, 12, 12, 12, 12, 16][i] ?? 0]),
    ...["Right Torso - Rear", "Left Torso - Rear", "Center Torso - Rear"].map((name, i): DesignerPart => [name, 4, 16 + i, 0, 6]),
    ["200 Test", 2, 38, 200, 8.5],
    ...["Shoulder", "Upper Arm", "Lower Arm", "Hand", "Hip", "Upper Leg", "Lower Leg", "Foot"].map((name, i): DesignerPart => [`${name} Actuator`, 3, i, 2, 0]),
    ["Jump Jet", 3, 8, 0, 0], ["Gyroscope", 3, 9, 4, 2], ["Sensors", 3, 10, 2, 0], ["Life Support System", 3, 11, 2, 0], ["Cockpit", 3, 12, 1, 3],
    ...(o.parts ?? [["AC/20", 0, 17, 10, 14], ["AC/20 Ammo (5)", 1, 4, 5, 1], ["Med. Laser", 0, 4, 1, 1], ["Med. Laser", 0, 4, 1, 1]] as DesignerPart[]),
  ];
  const own = { HD: [32, 31, 33, 0, 31, 32], RA: [21, 22, 23, 24], LA: [21, 22, 23, 24], RL: [25, 26, 27, 28], LL: [25, 26, 27, 28], RT: [], LT: [], CT: [20, 20, 20, 30, 30, 30, 30, 20, 20, 20] };
  const slots = o.slots ?? { RT: [...Array<number>(10).fill(34), 35], RA: [36], LA: [37] };
  const data = new Uint8Array(372 + 54 * parts.length);
  const at = new DataView(data.buffer);
  const write = (text: string, from: number): void => data.set(new TextEncoder().encode(text), from);
  write("TW-1", 0);
  write("Test Walker", 0x0c);
  for (const [from, value] of [[0x62, 50], [0x66, 19], [0x6e, parts.length + 1], [0x72, 4], [0x74, 6], [0x76, o.jump ?? 0], [0x78, o.sinks ?? 10]] as const) at.setUint16(from, value, true);
  (["HD", "RA", "LA", "RL", "LL", "RT", "LT", "CT"] as const).forEach((loc, i) => data.set([...own[loc], ...(slots[loc] ?? [])], 0xce + 12 * i));
  parts.forEach(([name, kind, code, count, tons], i) => {
    const from = 372 + 54 * i;
    write(name, from);
    at.setUint16(from + 40, kind, true);
    at.setUint16(from + 42, code, true);
    at.setUint16(from + 44, count, true);
    at.setFloat32(from + 46, tons, true);
  });
  return data;
}

/** A MechEd file of a 50-ton 'Mech, in the order its program saves in. */
export const mechEdFile = (o: { structure?: string; sinkType?: string; armor?: string; engine?: string; sinks?: number; flags?: number; points?: number[]; items?: string[] } = {}): string =>
  [
    "# Mech name", "Test Walker TW-1", "# Mech chasis", o.structure ?? "Standard", "# Heatsink type", o.sinkType ?? "Standard", "# Armor type", o.armor ?? "Standard", "# Engine type", o.engine ?? "Standard", "# Heatsinks", String(o.sinks ?? 5),
    "# Walking speed", "4", "# Target tonnage", "50", "# flags", String(o.flags ?? 56), "# Armor points", ...(o.points ?? [9, 22, 22, 15, 15, 17, 17, 17, 6, 6, 6]).map(String), "# Weapons",
    ...(o.items ?? ["RT AC-20", "RT Ammo AC20 5", "RA Medium Laser", "LA Medium Laser"]), "",
  ].join("\n");
