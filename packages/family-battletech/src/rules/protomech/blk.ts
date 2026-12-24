// Reading and writing the ProtoMech file (.blk, unit type ProtoMek) of MegaMek and MegaMekLab. `toProtoBlk` writes what `fromProtoBlk` reads; the corpus
// test checks that a file read, written and read again is the same. The tags, codes and item names are those of MegaMek's loader and its own files, read
// on 2026-12-08. A file names a launcher by its tubes ("CLSRM3") and gives ammunition by the shot in the body ("Clan Ammo SRM-3 (12)"); it gives no heat
// sinks (the unit has what its energy weapons need). Nothing here throws whatever it is given; what it cannot read is said in a note and kept.
import type { RulesLevel } from "../../data/chassis";
import { PROTO_AC_ROWS, PROTO_CODES, PROTO_LAUNCHERS, PROTO_LAUNCHER_SIZES } from "../../data/protomech";
import type { Catalog, EquipmentRow } from "../catalog";
import type { TechBase } from "../mech";
import { decimal, readBlocks } from "../megamek/blocks";
import { MEGAMEK_LEVELS, NO_YEAR } from "../megamek/export-notes";
import { megamekName, megamekRow, spellings } from "../megamek/names";
import { noSuchWeaponNote, quirkWarnings, unitQuirkOf, unitQuirkWords, weaponQuirkOf, weaponQuirkWords, written } from "../megamek/quirks";
import type { WeaponQuirkLine } from "../megamek/quirks";
import { own } from "../walk";
import { energyHeat, launcherOf, tubesOf } from "./build";
import { newProtoRecord } from "./record";
import type { ProtoMount, ProtoRecord } from "./record";

export type ProtoImport = { ok: true; record: ProtoRecord; notes: string[] } | { ok: false; message: string };

/** Older MegaMek files say ProtoMech. */
const UNIT_TYPE = /^protome(?:k|ch)$/i;

/** True for a .blk file that holds a ProtoMech. */
export const isProtoBlk = (text: string): boolean => UNIT_TYPE.test(readBlocks(text).get("unittype")?.[0] ?? "");

/** The equipment blocks, in MegaMek's order: the tag, our location and MegaMek's short name for it (in weapon quirk lines). "body" is no location of ours:
 * it holds the ammunition, jump jets and Myomer Booster, and anything left there that we cannot place. */
const BLOCKS: [tag: string, location: string, abbr: string][] = [
  ["Body Equipment", "body", "BD"],
  ["Head Equipment", "hd", "HD"],
  ["Torso Equipment", "t", "T"],
  ["Right Arm Equipment", "ra", "RA"],
  ["Left Arm Equipment", "la", "LA"],
  ["Legs Equipment", "lg", "L"],
  ["Main Gun Equipment", "mg", "MG"],
];
/** The order of the armor values; the main gun's is there only on a unit that has one. */
const ARMOR_ORDER = ["hd", "t", "ra", "la", "lg", "mg"];
const ARMOR_CODES: Record<string, number> = { standard: 42, edp: 18 };
const MOTION: Record<string, string> = { biped: "Biped", quad: "Quad", glider: "WiGE" };
const JETS: Record<string, string> = { standard: "ProtoMechJumpJet", xjj: "ExtendedJumpJetSystem", umu: "ProtoMechUMU" };
const BOOSTER = "CLMyomerBooster";
/** MegaMek's names that the shared name tables do not have, by catalog row. */
const ITEM_NAMES: Record<string, string> = { "magnetic-clamp-system-clan": "ProtoMagneticClamp" };
const WING = "ProtoMechPartialWing";
const EDP = "Clan Electric Discharge ProtoMech";
/** Every ProtoMech has it, so the record does not. */
const BUILT_IN = "EIInterface";
const LAUNCHER_WORDS: Record<string, string> = { srm: "SRM", lrm: "LRM", streak: "StreakSRM", streaklrm: "StreakLRM" };
/** MegaMek's ammunition for a ProtoMech's weapon where it is not the name of the 'Mech's. */
const AMMO_NAMES: Record<string, string> = {
  "machine-gun-clan": "Clan Machine Gun Ammo - Proto",
  "light-machine-gun-clan": "Clan Light Machine Gun Ammo - Proto",
  "heavy-machine-gun-clan": "Clan Heavy Machine Gun Ammo - Proto",
};
const LEVELS: Record<number, RulesLevel> = { 1: "introductory", 2: "standard", 3: "advanced", 4: "experimental", 5: "unlimited" };

/** The ammunition row that feeds a weapon row ("lb-2-x-ac-clan" fires "ammo-lb-2-x-clan"). */
const ammoIdOf = (weaponId: string): string => `ammo-${weaponId}`.replace("-x-ac-", "-x-");

/** The launcher a MegaMek weapon name is, with its tubes. */
function launcherName(name: string): { kind: string; tubes: number } | undefined {
  const found = /^CL(StreakSRM|StreakLRM|SRM|LRM)(\d+)$/i.exec(name);
  if (!found) return undefined;
  const kind = Object.entries(LAUNCHER_WORDS).find(([, word]) => word.toLowerCase() === (found[1] ?? "").toLowerCase())?.[0];
  return kind === undefined ? undefined : { kind, tubes: Number(found[2]) };
}

/** The launcher a MegaMek ammunition name feeds, with its tubes. */
function launcherAmmo(name: string): { kind: string; tubes: number } | undefined {
  const plain = /^Clan Ammo (?:ProtoMech )?(SRM|LRM)-(\d+)$/i.exec(name);
  if (plain) return { kind: (plain[1] ?? "").toLowerCase(), tubes: Number(plain[2]) };
  const streak = /^Clan Streak (SRM|LRM) (\d+) Ammo$/i.exec(name);
  return streak ? { kind: (streak[1] ?? "").toLowerCase() === "srm" ? "streak" : "streaklrm", tubes: Number(streak[2]) } : undefined;
}

/** Turns the text of a .blk ProtoMech file into a record, unsaved, with notes for the player. */
export function fromProtoBlk(text: string, catalog: Catalog, editionId: string, now: string, newId: () => string): ProtoImport {
  try {
    void now;
    return convert(text, catalog, editionId, newId);
  } catch {
    return { ok: false, message: "We could not read that file as a ProtoMech (.blk) file." };
  }
}

function convert(text: string, catalog: Catalog, editionId: string, newId: () => string): ProtoImport {
  const blocks = readBlocks(text);
  const one = (tag: string) => blocks.get(tag)?.[0];
  const number = (tag: string): number | undefined => {
    const n = Number(one(tag));
    return one(tag) !== undefined && Number.isFinite(n) ? n : undefined;
  };
  const unitType = one("unittype") ?? "";
  if (!UNIT_TYPE.test(unitType)) return { ok: false, message: unitType ? `This file holds a ${unitType} unit, not a ProtoMech.` : "That file names no unit type, so it is not a unit file we can read." };
  const notes: string[] = [];
  const tons = number("tonnage");
  if (tons === undefined) notes.push("The file gives no tonnage; it is set to the lightest ProtoMech.");

  const record = newProtoRecord({ id: newId(), editionId, chassis: one("name") ?? "", model: one("model") ?? "", ...(tons === undefined ? {} : { tons }) });
  const typeWord = one("type") ?? "";
  record.techBase = /mixed/i.test(typeWord) ? "mixed" : /^IS/i.test(typeWord) ? "inner-sphere" : "clan";
  record.year = number("year") ?? null;
  const levelWord = /level\s*(\d)/i.exec(typeWord)?.[1];
  record.rulesLevel = levelWord ? (LEVELS[Number(levelWord)] ?? "standard") : /unofficial/i.test(typeWord) ? "unlimited" : /experimental/i.test(typeWord) ? "experimental" : /advanced/i.test(typeWord) ? "advanced" : "standard";

  const motion = (one("motion_type") ?? "biped").toLowerCase();
  const configuration = motion === "wige" ? "glider" : motion;
  if (configuration !== "biped") record.configuration = configuration;
  record.walk = number("cruisemp") ?? 1;
  record.jump = number("jumpingmp") ?? 0;
  if ((one("interface_cockpit") ?? "").toLowerCase() === "true") record.cockpit = "interface";
  const armorCode = number("armor_type") ?? ARMOR_CODES["standard"];
  const armorType = Object.entries(ARMOR_CODES).find(([, code]) => code === armorCode)?.[0] ?? `armor code ${String(armorCode)}`;
  if (armorType !== "standard") record.armorType = armorType;

  const armor = (blocks.get("armor") ?? []).map(Number);
  record.mainGun = armor.length === ARMOR_ORDER.length;
  armor.slice(0, ARMOR_ORDER.length).forEach((points, i) => {
    const location = ARMOR_ORDER[i];
    if (location !== undefined && Number.isFinite(points)) record.armor[location] = points;
  });
  if (armor.length < 5 || armor.length > ARMOR_ORDER.length) notes.push(`The file gives ${String(armor.length)} armor values, not 5 or 6. Check the armor.`);

  const clan: TechBase = "clan";
  const look = (name: string): EquipmentRow | undefined => {
    const kept = Object.entries(ITEM_NAMES).find(([, words]) => words.toLowerCase() === name.toLowerCase())?.[0];
    if (kept !== undefined) return catalog.byId(kept);
    const { tech } = spellings(name);
    const order: TechBase[] = tech ? [tech] : [clan, "inner-sphere"];
    for (const t of order) {
      const row = megamekRow(name, t, catalog, record.year);
      if (row) return row;
    }
    return undefined;
  };

  const ammo: { name: string; shots: number }[] = [];
  const placed = new Map<string, { name: string; mount?: ProtoMount }[]>();
  let jets = 0;
  for (const [tag, location] of BLOCKS) {
    const here: { name: string; mount?: ProtoMount }[] = [];
    placed.set(location, here);
    for (const line of blocks.get(tag.toLowerCase()) ?? []) {
      const rear = /^\(R\)\s*/i.test(line);
      const words = line.replace(/^\(R\)\s*/i, "").trim();
      const entry: { name: string; mount?: ProtoMount } = { name: words.toLowerCase() };
      here.push(entry);
      const bin = /^(.*\S)\s+\((\d+)\)$/.exec(words);
      if (bin) {
        ammo.push({ name: bin[1] ?? "", shots: Number(bin[2]) });
        continue;
      }
      const jet = Object.entries(JETS).find(([, name]) => name.toLowerCase() === words.toLowerCase())?.[0];
      const lower = words.toLowerCase();
      if (jet !== undefined || lower === BOOSTER.toLowerCase() || lower === WING.toLowerCase() || lower === EDP.toLowerCase() || lower === BUILT_IN.toLowerCase() || words === "") {
        if (jet !== undefined) {
          jets += 1;
          if (jet !== "standard") record.jumpType = jet;
        }
        if (lower === BOOSTER.toLowerCase()) record.booster = true;
        if (lower === WING.toLowerCase()) record.partialWing = true;
        if (lower === EDP.toLowerCase()) record.armorType = "edp";
        continue;
      }
      const launch = launcherName(words);
      const family = launch ? own(PROTO_LAUNCHERS.rows, launch.kind) : undefined;
      const row = family ? catalog.byId(family.row) : look(words);
      const mount: ProtoMount = {
        id: newId(),
        equipmentId: row?.id ?? null,
        name: launch && family ? `${family.label} ${String(launch.tubes)}` : (row?.name ?? words),
        location,
        ...(rear ? { rear: true as const } : {}),
        ...(launch && family ? { tubes: launch.tubes } : {}),
      };
      record.mounts.push(mount);
      entry.mount = mount;
    }
  }
  if (record.jump === 0 && jets > 0) record.jump = jets;

  // Ammunition by the shot: each bin goes to the next weapon it feeds that has none yet, else to the first.
  const standardDone = new Set<ProtoMount>();
  const piercingDone = new Set<ProtoMount>();
  const shared = new Map<ProtoMount, ProtoMount[]>();
  const unfed: ProtoMount[] = [];
  const weapons = [...record.mounts];
  for (const bin of ammo) {
    const piercing = /\s*Armor-Piercing/i.test(bin.name);
    const name = bin.name.replace(/\s*Armor-Piercing/i, "");
    const launch = launcherAmmo(name);
    const row = launch ? undefined : look(name);
    const fed = weapons.filter((m) => {
      if (launch) return launcherOf(m)?.kind === launch.kind && tubesOf(m) === launch.tubes;
      return row?.kind === "ammunition" && m.equipmentId !== null && launcherOf(m) === undefined && ammoIdOf(m.equipmentId) === row.id && (!piercing || PROTO_AC_ROWS.includes(m.equipmentId));
    });
    const done = piercing ? piercingDone : standardDone;
    const mount = fed.find((m) => !done.has(m)) ?? fed[0];
    if (!mount) {
      unfed.push({ id: newId(), equipmentId: null, name: bin.name, location: "body", shots: bin.shots });
      continue;
    }
    done.add(mount);
    mount.shots = (mount.shots ?? 0) + bin.shots;
    if (piercing) mount.apShots = (mount.apShots ?? 0) + bin.shots;
    if (fed[0]) shared.set(fed[0], fed);
  }
  record.mounts.push(...unfed);
  for (const [first, fed] of shared) {
    if (fed.length > 1 && fed.some((m) => m.shots === undefined)) notes.push(`The file's ammunition for ${first.name} feeds ${String(fed.length)} weapons; it is kept on the first. Share out the shots if you wish.`);
  }

  record.heatSinks = energyHeat(record, catalog);

  const unitQuirks = (blocks.get("quirks") ?? []).flatMap((line) => unitQuirkOf(line) ?? []);
  if (unitQuirks.length > 0) record.quirks = unitQuirks;
  for (const q of (blocks.get("weaponquirks") ?? []).flatMap((line) => weaponQuirkOf(line) ?? [])) {
    const location = BLOCKS.find(([, , abbr]) => abbr === q.location.toUpperCase())?.[1];
    const here = placed.get(location ?? "") ?? [];
    // The slot's item only where its line names that weapon; else the first line of that name in the location.
    const wanted = q.weapon.toLowerCase();
    const at = here[q.slot]?.name === wanted ? here[q.slot]?.mount : undefined;
    const mount = at ?? here.find((line) => line.name === wanted && line.mount)?.mount;
    if (!mount) notes.push(noSuchWeaponNote(q));
    else {
      mount.quirks = [...new Set([...(mount.quirks ?? []), q.id])];
      if (!at) notes.push(`A weapon quirk (${q.id}) names ${q.weapon} in ${q.location} slot ${String(q.slot)}, but that slot does not hold it; it went to the first ${q.weapon} in ${q.location}. Check it.`);
    }
  }
  if (unitQuirks.length > 0 || record.mounts.some((m) => m.quirks)) notes.push("The file's design quirks are kept and written back, but the ProtoMech pages do not show them yet.");

  const unknown = [...new Set(record.mounts.filter((m) => m.equipmentId === null).map((m) => m.name))];
  if (unknown.length > 0) notes.push(`Not in our equipment table: ${unknown.join(", ")}.`);
  record.notes = { source: "Imported from a MegaMek ProtoMech file (.blk)." };
  return { ok: true, record, notes };
}

// ---------------------------------------------------------------------------------------------------------------
// Writing
// ---------------------------------------------------------------------------------------------------------------

/** MegaMek's name for the ammunition of a launcher of `tubes` tubes. */
function launcherAmmoName(kind: string, tubes: number): string {
  if (kind === "streak" || kind === "streaklrm") return `Clan Streak ${kind === "streak" ? "SRM" : "LRM"} ${String(tubes)} Ammo`;
  const proto = kind === "lrm" && !(PROTO_LAUNCHER_SIZES["lrm"] ?? []).includes(tubes);
  return `Clan Ammo ${proto ? "ProtoMech " : ""}${kind.toUpperCase()}-${String(tubes)}`;
}

/** A ProtoMech record as the text of a MegaMek .blk file, the name for it, and what of the unit the file does not hold. */
export function toProtoBlk(record: ProtoRecord, catalog: Catalog): { fileName: string; text: string; warnings: string[] } {
  const warnings: string[] = [];
  const blocks: string[] = ["#Written by Salvage Rights"];
  const put = (tag: string, ...lines: (string | number)[]) => blocks.push([`<${tag}>`, ...lines.map(String), `</${tag}>`].join("\n"));

  put("BlockVersion", 1);
  put("UnitType", "ProtoMek");
  put("Name", record.name.chassis);
  put("Model", record.name.model);
  put("year", record.year ?? NO_YEAR);
  const level = MEGAMEK_LEVELS[record.rulesLevel ?? "standard"] ?? 2;
  const mixedWord = level >= 5 ? " Unofficial" : level === 4 ? " Experimental" : level === 3 ? " Advanced" : "";
  put("type", record.techBase === "mixed" ? `Mixed (Clan Chassis)${mixedWord}` : record.techBase === "inner-sphere" ? `IS Level ${String(level)}` : `Clan Level ${String(Math.max(2, level))}`);

  const placed = new Map(BLOCKS.map(([, location]) => [location, [] as string[]]));
  const body = placed.get("body") ?? [];
  const jumpType = record.jumpType ?? "standard";
  const jet = own(JETS, jumpType);
  if (jet === undefined && record.jump > 0) warnings.push(`MegaMek has no name we know for the jump system "${jumpType}", so it is written as jump jets.`);
  for (let i = 0; i < Math.min(60, Math.max(0, Math.floor(record.jump))); i += 1) body.push(jet ?? "ProtoMechJumpJet");
  if (record.booster) body.push(BOOSTER);
  if (record.armorType === "edp") placed.get("t")?.push(EDP);
  if (record.partialWing) placed.get("t")?.push(WING);

  const weaponQuirks: WeaponQuirkLine[] = [];
  const unnamed = new Set<string>();
  for (const m of record.mounts) {
    const row = m.equipmentId === null ? undefined : catalog.byId(m.equipmentId);
    if (!row) unnamed.add(m.name);
    const launch = launcherOf(m);
    const place = placed.has(m.location) ? m.location : "body";
    if (place !== m.location) warnings.push(`${m.name} is in "${m.location}", a place the file does not have, so it is written in the body.`);
    const list = placed.get(place) ?? body;
    // An item we have no row for goes back under its own words; one with shots is ammunition.
    if (!row && m.shots !== undefined) {
      body.push(`${m.name} (${String(m.shots)})`);
      continue;
    }
    const name = launch ? `CL${LAUNCHER_WORDS[launch.kind] ?? ""}${String(tubesOf(m))}` : row ? (own(ITEM_NAMES, row.id) ?? megamekName(row)) : m.name;
    const at = list.length;
    list.push(`${m.rear ? "(R) " : ""}${name}`);
    const abbr = BLOCKS.find(([, location]) => location === place)?.[2];
    if (abbr !== undefined) for (const id of m.quirks ?? []) if (written(id, "weapon")) weaponQuirks.push({ id, location: abbr, slot: at, weapon: name });

    if (m.shots === undefined) continue;
    const piercing = Math.max(0, Math.min(m.shots, m.apShots ?? 0));
    const standard = m.shots - piercing;
    const ammoRow = launch || m.equipmentId === null ? undefined : catalog.byId(ammoIdOf(m.equipmentId));
    const ammoName = launch ? launcherAmmoName(launch.kind, tubesOf(m)) : m.equipmentId === null ? undefined : (own(AMMO_NAMES, m.equipmentId) ?? (ammoRow ? megamekName(ammoRow) : undefined));
    if (ammoName === undefined) {
      warnings.push(`We know no ammunition for ${m.name}, so its shots are not in the file.`);
      continue;
    }
    if (standard > 0 || piercing === 0) body.push(`${ammoName} (${String(standard)})`);
    if (piercing > 0) {
      if (m.equipmentId !== null && PROTO_AC_ROWS.includes(m.equipmentId)) body.push(`${ammoName.replace(/ Ammo$/, " Armor-Piercing Ammo")} (${String(piercing)})`);
      else {
        body.push(`${ammoName} (${String(piercing)})`);
        warnings.push(`${m.name} takes no armor-piercing rounds, so they are written as standard ones.`);
      }
    }
  }
  body.push(BUILT_IN);

  const unitQuirks = (record.quirks ?? []).filter((q) => written(q.id, "unit"));
  if (unitQuirks.length > 0) put("quirks", ...unitQuirks.map(unitQuirkWords));
  if (weaponQuirks.length > 0) put("weaponQuirks", ...weaponQuirks.map(weaponQuirkWords));
  const configuration = record.configuration ?? "biped";
  put("motion_type", own(MOTION, configuration) ?? configuration);
  put("cruiseMP", record.walk);
  put("jumpingMP", record.jump);
  put("interface_cockpit", String(record.cockpit === "interface"));
  if (record.cockpit !== undefined && record.cockpit !== "standard" && record.cockpit !== "interface") warnings.push(`The file has no word for the cockpit "${record.cockpit}", so it is written as the standard one.`);
  put("engine_type", 0);
  put("clan_engine", "false");
  const armorType = record.armorType ?? "standard";
  const kept = /^armor code (-?\d+)$/.exec(armorType)?.[1];
  const armorCode = own(ARMOR_CODES, armorType) ?? (kept === undefined ? undefined : Number(kept));
  if (armorCode === undefined) warnings.push(`MegaMek has no code we know for the armor "${armorType}", so it is written as standard ProtoMech armor.`);
  put("armor_type", armorCode ?? 42);
  put("armor_tech_rating", 0);
  put("armor_tech_level", armorType === "edp" ? 8 : 2);
  put("internal_type", -1);
  put("armor", ...ARMOR_ORDER.filter((location) => location !== "mg" || record.mainGun).map((location) => record.armor[location] ?? 0));
  for (const location of Object.keys(record.armor)) {
    if ((record.armor[location] ?? 0) > 0 && (!(PROTO_CODES as string[]).includes(location) || (location === "mg" && !record.mainGun))) warnings.push(`The armor in "${location}" is a location the unit does not have, so it is not in the file.`);
  }
  for (const [tag, location] of BLOCKS) {
    const lines = placed.get(location) ?? [];
    if (location !== "mg" || record.mainGun || lines.length > 0) put(tag, ...lines);
  }
  put("tonnage", decimal(record.tons));

  const text = `${blocks.join("\n\n")}\n`;
  const heat = energyHeat(record, catalog);
  if (record.heatSinks !== heat) warnings.push(`The file holds no count of heat sinks: MegaMek gives the unit the ${String(heat)} its energy weapons need.`);
  if (unnamed.size > 0) warnings.push(`We have no row for these, so they are written under the words we hold: ${[...unnamed].join(", ")}. Check them in MegaMek.`);
  if (record.year === null) warnings.push(`The unit has no year, so the file says ${String(NO_YEAR)}.`);
  warnings.push(...quirkWarnings(record.quirks ?? [], record.mounts.flatMap((m) => m.quirks ?? [])));
  const fileName = `${[record.name.chassis, record.name.model].filter(Boolean).join(" ").replace(/[\\/:*?"<>|]/g, "_") || "unit"}.blk`;
  return { fileName, text, warnings: [...new Set(warnings)] };
}
