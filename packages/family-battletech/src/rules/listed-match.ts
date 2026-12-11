// Which suit or platoon type of an edition that lists them (data/master-rules-units.ts) a constructed unit is: the unit read from a MegaMek file, which only
// an edition that builds can hold as it stands. A suit is matched by its name and tech base; a platoon, which the books name by no more than that, by its
// movement and weapon (combat engineers by being engineers). The match is an offer made beside the import: it says what agrees and what the listed unit does not have. Nothing here saves anything.
import { specializationOf } from "../data/infantry-tables";
import { listedArmOf } from "../data/listed-weapons";
import type { ListedArm } from "../data/listed-weapons";
import type { SuitEntry, SuitOption, SuitWeapon } from "../data/master-rules-units";
import { listedUnits, rulesetOf } from "../data/rulesets";
import type { BaRecord } from "./battlearmor/record";
import type { Catalog } from "./catalog";
import { fitToEdition } from "./edition-fit";
import type { InfantryRecord } from "./infantry/platoon";
import { newListedBattleArmor, newListedInfantry, platoonEntriesOf, platoonName, suitMoveText } from "./listed-units";

export interface ListedMatch<R> {
  /** The suit's or platoon type's name, as the edition prints it. */
  name: string;
  /** The listed unit, unsaved. */
  record: R;
  matched: string[];
  differs: string[];
}

/** The names MegaMek's files give the suits, where they are not the book's name with or without "Battle Armor" after it. */
const FILE_NAMES: Record<string, string[]> = {
  elemental: ["Elemental"],
  "standard-is": ["IS Standard"],
  achileus: ["Achileus Light"],
  "gray-death-light-scout": ["Gray Death Scout Suit"],
  "gray-death-standard": ["Gray Death Standard Suit"],
  "infiltrator-stealth": ["Infiltrator Mk. I"],
  kage: ["Kage Light"],
  kanazuchi: ["Kanazuchi Assault"],
  purifier: ["Purifier Adaptive"],
};

const plain = (name: string): string => name.toLowerCase().replace(/battle armor/g, "").replace(/[^a-z0-9]/g, "");

/** The battle armor row (its id without "ba-" and the tech base) of a weapon a suit's entry prints in its own words. A weapon not here has no current row to look for. */
const PRINTED_STEMS: [words: RegExp, stem: string][] = [
  [/^small laser$/i, "small-laser"],
  [/TAG$/, "light-tag"],
  [/^compact narc/i, "compact-narc"],
  [/^magshot/i, "magshot-gauss-rifle"],
  [/^advanced srm-2/i, "advanced-srm-2"],
  [/^bomb rack/i, "bomb-rack"],
];

const ARM_WORDS: Record<ListedArm, string> = { rifle: "rifle", "machine-gun": "machine gun", flamer: "flamer", laser: "laser", srm: "SRM", lrm: "LRM" };

/** The listed type a weapon's row is itself, not merely the nearest to. */
const ownArm = (id: string | null): ListedArm | undefined => {
  const sorted = listedArmOf(id);
  return sorted?.own === true ? sorted.arm : undefined;
};

const stemOf = (id: string): string => id.replace(/-(is|clan)$/, "");

/** The record's mounts that stand for a suit's weapon, `count` of them at most; empty when the record carries none. */
function mountsFor(weapon: SuitWeapon, mounts: BaRecord["mounts"]): BaRecord["mounts"] {
  const count = weapon.count ?? 1;
  // The scout's weapons are infantry weapons, which a file carries in an anti-personnel mount.
  if ("infantry" in weapon) return mounts.filter((m) => m.apm === true && ownArm(m.equipmentId) === weapon.infantry).slice(0, count);
  const stem = "row" in weapon ? stemOf(weapon.row) : PRINTED_STEMS.find(([words]) => words.test(weapon.name))?.[1];
  return stem === undefined ? [] : mounts.filter((m) => m.apm !== true && m.equipmentId !== null && stemOf(m.equipmentId) === `ba-${stem}`).slice(0, count);
}

const carries = (option: SuitOption, record: BaRecord): boolean => option.weapons.every((w) => mountsFor(w, record.mounts).length >= (w.count ?? 1));

/** The listed suit a battle armor record is, under `editionId`; undefined where that edition builds suits or prints none of this name and tech base. */
export function matchListedSuit(record: BaRecord, editionId: string, catalog: Catalog): ListedMatch<BaRecord> | undefined {
  const ruleset = rulesetOf(editionId);
  const wanted = plain(record.name.chassis);
  const suit: SuitEntry | undefined = listedUnits(ruleset)?.suits?.entries.find(
    (s) => s.techBase === record.techBase && ruleset.parts?.has(`suit:${s.id}`) === true && [s.name, ...(FILE_NAMES[s.id] ?? [])].some((name) => plain(name) === wanted),
  );
  if (!suit) return undefined;
  const matched = [`Name and tech base: ${record.name.chassis}, ${record.techBase === "clan" ? "Clan" : "Inner Sphere"}.`];
  const differs: string[] = [];

  const troopers = Math.min(record.troopers, suit.troopers);
  if (record.troopers > suit.troopers) differs.push(`Troopers: the file has ${String(record.troopers)}; the book's unit holds ${String(suit.troopers)}.`);
  else matched.push(`Troopers: ${String(troopers)}.`);

  if (record.armor.points === suit.armor) matched.push(`Armor: ${String(suit.armor)} points.`);
  else differs.push(`Armor: the file has ${String(record.armor.points)} points; the book's suit has ${String(suit.armor)}.`);
  if (record.armor.type !== "standard" && suit.stealth === undefined) differs.push("Armor type: the file's armor is not standard; the book's suit has no special armor.");

  const listedMove = suitMoveText(suit, editionId);
  const { kind, mp } = record.motive;
  const fileMove = suitMoveText({
    ...suit,
    move: { ground: record.ground, ...(kind === "jump" ? { jump: mp } : {}), ...(kind === "umu" ? { submerged: mp, mode: "underwater" as const } : {}), ...(kind === "vtol" ? { mode: "vtol" as const } : {}) },
  });
  // Compared as the figures are: the 1998 wording of the standard row drops the ground 1, and is only how the figure is shown.
  if (fileMove === suitMoveText(suit)) matched.push(`Movement: ${listedMove}.`);
  else differs.push(`Movement: the file has ${fileMove}; the book's suit has ${listedMove}.`);

  // The weapon set: the suit's only one, or the one the file carries whole (the largest, where it carries more than one).
  const whole = suit.options.filter((o) => carries(o, record)).sort((a, b) => b.weapons.length - a.weapons.length);
  const only = suit.options.length === 1 ? suit.options[0] : undefined;
  const option = only ?? (whole[0] !== undefined && whole[0].weapons.length !== whole[1]?.weapons.length ? whole[0] : undefined);
  if (option === undefined) differs.push("Weapons: the file carries none of the book's weapon sets whole, so choose one in the editor.");
  else if (carries(option, record)) matched.push(`Weapons: the ${option.name} set.`);
  else differs.push(`Weapons: the file does not carry all of the book's ${option.name}.`);

  const used = new Set(option?.weapons.flatMap((w) => mountsFor(w, record.mounts)) ?? []);
  const extra = record.mounts.filter((m) => !used.has(m)).map((m) => (m.equipmentId === null ? m.name : (catalog.byId(m.equipmentId)?.name.replace(/ \(Battle Armor\)$/, "") ?? m.name)));
  if (extra.length > 0) differs.push(`In the file and not in the listed unit: ${[...new Set(extra)].join(", ")}.`);

  const made = newListedBattleArmor(editionId, suit, option);
  const listed: BaRecord = fitToEdition({ ...made, name: { ...record.name }, troopers, skills: { ...record.skills }, ...(ruleset.levels[0] === undefined ? {} : { rulesLevel: ruleset.levels[0] }) });
  return { name: suit.name, record: listed, matched, differs };
}

/** The listed platoon type an infantry record is, under `editionId`. Combat engineers are the edition's engineer platoon where it prints one. Any other platoon goes
 * by its movement and the weapon its squads are built around (the secondary where it has one), a weapon the books do not list counting as the nearest type
 * (data/listed-weapons.ts). Undefined where the edition builds infantry or lists no such platoon. */
export function matchListedPlatoon(record: InfantryRecord, editionId: string, catalog: Catalog): ListedMatch<InfantryRecord> | undefined {
  const ruleset = rulesetOf(editionId);
  const units = listedUnits(ruleset);
  if (!units || !ruleset.techBases.some((base) => base === record.techBase)) return undefined;
  // The book's own types always, as the editor offers them (The BattleTech Manual keys none of them as a part); a Level Three type only where a list of the edition holds it.
  const offered = platoonEntriesOf(units).filter((e) => units.platoons.entries.includes(e) || ruleset.parts?.has(`platoon:${e.id}`) === true);
  const hasSecondary = record.secondary.perSquad > 0;
  const weaponId = hasSecondary ? record.secondary.weapon : record.primary;
  const sorted = listedArmOf(weaponId);
  const engineers = record.specializations.includes("combat-engineers") ? offered.find((e) => e.engineers === true) : undefined;
  const entry = engineers ?? offered.find((e) => e.engineers !== true && e.motive === record.motive && e.weapon === sorted?.arm);
  if (!entry) return undefined;
  const named = (id: string) => catalog.byId(id)?.name ?? id;
  const matched: string[] = [];
  const differs: string[] = [];

  if (engineers) {
    // The engineer platoon is standard motorized rifle infantry with its own abilities (Maximum Tech, Revised p. 41), whatever the file's platoon rides or carries.
    matched.push("Combat engineers.");
    if (record.motive === engineers.motive) matched.push(`Movement: ${engineers.motive}.`);
    else differs.push(`Movement: the file's platoon is ${record.motive}; the book's combat engineers are ${engineers.motive}.`);
    if (weaponId !== null && sorted?.own === true && sorted.arm === engineers.weapon) matched.push(`Weapon: ${named(weaponId)}, a rifle.`);
    else differs.push(`Weapon: ${weaponId === null ? "the file names none we know" : `the file's ${named(weaponId)}`}; the book's combat engineers fight as rifle infantry.`);
  } else if (weaponId !== null && sorted) {
    matched.push(`Movement: ${entry.motive}.`);
    if (sorted.own) matched.push(`Weapon: ${named(weaponId)}, as the book's ${ARM_WORDS[sorted.arm]} platoon.`);
    else differs.push(`Weapon: the book lists no ${named(weaponId)} platoon. It is counted as the nearest listed type, the ${ARM_WORDS[sorted.arm]} platoon.`);
  }

  const filed = record.squads * record.perSquad;
  const listedTroopers = entry.troopers[record.techBase];
  if (filed === listedTroopers) matched.push(`Troopers: ${String(filed)}.`);
  else differs.push(`Troopers: the file has ${String(filed)}; the book's platoon has ${String(listedTroopers)}.`);
  if (record.antiMech) matched.push("Anti-'Mech training.");

  if (hasSecondary && record.primary !== null && record.primary !== weaponId) differs.push(`The primary weapon, ${named(record.primary)}: the book's platoon has one weapon.`);
  if (record.armor !== null) differs.push("The armor kit.");
  const others = record.specializations.filter((id) => engineers === undefined || id !== "combat-engineers");
  if (others.length > 0) differs.push(engineers ? `Other specialties: ${others.map((id) => specializationOf(id)?.name ?? id).join(", ")}.` : "Specialties.");
  if (record.fieldGun.weapon !== null || record.fieldArtillery !== null) differs.push("Field guns and artillery.");
  if (record.tagTroops > 0 || record.paramedics > 0) differs.push("TAG troopers and paramedics.");

  const made = newListedInfantry(editionId, entry, record.techBase, record.antiMech);
  // The book's own types are its first level; a Level Three type needs the level of the list that holds it.
  const level = ruleset.parts?.get(`platoon:${entry.id}`)?.level ?? ruleset.levels[0];
  const listed: InfantryRecord = fitToEdition({ ...made, name: { ...record.name }, skills: { ...record.skills }, ...(level === undefined ? {} : { rulesLevel: level }) });
  return { name: platoonName(entry), record: listed, matched, differs };
}
