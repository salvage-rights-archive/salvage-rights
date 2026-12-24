// What every old 'Mech builder's file comes down to, and the one way it goes on from there: as the text of a MegaMek unit file (.mtf), which the
// importer already reads (rules/mordel-files.ts). A decoder turns a tool's own bytes into a `BuilderMech`; nothing else in the app knows the tools.
// The layouts were worked out from saved files of the Solaris7 armories and the stat blocks their pages print; no code of those tools is used.

/** Reads little-endian numbers and length-prefixed text in order. A read past the end throws, which the caller reports as a damaged file. */
export class Bytes {
  at = 0;
  private readonly view: DataView;
  readonly data: Uint8Array;
  constructor(data: Uint8Array) {
    this.data = data;
    this.view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  }
  get length(): number {
    return this.data.length;
  }
  u8(): number {
    this.at += 1;
    return this.view.getUint8(this.at - 1);
  }
  u16(): number {
    this.at += 2;
    return this.view.getUint16(this.at - 2, true);
  }
  /** The 16-bit number at a place, without moving. */
  peek(at: number): number {
    return this.view.getUint16(at, true);
  }
  /** The 64-bit number at a place, without moving. */
  real(at: number): number {
    return this.view.getFloat64(at, true);
  }
  skip(count: number): void {
    this.at += count;
  }
  /** Windows text of a given length. */
  chars(count: number): string {
    if (this.at + count > this.length) throw new RangeError("text runs past the end of the file");
    this.at += count;
    return new TextDecoder("windows-1252").decode(this.data.subarray(this.at - count, this.at));
  }
  /** Text after its own 16-bit length. */
  text(): string {
    return this.chars(this.u16());
  }
}

export type BuilderLocation = "HD" | "CT" | "LT" | "RT" | "LA" | "RA" | "LL" | "RL";
export type Tech = "inner-sphere" | "clan";
export interface Coded {
  name: string;
  tech: Tech;
  /** What the number leaves open, in the player's words. */
  doubt?: string;
}

/** One critical slot. `item` is our own name for what is there; a part of the chassis is named by its kind, since its tech base is only known when the whole file is read.
 * `armored`: an armored component. */
export type Cell =
  | { kind: "fixed"; name: string; armored?: boolean }
  | { kind: "engine" | "gyro"; armored?: boolean }
  | { kind: "structure" }
  | { kind: "armor"; type?: string; tech?: Tech }
  | { kind: "sink"; tech?: Tech; pod?: boolean }
  | { kind: "item"; name: string; tech: Tech; rear?: boolean; turret?: boolean; pod?: boolean; armored?: boolean; size?: number };
export type Slots = Record<BuilderLocation, (Cell | null)[]>;

export interface BuilderMech {
  /** The program that wrote the file, as the player knows it. */
  tool: string;
  /** The first note to the player, where "We read this from a file of ..." does not fit. */
  opening?: string;
  chassis: string;
  model: string;
  tons: number;
  walk: number;
  jump: number;
  year?: number;
  tech: Tech | "mixed";
  quad: boolean;
  /** A body that is neither two- nor four-legged, in MegaMek's word for it; a QuadVee is `quad` too. */
  body?: "Tripod" | "LAM" | "QuadVee";
  lam?: "Standard" | "Bimodal";
  motive?: "Track" | "Wheel";
  /** A tripod's third leg. */
  center?: { points: number; slots: (Cell | null)[] };
  omni: boolean;
  /** The engine's kind in MegaMek's words ("Fusion", "XL", "Light"); its rating is tons times walk unless the file gives one. */
  engine: string;
  rating?: number;
  /** The gyro's kind, when the file says it; a compact or XL one is known by its slots. */
  gyro?: string;
  structure: string;
  armor: string;
  myomer?: string;
  cockpit?: string;
  heatSinks: number;
  sinkKind: "Single" | "Double" | "Compact" | "Laser";
  /** Patchwork armor: the kind each location wears, in MegaMek's words ("Reactive"); absent: one kind all over. */
  patchwork?: Partial<Record<BuilderLocation, string>>;
  /** Whose kind each location of patchwork armor wears, when they differ. */
  patchworkTech?: Partial<Record<BuilderLocation, Tech>>;
  points: Record<BuilderLocation, number>;
  rear: { LT: number; RT: number; CT: number };
  slots: Slots;
  /** Whose parts they are, when the file says so; else the slots they take tell. */
  partTech?: Partial<Record<"engine" | "structure" | "armor" | "sinks", Tech>>;
  overview?: string;
  /** The other parts of the write-up. */
  fluff?: Partial<Record<"capabilities" | "deployment" | "variants" | "notables", string>>;
  /** Design quirks, by id (data/quirks.ts). */
  quirks?: string[];
  /** A full-head ejection system, which takes no slot. */
  headEjection?: boolean;
  /** What the reader could not settle from the file, for the player. */
  notes: string[];
}

export const fixed = (name: string): Cell => ({ kind: "fixed", name });
/** Adds a note once. */
export function tell(mech: Pick<BuilderMech, "notes">, text: string): void {
  if (!mech.notes.includes(text)) mech.notes.push(text);
}
/** The item a number stands for; one the table lacks keeps its number in its name, so the player can see where it was and choose the right item. */
export function codedItem(mech: BuilderMech, table: ReadonlyMap<number, Coded>, code: number, marks: { rear?: boolean; pod?: boolean } = {}): Cell {
  const found = table.get(code);
  if (!found) {
    tell(mech, `The file holds an item we could not identify, number ${String(code)} in ${mech.tool}. Its slots are marked "Unknown item ${String(code)}"; choose the right item in the editor.`);
    return { kind: "item", name: `Unknown item ${String(code)}`, tech: mech.tech === "clan" ? "clan" : "inner-sphere", ...marks };
  }
  if (found.doubt) tell(mech, `Check the ${found.name}: ${found.doubt}.`);
  return { kind: "item", name: found.name, tech: found.tech, ...marks };
}
export const emptySlots = (): Slots => ({ HD: [], CT: [], LT: [], RT: [], LA: [], RA: [], LL: [], RL: [] });

const SIZE: Record<BuilderLocation, number> = { HD: 6, CT: 12, LT: 12, RT: 12, LA: 12, RA: 12, LL: 6, RL: 6 };
const HEADERS: [BuilderLocation, biped: string, quad: string][] = [
  ["LA", "Left Arm", "Front Left Leg"],
  ["RA", "Right Arm", "Front Right Leg"],
  ["LT", "Left Torso", "Left Torso"],
  ["RT", "Right Torso", "Right Torso"],
  ["CT", "Center Torso", "Center Torso"],
  ["HD", "Head", "Head"],
  ["LL", "Left Leg", "Rear Left Leg"],
  ["RL", "Right Leg", "Rear Right Leg"],
];
const QUAD_ARMOR: Partial<Record<BuilderLocation, string>> = { LA: "FLL", RA: "FRL", LL: "RLL", RL: "RRL" };

/** A line of one of our own names, with the tech base in front, as our reader takes it back. */
const tagged = (name: string, tech: Tech): string => `${tech === "clan" ? "CL" : "IS"} ${name}`;
const oneLine = (text: string): string => text.replace(/\s+/g, " ").trim();

/** The design as the text of a MegaMek unit file. */
export function builderMtf(mech: BuilderMech): string {
  const all = Object.values(mech.slots).flat();
  const count = (kind: Cell["kind"], cells: (Cell | null)[] = all) => cells.filter((c) => c?.kind === kind).length;
  const unitTech: Tech = mech.tech === "clan" ? "clan" : "inner-sphere";
  // A mixed file does not say whose part it has, but the slots do: Clan endo steel and ferro-fibrous take 7 where the Inner Sphere's take 14, and in a side torso
  // a Clan XL engine takes two slots and an XXL four where the Inner Sphere's take three and six (a light engine takes two and is always Inner Sphere).
  const bySlots = (kind: "structure" | "armor", named: string): Tech =>
    mech.partTech?.[kind] ?? (mech[kind] !== named ? unitTech : count(kind) === 7 ? "clan" : count(kind) === 14 ? "inner-sphere" : unitTech);
  const side = count("engine", mech.slots.LT);
  const sideOf: Record<string, [clan: number, innerSphere: number]> = { XL: [2, 3], XXL: [4, 6] };
  const sides = sideOf[mech.engine];
  const engineTech: Tech = mech.partTech?.engine ?? (!sides ? "inner-sphere" : side === sides[0] ? "clan" : side === sides[1] ? "inner-sphere" : unitTech);
  const structureTech = bySlots("structure", "Endo Steel");
  const armorTech = bySlots("armor", "Ferro-Fibrous");
  const sinkTech = all.reduce<Tech>((found, c) => (c?.kind === "sink" ? (c.tech ?? found) : found), mech.partTech?.sinks ?? unitTech);
  const word = (tech: Tech) => (tech === "clan" ? "Clan" : "IS");
  /** A patchwork location's line gives its armor kind before its points. */
  const patchOf = (loc: BuilderLocation): string => {
    const tech = mech.patchworkTech?.[loc] ?? armorTech;
    return mech.patchwork?.[loc] ? `${word(tech)} ${mech.patchwork[loc]}(${tech === "clan" ? "Clan" : "Inner Sphere"}):` : "";
  };

  const line = (cell: Cell | null): string => {
    if (cell === null) return "-Empty-";
    const armored = "armored" in cell && cell.armored ? " (ARMORED)" : "";
    switch (cell.kind) {
      case "fixed":
        return `${cell.name}${armored}`;
      case "engine":
        return `Fusion Engine${armored}`;
      case "gyro":
        return `Gyro${armored}`;
      case "structure":
        return `${word(structureTech)} ${mech.structure}`;
      case "armor":
        return `${word(cell.tech ?? armorTech)} ${cell.type ?? mech.armor}`;
      case "sink":
        return `${tagged(mech.sinkKind === "Single" ? "Heat Sink" : `${mech.sinkKind} Heat Sink`, cell.tech ?? sinkTech)}${cell.pod ? " (OMNIPOD)" : ""}`;
      default:
        return `${tagged(cell.name, cell.tech)}${cell.size === undefined ? "" : `:SIZE:${String(cell.size)}`}${cell.rear ? " (R)" : ""}${cell.turret ? " (T)" : ""}${cell.pod ? " (OMNIPOD)" : ""}${armored}`;
    }
  };

  const rating = mech.rating ?? mech.tons * mech.walk;
  const lines = [
    `chassis:${oneLine(mech.chassis) || "Unnamed"}`,
    `model:${oneLine(mech.model)}`,
    "",
    `Config:${mech.body ?? (mech.quad ? "Quad" : "Biped")}${mech.omni ? " OmniMek" : ""}`,
    `techbase:${mech.tech === "mixed" ? `Mixed (${structureTech === "clan" ? "Clan" : "IS"} Chassis)` : mech.tech === "clan" ? "Clan" : "Inner Sphere"}`,
    ...(mech.year ? [`era:${String(mech.year)}`] : []),
    "",
    `mass:${String(mech.tons)}`,
    `engine:${String(rating)} ${rating > 400 ? "Large " : ""}${mech.engine}${engineTech === "clan" ? " (Clan) Engine" : " Engine(IS)"}`,
    ...(mech.lam ? [`lam:${mech.lam}`] : []),
    ...(mech.motive ? [`motive:${mech.motive}`] : []),
    `structure:${mech.structure === "Standard" ? "Standard" : `${word(structureTech)} ${mech.structure}`}`,
    `myomer:${mech.myomer ?? "Standard"}`,
    ...(mech.gyro ? [`gyro:${mech.gyro} Gyro`] : []),
    ...(mech.cockpit ? [`cockpit:${mech.cockpit}`] : []),
    ...(mech.headEjection ? ["ejection:Full-Head Ejection System"] : []),
    ...(mech.quirks ?? []).map((id) => `quirk:${id}`),
    "",
    `heat sinks:${String(mech.heatSinks)} ${mech.sinkKind === "Double" ? `${word(sinkTech)} Double` : mech.sinkKind}`,
    `walk mp:${String(mech.walk)}`,
    `jump mp:${String(mech.jump)}`,
    "",
    mech.patchwork ? "armor:Patchwork" : `armor:${mech.armor}(${armorTech === "clan" ? "Clan" : "Inner Sphere"})`,
    ...HEADERS.map(([loc]) => `${(mech.quad ? QUAD_ARMOR[loc] : undefined) ?? loc} armor:${patchOf(loc)}${String(mech.points[loc])}`),
    ...(mech.center ? [`CL armor:${String(mech.center.points)}`] : []),
    `RTL armor:${String(mech.rear.LT)}`,
    `RTR armor:${String(mech.rear.RT)}`,
    `RTC armor:${String(mech.rear.CT)}`,
    "",
  ];
  for (const [loc, biped, quad] of HEADERS) {
    const size = mech.quad && (loc === "LA" || loc === "RA") ? 6 : SIZE[loc];
    const cells = mech.slots[loc];
    lines.push(`${mech.quad ? quad : biped}:`, ...Array.from({ length: size }, (_, i) => line(cells[i] ?? null)), "");
  }
  if (mech.center) lines.push("Center Leg:", ...Array.from({ length: SIZE.LL }, (_, i) => line(mech.center?.slots[i] ?? null)), "");
  for (const [key, text] of Object.entries({ overview: mech.overview, ...mech.fluff })) if (text) lines.push(`${key}:${oneLine(text)}`);
  return `${lines.join("\n")}\n`;
}
