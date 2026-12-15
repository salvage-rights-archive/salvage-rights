// HeavyMetal BattleArmor (.hmb, also written .hmba): bidirectional reader/writer.
// The suit systems are numeric-coded and the code table was not recovered. The
// reader keeps every configuration's 16-byte stat block and numeric item body as
// raw bytes, extracts readable item labels, and preserves the fluff/tail block.
// The writer can therefore round-trip all recovered files byte-for-byte and can
// build files from documents that carry the raw configuration/tail blocks.
import { Reader, Writer, asBuffer, base64, unbase64, decodeLatin1, encodeLatin1, hex, narrativeSpans, replaceNarrativeTexts } from "./binary.mjs";
import { badDocument, badInput, HeavyMetalError } from "./errors.mjs";
import { isWeaponName } from "./names.mjs";

const MAGIC = "HMBA";
const VERSION = "V1.00";
const NOISE = [
  /^Std dmg/i,
  /^TN /,
  /^0\/0/,
  /^May ignite/i,
  /^60\/250/,
  /^Burst/,
  /^2\/1 Dmg/,
  /^Dropped from/i,
  /^Ammo \(/,
  /^IB /,
  /^\[Base\]/,
  /^\[/,
  /^\(Unknown\)$/,
  /^\d+(\/\d+)*$/,
  /^Bomb Rack/i,
  /^Dropped from above/i,
  /^(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4}$/,
  /^\d{4}s$/,
  /^Unknown$/,
  /^[0-9]+ [A-Z]/,
];

function scanIbBlocks(buffer, start) {
  const blocks = [];
  for (let i = start + 2; i < buffer.length - 2; i += 1) {
    if (buffer[i] === 0x49 && buffer[i + 1] === 0x42 && buffer[i + 2] === 0x20) {
      const lenOff = i - 2;
      const length = buffer.readUInt16LE(lenOff);
      if (length >= 5 && length < 100 && i + length <= buffer.length) {
        const text = buffer.subarray(i, i + length).toString("latin1");
        if (text.startsWith("IB ")) blocks.push({ lenOff, start: i, length, text });
      }
    }
  }
  return blocks;
}

function findFluffAnchor(buffer, start) {
  for (let i = start; i < buffer.length - 2; i += 1) {
    const length = buffer.readUInt16LE(i);
    if (length > 60 && length < 20_000 && i + 2 + length <= buffer.length) {
      const bytes = buffer.subarray(i + 2, i + 2 + Math.min(length, 80));
      let ok = true;
      for (const b of bytes) {
        if (!((b >= 0x20 && b <= 0x7e) || b === 0x09 || b === 0x0a || b === 0x0d)) {
          ok = false;
          break;
        }
      }
      if (ok) return i;
    }
  }
  return -1;
}

function labelsFromBody(buffer) {
  const labels = [];
  for (let i = 0; i + 2 <= buffer.length; i += 1) {
    const length = buffer.readUInt16LE(i);
    if (length < 2 || length > 50 || i + 2 + length > buffer.length) continue;
    const text = buffer.subarray(i + 2, i + 2 + length).toString("latin1");
    if (!/^[\x20-\x7e]+$/.test(text) || !/[A-Za-z]/.test(text)) continue;
    const trimmed = text.trim();
    if (trimmed.length < 2 || trimmed.length > 50) continue;
    if (NOISE.some((re) => re.test(trimmed))) continue;
    if (/minimum|maximum|BattleArmor Transport|vac\.|gravity|satchel/i.test(trimmed)) continue;
    if (!labels.includes(trimmed)) labels.push(trimmed);
    i = i + 1 + length;
  }
  return labels;
}

/** @param {Uint8Array | Buffer} input */
export function readHmba(input) {
  const r = new Reader(asBuffer(input), "HMBA");
  const magic = decodeLatin1(r.take(9));
  if (!magic.startsWith(MAGIC)) badInput("HMBA", `expected HMBA magic, found ${JSON.stringify(magic)}`, 0);
  const name = r.str();
  const headerBlockHex = hex(r.take(30));
  const model = r.str();
  const preConfigBlockHex = hex(r.take(36));
  const afterPreConfig = r.offset;
  const buffer = r.buffer;
  const ibs = scanIbBlocks(buffer, afterPreConfig);
  if (ibs.length === 0) badInput("HMBA", "no IB configuration blocks found", afterPreConfig);
  if (ibs[0].lenOff !== afterPreConfig) {
    badInput("HMBA", `first IB block starts at 0x${ibs[0].lenOff.toString(16)}, expected 0x${afterPreConfig.toString(16)}`, afterPreConfig);
  }
  const lastIbEnd = ibs[ibs.length - 1].start + ibs[ibs.length - 1].length;
  const fluffAnchor = findFluffAnchor(buffer, lastIbEnd);
  const lastConfigEnd = fluffAnchor >= 0 ? fluffAnchor : buffer.length;
  const configs = [];
  for (let i = 0; i < ibs.length; i += 1) {
    const ib = ibs[i];
    const ibEnd = ib.start + ib.length;
    if (ibEnd + 16 > lastConfigEnd) badInput("HMBA", "configuration block is shorter than its 16-byte stat block", ib.start);
    const statsHex = hex(buffer.subarray(ibEnd, ibEnd + 16));
    const end = i + 1 < ibs.length ? ibs[i + 1].lenOff : lastConfigEnd;
    const body = buffer.subarray(ibEnd + 16, end);
    const labels = labelsFromBody(body);
    const weapons = labels.filter((label) => isWeaponName(label));
    const equipment = labels.filter((label) => !isWeaponName(label));
    configs.push({
      ib: ib.text,
      ibDisplay: ib.text.replace(/\u0097/g, "-"),
      statsHex,
      bodyBase64: base64(body),
      labels,
      weapons,
      equipment,
    });
  }
  const tail = fluffAnchor >= 0 ? buffer.subarray(fluffAnchor) : Buffer.alloc(0);
  const narrativeTexts = narrativeSpans(tail).map((span) => span.text);
  const allWeapons = [];
  const allEquipment = [];
  for (const config of configs) {
    for (const label of config.weapons) if (!allWeapons.includes(label)) allWeapons.push(label);
    for (const label of config.equipment) if (!allEquipment.includes(label)) allEquipment.push(label);
  }
  return {
    schema: 1,
    kind: "hmba",
    version: magic === MAGIC + VERSION ? VERSION : magic.slice(MAGIC.length),
    magic,
    name,
    model,
    mass: null,
    tech: null,
    year: null,
    rulesLevel: null,
    configs,
    weapons: allWeapons,
    equipment: allEquipment,
    narrativeTexts,
    fluff: narrativeTexts,
    imagePath: null,
    componentManufacturers: [],
    warnings: [
      "HeavyMetal BattleArmor files do not store mass, tech base, year or rules level in the recovered V1.00 header; those values are null.",
      "HMBA suit systems use numeric codes whose meaning was not recovered. Readable labels are listed, and each configuration's 16-byte stat block and numeric body are preserved in raw form.",
    ],
    raw: {
      headerBlockHex,
      preConfigBlockHex,
      tailBase64: base64(tail),
    },
  };
}

/** @param {Record<string, any>} doc */
export function writeHmba(doc) {
  if (doc.kind !== undefined && doc.kind !== "hmba" && doc.kind !== "hmb") {
    badDocument("HMBA", `cannot write kind ${String(doc.kind)} as HMBA`);
  }
  const w = new Writer("HMBA");
  const raw = doc.raw ?? {};
  const version = doc.version ?? VERSION;
  if (!/^V\d\.\d\d$/.test(version)) badDocument("HMBA", `unsupported version ${JSON.stringify(version)}`);
  w.bytes(encodeLatin1(MAGIC + version));
  w.str(doc.name ?? "");
  w.hex(typeof raw.headerBlockHex === "string" && raw.headerBlockHex.length === 60 ? raw.headerBlockHex : "00".repeat(30));
  w.str(doc.model ?? "");
  w.hex(typeof raw.preConfigBlockHex === "string" && raw.preConfigBlockHex.length === 72 ? raw.preConfigBlockHex : "00".repeat(36));
  const derivedWeapons = [];
  const derivedEquipment = [];
  for (const config of doc.configs ?? []) {
    w.str(config.ib ?? config.ibDisplay ?? "IB 1 0");
    const stats = typeof config.statsHex === "string" && config.statsHex.length === 32 ? config.statsHex : "00".repeat(16);
    w.hex(stats);
    const body = typeof config.bodyBase64 === "string" ? unbase64(config.bodyBase64) : Buffer.alloc(0);
    const labels = labelsFromBody(body);
    const weapons = labels.filter((label) => isWeaponName(label));
    const equipment = labels.filter((label) => !isWeaponName(label));
    if (config.labels !== undefined && JSON.stringify(config.labels) !== JSON.stringify(labels)) {
      throw new HeavyMetalError("HMBA: configuration labels are derived from bodyBase64 and cannot be edited directly; restore the original labels or edit bodyBase64", { kind: "HMBA" });
    }
    if (config.weapons !== undefined && JSON.stringify(config.weapons) !== JSON.stringify(weapons)) {
      throw new HeavyMetalError("HMBA: configuration weapons are derived from bodyBase64 and cannot be edited directly", { kind: "HMBA" });
    }
    if (config.equipment !== undefined && JSON.stringify(config.equipment) !== JSON.stringify(equipment)) {
      throw new HeavyMetalError("HMBA: configuration equipment is derived from bodyBase64 and cannot be edited directly", { kind: "HMBA" });
    }
    for (const label of weapons) if (!derivedWeapons.includes(label)) derivedWeapons.push(label);
    for (const label of equipment) if (!derivedEquipment.includes(label)) derivedEquipment.push(label);
    w.bytes(body);
  }
  if (doc.weapons !== undefined && JSON.stringify(doc.weapons) !== JSON.stringify(derivedWeapons)) {
    throw new HeavyMetalError("HMBA: top-level weapons are derived from configuration bodyBase64 records and cannot be edited directly", { kind: "HMBA" });
  }
  if (doc.equipment !== undefined && JSON.stringify(doc.equipment) !== JSON.stringify(derivedEquipment)) {
    throw new HeavyMetalError("HMBA: top-level equipment is derived from configuration bodyBase64 records and cannot be edited directly", { kind: "HMBA" });
  }
  if (doc.narrativeTexts !== undefined && doc.fluff !== undefined && JSON.stringify(doc.narrativeTexts) !== JSON.stringify(doc.fluff)) {
    badDocument("HMBA", "narrativeTexts and fluff differ; edit narrativeTexts (fluff is an alias)");
  }
  const narratives = doc.narrativeTexts ?? doc.fluff;
  if (typeof raw.tailBase64 === "string") {
    w.bytes(replaceNarrativeTexts(unbase64(raw.tailBase64), narratives, "HMBA"));
  } else {
    for (const text of narratives ?? []) w.str(text);
  }
  return w.concat();
}
