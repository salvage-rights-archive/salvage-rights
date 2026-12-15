// HeavyMetal Lite (.hml): bidirectional ProtoMech reader/writer.
// The recovered V2.00 layout is fixed: header, 34-byte construction block,
// profile string, 56-byte slot block, fluff/notes, a custom-definition table,
// year, reserved bytes and the image path. Every byte is preserved on round-trip.
import { Reader, Writer, asBuffer, base64, unbase64, decodeLatin1, encodeLatin1, hex } from "./binary.mjs";
import { badDocument, badInput } from "./errors.mjs";
import { HML_STANDARD } from "./maps.mjs";

export const HML_SLOT_COUNT = 5;
export const HML_CUSTOM_BASE = 0x1af;

function resolveSlotName(doc, code) {
  if (doc === undefined) return undefined;
  if (Object.hasOwn(HML_STANDARD, String(code))) return HML_STANDARD[String(code)];
  if (code >= HML_CUSTOM_BASE) {
    const def = doc.customDefinitions?.[code - HML_CUSTOM_BASE];
    if (def?.name) return def.name;
  }
  return `Custom HML weapon (type 0x${code.toString(16)})`;
}

function ordnanceKind(name, value) {
  if (!value) return null;
  if (/^RL\s?\d+$/i.test(name) || /^Rocket Launcher/i.test(name)) return "salvo";
  return "rounds";
}

/** @param {Uint8Array | Buffer} input */
export function readHml(input) {
  const r = new Reader(asBuffer(input), "HML");
  const version = decodeLatin1(r.take(5));
  const headerFlag = r.u16();
  const mass = r.u16();
  const name = r.str();
  const model = r.str();
  const headerBlock = r.take(34);
  const headerBlockHex = hex(headerBlock);
  const typeCode = headerBlock.readUInt16LE(0);
  const numericFields = [headerBlock.readUInt32LE(2), headerBlock.readUInt32LE(6), headerBlock.readUInt32LE(10)];
  const floats = Array.from({ length: 5 }, (_, i) => headerBlock.readFloatLE(14 + i * 4));
  const profileRaw = r.str(500);
  const profile = profileRaw.replace(/\u0097/g, "-");
  const segment = r.take(56);
  const segmentWords = Array.from({ length: 28 }, (_, i) => segment.readUInt16LE(i * 2));
  const statsWords = segmentWords.slice(0, 13);
  const slots = [];
  for (let s = 0; s < HML_SLOT_COUNT; s += 1) {
    const base = 13 + s * 3;
    slots.push({ typeCode: segmentWords[base], field1: segmentWords[base + 1], ordnance: segmentWords[base + 2] });
  }
  const fluff = Array.from({ length: 6 }, () => r.str());
  const notes = r.str();
  const customCount = r.u16();
  if (customCount > 500) badInput("HML", `implausible custom definition count ${customCount}`, r.offset - 2);
  const customDefinitions = [];
  for (let i = 0; i < customCount; i += 1) {
    const prefix = r.u32();
    const defName = r.str();
    const ammo = r.str();
    const statsLength = prefix === 4 ? 82 : 78;
    const stats = r.take(statsLength);
    customDefinitions.push({ prefix, name: defName, ammo, statsBase64: base64(stats) });
  }
  const reservedZero = r.u16();
  const year = r.u16();
  const reservedHex = hex(r.take(38));
  const imagePath = r.str();
  if (r.remaining !== 0) badInput("HML", `${r.remaining} trailing bytes after the image path`, r.offset);
  const doc = {
    schema: 1,
    kind: "hml",
    version,
    headerFlag,
    name: name.trim(),
    model: model.trim(),
    mass,
    tech: "Clan",
    typeCode,
    numericFields,
    floats,
    profile,
    profileText: profile,
    statsWords,
    slots,
    year,
    fluff,
    notes,
    customCount,
    customDefinitions,
    imagePath,
    componentManufacturers: [],
    warnings: ["HeavyMetal Lite files in the recovered corpus are ProtoMechs; no separate tech-base field is stored."],
    raw: {
      headerBlockHex,
      profileBase64: base64(encodeLatin1(profileRaw)),
      reservedZero,
      reservedHex,
    },
  };
  for (const slot of slots) {
    slot.name = slot.typeCode ? resolveSlotName(doc, slot.typeCode) : null;
    slot.ordnanceKind = slot.typeCode ? ordnanceKind(slot.name ?? "", slot.ordnance) : null;
  }
  doc.weapons = slots
    .filter((s) => s.typeCode !== 0)
    .map((s) => ({
      count: 1,
      typeCode: s.typeCode,
      name: s.name,
      ordnance: s.ordnance,
      ordnanceKind: s.ordnanceKind,
    }));
  return doc;
}

/** @param {Record<string, any>} doc */
export function writeHml(doc) {
  if (doc.kind !== undefined && doc.kind !== "hml") badDocument("HML", `cannot write kind ${String(doc.kind)} as HML`);
  const w = new Writer("HML");
  const raw = doc.raw ?? {};
  w.bytes(encodeLatin1((doc.version ?? "V2.00").slice(0, 5).padEnd(5, " ")));
  w.u16(doc.headerFlag ?? 1);
  w.u16(doc.mass ?? 0);
  w.str(doc.name ?? "");
  w.str(doc.model ?? "");
  if (typeof raw.headerBlockHex === "string" && raw.headerBlockHex.length === 68) {
    w.hex(raw.headerBlockHex);
  } else {
    w.u16(doc.typeCode ?? 2);
    const nums = doc.numericFields ?? [0, 0, 0];
    for (let i = 0; i < 3; i += 1) w.u32(nums[i] ?? 0);
    const fl = doc.floats ?? [];
    for (let i = 0; i < 5; i += 1) w.f32(fl[i] ?? 0);
  }
  const profileText = doc.profile ?? doc.profileText ?? "";
  if (typeof raw.profileBase64 === "string") {
    const rawBytes = unbase64(raw.profileBase64);
    const rawText = decodeLatin1(rawBytes);
    if (rawText.replace(/\u0097/g, "-") === profileText) w.str(rawText);
    else w.str(profileText);
  } else {
    w.str(profileText);
  }
  const words = [];
  const stats = doc.statsWords ?? [];
  for (let i = 0; i < 13; i += 1) words.push(stats[i] ?? 0);
  for (let s = 0; s < HML_SLOT_COUNT; s += 1) {
    const slot = doc.slots?.[s] ?? doc.weapons?.[s] ?? {};
    words.push(slot.typeCode ?? 0, slot.field1 ?? 0, slot.ordnance ?? 0);
  }
  for (let i = 0; i < 28; i += 1) w.u16(words[i] ?? 0);
  const fluff = Array.from({ length: 6 }, (_, i) => doc.fluff?.[i] ?? " ");
  for (const text of fluff) w.str(text);
  w.str(doc.notes ?? " ");
  const defs = doc.customDefinitions ?? [];
  if (defs.length > 0xffff) badDocument("HML", "too many custom definitions");
  w.u16(defs.length);
  for (const def of defs) {
    const prefix = def.prefix ?? 0;
    w.u32(prefix);
    w.str(def.name ?? "");
    w.str(def.ammo ?? "");
    const expected = prefix === 4 ? 82 : 78;
    if (typeof def.statsBase64 === "string") {
      const stats = unbase64(def.statsBase64);
      if (stats.length !== expected) badDocument("HML", `custom definition "${def.name ?? ""}" has ${stats.length} stats bytes, expected ${expected}`);
      w.bytes(stats);
    } else {
      w.bytes(Buffer.alloc(expected));
    }
  }
  w.u16(doc.reservedZero ?? raw.reservedZero ?? 0);
  w.u16(doc.year ?? 0);
  w.hex(raw.reservedHex ?? "00".repeat(38));
  w.str(doc.imagePath ?? "[ none ]");
  return w.concat();
}
