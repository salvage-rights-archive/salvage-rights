// Reading and writing the conventional infantry file (.blk) of MegaMek and MegaMekLab (the unit type Infantry). `toInfantryBlk` writes what
// `fromInfantryBlk` reads; the corpus test (../megamek/corpus-infantry.test.ts) checks that a file read, written and read again is the same. The tags,
// codes and names are those of MegaMek's loaders and its own files, read on 2026-12-08. What the record has no field for is kept in `record.megamek`
// and written back. Nothing here throws whatever it is given.
import type { RulesLevel } from "../../data/chassis";
import { BEASTS, FIELD_ARTILLERY_ID, armorKitOf, beastOf } from "../../data/infantry-tables";
import { listedUnits, rulesetOf } from "../../data/rulesets";
import { bvEntryOf } from "../bv";
import type { Catalog, EquipmentRow } from "../catalog";
import { levelAtLeast } from "../levels";
import type { TechBase } from "../mech";
import { readBlocks } from "../megamek/blocks";
import { MEGAMEK_LEVELS, NO_YEAR, commonWarnings } from "../megamek/export-notes";
import { megamekName, megamekRow, spellings } from "../megamek/names";
import { own } from "../walk";
import { newInfantryRecord, sneakSystemsOf } from "./platoon";
import type { InfantryFileData, InfantryRecord, InfantryTechBase } from "./platoon";

export type InfantryImport = { ok: true; record: InfantryRecord; notes: string[] } | { ok: false; message: string };

const UNIT_TYPE = /^infantry$/i;

/** True for a .blk file that holds a conventional infantry platoon. */
export const isInfantryBlk = (text: string): boolean => UNIT_TYPE.test(readBlocks(text).get("unittype")?.[0] ?? "");

// ---------------------------------------------------------------------------------------------------------------
// MegaMek's words
// ---------------------------------------------------------------------------------------------------------------

/** Names MegaMek writes for infantry weapons that the shared name tables do not reach: its name, then our rows (one a tech base). The first name of
 * a row is the one written. */
const WEAPON_NAMES: [name: string, ...ids: string[]][] = [
  ["Blade (Dagger/Knife/Bayonet)", "inf-blade-knife-dagger-bayonet-is", "inf-blade-knife-dagger-bayonet-clan"],
  ["Laser Rifle (Mauser 960)", "inf-laser-rifle-mauser-960-assault-sys-is"],
  ["Laser Rifle (Mauser IIC IAS)", "inf-laser-rifle-mauser-iic-clan"],
  ["Laser Rifle (ER [Sunbeam Starfire])", "inf-laser-rifle-er-starfire-is"],
  ["Pulse Laser Rifle (Inner Sphere)", "inf-pulse-laser-rifle-is-is"],
  ["Sniper Rifle (Minolta 9000 Advanced Sniper System)", "inf-rifle-minolta-9000-adv-sniper-sys-is"],
  ["AA Weapon (Mk. 1, Light)", "inf-aa-weapon-mk-1-light-aa-is", "inf-aa-weapon-mk-1-light-aa-clan"],
  ["AA Weapon (Mk. 2, Man-Portable)", "inf-aa-weapon-mk-2-man-portable-aa-is", "inf-aa-weapon-mk-2-man-portable-aa-clan"],
  ["Plasma Rifle (Man-Portable)", "inf-plasma-rifle-man-portable-is"],
  ["Particle Cannon (Support)", "inf-particle-cannon-support-is", "inf-particle-cannon-support-clan"],
  ["InfantryAutoGL", "inf-grenade-launcher-automatic-is", "inf-grenade-launcher-automatic-clan"],
  ["InfantryStandardSRM", "inf-srm-launcher-standard-two-shot-is", "inf-srm-launcher-standard-two-shot-clan"],
  ["Crossbow (Basic/Heavy)", "inf-crossbow-basic-is", "inf-crossbow-basic-clan"],
  ["Crossbow (Heavy)(Unofficial)", "inf-crossbow-heavy-is", "inf-crossbow-heavy-clan"],
  ["Blade (Axe/Hatchet/Tomahawk)", "inf-blade-axe-is", "inf-blade-axe-clan"],
  ["Blade (Hatchet/Tomahawk) (Unofficial)", "inf-blade-hatchet-tomahawk-is", "inf-blade-hatchet-tomahawk-clan"],
  ["Blade (Dao/Katana/No-Dachi/Sword/Wakizashi)", "inf-blade-dao-is", "inf-blade-dao-clan"],
  ["Katana (Unofficial)", "inf-blade-katana-scimitar-is", "inf-blade-katana-scimitar-clan"],
  ["Blade (Vibro-sword) [Clan]", "inf-blade-vibro-sword-clan-clan"],
  ["Staff (Nunchaku/Pole Arm)", "inf-nunchaku-is", "inf-nunchaku-clan"],
  ["Staff (Pole Arm) (Unofficial)", "inf-staff-pole-arm-is", "inf-staff-pole-arm-clan"],
  ["Staff (Unofficial)", "inf-staff-is", "inf-staff-clan"],
  ["Gauss Pistol (Mandrake Hold-Out)", "inf-gauss-pistol-hold-out-mandrake-is"],
  ["Pistol (TK Enforcer Semi-Auto)", "inf-pistol-tk-enforcer-semi-automatic-is"],
  ["Auto-Pistol (M&G)", "inf-auto-pistol-m-g-is", "inf-auto-pistol-m-g-clan"],
  ["Laser Pistol (Blazer)", "inf-laser-pistol-blazer-is", "inf-laser-pistol-blazer-clan"],
  ["Pulse Laser Pistol [Clan]", "inf-pulse-laser-pistol-clan-clan"],
  ["Pulse Laser Rifle [Clan]", "inf-pulse-laser-rifle-clan-clan"],
  ["SMG (KA-23 Submachine Gun)", "inf-smg-ka-23-subgun-is"],
  ["InfantryGrenade", "inf-grenade-is", "inf-grenade-clan"],
  ["InfantryMiniGrenade", "inf-grenade-mini-is", "inf-grenade-mini-clan"],
  ["Pulse Laser (Dragonsbane Disposable)", "inf-pulse-laser-dragonsbane-disp-is"],
  // Forms of the above that carry incendiary ammunition, and the withdrawn Inferno SRM launchers: one row of ours, the file's name kept.
  ["InfantryAutoGLInferno", "inf-grenade-launcher-automatic-is", "inf-grenade-launcher-automatic-clan"],
  ["InfantryHeavyGrenadeLauncherInferno", "inf-grenade-launcher-heavy-is"],
  ["InfantryMiniGrenadeInferno", "inf-grenade-mini-is", "inf-grenade-mini-clan"],
  ["InfantryStandardSRMInferno", "inf-srm-launcher-standard-two-shot-is", "inf-srm-launcher-standard-two-shot-clan"],
  ["InfantryHeavySRMInferno", "inf-srm-launcher-heavy-is", "inf-srm-launcher-heavy-clan"],
  ["InfantrySRMLightInferno", "inf-srm-launcher-light-is", "inf-srm-launcher-light-clan"],
  ["InfantryGrenadeInferno", "inf-grenade-is", "inf-grenade-clan"],
  ["InfantryGrenadeLauncherInferno", "inf-grenade-launcher-is", "inf-grenade-launcher-clan"],
  ["InfantryHeavyAutoGrenadeLauncherInferno", "inf-grenade-launcher-heavy-auto-clan"],
  ["InfantryFederatedBarrettM42BInferno", "inf-rifle-federated-barrett-m42b-is"],
  ["InfantryFederatedBarrettM61AInferno", "inf-laser-rifle-federated-barrett-m61a-is"],
  ["Laser Rifle (Mauser IIC IAS) (Inferno Grenades)", "inf-laser-rifle-mauser-iic-clan"],
];
const TAG = "InfantryTAG";
const ANTI_MECH_GEAR = "AntiMekGear";

/** MegaMek's armor kits: our kit, MegaMek's name, whether MegaMek counts it encumbering and a space suit, and an older name its files may use. */
const KITS: [id: string, name: string, flags: "" | "e" | "s" | "es", older?: string][] = [
  ["ablative-standard", "Ablative, Standard", "e"],
  ["ablative-concealed", "Ablative, Concealed", ""],
  ["ablative-flak-standard", "Ablative/Flak, Standard", ""],
  ["ablative-flak-concealed", "Ablative/Flak, Concealed", ""],
  ["ballistic-plate-standard", "Ballistic Plate, Standard", "e"],
  ["ballistic-plate-concealed", "Ballistic Plate, Concealed", ""],
  ["clothing-fatigues", "Clothing, Fatigues/Civilian/Non-Armored", ""],
  ["clothing-leather", "Clothing, Leather/Synthetic Hide", "", "ClothingLeather"],
  ["clothing-light", "Clothing, Light (e.g. Summer Wear/None)", "", "ClothingLightNone"],
  ["engineering-suit", "Engineering Suit", "es"],
  ["environment-light", "Environment Suit, Light", "es"],
  ["environment-hostile", "Environment Suit, Hostile", "es"],
  ["environment-marine", "Environment Suit, Marine", "s"],
  ["flak-standard", "Flak, Standard", ""],
  ["flak-concealed", "Flak, Concealed", ""],
  ["heatsuit", "Heat Suit", ""],
  ["mechwarrior-combat-suit", "MechWarrior Combat Suit", ""],
  ["mechwarrior-cooling-suit", "MechWarrior Cooling Suit", ""],
  ["mechwarrior-cooling-vest", "MechWarrior Cooling Vest (Only)", "", "MechWarriorCoolingVest"],
  ["myomer-suit", "Myomer, Suit", "e", "MyomerSuit"],
  ["myomer-vest", "Myomer, Vest", "", "MyomerVest"],
  ["parka", "Parka", ""],
  ["neo-chainmail", "Neo-Chainmail", ""],
  ["snowsuit", "Snowsuit", "e"],
  ["spacesuit", "Spacesuit", "es"],
  ["spacesuit-combat", "Spacesuit, Combat", "es"],
  ["kit-capellan", "Capellan Confederation Armor Kit (3050)", "", "LiaoKit"],
  ["kit-clan", "Clan Armor Kit (All)", "", "ClanKit"],
  ["kit-comstar", "ComStar Infantry Kit", ""],
  ["kit-draconis", "Draconis Combine Infantry Kit", ""],
  ["kit-federated-suns", "Federated Suns Infantry Kit", ""],
  ["kit-federated-commonwealth", "Fed Suns/Fed Commonwealth Infantry Kit (3030-3066)", "", "Fed Suns/Fed Commonweath Infantry Kit (3030-3066)"],
  ["kit-federated-suns-3067", "Fed Suns Infantry Kit (3067+)", "e"],
  ["kit-rasalhague", "Free Rasalhague Republic Infantry Kit", ""],
  ["kit-free-worlds", "Free Worlds League Infantry Kit", ""],
  ["kit-free-worlds-3035", "Free Worlds League Infantry Kit (3035+)", "e"],
  ["kit-lyran-commonwealth", "Lyran Commonwealth Infantry Kit", ""],
  ["kit-lyran-3060", "Lyran Alliance/Lyran Commonwealth (3060+) Infantry Kit", ""],
  ["kit-canopus", "Magistracy of Canopus Infantry Kit", ""],
  ["kit-marian", "Marian Hegemony Infantry Kit", ""],
  ["kit-sldf", "SLDF Infantry Kit", ""],
  ["kit-taurian", "Taurian Concordat/Calderon Infantry Kit", ""],
  ["kit-word-of-blake", "Word of Blake Infantry Kit", "", "WoBKit"],
  ["kit-generic", "Generic Infantry Kit", "", "GenericKit"],
  ["sneak-dest", "DEST Infiltration Suit", "", "DESTSuit"],
];
/** MegaMek's kits we have no row for. */
const KITS_NOT_HELD = ["MekWarrior Kit (Basic)", "MekWarrior Kit (Advanced)", "MekWarrior Kit (Clan)", "Aerospace Fighter Pilot Kit", "Tanker's Smock", "Vintage Bulletproof Vest", "Vintage Bomb Suit"];
const SNEAK_WORDS: Record<string, string> = { camo: "Camo", ir: "IR", ecm: "ECM" };
const ENGINEER_TOOLS = ["Vibro-Shovel", "Demolition Charge", "Infantry Bridge Kit", "Fire Extinguisher", "Light Minesweeper"];
const FLAG_TAGS = ["armordivisor", "encumberingarmor", "spacesuit", "dest", "sneakcamo", "sneakir", "sneakecm"];

/** The bits of <specialization>. */
const ENGINEERS = 63;
const BIT = { marines: 64, mountain: 128, paramedics: 256, paratroops: 512, tag: 1024, xct: 2048, scuba: 4096 } as const;
const PLAIN_SPECS: [id: "marines" | "mountain" | "paratroops", bit: number][] = [["marines", BIT.marines], ["mountain", BIT.mountain], ["paratroops", BIT.paratroops]];

/** <motion_type> words, in lower case: our motive, and the SCUBA specialty the words stand for. A submersible mechanized platoon's file says only
 * "Submarine", not what it rides on land, so its motive stays "submarine", which the rules check reports. */
const MOTIONS: Record<string, [motive: string, scuba?: string]> = {
  leg: ["foot"],
  foot: ["foot"],
  motorized: ["motorized"],
  jump: ["jump"],
  hover: ["hover"],
  tracked: ["tracked"],
  wheeled: ["wheeled"],
  microlite: ["microlite"],
  microcopter: ["microcopter"],
  "micro-copter": ["microcopter"],
  vtol: ["microcopter"],
  scuba: ["foot", "scuba-standard"],
  umu: ["foot", "scuba-standard"],
  "motorized scuba": ["motorized", "scuba-motorized"],
  submarine: ["submarine", "scuba-mechanized"],
};
const MOTION_WORDS: Record<string, string> = { foot: "Leg", motorized: "Motorized", jump: "Jump", hover: "Hover", tracked: "Tracked", wheeled: "Wheeled", microlite: "Microlite", microcopter: "Microcopter", submarine: "Submarine" };

/** Blocks kept whole, with what to tell the player of each (nothing for what changes no figure of ours). */
const KEPT_BLOCKS: [tag: string, what?: string][] = [
  ["originalBuildYear"],
  ["availability"],
  ["quirks", "design quirks"],
  ["weaponQuirks", "weapon quirks"],
  ["disposableWeapon", "a disposable weapon"],
  ["srmMunition", "an Inferno SRM declaration"],
  ["armor_name", "a custom armor name"],
  ["augmentation", "augmentations"],
  ["prostheticEnhancement", "prosthetic limbs"],
  ["prostheticEnhancementCount"],
  ["prostheticEnhancement1", "prosthetic limbs"],
  ["prostheticEnhancement1Count"],
  ["prostheticEnhancement2", "prosthetic limbs"],
  ["prostheticEnhancement2Count"],
  ["extraneousPair1", "extra limbs"],
  ["extraneousPair2", "extra limbs"],
];

const LEVELS: Record<number, RulesLevel> = { 1: "introductory", 2: "standard", 3: "advanced", 4: "experimental", 5: "unlimited" };
const levelOf = (typeWord: string): RulesLevel => {
  const digit = /level\s*(\d)/i.exec(typeWord)?.[1];
  if (digit) return LEVELS[Number(digit)] ?? "standard";
  return /unofficial/i.test(typeWord) ? "unlimited" : /experimental/i.test(typeWord) ? "experimental" : /advanced/i.test(typeWord) ? "advanced" : "standard";
};
/** The level a platoon wearing `armor` is read at: the file's, raised to the lowest of the edition's that takes an armor kit (Advanced, TO:AUE p. 129;
 * MegaMek's files say Level 2). An edition that lists its platoons asks nothing of a kit. */
function wornLevel(level: RulesLevel, armor: string | null, editionId: string): RulesLevel {
  const ruleset = rulesetOf(editionId);
  if (armor === null || armorKitOf(armor) === undefined || listedUnits(ruleset) || levelAtLeast(level, "advanced")) return level;
  return ruleset.levels.find((l) => levelAtLeast(l, "advanced")) ?? level;
}
const techOf = (typeWord: string): InfantryTechBase => (/^clan|clan chassis/i.test(typeWord) ? "clan" : "inner-sphere");
const otherTech = (t: InfantryTechBase): InfantryTechBase => (t === "clan" ? "inner-sphere" : "clan");
const same = (a: string, b: string): boolean => a.toLowerCase() === b.toLowerCase();

/** The infantry weapon a name stands for: the platoon's tech base first, then the other (MegaMek's files cross them). */
export function weaponRow(name: string, tech: InfantryTechBase, year: number | null, catalog: Catalog): EquipmentRow | undefined {
  const kept = WEAPON_NAMES.find(([n]) => same(n, name));
  if (kept) {
    const rows = kept.slice(1).flatMap((id) => catalog.byId(id) ?? []);
    return rows.find((r) => r.techBase === tech) ?? rows[0];
  }
  for (const t of [tech, otherTech(tech)]) {
    const row = megamekRow(name, t, catalog, year);
    if (row?.infantry) return row;
  }
  return undefined;
}
export const weaponName = (row: EquipmentRow): string => WEAPON_NAMES.find(([name, ...ids]) => !/inferno/i.test(name) && ids.includes(row.id))?.[0] ?? megamekName(row);

/** The vehicle weapon or ammunition a field gun line names: the line's own tech prefix, else the platoon's tech base and then the other. */
function gunRow(line: string, tech: InfantryTechBase, year: number | null, catalog: Catalog): EquipmentRow | undefined {
  const name = (line.split(":")[0] ?? "").trim();
  const prefix = spellings(name).tech;
  const order: TechBase[] = prefix ? [prefix] : [tech, otherTech(tech)];
  for (const t of order) {
    const row = megamekRow(name, t, catalog, year);
    // Conventional artillery is every tech base's (IO:AE p. 31): a Clan platoon whose file says ISSniper or ISThumper has the Clan row.
    const clan = row && tech === "clan" && /^(sniper|thumper)-artillery-is$/.test(row.id) ? catalog.byId(row.id.replace(/-is$/, "-clan")) : undefined;
    if (row && !row.infantry) return clan ?? row;
  }
  return undefined;
}

/** The armor a kit line names: our kit id, and a sneak suit's systems. */
function kitOf(line: string): { armor: string; systems?: string[] } | undefined {
  const sneak = /^(?:Sneak Suit \(|ISSneakSuit)([A-Za-z/]+?)\)?$/i.exec(line);
  if (sneak) {
    const words = (sneak[1] ?? "").toLowerCase();
    const systems = ["camo", "ir", "ecm"].filter((s) => words.includes(s));
    if (systems.length > 0) return { armor: `sneak-${String(systems.length)}`, systems };
  }
  const found = KITS.find(([, name, , older]) => same(name, line) || (older !== undefined && same(older, line)));
  return found ? { armor: found[0] } : undefined;
}

/** The flags MegaMek writes beside a kit. */
function usualFlags(armor: string | null, systems: string[] | undefined): Record<string, string> {
  const flags: Record<string, string> = {};
  if (armor === null) return flags;
  const words = KITS.find(([id]) => id === armor)?.[2] ?? "";
  if (words.includes("e")) flags["encumberingarmor"] = "true";
  if (words.includes("s")) flags["spacesuit"] = "true";
  if (armor === "sneak-dest") flags["dest"] = "true";
  for (const system of sneakSystemsOf(armorKitOf(armor), systems)) flags[`sneak${system}`] = "true";
  return flags;
}
const flagWords = (flags: Record<string, string>): string => FLAG_TAGS.map((t) => flags[t] ?? "").join("|");

// ---------------------------------------------------------------------------------------------------------------
// Reading
// ---------------------------------------------------------------------------------------------------------------

/** Turns the text of a .blk infantry file into a record, unsaved, with notes for the player. */
export function fromInfantryBlk(text: string, catalog: Catalog, editionId: string, now: string, newId: () => string): InfantryImport {
  try {
    return convert(text, catalog, editionId, now, newId);
  } catch {
    return { ok: false, message: "We could not read that file as an infantry (.blk) file." };
  }
}

function convert(text: string, catalog: Catalog, editionId: string, now: string, newId: () => string): InfantryImport {
  const blocks = readBlocks(text);
  const one = (tag: string) => blocks.get(tag.toLowerCase())?.[0];
  const count = (tag: string): number | undefined => {
    const n = Number(one(tag));
    return one(tag) !== undefined && Number.isInteger(n) && n >= 0 ? n : undefined;
  };
  const unitType = one("UnitType") ?? "";
  if (!UNIT_TYPE.test(unitType)) return { ok: false, message: unitType ? `This file holds a ${unitType} unit, not conventional infantry.` : "That file names no unit type, so it is not a unit file we can read." };
  const perSquad = count("squad_size");
  const squads = count("squadn");
  if (perSquad === undefined || squads === undefined) return { ok: false, message: "The file does not say how many squads the platoon has, or how big they are." };

  const notes: string[] = [];
  const kept: InfantryFileData = {};
  const typeWord = one("type") ?? "";
  const techBase = techOf(typeWord);
  if (/mixed/i.test(typeWord)) {
    kept.type = typeWord;
    notes.push("The file is a mixed technology unit. A platoon here has one tech base, so its chassis tech base is used.");
  }
  const listedYear = Number(one("year"));
  const year = one("year") !== undefined && Number.isFinite(listedYear) ? listedYear : null;

  // Movement
  const motionWords = one("motion_type") ?? "";
  let motive: string;
  let beast: string | null = null;
  let scuba: string | undefined;
  if (/^beast:/i.test(motionWords)) {
    motive = "beast";
    const creature = motionWords.slice(6).trim();
    beast = BEASTS.find((b) => same(b.name, creature))?.id ?? null;
    if (beast === null) {
      kept.motion = motionWords;
      notes.push(`We do not have the creature "${creature}". It is kept and written back; choose a creature for the rules and figures.`);
    }
  } else {
    const found = own(MOTIONS, motionWords.toLowerCase());
    if (found) [motive, scuba] = found;
    else {
      motive = motionWords.toLowerCase() || "foot";
      if (motionWords) kept.motion = motionWords;
      notes.push(motionWords ? `We do not know the movement type "${motionWords}". Choose the platoon type.` : "The file gives no movement type, so the platoon is read as foot infantry.");
    }
    if (motive === "submarine") notes.push("This is a mechanized SCUBA platoon. The file does not say what it rides on land, so choose hover, tracked or wheeled.");
  }

  // Weapons
  const unknown: string[] = [];
  const names: NonNullable<InfantryFileData["weapons"]> = {};
  const weapon = (which: "primary" | "secondary", name: string): string | null => {
    const row = weaponRow(name, techBase, year, catalog);
    if (!row) {
      unknown.push(name);
      names[which] = name;
      return null;
    }
    if (name !== weaponName(row)) names[which] = name;
    if (/inferno|incendiary/i.test(name)) notes.push(`${name} carries incendiary ammunition. The damage shown is the standard round's; the file's name is kept.`);
    return row.id;
  };
  const primaryName = one("Primary");
  const primary = primaryName === undefined ? null : weapon("primary", primaryName);
  if (primaryName === undefined) notes.push("The file names no primary weapon.");
  const secondaryName = one("Secondary");
  const secondn = count("secondn") ?? 0;
  const isTag = secondaryName !== undefined && same(secondaryName, TAG) && secondn > 0;
  const secondary = secondaryName === undefined || isTag ? { weapon: null, perSquad: 0 } : { weapon: weapon("secondary", secondaryName), perSquad: secondn };
  if (names.primary !== undefined || names.secondary !== undefined) kept.weapons = names;

  // Specialties
  const bits = count("specialization") ?? 0;
  const specializations: string[] = [];
  let unheld = 0;
  if (bits & ENGINEERS) {
    specializations.push("combat-engineers");
    kept.engineerBits = bits & ENGINEERS;
  }
  for (const [id, bit] of PLAIN_SPECS) if (bits & bit) specializations.push(id);
  if (scuba !== undefined) specializations.push(scuba);
  else if (bits & BIT.scuba) unheld |= BIT.scuba;
  if (bits & BIT.paramedics) {
    unheld |= BIT.paramedics;
    notes.push("The platoon has paramedics, but the file does not say how many. Set the number in each squad.");
  }
  if (bits & BIT.xct) {
    unheld |= BIT.xct;
    notes.push("The platoon is XCT (condition-trained), but the file does not name the environment. Choose it.");
  }
  if (bits & BIT.tag && !isTag) unheld |= BIT.tag;
  if (unheld) kept.bits = unheld;

  // Troopers' equipment
  let armor: string | null = null;
  let sneakSystems: string[] | undefined;
  let otherKit: string | undefined;
  let antiMech = false;
  const equipment: string[] = [];
  const legacyKit = one("armorKit");
  for (const line of [...(blocks.get("troopers equipment") ?? []), ...(legacyKit === undefined ? [] : [legacyKit])]) {
    if (same(line, ANTI_MECH_GEAR)) {
      antiMech = true;
      continue;
    }
    const kit = kitOf(line);
    if (kit && armor === null) {
      armor = kit.armor;
      sneakSystems = kit.systems;
    } else if (KITS_NOT_HELD.some((k) => same(k, line)) && otherKit === undefined) {
      otherKit = line;
      notes.push(`We have no armor kit "${line}". It is kept and written back, but its protection and cost are not counted.`);
    } else if (!(kit && kit.armor === armor)) {
      equipment.push(line);
      if (!ENGINEER_TOOLS.some((t) => same(t, line))) notes.push(`We have no item for "${line}". It is kept and written back.`);
    }
  }
  const antiMechSkill = count("antimek");
  if (antiMechSkill !== undefined && antiMechSkill !== 8) antiMech = true;
  if (equipment.length > 0) kept.equipment = equipment;

  const flags: Record<string, string> = {};
  for (const tag of FLAG_TAGS) {
    const value = one(tag);
    if (value !== undefined) flags[tag] = value;
  }
  if (otherKit !== undefined || flagWords(flags) !== flagWords(usualFlags(armor, sneakSystems))) {
    kept.armor = { kit: armor, ...(otherKit === undefined ? {} : { line: otherKit }), flags };
    if (armor === null && otherKit === undefined) notes.push("The file describes armor with no armor kit. It is kept and written back, but no kit is chosen here.");
  }

  // Field guns and artillery
  const lines = blocks.get("field guns equipment") ?? [];
  const guns = new Map<string, number>();
  let artillery: string | null = null;
  let pieces = 0;
  for (const line of lines) {
    const row = gunRow(line, techBase, year, catalog);
    if (!row) {
      if (!/ammo/i.test(line)) unknown.push(line);
    } else if (row.kind !== "ammunition") {
      if (FIELD_ARTILLERY_ID.test(row.id) && (artillery === null || artillery === row.id)) {
        artillery = row.id;
        pieces += 1;
      } else guns.set(row.id, (guns.get(row.id) ?? 0) + 1);
    }
  }
  const [gun, ...moreGuns] = [...guns];
  const fieldGun = gun ? { weapon: gun[0], count: gun[1] } : { weapon: null, count: 0 };
  if (lines.length > 0) kept.guns = { gun: fieldGun.weapon, count: fieldGun.count, artillery, lines };
  if (pieces > 1) notes.push(`The platoon has ${String(pieces)} artillery pieces. We count one in the figures; all are written back.`);
  if (moreGuns.length > 0) notes.push("The platoon has field guns of more than one kind. We count the first kind in the figures; all are written back.");

  const heldBlocks: Record<string, string[]> = {};
  const told = new Set<string>();
  for (const [tag, what] of KEPT_BLOCKS) {
    const value = blocks.get(tag.toLowerCase());
    if (value === undefined || value.length === 0) continue;
    heldBlocks[tag] = value;
    if (what) told.add(what);
  }
  if (Object.keys(heldBlocks).length > 0) kept.blocks = heldBlocks;
  if (told.size > 0) notes.push(`The file also has ${[...told].join(", ")}. They are kept and written back, but not shown or counted here.`);
  if (unknown.length > 0) notes.push(`Not in our equipment table: ${[...new Set(unknown)].join(", ")}. The names are kept and written back.`);

  const fileLevel = levelOf(typeWord);
  const rulesLevel = wornLevel(fileLevel, armor, editionId);
  if (rulesLevel !== fileLevel) {
    kept.type = typeWord;
    notes.push("Infantry armor kits are an Advanced option, so the rules level is set to Advanced.");
  }

  const record: InfantryRecord = {
    ...newInfantryRecord({ editionId, techBase }, newId()),
    name: { chassis: one("Name") ?? "", model: one("Model") ?? "" },
    rulesLevel,
    year,
    motive,
    squads,
    perSquad,
    primary,
    secondary,
    armor,
    ...(sneakSystems === undefined ? {} : { sneakSystems }),
    antiMech,
    specializations,
    tagTroops: isTag ? secondn : 0,
    beast,
    fieldGun,
    fieldArtillery: artillery,
    notes: "Imported from a MegaMek infantry file (.blk).",
    ...(Object.keys(kept).length > 0 ? { megamek: kept } : {}),
  };
  void now;
  return { ok: true, record, notes };
}

// ---------------------------------------------------------------------------------------------------------------
// Writing
// ---------------------------------------------------------------------------------------------------------------

/** A platoon record as the text of a MegaMek .blk file, the name for it, and what of the unit the file does not hold. */
export function toInfantryBlk(record: InfantryRecord, catalog: Catalog): { fileName: string; text: string; warnings: string[] } {
  const warnings: string[] = [];
  const kept = record.megamek ?? {};
  const blocks: string[] = ["#Written by Salvage Rights"];
  const put = (tag: string, ...lines: (string | number)[]) => blocks.push([`<${tag}>`, ...lines.map(String), `</${tag}>`].join("\n"));
  const held = (tag: string) => {
    const lines = kept.blocks?.[tag];
    if (lines) put(tag, ...lines);
  };
  const used: { equipmentId: string | null; name: string }[] = [];

  put("BlockVersion", 1);
  put("UnitType", "Infantry");
  put("Name", record.name.chassis);
  put("Model", record.name.model);
  put("year", record.year ?? NO_YEAR);
  held("originalBuildYear");
  const level = record.rulesLevel ?? "standard";
  const number = MEGAMEK_LEVELS[level] ?? 2;
  // The file's own words (a mixed unit's, or a level raised for the armor kit) while they still read as the record stands.
  const asTyped = kept.type !== undefined && techOf(kept.type) === record.techBase && wornLevel(levelOf(kept.type), record.armor, record.editionId) === level ? kept.type : undefined;
  put("type", asTyped ?? (record.techBase === "clan" ? `Clan Level ${String(Math.max(2, number))}` : `IS Level ${String(number)}`));
  held("availability");
  held("quirks");
  held("weaponQuirks");

  // Movement
  const specs = record.specializations;
  const creature = record.motive === "beast" && record.beast !== null ? beastOf(record.beast) : undefined;
  let motion: string;
  if (record.motive === "beast") {
    motion = creature ? `Beast:${creature.name}` : (kept.motion ?? "Leg");
    if (!creature && kept.motion === undefined) warnings.push("No creature is chosen for the beast-mounted platoon, so it is written as foot infantry.");
  } else if (record.motive === "foot" && specs.includes("scuba-standard")) motion = "SCUBA";
  else if (record.motive === "motorized" && specs.includes("scuba-motorized")) motion = "Motorized SCUBA";
  else if (specs.includes("scuba-mechanized")) {
    motion = "Submarine";
    if (record.motive !== "submarine") warnings.push("The file says only that the mechanized SCUBA platoon is submersible, not what it rides on land.");
  } else {
    motion = own(MOTION_WORDS, record.motive) ?? kept.motion ?? record.motive;
    if (specs.some((s) => s === "scuba-standard" || s === "scuba-motorized")) warnings.push("The SCUBA specialty does not fit the platoon type, so the file does not hold it as read.");
  }
  put("motion_type", motion);

  // Troopers' equipment
  const equipment: string[] = [];
  if (record.antiMech) equipment.push(ANTI_MECH_GEAR);
  const systems = record.armor === null ? [] : sneakSystemsOf(armorKitOf(record.armor), record.sneakSystems);
  if (record.armor === null) {
    if (kept.armor?.line !== undefined) equipment.push(kept.armor.line);
  } else {
    const name = systems.length > 0 ? `Sneak Suit (${systems.map((s) => SNEAK_WORDS[s] ?? s).join("/")})` : KITS.find(([id]) => id === record.armor)?.[1];
    if (name === undefined) warnings.push(`MegaMek has no armor kit we know for "${record.armor}", so it is not in the file.`);
    else equipment.push(name);
  }
  const engineers = specs.includes("combat-engineers");
  const droppedEngineers = kept.engineerBits !== undefined && !engineers;
  equipment.push(...(kept.equipment ?? []).filter((line) => !(droppedEngineers && ENGINEER_TOOLS.some((t) => same(t, line)))));
  put("Troopers Equipment", ...equipment);

  // Field guns and artillery
  const gunId = record.fieldGun.weapon;
  const gunCount = gunId === null ? 0 : record.fieldGun.count;
  const asRead = kept.guns && kept.guns.gun === gunId && kept.guns.count === record.fieldGun.count && kept.guns.artillery === record.fieldArtillery ? kept.guns.lines : undefined;
  const gunLines: string[] = [];
  const ammoLines: string[] = [];
  for (const [id, n] of [[gunId, gunCount], [record.fieldArtillery, record.fieldArtillery === null ? 0 : 1]] as const) {
    if (id === null || n === 0) continue;
    const row = catalog.byId(id);
    used.push({ equipmentId: id, name: row?.name ?? id });
    if (asRead) continue;
    if (!row) {
      warnings.push(`The field gun "${id}" is not in our table, so it is not in the file.`);
      continue;
    }
    const ammo = catalog.byId(bvEntryOf(row.id)?.options.ammo?.[0] ?? `ammo-${row.id}`);
    for (let i = 0; i < n; i += 1) gunLines.push(megamekName(row));
    if (ammo) for (let i = 0; i < n; i += 1) ammoLines.push(megamekName(ammo));
    else warnings.push(`We have no ammunition for ${row.name}, so none is in the file.`);
  }
  put("Field Guns Equipment", ...(asRead ?? [...gunLines, ...ammoLines]));

  put("squad_size", record.perSquad);
  put("squadn", record.squads);

  // Weapons: the file's own word while it still stands for the record's row.
  const wordFor = (id: string | null, word: string | undefined): string | undefined => {
    if (id === null) return word !== undefined && !weaponRow(word, record.techBase, record.year, catalog) ? word : undefined;
    const row = catalog.byId(id);
    used.push({ equipmentId: id, name: row?.name ?? id });
    if (word !== undefined && weaponRow(word, record.techBase, record.year, catalog)?.id === id) return word;
    if (!row) {
      warnings.push(`The weapon "${id}" is not in our table, so it is not in the file.`);
      return undefined;
    }
    return weaponName(row);
  };
  const primary = wordFor(record.primary, kept.weapons?.primary);
  let secondary = wordFor(record.secondary.weapon, kept.weapons?.secondary);
  let secondn = record.secondary.perSquad;
  if (record.tagTroops > 0) {
    if (secondary === undefined) {
      secondary = TAG;
      secondn = record.tagTroops;
    } else warnings.push("A file holds one secondary weapon, so the number of TAG troops is not in it.");
  }
  if (secondary !== undefined && secondn > 0) put("secondn", secondn);
  if (primary === undefined) warnings.push("The platoon has no primary weapon. MegaMek will not open the file without one.");
  else put("Primary", primary);
  if (secondary !== undefined) put("Secondary", secondary);
  held("disposableWeapon");
  held("srmMunition");
  held("armor_name");

  const flags = kept.armor && kept.armor.kit === record.armor ? kept.armor.flags : usualFlags(record.armor, record.sneakSystems);
  for (const tag of FLAG_TAGS) {
    const value = flags[tag];
    if (value !== undefined) put(tag, value);
  }

  // Specialties
  let bits = kept.bits ?? 0;
  if (engineers) {
    bits |= kept.engineerBits ?? ENGINEERS;
    if (kept.engineerBits === undefined) warnings.push("MegaMek has six kinds of combat engineer; the file says all six. Choose the kind in MegaMekLab.");
  }
  for (const [id, bit] of PLAIN_SPECS) if (specs.includes(id)) bits |= bit;
  if (specs.some((s) => s.startsWith("scuba-"))) bits |= BIT.scuba;
  if (record.paramedics > 0) {
    bits |= BIT.paramedics;
    warnings.push("The file says the platoon has paramedics but not how many.");
  }
  if (record.tagTroops > 0) bits |= BIT.tag;
  if (record.xct !== null) {
    bits |= BIT.xct;
    warnings.push("The file says the platoon is XCT but not for which environment.");
  }
  if (bits !== 0) put("specialization", bits);
  for (const [tag] of KEPT_BLOCKS.slice(KEPT_BLOCKS.findIndex(([t]) => t === "augmentation"))) held(tag);

  const text = `${blocks.join("\n\n")}\n`;
  if (record.listed) warnings.push("This platoon is one of a rulebook's listed types. The file holds only its construction fields, so check them.");
  warnings.push(...commonWarnings(record.year, used, catalog, text));
  const fileName = `${[record.name.chassis, record.name.model].filter(Boolean).join(" ").replace(/[\\/:*?"<>|]/g, "_") || "unit"}.blk`;
  return { fileName, text, warnings: [...new Set(warnings)] };
}
