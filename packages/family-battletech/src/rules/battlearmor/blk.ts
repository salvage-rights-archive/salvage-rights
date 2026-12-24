// Reading and writing the battle armor file (.blk, unit type BattleArmor) of MegaMek and MegaMekLab. `toBaBlk` writes what `fromBaBlk` reads; the corpus
// test checks that a file read, written and read again is the same. The tags, codes and item names are those of MegaMek's loader, its equipment list and
// its own files, read on 2026-12-08. One list ("Squad Equipment" or "Point Equipment") holds what every trooper carries: each line is an item's name and
// where it is (":Body", ":LA", ":RA", ":TU"), with ":DWP" (in a detachable weapon pack), ":SSWM" (squad support weapon), ":APM" (anti-personnel mount),
// ":Shots4#" (ammunition) and ":SIZE:2.0". The manipulators and the armor's slots are lines of it too. Nothing here throws whatever it is given; what it
// cannot read is said in a note and kept.
import { armorTypeOf, manipulatorOf } from "../../data/battlearmor";
import type { BaLocation } from "../../data/battlearmor";
import type { RulesLevel } from "../../data/chassis";
import { altRow } from "../alt-names";
import type { Catalog, EquipmentRow } from "../catalog";
import { weaponName, weaponRow } from "../infantry/blk";
import { decimal, readBlocks } from "../megamek/blocks";
import { MEGAMEK_LEVELS, NO_YEAR } from "../megamek/export-notes";
import { noSuchWeaponNote, quirkWarnings, unitQuirkOf, unitQuirkWords, weaponQuirkOf, weaponQuirkWords, written } from "../megamek/quirks";
import type { WeaponQuirkLine } from "../megamek/quirks";
import { own } from "../walk";
import { newBaRecord } from "./record";
import type { BaMount, BaRecord, BaTechBase } from "./record";

/** `others`: the other configurations of an old builder's file that holds several, each a suit of its own. */
export type BaImport = { ok: true; record: BaRecord; notes: string[]; others?: BaRecord[] } | { ok: false; message: string };

const UNIT_TYPE = /^battlearmor$/i;

/** True for a .blk file that holds battle armor. */
export const isBaBlk = (text: string): boolean => UNIT_TYPE.test(readBlocks(text).get("unittype")?.[0] ?? "");

// ---- MegaMek's names ----------------------------------------------------------------------------------------------------------

/** A catalog row's id without its tech base, MegaMek's name for it on Inner Sphere suits and on Clan ones. One name in both places is one item of
 * MegaMek's for both bases: it is read as the suit's own. */
type Named = [stem: string, inner: string, clan: string];
const same = (stem: string, name: string): Named => [stem, name, name];
const inner = (stem: string, name: string): Named => [stem, name, ""];
const clanOnly = (stem: string, name: string): Named => [stem, "", name];
const sized = (stem: string, sizes: number, innerName: (n: number) => string, clanName: (n: number) => string): Named[] =>
  Array.from({ length: sizes }, (_, i): Named => [`${stem}-${String(i + 1)}`, innerName(i + 1), clanName(i + 1)]);

const ITEMS: Named[] = [
  inner("ba-david-light-gauss-rifle", "BADavidLightGaussRifle"),
  inner("ba-king-david-light-gauss-rifle", "ISBAKingDavidLightGaussRifle"),
  inner("ba-magshot-gauss-rifle", "ISBAMagshotGaussRifle"),
  inner("ba-grand-mauler-gauss-rifle", "ISBAGrandMaulerGaussCannon"),
  inner("ba-tsunami-gauss-rifle", "ISBATsunamiHeavyGaussRifle"),
  same("ba-micro-grenade-launcher", "ISBAMicroGrenadeLauncher"),
  same("ba-heavy-grenade-launcher", "CLBAHeavyGrenadeLauncher"),
  same("ba-light-machine-gun", "CLBALightMG"),
  same("ba-machine-gun", "CLBAMG"),
  ["ba-heavy-machine-gun", "ISBAHeavyMachineGun", "CLBAHeavyMG"],
  same("ba-light-mortar", "CLBALightMortar"),
  same("ba-heavy-mortar", "CLBAHeavyMortar"),
  same("ba-light-recoilless-rifle", "CLBALight Recoilless Rifle"),
  same("ba-medium-recoilless-rifle", "CLBAMedium Recoilless Rifle"),
  same("ba-heavy-recoilless-rifle", "CLBAHeavy Recoilless Rifle"),
  same("ba-flamer", "CLBAFlamer"),
  same("ba-heavy-flamer", "CLBAHeavyFlamer"),
  ["ba-er-small-laser", "ISBAERSmallLaser", "CLBAERSmallLaser"],
  ["ba-er-medium-laser", "ISBAERMediumLaser", "CLBAERMediumLaser"],
  clanOnly("ba-er-micro-laser", "CLBAERMicroLaser"),
  ["ba-small-laser", "ISBASmallLaser", "CLBASmall Laser"],
  inner("ba-medium-laser", "ISBAMediumLaser"),
  ["ba-small-pulse-laser", "ISBASmallPulseLaser", "CLBASmallPulseLaser"],
  ["ba-medium-pulse-laser", "ISBAMediumPulseLaser", "CLBAMediumPulseLaser"],
  clanOnly("ba-micro-pulse-laser", "CLBAMicroPulseLaser"),
  clanOnly("ba-heavy-small-laser", "CLBAHeavySmallLaser"),
  clanOnly("ba-heavy-medium-laser", "CLBAHeavyMediumLaser"),
  clanOnly("ba-er-pulse-laser-small", "CLBAERSmallPulseLaser"),
  clanOnly("ba-er-pulse-laser-medium", "BACLERMediumPulseLaser"),
  inner("ba-variable-speed-laser-small", "ISBASmallVSPLaser"),
  inner("ba-variable-speed-laser-medium", "ISBAMediumVSPLaser"),
  ["ba-support-ppc", "ISBASupportPPC", "BA Support PPC"],
  inner("ba-man-portable-plasma-rifle", "ISBAPlasmaRifle"),
  inner("ba-firedrake-support-needler", "ISBAFireDrakeNeedler"),
  ["ba-compact-narc", "ISBACompactNarc", "CLBACompactNarc"],
  inner("ba-pop-up-mine", "BAMineLauncher"),
  inner("ba-taser", "ISBATaser"),
  inner("ba-tube-artillery", "ISBATubeArtillery"),
  clanOnly("ba-ap-gauss-rifle", "CLBAAPGaussRifle"),
  clanOnly("ba-bearhunter-superheavy-ac", "Machine Gun (Bearhunter AC)"),
  clanOnly("ba-bomb-rack", "CLBAMicroBomb"),
  clanOnly("ba-lb-x-ac", "Battle Armor LB-X AC"),
  ...sized("ba-lrm", 5, (n) => `ISBALRM${String(n)}`, (n) => `CLBALRM${String(n)}`),
  ...sized("ba-srm", 6, (n) => `ISBASRM${String(n)}`, (n) => `CLBASRM${String(n)}`),
  ...sized("ba-mrm", 5, (n) => `ISBAMRM${String(n)}`, () => ""),
  ...sized("ba-rocket-launcher", 5, (n) => `ISBARL${String(n)}`, () => ""),
  ...sized("ba-advanced-srm", 6, () => "", (n) => `CLAdvancedSRM${String(n)}`),
  ["ba-active-probe", "ISBALightActiveProbe", "CLBALightActiveProbe"],
  ["ba-ecm-suite", "IS BA ECM", "CL BA ECM"],
  ["ba-angel-ecm", "BAISAngelECMSuite", "BACLAngelECMSuite"],
  ["ba-improved-sensors", "ISImprovedSensors", "CLImprovedSensors"],
  same("ba-camo-system", "Camo System"),
  same("ba-light-tag", "CLBALightTAG"),
  same("ba-cutting-torch", "BACuttingTorch"),
  same("ba-extended-life-support", "BAExtendedLifeSupport"),
  ["ba-fuel-tank", "ISBAFuelTank", "CLBAFuelTank"],
  same("ba-heat-sensor", "ISBAHeatSensor"),
  same("ba-jump-booster", "BAJumpBooster"),
  same("ba-mechanical-jump-booster", "BAMechanicalJumpBooster"),
  same("ba-myomer-booster", "CLBAMyomerBooster"),
  same("ba-laser-microphone", "BALaserMicrophone"),
  same("ba-shotgun-microphone", "BAShotgunMicrophone"),
  same("ba-magnetic-clamps", "BA-Magnetic Clamp"),
  same("ba-parafoil", "BAParafoil"),
  same("ba-partial-wing", "BAPartialWing"),
  same("ba-power-pack", "BAPowerpack"),
  ["ba-remote-sensor-dispenser", "ISBARemoteSensorDispenser", "CLBARemoteSensorDispenser"],
  same("ba-searchlight", "BASearchlight"),
  same("ba-space-operations-adaptation", "ISBASpaceOperationsAdaptation"),
  inner("ba-c3", "BattleArmorC3"),
  inner("ba-c3i", "ISBC3i"),
  same("ba-mine-dispenser", "ISBAMineDispenser"),
  same("battlemech-neural-interface-unit", "BABattleMechNIU"),
  same("ba-drop-chute-standard", "ISBADropChuteStd"),
  same("ba-drop-chute-camouflage", "ISBADropChuteCamo"),
  same("ba-drop-chute-stealth", "ISBADropChuteStealth"),
  same("ba-drop-chute-reusable", "ISBADropChuteReuse"),
  same("ba-ap-mount", "BAAPMount"),
  same("ba-mission-equipment", "Mission Equipment Storage"),
  inner("ba-apds", "ISBAAPDS"),
  ["ba-srm-1-os", "ISBASRM1OS", "CLBASRM1OS"],
  ["ba-srm-2-os", "ISBASRM2OS", "CLBASRM2 (OS)"],
  ["ba-srm-3-os", "ISBASRM3OS", "CLBASRM3 (OS)"],
  inner("ba-srm-4-os", "ISBASRM4OS"),
  ["ba-srm-5-os", "ISBASRM5OS", "CLBASRM5OS"],
  inner("ba-srm-6-os", "ISBASRM6OS"),
  ["ba-lrm-2-os", "ISBALRM2OS", "CLBALRM2OS"],
  clanOnly("ba-lrm-5-os", "CLBALRM5 (OS)"),
  clanOnly("ba-advanced-srm-2-os", "CLAdvancedSRM2OS"),
  clanOnly("ba-advanced-srm-4-os", "CLAdvancedSRM4OS"),
  // MegaMek's other spellings of these: read, never written (the first entry of a row is the one written).
  ["ba-srm-2-os", "ISBASRM2 (OS)", "CLBASRM2OS"],
  clanOnly("ba-srm-3-os", "CLBASRM3OS"),
  clanOnly("ba-lrm-5-os", "CLBALRM5OS"),
];

/** The ammunition of the launchers that carry shots, as MegaMek names it. */
const AMMO: Named[] = [
  ...sized("ba-srm", 6, (n) => `BA-SRM${String(n)} Ammo`, (n) => `BA-SRM${String(n)} Ammo`),
  ...sized("ba-advanced-srm", 6, () => "", (n) => `BA-Advanced SRM-${String(n)} Ammo`),
  ...sized("ba-lrm", 5, (n) => `IS BA Ammo LRM-${String(n)}`, (n) => `BACL Ammo LRM-${String(n)}`),
  ...sized("ba-mrm", 5, (n) => `IS MRM ${String(n)} Ammo`, () => ""),
  inner("ba-tube-artillery", "ISBATubeArtilleryAmmo"),
  same("ba-compact-narc", "BA-Compact Narc Ammo"),
];

/** MegaMek's manipulators, by our MANIPULATORS id. */
const MANIPULATOR_NAMES: Record<string, string> = {
  "armored-glove": "BAArmoredGlove",
  basic: "BABasicManipulator",
  "basic-mine": "BABasicManipulatorMineClearance",
  "battle-claw": "BABattleClaw",
  "battle-claw-magnets": "BABattleClawMagnets",
  "battle-claw-vibro": "BABattleClawVibro",
  "heavy-claw": "BAHeavyBattleClaw",
  "heavy-claw-magnets": "BAHeavyBattleClawMagnets",
  "heavy-claw-vibro": "BAHeavyBattleClawVibro",
  "industrial-drill": "BAIndustrialDrill",
  "salvage-arm": "BASalvageArm",
  "cargo-lifter": "BACargoLifter",
};
/** The modular equipment adaptor, a line of its own beside the arm's manipulator. */
const ADAPTOR = "BAMEA";

/** The armor types: MegaMek's code and the words of its slot lines after "IS " or "Clan ". */
const ARMOR: Record<string, { code: number; words: string }> = {
  standard: { code: 28, words: "BA Standard (Basic)" },
  "standard-prototype": { code: 29, words: "BA Standard (Prototype)" },
  "standard-advanced": { code: 30, words: "BA Advanced" },
  "stealth-basic": { code: 31, words: "BA Stealth (Basic)" },
  "stealth-standard": { code: 32, words: "BA Stealth (Standard)" },
  "stealth-improved": { code: 33, words: "BA Stealth (Improved)" },
  "stealth-prototype": { code: 34, words: "BA Stealth (Prototype)" },
  "fire-resistant": { code: 35, words: "BA Fire Resistant" },
  mimetic: { code: 36, words: "BA Mimetic" },
  "laser-reflective": { code: 37, words: "BA Laser Reflective (Reflec/Glazed)" },
  reactive: { code: 38, words: "BA Reactive (Blazer)" },
};

/** MegaMek's compound technology levels, by base and by rules level 0 to 4. */
const IS_ARMOR_TECH = [0, 1, 3, 5, 7, 9, 11];
const CLAN_ARMOR_TECH = [2, 6, 8, 10, 12];

const PACK = "ISDetachableWeaponPack";
/** What MegaMek's own files list trooper by trooper even where every suit has it, and reads differently from the squad's list: mine dispensers, Compact Narcs and Tasers. */
const BY_TROOPER = /^ba-(mine-dispenser|compact-narc|taser)(-|$)/;
const CLASSES = ["pal", "light", "medium", "heavy", "assault"];
const MOTION: Record<string, string> = { none: "Leg", jump: "Jump", vtol: "VTOL", umu: "UMU" };
const MOTIVE_ITEMS: Record<string, string> = { jump: "BAJumpJet", vtol: "BAVTOL", umu: "BAUMU" };
const PLACES: Record<string, string> = { body: "Body", la: "LA", ra: "RA", tu: "TU" };
const LEVELS: Record<number, RulesLevel> = { 1: "introductory", 2: "standard", 3: "advanced", 4: "experimental", 5: "unlimited" };

const tail = (t: BaTechBase) => (t === "clan" ? "clan" : "is");
const other = (t: BaTechBase): BaTechBase => (t === "clan" ? "inner-sphere" : "clan");
/** The names a MegaMek name has been given in a list, with the bases it stands for. */
const entries = (list: Named[], name: string): { stem: string; bases: BaTechBase[] }[] => {
  const lower = name.toLowerCase();
  return list.flatMap(([stem, i, c]) => {
    const bases: BaTechBase[] = [...(i.toLowerCase() === lower ? (["inner-sphere"] as const) : []), ...(c.toLowerCase() === lower ? (["clan"] as const) : [])];
    return bases.length > 0 ? [{ stem, bases }] : [];
  });
};

/** The catalog row a MegaMek line names on a suit of one tech base. */
function rowNamed(name: string, techBase: BaTechBase, catalog: Catalog): EquipmentRow | undefined {
  for (const { stem, bases } of entries(ITEMS, name)) {
    // A name MegaMek uses for one base only is that base's row; a name for both (or one whose base we have no row for) is the suit's own first.
    const [only] = bases;
    const order: BaTechBase[] = bases.length === 2 || only === undefined ? [techBase, other(techBase)] : [only, other(only)];
    for (const base of order) {
      const row = catalog.byId(`${stem}-${tail(base)}`);
      if (row) return row;
    }
  }
  // A row MegaMek has no name for is written as ours after "IS " or "CL ".
  const ours = /^(IS|CL) (.+ \(Battle Armor\))$/.exec(name);
  if (ours) return catalog.match(ours[2] ?? "", ours[1] === "CL" ? "clan" : "inner-sphere");
  // A name only older files use (data/alt-names.ts), where it is a battle armor item.
  const side = /^(IS|CL)(?=BA)/.exec(name)?.[1];
  const older = altRow("megamek", name.slice(side?.length ?? 0), side === "IS" ? "inner-sphere" : side === "CL" ? "clan" : techBase, catalog);
  return older?.id.startsWith("ba-") ? older : undefined;
}

const stemOf = (id: string) => id.replace(/-(is|clan)$/, "");
const nameFor = (list: Named[], id: string): string | undefined => {
  const entry = list.find(([stem]) => stem === stemOf(id));
  if (!entry) return undefined;
  const [, i, c] = entry;
  return (id.endsWith("-clan") ? c || i : i || c) || undefined;
};

// ---- Reading ------------------------------------------------------------------------------------------------------------------

interface Line {
  name: string;
  location: string;
  pack: boolean;
  squadSupport: boolean;
  apm: boolean;
  shots?: number;
  size?: number;
}

function lineOf(text: string): Line {
  const [name = "", ...flags] = text.split(":").map((f) => f.trim());
  const line: Line = { name, location: "", pack: false, squadSupport: false, apm: false };
  for (let i = 0; i < flags.length; i += 1) {
    const flag = flags[i] ?? "";
    const place = Object.entries(PLACES).find(([, word]) => word.toLowerCase() === flag.toLowerCase())?.[0];
    const shots = /^Shots(\d+)#$/i.exec(flag)?.[1];
    if (place !== undefined) line.location = place;
    else if (/^DWP$/i.test(flag)) line.pack = true;
    else if (/^SSWM$/i.test(flag)) line.squadSupport = true;
    else if (/^APM$/i.test(flag)) line.apm = true;
    else if (shots !== undefined) line.shots = Number(shots);
    else if (/^SIZE$/i.test(flag)) {
      const size = Number(flags[i + 1]);
      if (Number.isFinite(size)) line.size = size;
      i += 1;
    }
  }
  return line;
}

/** Turns the text of a .blk battle armor file into a record, unsaved, with notes for the player. */
/** The attacks every squad may make, which older MegaMek files list among its equipment. The rules give them by the suit, so they are no items. */
const SQUAD_ATTACKS = new Set(["swarmmek", "swarmweaponmek", "stopswarm", "legattack"]);

export function fromBaBlk(text: string, catalog: Catalog, editionId: string, now: string, newId: () => string): BaImport {
  try {
    void now;
    return convert(text, catalog, editionId, newId);
  } catch {
    return { ok: false, message: "We could not read that file as a battle armor (.blk) file." };
  }
}

function convert(text: string, catalog: Catalog, editionId: string, newId: () => string): BaImport {
  const blocks = readBlocks(text);
  const one = (tag: string) => blocks.get(tag)?.[0];
  const number = (tag: string): number | undefined => {
    const n = Number(one(tag));
    return one(tag) !== undefined && Number.isFinite(n) ? n : undefined;
  };
  const unitType = one("unittype") ?? "";
  if (!UNIT_TYPE.test(unitType)) return { ok: false, message: unitType ? `This file holds a ${unitType} unit, not battle armor.` : "That file names no unit type, so it is not a unit file we can read." };
  const notes: string[] = [];

  const typeWord = one("type") ?? "";
  const techBase: BaTechBase = /^clan|clan chassis/i.test(typeWord) ? "clan" : "inner-sphere";
  const levelWord = /level\s*(\d)/i.exec(typeWord)?.[1];
  const rulesLevel: RulesLevel = levelWord ? (LEVELS[Number(levelWord)] ?? "standard") : /unofficial/i.test(typeWord) ? "unlimited" : /experimental/i.test(typeWord) ? "experimental" : /advanced/i.test(typeWord) ? "advanced" : "standard";
  const classCode = number("weightclass");
  const weightClass = classCode === undefined ? "medium" : (CLASSES[classCode] ?? `weight class code ${String(classCode)}`);
  if (classCode === undefined) notes.push("The file gives no weight class; it is set to medium.");
  const body = (one("chassis") ?? "").toLowerCase() === "quad" ? "quad" : "humanoid";

  const record = newBaRecord({ id: newId(), chassis: one("name") ?? "", model: one("model") ?? "", techBase, year: number("year") ?? null, rulesLevel, weightClass: "medium", body, troopers: number("trooper count") ?? 4 }, editionId);
  record.weightClass = weightClass;
  record.ground = number("cruisemp") ?? record.ground;
  const motion = (one("motion_type") ?? "leg").toLowerCase();
  record.motive = { kind: Object.entries(MOTION).find(([, word]) => word.toLowerCase() === motion)?.[0] ?? motion, mp: number("jumpingmp") ?? 0 };
  if (/mixed/i.test(typeWord)) record.mixed = true;
  if ((one("exoskeleton") ?? "").toLowerCase() === "true") record.exoskeleton = true;
  if ((one("clan_exo_without_harjel") ?? "").toLowerCase() === "true") record.clanExoWithoutHarJel = true;
  const turret = one("turret");
  if (turret !== undefined) {
    const [kind = "", slots = ""] = turret.split(":");
    record.turret = { kind: kind.trim(), slots: Number(slots) || 0 };
    notes.push("The suit's turret is kept and written back, but its slots and weight are not counted here.");
  }
  if (record.exoskeleton) notes.push("The file says this is an industrial exoskeleton. That is kept and written back, but the suit is worked out as battle armor.");

  const armorCode = number("armor_type") ?? 28;
  const armorType = Object.entries(ARMOR).find(([, a]) => a.code === armorCode)?.[0] ?? `armor code ${String(armorCode)}`;
  record.armor = { type: armorType, points: Number(one("armor")) || 0 };
  const armorTech = number("armor_tech") ?? number("armor_tech_level");
  const armorBase: BaTechBase | undefined = armorTech === undefined ? undefined : CLAN_ARMOR_TECH.includes(armorTech) ? "clan" : IS_ARMOR_TECH.includes(armorTech) ? "inner-sphere" : undefined;
  if (armorBase !== undefined && armorBase !== techBase) {
    record.armor.techBase = armorBase;
    notes.push(`The armor is ${armorBase === "clan" ? "Clan" : "Inner Sphere"} technology on a suit of the other. It is weighed as ${armorBase === "clan" ? "Clan" : "Inner Sphere"} armor.`);
  }
  const armorWords = own(ARMOR, armorType)?.words;

  const slots: Record<string, number> = {};
  const packs: { location: string; trooper?: number }[] = [];
  const ammo: { line: Line; trooper?: number }[] = [];
  const placed = new Map<string, { name: string; mount?: BaMount }[]>();
  const mountOf = (line: Line, row: EquipmentRow | undefined, trooper: number | undefined): BaMount => ({
    id: newId(),
    equipmentId: row?.id ?? null,
    name: row?.name.replace(/ \(Battle Armor\)$/, "") ?? line.name,
    location: line.location,
    ...(line.pack ? { pack: true as const } : {}),
    ...(line.squadSupport ? { squadSupport: true as const } : {}),
    ...(line.apm ? { apm: true as const } : {}),
    ...(line.size === undefined ? {} : { size: line.size }),
    ...(trooper === undefined ? {} : { trooper }),
  });

  const lists: [tag: string, quirkPlace: string, trooper: number | undefined][] = [
    ["squad equipment", "squad", undefined],
    ["point equipment", "point", undefined],
    ...Array.from({ length: 6 }, (_, i): [string, string, number] => [`trooper ${String(i + 1)} equipment`, `trooper ${String(i + 1)}`, i + 1]),
  ];
  // Where every trooper's own list is the same, it is what each suit carries: one list, as the record holds it.
  const own1 = lists.slice(2, 2 + Math.max(0, Math.min(6, Math.floor(record.troopers))));
  const first = blocks.get(own1[0]?.[0] ?? "") ?? [];
  const sorted = (lines: string[]) => [...lines].sort().join("\n");
  const alike = first.length > 0 && own1.every(([tag]) => sorted(blocks.get(tag) ?? []) === sorted(first));
  const squadLines = blocks.get("squad equipment") ?? blocks.get("point equipment") ?? [];
  const sources: [lines: string[], quirkPlace: string, trooper: number | undefined][] = alike
    ? [[[...squadLines, ...first], blocks.has("squad equipment") ? "squad" : "point", undefined]]
    : lists.map(([tag, quirkPlace, trooper]) => [blocks.get(tag) ?? [], quirkPlace, trooper]);
  for (const [source, quirkPlace, trooper] of sources) {
    if (source.length === 0) continue;
    const here: { name: string; mount?: BaMount }[] = [];
    placed.set(quirkPlace, here);
    for (const text of source) {
      const line = lineOf(text);
      const entry: { name: string; mount?: BaMount } = { name: line.name.toLowerCase() };
      here.push(entry);
      if (line.name === "" || SQUAD_ATTACKS.has(entry.name)) continue;
      if (armorWords !== undefined && trooper === undefined && line.name.replace(/^(IS|Clan) /i, "").toLowerCase() === armorWords.toLowerCase()) {
        const place = line.location || "body";
        slots[place] = (slots[place] ?? 0) + 1;
        continue;
      }
      const manipulator = Object.entries(MANIPULATOR_NAMES).find(([, name]) => name.toLowerCase() === line.name.toLowerCase())?.[0];
      if (manipulator && trooper === undefined && (line.location === "la" || line.location === "ra") && record.manipulators[line.location] === "none") {
        record.manipulators[line.location] = manipulator;
        if (line.size !== undefined && manipulatorOf(manipulator)?.perHalfTon) record.manipulators[`${line.location}Size`] = line.size;
        continue;
      }
      if (line.name.toLowerCase() === ADAPTOR.toLowerCase() && trooper === undefined && (line.location === "la" || line.location === "ra") && !record.manipulators[`${line.location}Adaptor`]) {
        record.manipulators[`${line.location}Adaptor`] = true;
        continue;
      }
      if (line.name.toLowerCase() === PACK.toLowerCase()) {
        packs.push({ location: line.location, ...(trooper === undefined ? {} : { trooper }) });
        continue;
      }
      if (line.shots !== undefined) {
        ammo.push({ line, ...(trooper === undefined ? {} : { trooper }) });
        continue;
      }
      // An anti-personnel weapon is an infantry weapon.
      const mount = mountOf(line, line.apm ? weaponRow(line.name, techBase, record.year, catalog) : rowNamed(line.name, techBase, catalog), trooper);
      record.mounts.push(mount);
      entry.mount = mount;
    }
  }

  // The arms' keys in one order, whatever order the file's lines came in.
  const { la, ra, laSize, raSize, laAdaptor, raAdaptor } = record.manipulators;
  record.manipulators = { la, ra, ...(laSize === undefined ? {} : { laSize }), ...(raSize === undefined ? {} : { raSize }), ...(laAdaptor ? { laAdaptor } : {}), ...(raAdaptor ? { raAdaptor } : {}) };

  // A myomer booster's slots may be broken up (TO:AUE p. 99): a file then lists it once for each slot, and it is one booster.
  const boosters = new Map<number | undefined, BaMount[]>();
  for (const m of record.mounts) if (m.equipmentId?.startsWith("ba-myomer-booster")) boosters.set(m.trooper, [...(boosters.get(m.trooper) ?? []), m]);
  for (const [first, ...more] of boosters.values()) {
    if (!first || more.length === 0) continue;
    const spread: Record<string, number> = {};
    for (const m of [first, ...more]) spread[m.location] = (spread[m.location] ?? 0) + 1;
    first.spread = spread;
    record.mounts = record.mounts.filter((m) => !more.includes(m));
  }

  // The folded lists are still each trooper's own by name, for the quirk lines that say "Trooper 1".
  if (alike) for (const [, quirkPlace] of own1) placed.set(quirkPlace, (placed.get(sources[0]?.[1] ?? "") ?? []).slice(squadLines.length));

  // A weapon in a detachable weapon pack is where the pack is; a pack that holds nothing is kept as an item.
  for (const mount of record.mounts.filter((m) => m.pack)) {
    const fits = (p: { location: string; trooper?: number }) => p.trooper === mount.trooper;
    let at = packs.findIndex((p) => fits(p) && p.location === mount.location);
    if (at < 0) at = packs.findIndex(fits);
    const [pack] = at < 0 ? [] : packs.splice(at, 1);
    if (pack && mount.location === "") mount.location = pack.location;
  }
  for (const pack of packs) record.mounts.push({ id: newId(), equipmentId: null, name: PACK, location: pack.location, ...(pack.trooper === undefined ? {} : { trooper: pack.trooper }) });

  // Ammunition: each line goes to a launcher it feeds, one in the same pack and place first, one with no shots yet first.
  const weapons = [...record.mounts];
  const unfed: BaMount[] = [];
  const shared = new Map<BaMount, BaMount[]>();
  for (const { line, trooper } of ammo) {
    const stems = entries(AMMO, line.name).map((e) => e.stem);
    const fed = weapons.filter((m) => m.equipmentId !== null && stems.includes(stemOf(m.equipmentId)) && m.trooper === trooper);
    const score = (m: BaMount) => (Boolean(m.squadSupport) === line.squadSupport ? 8 : 0) + (Boolean(m.pack) === line.pack ? 4 : 0) + (line.location !== "" && m.location === line.location ? 2 : 0) + (m.shots === undefined ? 1 : 0);
    const mount = [...fed].sort((a, b) => score(b) - score(a))[0];
    if (!mount) {
      unfed.push({ ...mountOf(line, undefined, trooper), ...(line.shots === undefined ? {} : { shots: line.shots }) });
      continue;
    }
    mount.shots = (mount.shots ?? 0) + (line.shots ?? 0);
    if (fed[0]) shared.set(fed[0], fed);
  }
  record.mounts.push(...unfed);
  for (const [first, fed] of shared) {
    if (fed.length > 1 && fed.some((m) => m.shots === undefined)) notes.push(`The file's ammunition for ${first.name} feeds ${String(fed.length)} launchers; it is kept on one of them. Share out the shots if you wish.`);
  }

  // All the armor's slots in the body is what no plan means.
  const needed = armorTypeOf(armorType)?.slots;
  const used = Object.keys(slots);
  if (used.length > 0 && !(used.length === 1 && slots["body"] === needed)) record.armor.slots = slots as Partial<Record<BaLocation, number>>;

  const extra = (blocks.get("slotless_equipment") ?? []).filter((name) => !Object.values(MOTIVE_ITEMS).some((n) => n.toLowerCase() === name.toLowerCase()));
  for (const name of extra) record.mounts.push({ id: newId(), equipmentId: null, name, location: "slotless" });

  const unitQuirks = (blocks.get("quirks") ?? []).flatMap((line) => unitQuirkOf(line) ?? []);
  if (unitQuirks.length > 0) record.quirks = unitQuirks;
  for (const q of (blocks.get("weaponquirks") ?? []).flatMap((line) => weaponQuirkOf(line) ?? [])) {
    const here = placed.get(q.location.toLowerCase()) ?? [];
    // The slot's item only where its line names that weapon; else the first line of that name in the list.
    const wanted = q.weapon.toLowerCase();
    const at = here[q.slot]?.name === wanted ? here[q.slot]?.mount : undefined;
    const mount = at ?? here.find((line) => line.name === wanted && line.mount)?.mount;
    if (!mount) notes.push(noSuchWeaponNote(q));
    else {
      mount.quirks = [...new Set([...(mount.quirks ?? []), q.id])];
      if (!at) notes.push(`A weapon quirk (${q.id}) names ${q.weapon} in ${q.location} slot ${String(q.slot)}, but that slot does not hold it; it went to the first ${q.weapon} in ${q.location}. Check it.`);
    }
  }
  foldByTrooper(record);
  if (unitQuirks.length > 0 || record.mounts.some((m) => m.quirks)) notes.push("The file's design quirks are kept and written back, but the battle armor pages do not show them yet.");

  const unknown = [...new Set(record.mounts.filter((m) => m.equipmentId === null).map((m) => m.name))];
  if (unknown.length > 0) notes.push(`Not in our equipment table: ${unknown.join(", ")}.`);
  record.notes = { source: "Imported from a MegaMek battle armor file (.blk)." };
  return { ok: true, record, notes };
}

/** Where the troopers' lists differ in something else, an item written trooper by trooper that every one of them has is still every suit's. */
function foldByTrooper(record: BaRecord): void {
  const count = Math.max(0, Math.min(6, Math.floor(record.troopers)));
  const same = new Map<string, BaMount[]>();
  for (const m of record.mounts) {
    if (m.trooper === undefined || !BY_TROOPER.test(m.equipmentId ?? "")) continue;
    const key = JSON.stringify({ ...m, id: "", trooper: 0 });
    same.set(key, [...(same.get(key) ?? []), m]);
  }
  const gone = new Set<BaMount>();
  for (const mounts of same.values()) {
    const by = Array.from({ length: count }, (_, i) => mounts.filter((m) => m.trooper === i + 1));
    const every = Math.min(...by.map((list) => list.length));
    for (let n = 0; count > 0 && n < every; n += 1) {
      by.forEach((list, i) => {
        const mount = list[n];
        if (!mount) return;
        if (i === 0) delete mount.trooper;
        else gone.add(mount);
      });
    }
  }
  if (gone.size > 0) record.mounts = record.mounts.filter((m) => !gone.has(m));
}

// ---- Writing ------------------------------------------------------------------------------------------------------------------

/** A battle armor record as the text of a MegaMek .blk file, the name for it, and what of the unit the file does not hold. */
export function toBaBlk(record: BaRecord, catalog: Catalog): { fileName: string; text: string; warnings: string[] } {
  const warnings: string[] = [];
  const blocks: string[] = ["#Written by Salvage Rights"];
  const put = (tag: string, ...lines: (string | number)[]) => blocks.push([`<${tag}>`, ...lines.map(String), `</${tag}>`].join("\n"));
  const clan = record.techBase === "clan";

  put("BlockVersion", 1);
  put("UnitType", "BattleArmor");
  put("Name", record.name.chassis);
  put("Model", record.name.model);
  put("year", record.year ?? NO_YEAR);
  const level = MEGAMEK_LEVELS[record.rulesLevel ?? "standard"] ?? 2;
  const mixedWord = level >= 5 ? " Unofficial" : level === 4 ? " Experimental" : level === 3 ? " Advanced" : "";
  put("type", record.mixed ? `Mixed (${clan ? "Clan" : "IS"} Chassis)${mixedWord}` : clan ? `Clan Level ${String(Math.max(2, level))}` : `IS Level ${String(level)}`);

  const squad: string[] = [];
  const troopers = new Map<number, string[]>();
  const slotless: string[] = [];
  const weaponQuirks: WeaponQuirkLine[] = [];
  const unnamed = new Set<string>();
  const squadWord = clan ? "Point" : "Squad";
  const count = Math.min(6, Math.max(0, Math.floor(record.troopers)));
  const everyTrooper = Array.from({ length: count }, (_, i) => i + 1);
  for (const m of record.mounts) {
    if (m.location === "slotless") {
      slotless.push(m.name);
      continue;
    }
    const row = m.equipmentId === null ? undefined : catalog.byId(m.equipmentId);
    // The lists the item goes in: the squad's, one trooper's, or every trooper's in turn.
    const carriers: (number | undefined)[] = m.trooper !== undefined ? [m.trooper] : count > 0 && !m.squadSupport && BY_TROOPER.test(m.equipmentId ?? "") ? everyTrooper : [undefined];
    const lines: string[] = [];
    const place = own(PLACES, m.location);
    if (place === undefined && m.location !== "") warnings.push(`${m.name} is in "${m.location}", a place the file does not have, so it is written with no place.`);
    const where = place === undefined ? "" : `:${place}`;
    const size = m.size === undefined ? "" : `:SIZE:${decimal(m.size)}`;
    const marks = `${m.squadSupport ? ":SSWM" : ""}${m.apm ? ":APM" : ""}`;

    let name = m.name;
    if (row?.infantry) {
      name = weaponName(row);
      if (weaponRow(name, record.techBase, record.year, catalog)?.id !== row.id) warnings.push(`MegaMek writes ${row.name} the same for both tech bases, so it is read as the suit's own.`);
    } else if (row) {
      const known = nameFor(ITEMS, row.id);
      name = known ?? `${row.id.endsWith("-clan") ? "CL" : "IS"} ${row.name}`;
      if (known === undefined) warnings.push(`MegaMek has no name we know for: ${row.name}.`);
      else if (rowNamed(known, record.techBase, catalog)?.id !== row.id) warnings.push(`MegaMek writes ${row.name} the same for both tech bases, so it is read as the suit's own.`);
    } else unnamed.add(m.name);

    // An item we have no row for goes back under its own words; one with shots is ammunition.
    /** Adds the item's lines to its lists, with its weapon quirks at the item's own line (`at`, counted within `lines`). */
    const add = (at?: number) => {
      for (const trooper of carriers) {
        let list = squad;
        if (trooper !== undefined) {
          list = troopers.get(trooper) ?? [];
          troopers.set(trooper, list);
        }
        const quirkPlace = trooper === undefined ? squadWord : `Trooper ${String(trooper)}`;
        if (at !== undefined) for (const id of m.quirks ?? []) if (written(id, "weapon")) weaponQuirks.push({ id, location: quirkPlace, slot: list.length + at, weapon: name });
        list.push(...lines);
      }
    };
    if (!row && m.shots !== undefined) {
      lines.push(`${name}${marks}${m.pack ? ":DWP" : ""}${where}:Shots${String(m.shots)}#`);
      add();
      continue;
    }
    if (m.pack) lines.push(`${PACK}${where}`);
    const at = lines.length;
    // An item broken up among locations is listed once for each of its slots.
    if (m.spread) {
      for (const [location, slots] of Object.entries(m.spread)) {
        const there = own(PLACES, location);
        for (let i = 0; i < Math.min(20, Math.max(0, slots)); i += 1) lines.push(`${name}${marks}${there === undefined ? "" : `:${there}`}${size}`);
      }
    } else lines.push(`${name}${marks}${m.pack ? ":DWP" : where}${size}`);
    if (m.shots !== undefined) {
      const ammo = row ? nameFor(AMMO, row.id) : undefined;
      if (ammo === undefined) warnings.push(`We know no ammunition for ${m.name}, so its shots are not in the file.`);
      // A squad support weapon's ammunition carries the mark too.
      else lines.push(`${ammo}${m.squadSupport ? ":SSWM" : ""}${m.pack ? ":DWP" : where}:Shots${String(m.shots)}#`);
      if (m.munition !== undefined) warnings.push(`The munition chosen for ${m.name} is not written to the file.`);
    }
    add(at);
  }
  for (const m of record.mounts) if (m.munition !== undefined && m.shots === undefined) warnings.push(`The munition chosen for ${m.name} is not written to the file.`);

  for (const side of ["la", "ra"] as const) {
    const id = record.manipulators[side];
    if (record.manipulators[`${side}Adaptor`]) squad.push(`${ADAPTOR}:${PLACES[side] ?? ""}`);
    if (id === "none") continue;
    const name = own(MANIPULATOR_NAMES, id);
    if (name === undefined) warnings.push(`MegaMek has no name we know for the manipulator "${manipulatorOf(id)?.label ?? id}", so it is not in the file.`);
    else {
      const size = record.manipulators[`${side}Size`];
      squad.push(`${name}:${PLACES[side] ?? ""}${size === undefined ? "" : `:SIZE:${decimal(size)}`}`);
    }
  }
  const armorType = record.armor.type;
  const kept = /^armor code (-?\d+)$/.exec(armorType)?.[1];
  const armor = own(ARMOR, armorType);
  const armorBase = record.armor.techBase ?? record.techBase;
  if (armor && (armorTypeOf(armorType)?.slots ?? 0) > 0) {
    const plan: Record<string, number> = record.armor.slots ?? { body: armorTypeOf(armorType)?.slots ?? 0 };
    for (const [location, count] of Object.entries(plan)) {
      for (let i = 0; i < Math.min(20, Math.max(0, count)); i += 1) squad.push(`${armorBase === "clan" ? "Clan" : "IS"} ${armor.words}:${own(PLACES, location) ?? "Body"}`);
    }
  }

  const unitQuirks = (record.quirks ?? []).filter((q) => written(q.id, "unit"));
  if (unitQuirks.length > 0) put("quirks", ...unitQuirks.map(unitQuirkWords));
  if (weaponQuirks.length > 0) put("weaponQuirks", ...weaponQuirks.map(weaponQuirkWords));
  const motion = own(MOTION, record.motive.kind);
  put("motion_type", motion ?? record.motive.kind);
  put("cruiseMP", record.ground);
  if (armor === undefined && kept === undefined) warnings.push(`MegaMek has no code we know for the armor "${armorType}", so it is written as standard armor.`);
  put("armor_type", armor?.code ?? (kept === undefined ? 28 : Number(kept)));
  const tier = Math.min(3, Math.max(0, level - 2));
  put("armor_tech", (armorBase === "clan" ? [2, 6, 8, 10] : [level <= 1 ? 0 : 1, 5, 7, 9])[tier] ?? 1);
  put(`${squadWord} Equipment`, ...squad);
  for (let i = 1; i <= Math.max(count, ...troopers.keys()); i += 1) put(`Trooper ${String(i)} Equipment`, ...(troopers.get(i) ?? []));
  const motive = own(MOTIVE_ITEMS, record.motive.kind);
  if (motive !== undefined) slotless.unshift(motive);
  if (slotless.length > 0) put("slotless_equipment", ...slotless);
  put("chassis", record.body === "quad" ? "quad" : "biped");
  if (record.turret) put("turret", `${record.turret.kind}:${String(record.turret.slots)}`);
  if (record.exoskeleton) put("exoskeleton", "true");
  if (record.clanExoWithoutHarJel) put("clan_exo_without_harjel", "true");
  put("jumpingMP", record.motive.mp);
  put("armor", record.armor.points);
  put("Trooper Count", record.troopers);
  const classKept = /^weight class code (-?\d+)$/.exec(record.weightClass)?.[1];
  const weight = CLASSES.indexOf(record.weightClass);
  if (weight < 0 && classKept === undefined) warnings.push(`MegaMek has no code for the weight class "${record.weightClass}", so it is written as medium.`);
  put("weightclass", weight >= 0 ? weight : classKept === undefined ? 2 : Number(classKept));

  const text = `${blocks.join("\n\n")}\n`;
  if (unnamed.size > 0) warnings.push(`We have no row for these, so they are written under the words we hold: ${[...unnamed].join(", ")}. Check them in MegaMek.`);
  if (record.year === null) warnings.push(`The unit has no year, so the file says ${String(NO_YEAR)}.`);
  if (record.swarmAllDirectFire) warnings.push("MegaMek's file cannot say that the Swarm bonus counts every direct-fire weapon, so MegaMek counts only those in the arms.");
  warnings.push(...quirkWarnings(record.quirks ?? [], record.mounts.flatMap((m) => m.quirks ?? [])));
  const fileName = `${[record.name.chassis, record.name.model].filter(Boolean).join(" ").replace(/[\\/:*?"<>|]/g, "_") || "unit"}.blk`;
  return { fileName, text, warnings: [...new Set(warnings)] };
}
