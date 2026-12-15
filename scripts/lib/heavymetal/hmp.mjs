// HeavyMetal Pro (.hmp): bidirectional reader/writer.
// Layout follows MegaMek's HmpFile.java plus the recovered custom-definition and image tail.
import { Reader, Writer, asBuffer, base64, unbase64, decodeLatin1, encodeLatin1, hex, unhex } from "./binary.mjs";
import { badDocument, badInput, HeavyMetalError } from "./errors.mjs";
import { HMP_CRIT_MAPS } from "./maps.mjs";
import { prettyEquipmentName } from "./names.mjs";

export const HMP_TECH = ["Inner Sphere", "Clan", "Mixed"];
export const HMP_CHASSIS = { 0: "Biped", 1: "Quad", 2: "LAM", 3: "Armless", 10: "Biped Omni", 11: "Quad Omni" };
export const HMP_STRUCTURE = { 0: "Standard", 1: "Endo Steel", 2: "Composite", 3: "Reinforced", 4: "Industrial" };
export const HMP_ENGINE = { 0: "Fusion", 1: "XL", 2: "XXL", 3: "Compact", 4: "I.C.E.", 5: "Light" };
export const HMP_HEAT_SINK = { 0: "Single", 1: "Double", 2: "Compact", 3: "Laser" };
export const HMP_ARMOR = {
  0: "Standard",
  1: "Ferro-Fibrous",
  2: "Reactive",
  3: "Reflective",
  4: "Hardened",
  5: "Light Ferro-Fibrous",
  6: "Heavy Ferro-Fibrous",
  7: "Patchwork",
  8: "Stealth",
};
export const HMP_MYOMER = { 0: "Standard", 1: "Triple-Strength", 2: "MASC" };
export const HMP_WEAPON_LOCATION = {
  1: "Left Arm",
  2: "Left Torso",
  3: "Left Leg",
  4: "Center Torso",
  5: "Right Torso",
  6: "Right Arm",
  7: "Head",
  8: "Right Leg",
  9: "Left Arm (R)",
  10: "Left Torso (R)",
  11: "Left Leg (R)",
  12: "Center Torso (R)",
  13: "Right Torso (R)",
  14: "Right Arm (R)",
  15: "Right Leg (R)",
  16: "Head (R)",
  17: "Center Torso (R)",
};
export const HMP_CRIT_LOCATIONS = ["la", "lt", "ll", "ra", "rt", "rl", "hd", "ct"];
const REVERSE = (table) => Object.fromEntries(Object.entries(table).map(([code, label]) => [label, Number(code)]));
const RV = {
  chassis: REVERSE(HMP_CHASSIS),
  structure: REVERSE(HMP_STRUCTURE),
  engine: REVERSE(HMP_ENGINE),
  heatSink: REVERSE(HMP_HEAT_SINK),
  armor: REVERSE(HMP_ARMOR),
  myomer: REVERSE(HMP_MYOMER),
  tech: REVERSE(HMP_TECH),
  location: REVERSE(HMP_WEAPON_LOCATION),
};

const CUSTOM_EXCLUDE = /^(Ammo \(|1\/hit|\d+\/\d+|\d{4})$/;

/** @param {Buffer} block bytes after the custom-count field */
function extractHmpCustomDefinitions(block, count) {
  const names = [];
  const ammo = [];
  if (count <= 0 || block.length < 4) return { names, ammo };
  let i = 0;
  for (let r = 0; r < count && i < block.length - 4; r += 1) {
    i += 4;
    if (i + 2 > block.length) break;
    const len = block.readUInt16LE(i);
    i += 2;
    if (len < 1 || len > 200 || i + len > block.length) break;
    const name = block.subarray(i, i + len).toString("latin1");
    i += len;
    if (i + 2 > block.length) break;
    const alen = block.readUInt16LE(i);
    i += 2;
    if (alen > 200 || i + alen > block.length) break;
    const ammoText = alen > 0 ? block.subarray(i, i + alen).toString("latin1") : "";
    i += alen;
    names.push(name);
    ammo.push(ammoText.trim());
    let found = -1;
    for (let j = i; j < block.length - 4; j += 1) {
      const l = block.readUInt16LE(j);
      if (l >= 3 && l < 80 && j + 2 + l <= block.length) {
        const s = block.subarray(j + 2, j + 2 + l).toString("latin1");
        if (/^[\x20-\x7e]+$/.test(s) && /[A-Za-z]/.test(s) && !CUSTOM_EXCLUDE.test(s)) {
          found = j - 4;
          break;
        }
      }
    }
    if (found < 0) break;
    i = found;
  }
  return { names, ammo };
}

function techKey(doc, kind = "base") {
  if (doc.techCode !== 2) return doc.techCode === 1 ? "clan" : "is";
  const mixed = doc.mixedTech ?? {};
  let code;
  if (kind === "heat") code = mixed.heatSinkTech;
  else if (kind === "phys") code = mixed.physicalWeaponTech;
  else if (kind === "tc") code = mixed.targetingComputerTech;
  else if (kind === "myomer") code = mixed.myomerTech;
  else code = mixed.baseTech;
  return code === 1 ? "clan" : "is";
}

function critMapFor(doc, id) {
  let kind = "base";
  if (id === 0x0a) kind = "heat";
  else if (id === 0x11 || id === 0x1f) kind = "phys";
  else if (id === 0x12) kind = "tc";
  else if (id === 0x17) kind = "myomer";
  const map = HMP_CRIT_MAPS[techKey(doc, kind)] ?? HMP_CRIT_MAPS.is;
  if (Object.hasOwn(map, String(id))) return map[String(id)];
  if (doc.techCode === 2) {
    const other = HMP_CRIT_MAPS[techKey(doc, "base") === "clan" ? "is" : "clan"];
    if (Object.hasOwn(other, String(id))) return other[String(id)];
  }
  return undefined;
}

/** @param {number} raw @param {Record<string, any>} doc */
export function decodeHmpCritical(raw, doc) {
  const id = raw & 0xffff;
  const ammoCount = (raw >>> 16) & 0xff;
  if (id === 0) return "-Empty-";
  let name = HMP_CRIT_MAPS.shared[String(id)];
  if (!name) name = critMapFor(doc, id);
  if (!name && id >= 0x1af && id <= 0x1cf) name = doc.customDefinitions?.[id - 0x1af]?.name;
  if (!name && id >= 0x33f && id <= 0x35f) name = doc.customDefinitions?.[id - 0x33f]?.ammo || undefined;
  if (!name && id === 0xf7) name = "Cargo Bay";
  if (!name) name = `Unknown critical (0x${id.toString(16)})`;
  if (/Ammo/i.test(name) && ammoCount > 0 && !/\(\d+\)/.test(name)) name += ` (${ammoCount})`;
  return prettyEquipmentName(name);
}

function weaponName(doc, code) {
  const id = code & 0xffff;
  let raw = HMP_CRIT_MAPS.shared[String(id)];
  if (!raw) raw = critMapFor(doc, id);
  if (!raw && id >= 0x1af && id <= 0x1cf) raw = doc.customDefinitions?.[id - 0x1af]?.name;
  if (!raw && id === 0xf7) raw = "Cargo Bay";
  const name = prettyEquipmentName(raw ?? `Unknown weapon (0x${id.toString(16)})`);
  return { id, name };
}

/** @param {Uint8Array | Buffer} input */
export function readHmp(input) {
  const r = new Reader(asBuffer(input), "HMP");
  const version = decodeLatin1(r.take(5));
  const headerFixedHex = hex(r.take(12));
  const mass = r.u16();
  const name = r.str();
  const model = r.str();
  const year = r.u16();
  const rulesLevel = r.u16();
  const cost = r.u32();
  const headerUnknown22Hex = hex(r.take(22));
  const bf2 = r.str();
  const techCode = r.u16();
  let mixedTech = null;
  if (techCode === 2) {
    mixedTech = {
      baseTech: r.u16(),
      engineTech: r.u16(),
      heatSinkTech: r.u16(),
      physicalWeaponTech: r.u16(),
      myomerTech: r.u16(),
      targetingComputerTech: r.u16(),
      armorTech: r.u16(),
    };
  }
  const chassisTypeCode = r.u16();
  const structureTypeCode = r.u16();
  const engineRating = r.u16();
  const engineTypeCode = r.u16();
  const walkMP = r.u16();
  const jumpMP = r.u16();
  const heatSinks = r.u16();
  const heatSinkTypeCode = r.u16();
  const armorTypeCode = r.u16();
  const patchworkArmorTypes = armorTypeCode === 7 ? Array.from({ length: 11 }, () => r.u16()) : [];
  const armorAux = [];
  armorAux.push(hex(r.take(2)));
  const armor = {};
  armor.la = r.u16();
  armorAux.push(hex(r.take(4)));
  armor.lt = r.u16();
  armorAux.push(hex(r.take(4)));
  armor.ll = r.u16();
  armorAux.push(hex(r.take(4)));
  armor.ra = r.u16();
  armorAux.push(hex(r.take(4)));
  armor.rt = r.u16();
  armorAux.push(hex(r.take(2)));
  const jumpJetTypeCode = r.u16();
  armor.rl = r.u16();
  armorAux.push(hex(r.take(4)));
  armor.hd = r.u16();
  armorAux.push(hex(r.take(4)));
  armor.ct = r.u16();
  armorAux.push(hex(r.take(2)));
  armor.ltr = r.u16();
  armor.rtr = r.u16();
  armor.ctr = r.u16();
  const myomerTypeCode = r.u16();
  const weaponCount = r.u16();
  if (weaponCount > 1000) badInput("HMP", `implausible weapon count ${weaponCount}`, r.offset - 2);
  const weapons = [];
  const wipDoc = { techCode, mixedTech, customDefinitions: [] };
  for (let i = 0; i < weaponCount; i += 1) {
    const count = r.u16();
    const typeCode = r.u16();
    const locationCode = r.u16();
    const ammo = r.u16();
    const unknown = r.u16();
    const manufacturer = r.str();
    const { id, name: resolved } = weaponName(wipDoc, typeCode);
    weapons.push({
      count,
      typeCode: id,
      name: resolved,
      locationCode,
      location: HMP_WEAPON_LOCATION[locationCode] ?? `Unknown location ${locationCode}`,
      ammo,
      unknown,
      manufacturer,
    });
  }
  const criticals = {};
  for (const loc of HMP_CRIT_LOCATIONS) {
    criticals[loc] = Array.from({ length: 12 }, () => r.u32());
  }
  const postCriticalsHex = hex(r.take(4));
  const fluff = Array.from({ length: 6 }, () => r.str());
  const notes = [r.str(), r.str()];
  const postNotesHex = hex(r.take(8));
  let gyroType = null;
  let cockpitType = null;
  let rulesExtraHex = null;
  if (rulesLevel > 2) {
    gyroType = r.u16();
    cockpitType = r.u16();
    rulesExtraHex = hex(r.take(18));
  }
  const tailPrefixLength = rulesLevel > 2 ? 2 : 24;
  const tailPrefixHex = hex(r.take(tailPrefixLength));
  const imagePath = r.str();
  const customCount = r.u16();
  const afterCount = r.offset;
  const buffer = r.buffer;
  const manufacturers = findEightManufacturerStrings(buffer, afterCount, buffer.length);
  if (!manufacturers) badInput("HMP", "could not locate the trailing component-manufacturer strings", afterCount);
  const customBlock = buffer.subarray(afterCount, manufacturers.start);
  if (manufacturers.start < afterCount) badInput("HMP", "invalid trailing string layout");
  const extractedCustom = extractHmpCustomDefinitions(customBlock, customCount);
  const customDefinitions = extractedCustom.names.map((n, idx) => ({
    name: n,
    ammo: extractedCustom.ammo[idx] ?? "",
  }));
  const doc = {
    schema: 1,
    kind: "hmp",
    version,
    name,
    model,
    mass,
    tech: HMP_TECH[techCode] ?? `Tech code ${techCode}`,
    techCode,
    mixedTech,
    year,
    rulesLevel,
    cost,
    bf2,
    chassisType: HMP_CHASSIS[chassisTypeCode] ?? `Chassis code ${chassisTypeCode}`,
    chassisTypeCode,
    structureType: HMP_STRUCTURE[structureTypeCode] ?? `Structure code ${structureTypeCode}`,
    structureTypeCode,
    engineRating,
    engineType: HMP_ENGINE[engineTypeCode] ?? `Engine code ${engineTypeCode}`,
    engineTypeCode,
    walkMP,
    jumpMP,
    jumpJetTypeCode,
    heatSinks,
    heatSinkType: HMP_HEAT_SINK[heatSinkTypeCode] ?? `Heat-sink code ${heatSinkTypeCode}`,
    heatSinkTypeCode,
    armorType: HMP_ARMOR[armorTypeCode] ?? `Armor code ${armorTypeCode}`,
    armorTypeCode,
    patchworkArmorTypes,
    armor,
    myomerType: HMP_MYOMER[myomerTypeCode] ?? `Myomer code ${myomerTypeCode}`,
    myomerTypeCode,
    gyroType,
    cockpitType,
    weapons,
    criticals,
    criticalNames: {},
    fluff,
    notes,
    customDefinitions,
    customCount,
    imagePath,
    componentManufacturers: manufacturers.strings,
    warnings: [],
    raw: {
      headerFixedHex,
      headerUnknown22Hex,
      armorAux,
      postCriticalsHex,
      postNotesHex,
      rulesExtraHex,
      tailPrefixHex,
      customBlockBase64: customBlock.length > 0 ? base64(customBlock) : undefined,
    },
  };
  for (const loc of HMP_CRIT_LOCATIONS) {
    doc.criticalNames[loc] = criticals[loc].map((value) => decodeHmpCritical(value, doc));
  }
  for (const weapon of weapons) {
    const { name: resolved } = weaponName(doc, weapon.typeCode);
    weapon.name = resolved;
  }
  return doc;
}

/** @param {Buffer} buffer */
function findEightManufacturerStrings(buffer, start, end) {
  const maxLength = 300;
  for (let candidate = end; candidate >= start; candidate -= 1) {
    if (candidate + 2 > end) continue;
    let pos = candidate;
    const strings = [];
    let ok = true;
    for (let i = 0; i < 8; i += 1) {
      if (pos + 2 > end) {
        ok = false;
        break;
      }
      const length = buffer.readUInt16LE(pos);
      if (length > maxLength || pos + 2 + length > end) {
        ok = false;
        break;
      }
      const bytes = buffer.subarray(pos + 2, pos + 2 + length);
      for (const b of bytes) {
        if (b < 0x20 || b > 0x7e) {
          ok = false;
          break;
        }
      }
      if (!ok) break;
      strings.push(bytes.toString("latin1"));
      pos += 2 + length;
    }
    if (ok && pos === end) return { start: candidate, strings };
  }
  return undefined;
}

function defaultPaddedStrings(strings, count, fallback) {
  const out = Array.from({ length: count }, (_, i) => strings?.[i] ?? fallback);
  return out;
}

/** @param {Record<string, any>} doc */
/** A human-readable name that maps to a known code wins over its numeric sibling; the numeric code is the fallback. */
const codeFor = (name, table, code, fallback = 0) => (typeof name === "string" && Object.hasOwn(table, name) ? table[name] : (code ?? fallback));

/** True when two custom-definition lists carry the same names and ammunition strings in the same order. */
const sameDefinitions = (a, b) => a.length === b.length && a.every((entry, i) => (entry.name ?? "") === b[i].name && (entry.ammo ?? "") === b[i].ammo);

export function writeHmp(doc) {
  if (doc.kind !== undefined && doc.kind !== "hmp") badDocument("HMP", `cannot write kind ${String(doc.kind)} as HMP`);
  const w = new Writer("HMP");
  const raw = doc.raw ?? {};
  const techCode = codeFor(doc.tech, RV.tech, doc.techCode);
  if (!HMP_TECH[techCode]) badDocument("HMP", `unsupported tech code ${String(techCode)}`);
  const rulesLevel = doc.rulesLevel ?? 2;
  const chassisCode = codeFor(doc.chassisType, RV.chassis, doc.chassisTypeCode);
  const structureCode = codeFor(doc.structureType, RV.structure, doc.structureTypeCode);
  const engineCode = codeFor(doc.engineType, RV.engine, doc.engineTypeCode);
  const heatSinkCode = codeFor(doc.heatSinkType, RV.heatSink, doc.heatSinkTypeCode);
  const armorCode = codeFor(doc.armorType, RV.armor, doc.armorTypeCode);
  const myomerCode = codeFor(doc.myomerType, RV.myomer, doc.myomerTypeCode);
  const armor = doc.armor ?? {};
  const aux = raw.armorAux ?? [];
  const auxAt = (i, n) => unhex(typeof aux[i] === "string" && aux[i].length === n * 2 ? aux[i] : "00".repeat(n));
  w.bytes(encodeLatin1((doc.version ?? "V5.00").slice(0, 5).padEnd(5, " ")));
  w.hex(raw.headerFixedHex ?? "00".repeat(12));
  w.u16(doc.mass ?? 0);
  w.str(doc.name ?? "");
  w.str(doc.model ?? "");
  w.u16(doc.year ?? 0);
  w.u16(rulesLevel);
  w.u32(doc.cost ?? 0);
  w.hex(raw.headerUnknown22Hex ?? "00".repeat(22));
  w.str(doc.bf2 ?? "");
  w.u16(techCode);
  if (techCode === 2) {
    const m = doc.mixedTech ?? {};
    w.u16(m.baseTech ?? 0);
    w.u16(m.engineTech ?? 0);
    w.u16(m.heatSinkTech ?? 0);
    w.u16(m.physicalWeaponTech ?? 0);
    w.u16(m.myomerTech ?? 0);
    w.u16(m.targetingComputerTech ?? 0);
    w.u16(m.armorTech ?? 0);
  }
  w.u16(chassisCode);
  w.u16(structureCode);
  w.u16(doc.engineRating ?? 0);
  w.u16(engineCode);
  w.u16(doc.walkMP ?? 0);
  w.u16(doc.jumpMP ?? 0);
  w.u16(doc.heatSinks ?? 0);
  w.u16(heatSinkCode);
  w.u16(armorCode);
  if (armorCode === 7) {
    const list = doc.patchworkArmorTypes ?? [];
    for (let i = 0; i < 11; i += 1) w.u16(list[i] ?? 0);
  }
  w.bytes(auxAt(0, 2));
  w.u16(armor.la ?? 0);
  w.bytes(auxAt(1, 4));
  w.u16(armor.lt ?? 0);
  w.bytes(auxAt(2, 4));
  w.u16(armor.ll ?? 0);
  w.bytes(auxAt(3, 4));
  w.u16(armor.ra ?? 0);
  w.bytes(auxAt(4, 4));
  w.u16(armor.rt ?? 0);
  w.bytes(auxAt(5, 2));
  w.u16(doc.jumpJetTypeCode ?? 0);
  w.u16(armor.rl ?? 0);
  w.bytes(auxAt(6, 4));
  w.u16(armor.hd ?? 0);
  w.bytes(auxAt(7, 4));
  w.u16(armor.ct ?? 0);
  w.bytes(auxAt(8, 2));
  w.u16(armor.ltr ?? 0);
  w.u16(armor.rtr ?? 0);
  w.u16(armor.ctr ?? 0);
  w.u16(myomerCode);
  const weapons = doc.weapons ?? [];
  if (weapons.length > 0xffff) badDocument("HMP", "too many weapons for a HMP file");
  w.u16(weapons.length);
  for (const weapon of weapons) {
    const locCode = codeFor(weapon.location, RV.location, weapon.locationCode);
    const typeCode = weapon.typeCode ?? 0;
    w.u16(weapon.count ?? 1);
    w.u16(typeCode);
    w.u16(locCode);
    w.u16(weapon.ammo ?? 0);
    w.u16(weapon.unknown ?? 0);
    w.str(weapon.manufacturer ?? "(Unknown)");
  }
  const crits = doc.criticals ?? {};
  for (const loc of HMP_CRIT_LOCATIONS) {
    const values = crits[loc] ?? [];
    for (let i = 0; i < 12; i += 1) w.u32(values[i] ?? 0);
  }
  w.hex(raw.postCriticalsHex ?? "00000000");
  const fluff = defaultPaddedStrings(doc.fluff, 6, " ");
  for (const text of fluff) w.str(text);
  const notes = defaultPaddedStrings(doc.notes, 2, " ");
  for (const text of notes) w.str(text);
  w.hex(raw.postNotesHex ?? "00".repeat(8));
  if (rulesLevel > 2) {
    w.u16(doc.gyroType ?? 0);
    w.u16(doc.cockpitType ?? 0);
    w.hex(raw.rulesExtraHex ?? "00".repeat(18));
  }
  w.hex(raw.tailPrefixHex ?? "00".repeat(rulesLevel > 2 ? 2 : 24));
  w.str(doc.imagePath ?? "[ none ]");
  const customBlock = typeof raw.customBlockBase64 === "string" ? unbase64(raw.customBlockBase64) : Buffer.alloc(0);
  const customDefs = doc.customDefinitions;
  if (customBlock.length > 0) {
    const count = doc.customCount ?? customDefs?.length ?? 0;
    const extracted = extractHmpCustomDefinitions(customBlock, count);
    const rawDefs = extracted.names.map((name, i) => ({ name, ammo: extracted.ammo[i] ?? "" }));
    if (customDefs !== undefined && !sameDefinitions(customDefs, rawDefs)) {
      throw new HeavyMetalError("HMP: customDefinitions edits cannot be written while raw.customBlockBase64 is preserved; restore the original definitions or build a file without that raw block", { kind: "HMP" });
    }
    w.u16(count);
    w.bytes(customBlock);
  } else if ((customDefs?.length ?? 0) > 0) {
    throw new HeavyMetalError("HMP: writing custom definitions requires raw.customBlockBase64 (the custom record body cannot be rebuilt from names alone)", { kind: "HMP" });
  } else {
    w.u16(0);
  }
  const makers = defaultPaddedStrings(doc.componentManufacturers, 8, "(Unknown)");
  for (const maker of makers) w.str(maker);
  return w.concat();
}
