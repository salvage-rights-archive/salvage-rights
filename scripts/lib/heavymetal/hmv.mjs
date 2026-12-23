// HeavyMetal Vee (.hmv): bidirectional reader/writer.
// Layout follows MegaMek's HmvFile.java plus the recovered custom-definition and tail blocks. The mass, the engine and armor
// numbers, places 6 to 8 and the engineers' gear in the tail were proved by the designs' weights and the Solaris7 stat pages
// (the player's importer reads the same facts: packages/family-battletech/src/rules/builder-files/hmv.ts).
import { Reader, Writer, asBuffer, base64, unbase64, decodeLatin1, encodeLatin1, hex, unhex, findTrailingStrings } from "./binary.mjs";
import { badDocument, badInput, HeavyMetalError } from "./errors.mjs";
import { HMV_MAPS } from "./maps.mjs";
import { prettyEquipmentName } from "./names.mjs";

export const HMV_TECH = ["Inner Sphere", "Clan", "Mixed"];
export const HMV_MOVEMENT = {
  8: "Tracked",
  16: "Wheeled",
  32: "Hover",
  64: "V.T.O.L",
  128: "Hydrofoil",
  256: "Submarine",
  512: "Displacement Hull",
};
export const HMV_ENGINE = { 0: "I.C.E.", 1: "Fusion", 2: "XL Fusion", 3: "XXL Fusion", 4: "Light Fusion" };
export const HMV_ARMOR = { 0: "Standard", 1: "Ferro-Fibrous", 2: "Reactive", 3: "Laser Reflective", 5: "Heavy Ferro-Fibrous" };
export const HMV_LOCATION = { 0: "Turret", 1: "Front", 2: "Left", 3: "Right", 4: "Rear", 5: "Body", 6: "Turret 2", 7: "Rear Left", 8: "Rear Right" };
/** Chassis modification, and the engineers' and medics' gear: ones, tens. */
const HMV_MODIFICATION = { 1: "Fully Amphibious", 4: "Tractor", 5: "Trailer" };
const HMV_SPECIAL_ONES = { 3: "Heavy Bridgelayer", 4: "Minesweeper", 5: "Bulldozer", 6: "Trailer Hitch" };
const HMV_SPECIAL_TENS = { 5: "MASH Core Unit", 6: "Trailer Hitch" };
/** Where the mass sits in the twelve bytes after the movement code: a 32-bit float. */
const MASS_AT = 8;
const REVERSE = (table) => Object.fromEntries(Object.entries(table).map(([code, label]) => [label, Number(code)]));
const RV = {
  tech: REVERSE(HMV_TECH),
  engine: REVERSE(HMV_ENGINE),
  armor: REVERSE(HMV_ARMOR),
  movement: REVERSE(HMV_MOVEMENT),
  location: REVERSE(HMV_LOCATION),
};

/** A human-readable name that maps to a known code wins over its numeric sibling; the numeric code is the fallback. */
const codeFor = (name, table, code, fallback = 0) => (typeof name === "string" && Object.hasOwn(table, name) ? table[name] : (code ?? fallback));

/** True when two custom-definition lists carry the same names and ammunition strings in the same order. */
const sameDefinitions = (a, b) => a.length === b.length && a.every((entry, i) => (entry.name ?? "") === b[i].name && (entry.ammo ?? "") === b[i].ammo);

function movementFromCode(code) {
  const masked = code & 1016;
  return HMV_MOVEMENT[masked] ?? `Movement code ${String(code)}`;
}

/** Extract custom-definition name/ammo pairs from the section beginning at its count field. */
function extractHmvCustomDefinitions(section) {
  const names = [];
  const ammo = [];
  if (section.length < 8) return { names, ammo };
  const count = section.readUInt16LE(0);
  if (count <= 0) return { names, ammo };
  /** @type {{ start: number, name: string, ammo: string }[]} */
  const candidates = [];
  for (let i = 2; i < section.length - 4; i += 1) {
    const nl = section.readUInt16LE(i);
    if (nl < 1 || nl > 80 || i + 2 + nl + 2 > section.length) continue;
    const name = section.subarray(i + 2, i + 2 + nl).toString("latin1");
    if (!/^[\x20-\x7e]+$/.test(name) || !/[A-Za-z]{2}/.test(name)) continue;
    const al = section.readUInt16LE(i + 2 + nl);
    if (al < 1 || al > 120 || i + 2 + nl + 2 + al > section.length) continue;
    const ammoText = section.subarray(i + 2 + nl + 2, i + 2 + nl + 2 + al).toString("latin1");
    if (!(ammoText === " " || ammoText.startsWith("Ammo ("))) continue;
    candidates.push({ start: i, name, ammo: ammoText });
  }
  for (let k = candidates.length - 1; k >= 0; k -= 1) {
    const first = candidates[k];
    if (first.start < 6) continue;
    const candidateCount = section.readUInt16LE(first.start - 6);
    if (candidateCount !== count) continue;
    const group = [first];
    let last = first.start;
    for (let j = k + 1; j < candidates.length && group.length < count; j += 1) {
      if (candidates[j].start - last > 900) break;
      group.push(candidates[j]);
      last = candidates[j].start;
    }
    if (group.length === count) {
      return { names: group.map((g) => g.name), ammo: group.map((g) => g.ammo.trim()) };
    }
  }
  // Fallback: first `count` candidates in order.
  const group = candidates.slice(0, count);
  return { names: group.map((g) => g.name), ammo: group.map((g) => g.ammo.trim()) };
}

function weaponName(doc, code) {
  const id = code & 0xffff;
  const key = doc.techCode === 1 ? "clan" : doc.techCode === 2 ? "mixed" : "is";
  let raw = HMV_MAPS.equipment[key]?.[String(id)];
  if (!raw && id >= 0x1af) raw = doc.customDefinitions?.[id - 0x1af]?.name;
  return { id, name: prettyEquipmentName(raw ?? `Unknown weapon (0x${id.toString(16)})`) };
}

function equipmentOf(doc) {
  const items = [];
  const key = doc.techCode === 1 ? "clan" : "is";
  if (doc.caseValue === 0xffff) items.push("CASE");
  if (doc.targetingComputer === 1) items.push(key === "clan" ? "Clan Targeting Computer" : "Targeting Computer");
  const artemis = doc.artemis ?? 0;
  if (artemis & 1) items.push("SRM Artemis IV");
  if (artemis & 2) items.push("LRM Artemis IV");
  if (artemis & 4) items.push("SRM Artemis V");
  if (artemis & 8) items.push("LRM Artemis V");
  const mast = Math.floor((doc.vtolOptions ?? 0) / 100);
  if (mast === 1) items.push(key === "clan" ? "Clan Active Probe" : "Beagle Active Probe");
  else if (mast === 2) items.push(key === "clan" ? "Clan Light Active Probe" : "Bloodhound Active Probe");
  else if (mast === 3) items.push("C3 Slave");
  if ((doc.supercharger ?? 0) > 0) items.push("Supercharger");
  const tail = unhex(doc.raw?.tailPrefixHex ?? "00".repeat(26));
  const [modification, special, theaters] = [tail.readUInt16LE(2), tail.readUInt16LE(4), tail.readUInt16LE(14)];
  if (HMV_MODIFICATION[modification]) items.push(HMV_MODIFICATION[modification]);
  if (HMV_SPECIAL_ONES[special % 10]) items.push(HMV_SPECIAL_ONES[special % 10]);
  const tens = Math.floor(special / 10) % 10;
  if (HMV_SPECIAL_TENS[tens]) items.push(HMV_SPECIAL_TENS[tens]);
  if (tens === 5 && theaters > 0) items.push(`MASH Theaters: ${theaters}`);
  for (const bay of doc.bays ?? []) items.push(`Transport bay (${bay.sizeTons} ${bay.sizeTons === 1 ? "ton" : "tons"}): ${bay.name}`);
  return items;
}

/** @param {Uint8Array | Buffer} input */
export function readHmv(input) {
  const r = new Reader(asBuffer(input), "HMV");
  const version = decodeLatin1(r.take(5));
  const preMovementHex = hex(r.take(2));
  const movementCode = r.u16();
  const movementExtra = r.take(12);
  const movementExtraHex = hex(movementExtra);
  const mass = movementExtra.readFloatLE(MASS_AT);
  const name = r.str();
  const model = r.str();
  const rulesLevel = r.u16();
  const year = r.u16();
  const afterYearHex = hex(r.take(8));
  const structureCode = r.u8();
  const structureExtraHex = hex(r.take(23));
  const bf2 = r.str();
  const isOmni = /omni/i.test(bf2);
  const techCode = r.u16();
  if (techCode > 2) badInput("HMV", `unsupported tech code ${techCode}`, r.offset - 2);
  let mixedTech = null;
  // Whose the chassis, the engine, the armor and the targeting computer are.
  if (techCode === 2) mixedTech = [r.u16(), r.u16(), r.u16(), r.u16()];
  const preEngineHex = hex(r.take(4));
  const engineRating = r.u16();
  const engineTypeCode = r.u16();
  const cruiseMP = r.u16();
  const jumpMP = r.u16();
  const heatSinkField = r.u16();
  const armorTypeCode = r.u16();
  const structure = r.u16();
  const turretArmor = r.u16();
  const armorAux = [];
  armorAux.push(hex(r.take(2)));
  const frontArmor = r.u16();
  armorAux.push(hex(r.take(2)));
  const leftArmor = r.u16();
  armorAux.push(hex(r.take(2)));
  const rightArmor = r.u16();
  armorAux.push(hex(r.take(2)));
  const rearArmor = r.u16();
  let omniBlockHex = null;
  let nonOmniExtraHex = null;
  let lockedTurret = null;
  if (isOmni) {
    const start = r.offset;
    r.skip(12);
    lockedTurret = r.u16();
    if (lockedTurret === 2) r.skip(12);
    omniBlockHex = hex(r.buffer.subarray(start, r.offset));
  } else {
    nonOmniExtraHex = hex(r.take(14));
  }
  const weaponCount = r.u16();
  if (weaponCount > 1000) badInput("HMV", `implausible weapon count ${weaponCount}`, r.offset - 2);
  const weapons = [];
  for (let i = 0; i < weaponCount; i += 1) {
    const count = r.u16();
    const typeCode = r.u16();
    const manufacturer = r.str();
    const locationCode = r.u16();
    const ammo = r.u16();
    const extra = r.u32();
    weapons.push({
      count,
      typeCode: typeCode & 0xffff,
      name: "",
      manufacturer,
      locationCode,
      location: HMV_LOCATION[locationCode] ?? `Unknown location ${locationCode}`,
      ammo,
      extra,
    });
  }
  const bayCount = r.u16();
  if (bayCount > 500) badInput("HMV", `implausible bay count ${bayCount}`, r.offset - 2);
  const bays = [];
  for (let i = 0; i < bayCount; i += 1) {
    const sizeTons = r.f32();
    const bayName = r.str();
    bays.push({ sizeTons, name: bayName });
  }
  const afterBaysHex = hex(r.take(12));
  const caseValue = r.u16();
  const targetingComputer = r.u16();
  const artemis = r.u16();
  const afterArtemisHex = hex(r.take(4));
  const vtolOptions = r.u16();
  const afterVtolHex = hex(r.take(4));
  const fluff = Array.from({ length: 6 }, () => r.str());
  const notes = r.str();
  const superchargerCode = r.u16();
  if (r.remaining < 28) badInput("HMV", "truncated tail after supercharger", r.offset);
  const tailPrefixHex = hex(r.take(26));
  const customCount = r.u16();
  const customSectionStart = r.offset - 2;
  const buffer = r.buffer;
  const manufacturers = findTrailingStrings(buffer, 7, r.offset, buffer.length, { maxLength: 600 });
  if (!manufacturers) badInput("HMV", "could not locate the trailing component strings", r.offset);
  const customSection = buffer.subarray(customSectionStart, manufacturers.start);
  if (customCount > 50) badInput("HMV", `implausible custom definition count ${customCount}`, customSectionStart);
  const customDefs = extractHmvCustomDefinitions(customSection);
  const componentManufacturers = manufacturers.strings.slice(0, 6);
  const imagePath = manufacturers.strings[6] ?? "[ none ]";
  const doc = {
    schema: 1,
    kind: "hmv",
    version,
    name,
    model,
    mass: Number.isFinite(mass) && mass > 0 ? mass : null,
    tech: HMV_TECH[techCode] ?? `Tech code ${techCode}`,
    techCode,
    mixedTech,
    year,
    rulesLevel,
    bf2,
    isOmni,
    movementCode,
    movement: movementFromCode(movementCode),
    structureCode,
    structure,
    engineRating,
    engineTypeCode,
    engineType: HMV_ENGINE[engineTypeCode] ?? `Engine code ${engineTypeCode}`,
    cruiseMP,
    jumpMP,
    heatSinkField,
    armorTypeCode,
    armorType: HMV_ARMOR[armorTypeCode] ?? `Armor code ${armorTypeCode}`,
    armor: { turret: turretArmor, front: frontArmor, left: leftArmor, right: rightArmor, rear: rearArmor },
    lockedTurret,
    caseValue,
    targetingComputer,
    artemis,
    vtolOptions,
    supercharger: superchargerCode,
    weapons,
    bays,
    equipment: [],
    customCount,
    customDefinitions: customDefs.names.map((n, i) => ({ name: n, ammo: customDefs.ammo[i] ?? "" })),
    fluff,
    notes,
    imagePath,
    componentManufacturers,
    warnings: Number.isFinite(mass) && mass > 0 ? [] : ["This HeavyMetal Vee file stores no mass; use the archived stat page or master list for tonnage."],
    raw: {
      preMovementHex,
      movementExtraHex,
      afterYearHex,
      structureExtraHex,
      preEngineHex,
      armorAux,
      omniBlockHex,
      nonOmniExtraHex,
      afterBaysHex,
      afterArtemisHex,
      afterVtolHex,
      tailPrefixHex,
      customSectionBase64: customSection.length > 0 ? base64(customSection) : undefined,
    },
  };
  for (const weapon of weapons) weapon.name = weaponName(doc, weapon.typeCode).name;
  doc.equipment = equipmentOf(doc);
  return doc;
}

/** @param {Record<string, any>} doc */
export function writeHmv(doc) {
  if (doc.kind !== undefined && doc.kind !== "hmv") badDocument("HMV", `cannot write kind ${String(doc.kind)} as HMV`);
  const w = new Writer("HMV");
  const raw = doc.raw ?? {};
  const techCode = codeFor(doc.tech, RV.tech, doc.techCode);
  if (!HMV_TECH[techCode]) badDocument("HMV", `unsupported tech code ${String(techCode)}`);
  const engineCode = codeFor(doc.engineType, RV.engine, doc.engineTypeCode);
  const armor = doc.armor ?? {};
  const aux = raw.armorAux ?? [];
  const auxAt = (i) => unhex(typeof aux[i] === "string" && aux[i].length === 4 ? aux[i] : "0000");
  const movementName = typeof doc.movement === "string" && Object.hasOwn(RV.movement, doc.movement) ? RV.movement[doc.movement] : undefined;
  const movementBase = movementName ?? doc.movementCode ?? 8;
  const movementCode = movementName === undefined ? movementBase : ((doc.movementCode ?? 0) & ~1016) | (movementBase & 1016);
  w.bytes(encodeLatin1((doc.version ?? "V2.00").slice(0, 5).padEnd(5, " ")));
  w.hex(raw.preMovementHex ?? "0000");
  w.u16(movementCode);
  const movementExtra = unhex(raw.movementExtraHex ?? "00".repeat(12));
  if (typeof doc.mass === "number" && doc.mass !== movementExtra.readFloatLE(MASS_AT)) movementExtra.writeFloatLE(doc.mass, MASS_AT);
  w.bytes(movementExtra);
  w.str(doc.name ?? "");
  w.str(doc.model ?? "");
  w.u16(doc.rulesLevel ?? 0);
  w.u16(doc.year ?? 0);
  w.hex(raw.afterYearHex ?? "00".repeat(8));
  w.u8(doc.structureCode ?? 0);
  w.hex(raw.structureExtraHex ?? "00".repeat(23));
  w.str(doc.bf2 ?? "");
  w.u16(techCode);
  if (techCode === 2) {
    const m = doc.mixedTech ?? [];
    for (let i = 0; i < 4; i += 1) w.u16(m[i] ?? 0);
  }
  w.hex(raw.preEngineHex ?? "00".repeat(4));
  w.u16(doc.engineRating ?? 0);
  w.u16(engineCode);
  w.u16(doc.cruiseMP ?? 0);
  w.u16(doc.jumpMP ?? 0);
  w.u16(doc.heatSinkField ?? 0);
  w.u16(codeFor(doc.armorType, RV.armor, doc.armorTypeCode));
  w.u16(doc.structure ?? 0);
  w.u16(armor.turret ?? 0);
  w.bytes(auxAt(0));
  w.u16(armor.front ?? 0);
  w.bytes(auxAt(1));
  w.u16(armor.left ?? 0);
  w.bytes(auxAt(2));
  w.u16(armor.right ?? 0);
  w.bytes(auxAt(3));
  w.u16(armor.rear ?? 0);
  const isOmni = /omni/i.test(doc.bf2 ?? "");
  if (doc.isOmni !== undefined && Boolean(doc.isOmni) !== isOmni) {
    badDocument("HMV", `isOmni (${String(doc.isOmni)}) conflicts with bf2 (${JSON.stringify(doc.bf2 ?? "")}); edit bf2 to change Omni status`);
  }
  if (isOmni) {
    if (typeof raw.omniBlockHex === "string") {
      w.hex(raw.omniBlockHex);
    } else {
      const locked = doc.lockedTurret ?? 0;
      w.hex("00".repeat(12));
      w.u16(locked);
      if (locked === 2) w.hex("00".repeat(12));
    }
  } else {
    w.hex(raw.nonOmniExtraHex ?? "00".repeat(14));
  }
  const weapons = doc.weapons ?? [];
  if (weapons.length > 0xffff) badDocument("HMV", "too many weapons for a HMV file");
  w.u16(weapons.length);
  for (const weapon of weapons) {
    const locCode = codeFor(weapon.location, RV.location, weapon.locationCode);
    w.u16(weapon.count ?? 1);
    w.u16(weapon.typeCode ?? 0);
    w.str(weapon.manufacturer ?? "(Unknown)");
    w.u16(locCode);
    w.u16(weapon.ammo ?? 0);
    w.u32(weapon.extra ?? 0);
  }
  const bays = doc.bays ?? [];
  if (bays.length > 0xffff) badDocument("HMV", "too many bays for a HMV file");
  w.u16(bays.length);
  for (const bay of bays) {
    w.f32(bay.sizeTons ?? 0);
    w.str(bay.name ?? "");
  }
  w.hex(raw.afterBaysHex ?? "00".repeat(12));
  w.u16(doc.caseValue ?? 0);
  w.u16(doc.targetingComputer ?? 0);
  w.u16(doc.artemis ?? 0);
  w.hex(raw.afterArtemisHex ?? "00".repeat(4));
  w.u16(doc.vtolOptions ?? 0);
  w.hex(raw.afterVtolHex ?? "00".repeat(4));
  const fluff = Array.from({ length: 6 }, (_, i) => doc.fluff?.[i] ?? " ");
  for (const text of fluff) w.str(text);
  w.str(doc.notes ?? " ");
  w.u16(doc.supercharger ?? 0);
  w.hex(raw.tailPrefixHex ?? "00".repeat(26));
  const customSection = typeof raw.customSectionBase64 === "string" ? unbase64(raw.customSectionBase64) : null;
  const customDefs = doc.customDefinitions;
  if (customSection && customSection.length >= 2) {
    const extracted = extractHmvCustomDefinitions(customSection);
    const rawDefs = extracted.names.map((name, i) => ({ name, ammo: extracted.ammo[i] ?? "" }));
    if (doc.customCount !== undefined && doc.customCount !== customSection.readUInt16LE(0)) {
      badDocument("HMV", `customCount (${String(doc.customCount)}) conflicts with the preserved custom section`);
    }
    if (customDefs !== undefined && !sameDefinitions(customDefs, rawDefs)) {
      throw new HeavyMetalError("HMV: customDefinitions edits cannot be written while raw.customSectionBase64 is preserved; restore the original definitions or build a file without that raw section", { kind: "HMV" });
    }
    w.bytes(customSection);
  } else if ((customDefs?.length ?? 0) > 0) {
    throw new HeavyMetalError("HMV: writing custom definitions requires raw.customSectionBase64 (their record body cannot be rebuilt from names alone)", { kind: "HMV" });
  } else {
    w.u16(0);
  }
  const makers = Array.from({ length: 6 }, (_, i) => doc.componentManufacturers?.[i] ?? "(Unknown)");
  for (const maker of makers) w.str(maker);
  w.str(doc.imagePath ?? "[ none ]");
  return w.concat();
}
