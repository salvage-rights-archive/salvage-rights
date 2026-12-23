// HeavyMetal Aero (.hma): bidirectional reader/writer.
// The recovered V1.00 layout is fixed: header (with 18 extra bytes), name/model,
// rules/year, a 40-byte value block, BF2 text, four construction strings, a 94-byte
// construction block, weapon records, a crew/bay/text block, and the trailing
// component strings plus image path. Opaque construction and crew/bay blocks are
// preserved as raw bytes so a converted file round-trips byte-for-byte.
// The meanings of the numbers were proven against stat blocks printed for the same files and against
// the weights of 134 designs (packages/family-battletech/src/rules/builder-files/hma.ts reads all of it).
// Armor values: nose, one side's front, middle and aft, the craft's aft, then the other side's three.
// V0.80 files store six armor values instead of eight. A weapon count of 65535 means no weapons.
import { Reader, Writer, asBuffer, base64, unbase64, decodeLatin1, encodeLatin1, hex, findTrailingStrings, narrativeSpans, replaceNarrativeTexts } from "./binary.mjs";
import { badDocument, badInput } from "./errors.mjs";
import { HMA_MAPS, HMA_OVERRIDES, HMP_CRIT_MAPS } from "./maps.mjs";
import { prettyEquipmentName, isWeaponName } from "./names.mjs";

export const HMA_TECH = ["Inner Sphere", "Clan", "Mixed"];
export const HMA_VESSEL = {
  0: "Conventional Fighter",
  1: "Aerospace Fighter",
  2: "Small Craft",
  3: "Small Craft",
  4: "DropShip",
  5: "DropShip",
  6: "JumpShip",
  7: "WarShip",
  8: "Space Station",
  9: "Monitor",
};
/** Where the construction block holds what is decoded, from its start. The last three move by 8 bytes in a mixed-tech file. */
const MID = { heatSinks: 10, fuelTons: 14, structuralIntegrity: 26, dockingCollars: 36, engineCode: 50, safeThrust: 52, armorCode: 58 };
const AFTER_TECH = 50;
const midAt = (block, key) => MID[key] + (MID[key] >= AFTER_TECH ? block.length - 60 : 0);
const NO_WEAPONS = 0xffff;
/** A Visual Basic currency value: a 64-bit count of ten-thousandths. */
const readCurrency = (block, at) => Number(block.readBigInt64LE(at)) / 10000;
const writeCurrency = (block, at, value) => block.writeBigInt64LE(BigInt(Math.round(value * 10000)), at);
const armorValueCount = (version) => (version.startsWith("V0") ? 6 : 8);
export const HMA_LOCATION = { 1: "Nose", 2: "Sides/Wings", 3: "Broadside", 4: "Aft sides", 5: "Aft" };
const REVERSE = (table) => Object.fromEntries(Object.entries(table).map(([code, label]) => [label, Number(code)]));
const RV = { tech: REVERSE(HMA_TECH), location: REVERSE(HMA_LOCATION) };
/** A human-readable name that maps to a known code wins over its numeric sibling; the numeric code is the fallback. */
const codeFor = (name, table, code, fallback = 0) => (typeof name === "string" && Object.hasOwn(table, name) ? table[name] : (code ?? fallback));
/** HMA_VESSEL maps several codes to Small Craft/DropShip, so keep the existing code when the label is unchanged. */
const vesselCodeFor = (doc) => {
  const name = doc.vesselType;
  const current = doc.vesselTypeCode;
  if (typeof name === "string" && current !== undefined && HMA_VESSEL[current] === name) return current;
  if (typeof name === "string") {
    const match = Object.entries(HMA_VESSEL).find(([, label]) => label === name);
    if (match) return Number(match[0]);
  }
  return current ?? 0;
};

function extractHmaCustomNames(buffer, typeCodes) {
  const wanted = typeCodes.filter((t) => t >= 0x213).map((t) => t - 0x213);
  if (wanted.length === 0) return [];
  const maxIdx = Math.max(...wanted);
  const candidates = [];
  for (let i = 8; i < buffer.length - 2; i += 1) {
    const len = buffer.readUInt16LE(i);
    if (len < 2 || len > 60 || i + 2 + len > buffer.length) continue;
    const text = buffer.subarray(i + 2, i + 2 + len).toString("latin1");
    if (!/^[ -~]+$/.test(text) || !/[A-Za-z]{2}/.test(text)) continue;
    if (text.startsWith("(") || text.startsWith("IB ")) continue;
    if (/^(Officers|Crew|Gunners|1st Class|2nd Class|Steerage|Marines|Marine Battle|Grav Deck|Energy Storage|Life Boats|Escape Pods|Lot Spare|Cargo|Fighters \(|Small Craft \(|BattleMechs \()/.test(text)) continue;
    const a = buffer.readUInt16LE(i - 6);
    const c = buffer.readUInt16LE(i - 4);
    const d = buffer.readUInt16LE(i - 2);
    if (d === 0 && a < 100 && c < 1000) candidates.push({ lenOff: i, text });
  }
  for (let k = candidates.length - 1; k >= 0; k -= 1) {
    const count = buffer.readUInt16LE(candidates[k].lenOff - 8);
    if (count >= 1 && count <= 20 && k + count <= candidates.length && count > maxIdx) {
      return candidates.slice(k, k + count).map((x) => x.text);
    }
  }
  return [];
}

function hmaWeaponName(techCode, code, customDefinitions = []) {
  const id = code & 0xffff;
  let raw = id >= 0x213 ? customDefinitions.find((d) => d.typeCode === id)?.name : undefined;
  if (!raw) raw = HMA_OVERRIDES[String(id)];
  if (!raw) {
    const key = techCode === 1 ? "clan" : techCode === 2 ? "mixed" : "is";
    raw = HMA_MAPS.equipment[key]?.[String(id)];
    if (!raw && techCode === 2) raw = HMA_MAPS.equipment.is?.[String(id)] ?? HMA_MAPS.equipment.clan?.[String(id)];
    if (!raw) {
      const fallbackKey = techCode === 1 ? "clan" : techCode === 2 ? "clan" : "is";
      raw = HMP_CRIT_MAPS[fallbackKey]?.[String(id)] ?? HMP_CRIT_MAPS.shared?.[String(id)];
    }
  }
  return { id, name: raw ? prettyEquipmentName(raw) : `Unknown HMA equipment (type 0x${id.toString(16)})` };
}

/** @param {Uint8Array | Buffer} input */
export function readHma(input) {
  const r = new Reader(asBuffer(input), "HMA");
  const version = decodeLatin1(r.take(5));
  const flags = r.u16();
  const vesselTypeCode = r.u16();
  const headerExtra = r.take(18);
  const headerExtraHex = hex(headerExtra);
  const techCode = headerExtra[8] ?? 0;
  if (techCode > 2) badInput("HMA", `unsupported tech code ${techCode}`, 9 + 8);
  const name = r.str();
  const model = r.str();
  const rulesLevel = r.u16();
  const year = r.u16();
  const constructionBlockHex = hex(r.take(40));
  const bf2 = r.str();
  const postBf2FlagsHex = hex(r.take(4));
  const headerStrings = Array.from({ length: 4 }, () => r.str());
  const midStart = r.offset;
  if (r.remaining < 62) badInput("HMA", "truncated construction block", r.offset);
  const midFlag = r.peekU16(midStart + 42);
  const midPrefixLength = midFlag === 2 ? 68 : 60;
  const midPrefix = r.take(midPrefixLength);
  const midPrefixHex = hex(midPrefix);
  const midValue = (key) => midPrefix.readUInt16LE(midAt(midPrefix, key));
  const armorArcValues = Array.from({ length: armorValueCount(version) }, () => r.u32());
  const armorReserved = r.u16();
  const storedCount = r.u16();
  const weaponCount = storedCount === NO_WEAPONS ? 0 : storedCount;
  if (weaponCount > 500) badInput("HMA", `implausible weapon count ${weaponCount}`, r.offset - 2);
  const weapons = [];
  for (let i = 0; i < weaponCount; i += 1) {
    const count = r.u16();
    const typeCode = r.u16();
    const manufacturer = r.str();
    const locationCode = r.u16();
    const ammo = r.u16();
    const unknown = r.u32();
    weapons.push({
      count,
      typeCode: typeCode & 0xffff,
      name: "",
      manufacturer,
      locationCode,
      location: HMA_LOCATION[locationCode] ?? `Unknown location ${locationCode}`,
      ammo,
      unknown,
    });
  }
  const postStart = r.offset;
  const buffer = r.buffer;
  const customNames = extractHmaCustomNames(buffer, weapons.map((w) => w.typeCode));
  const customDefinitions = customNames.map((name, index) => ({ typeCode: 0x213 + index, name }));
  const components = findTrailingStrings(buffer, 9, postStart, buffer.length, { maxLength: 600 });
  if (!components) badInput("HMA", "could not locate the trailing component strings", postStart);
  const postWeapons = buffer.subarray(postStart, components.start);
  if (customDefinitions.length === 0 && weapons.some((w) => w.typeCode >= 0x213) && postWeapons.toString("latin1").includes("Heavy NPPC")) {
    customDefinitions.push({ typeCode: 0x214, name: "Heavy NPPC" });
  }
  for (const weapon of weapons) weapon.name = hmaWeaponName(techCode, weapon.typeCode, customDefinitions).name;
  const narrativeTexts = narrativeSpans(postWeapons).map((span) => span.text);
  const componentManufacturers = components.strings.slice(0, 8);
  const imagePath = components.strings[8] ?? "[ none ]";
  const equipment = [];
  for (const weapon of weapons) {
    if (!isWeaponName(weapon.name) && !equipment.includes(weapon.name)) equipment.push(weapon.name);
  }
  return {
    schema: 1,
    kind: "hma",
    version,
    name,
    model,
    mass: readCurrency(headerExtra, 10),
    tech: HMA_TECH[techCode] ?? `Tech code ${techCode}`,
    techCode,
    year,
    rulesLevel,
    vesselTypeCode,
    vesselType: HMA_VESSEL[vesselTypeCode] ?? `Vessel code ${vesselTypeCode}`,
    bf2,
    isOmni: armorReserved === 1,
    heatSinks: midValue("heatSinks"),
    fuelTons: readCurrency(midPrefix, MID.fuelTons),
    structuralIntegrity: midValue("structuralIntegrity"),
    dockingCollars: midValue("dockingCollars"),
    engineCode: midValue("engineCode"),
    safeThrust: midValue("safeThrust"),
    armorCode: midValue("armorCode"),
    midFlag,
    armorArcValues,
    armorReserved,
    headerStrings,
    weapons,
    customDefinitions,
    equipment,
    narrativeTexts,
    componentManufacturers,
    imagePath,
    warnings: [
      "HMA crew, bay and transport records are preserved in raw bytes and are not decoded here.",
    ],
    raw: {
      flags,
      headerExtraHex,
      constructionBlockHex,
      postBf2FlagsHex,
      midPrefixHex,
      ...(storedCount === NO_WEAPONS ? { noWeaponsMark: true } : {}),
      postWeaponsBase64: base64(postWeapons),
    },
  };
}

/** @param {Record<string, any>} doc */
export function writeHma(doc) {
  if (doc.kind !== undefined && doc.kind !== "hma") badDocument("HMA", `cannot write kind ${String(doc.kind)} as HMA`);
  if ((doc.version ?? "V1.00").length !== 5) badDocument("HMA", "version must be five characters");
  const w = new Writer("HMA");
  const raw = doc.raw ?? {};
  const techCode = codeFor(doc.tech, RV.tech, doc.techCode);
  if (!HMA_TECH[techCode]) badDocument("HMA", `unsupported tech code ${String(techCode)}`);
  w.bytes(encodeLatin1((doc.version ?? "V1.00").slice(0, 5).padEnd(5, " ")));
  w.u16(doc.raw?.flags ?? doc.flags ?? 1);
  w.u16(vesselCodeFor(doc));
  let headerExtra;
  if (typeof raw.headerExtraHex === "string" && raw.headerExtraHex.length === 36) headerExtra = Buffer.from(raw.headerExtraHex, "hex");
  else {
    headerExtra = Buffer.alloc(18);
    headerExtra[8] = techCode;
  }
  headerExtra[8] = techCode;
  if (Number.isFinite(doc.mass) && doc.mass >= 0) writeCurrency(headerExtra, 10, doc.mass);
  w.bytes(headerExtra);
  w.str(doc.name ?? "");
  w.str(doc.model ?? "");
  w.u16(doc.rulesLevel ?? 3);
  w.u16(doc.year ?? 0);
  w.hex(raw.constructionBlockHex ?? "00".repeat(40));
  w.str(doc.bf2 ?? "");
  w.hex(raw.postBf2FlagsHex ?? "00000100");
  const headerStrings = doc.headerStrings ?? ["n.a.", "n.a.", "0", "0"];
  for (let i = 0; i < 4; i += 1) w.str(headerStrings[i] ?? "");
  let midPrefix;
  if (typeof raw.midPrefixHex === "string" && (raw.midPrefixHex.length === 120 || raw.midPrefixHex.length === 136)) {
    midPrefix = Buffer.from(raw.midPrefixHex, "hex");
  } else {
    const length = doc.midFlag === 2 ? 68 : 60;
    midPrefix = Buffer.alloc(length);
    if (length === 68) midPrefix.writeUInt16LE(2, 42);
  }
  for (const key of Object.keys(MID)) {
    const value = doc[key];
    if (key === "fuelTons") {
      if (Number.isFinite(value) && value >= 0) writeCurrency(midPrefix, MID.fuelTons, value);
    } else if (Number.isInteger(value) && value >= 0 && value <= 0xffff) midPrefix.writeUInt16LE(value, midAt(midPrefix, key));
  }
  w.bytes(midPrefix);
  const armorValues = doc.armorArcValues ?? [];
  for (let i = 0; i < armorValueCount(doc.version ?? "V1.00"); i += 1) w.u32(armorValues[i] ?? 0);
  const omniWord = doc.armorReserved ?? 0;
  w.u16(typeof doc.isOmni === "boolean" && doc.isOmni !== (omniWord === 1) ? (doc.isOmni ? 1 : 0) : omniWord);
  const weapons = doc.weapons ?? [];
  if (weapons.length > 0xffff) badDocument("HMA", "too many weapons for a HMA file");
  w.u16(weapons.length === 0 && raw.noWeaponsMark ? NO_WEAPONS : weapons.length);
  for (const weapon of weapons) {
    const locCode = codeFor(weapon.location, RV.location, weapon.locationCode);
    w.u16(weapon.count ?? 1);
    w.u16(weapon.typeCode ?? 0);
    w.str(weapon.manufacturer ?? "(Unknown)");
    w.u16(locCode);
    w.u16(weapon.ammo ?? 0);
    w.u32(weapon.unknown ?? 0);
  }
  if (typeof raw.postWeaponsBase64 === "string") {
    w.bytes(replaceNarrativeTexts(unbase64(raw.postWeaponsBase64), doc.narrativeTexts, "HMA"));
  } else {
    for (const text of doc.narrativeTexts ?? []) w.str(text);
  }
  const makers = Array.from({ length: 8 }, (_, i) => doc.componentManufacturers?.[i] ?? "(Unknown)");
  for (const maker of makers) w.str(maker);
  w.str(doc.imagePath ?? "[ none ]");
  return w.concat();
}
