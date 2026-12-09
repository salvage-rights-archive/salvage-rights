// Copying infantry and battle armor to and from an edition whose book lists fixed platoon types and suits instead of building them (BattleTech Master Rules, Revised Edition, pp. 61-71), built on the
// shared pieces as the other families' copies are (rules/protomech/copy.ts): `copyTargets` says where a unit may go, `fitToEdition` leaves off the year, era and level the target has no use for, and
// `lacks` says everything the target does not have or the copy could not carry. Out of the edition, the construction fields are filled from the entry; into it, the entry is left for the player to choose.
import { WEIGHT_CLASSES } from "../data/battlearmor";
import type { RulesLevel } from "../data/chassis";
import type { WeightClassRow } from "../data/battlearmor";
import type { PlatoonEntry } from "../data/master-rules-units";
import { listedUnits, rulesetOf } from "../data/rulesets";
import type { Catalog } from "./catalog";
import { checkBa } from "./battlearmor/checks";
import { build } from "./battlearmor/construct";
import { newBaRecord } from "./battlearmor/record";
import type { BaRecord } from "./battlearmor/record";
import { copyName, datingLacks, fitToEdition, unclaim, yearLack } from "./copy-edition";
import type { Lack } from "./copy-edition";
import type { InfantryRecord } from "./infantry/platoon";
import { newInfantryRecord } from "./infantry/platoon";
import { platoonEntryOf, startingTroopers, suitBases, suitEntryOf, suitWeaponLines } from "./listed-units";

/** What a copy out of the edition cannot carry of the special equipment of Maximum Tech (Level Three): the current rules build infantry from their own kits, so each piece the record holds is a lack. */
function equipmentLacks(options: readonly string[] | undefined, editionId: string, family: "platoon" | "suit"): Lack[] {
  const units = listedUnits(rulesetOf(editionId));
  return (options ?? []).flatMap((id) => {
    const found = units?.levelThree?.options.find((o) => o.id === id && o.for.some((kind) => (kind === "suit") === (family === "suit")));
    return found === undefined ? [] : [{ what: found.name, why: `${units?.levelThree?.book ?? "The book"} (p. ${String(found.page)}) prints it and the current rules build it differently, so it is not carried over.` }];
  });
}

/** What a copy between two editions that both list their units carries of the special equipment: the pieces both books list; each one only the source book has is a lack, with its name and why it is left off. */
function carriedEquipment(options: readonly string[] | undefined, sourceEditionId: string, targetEditionId: string): { options: string[]; lacks: Lack[] } {
  const source = listedUnits(rulesetOf(sourceEditionId))?.levelThree;
  const target = listedUnits(rulesetOf(targetEditionId))?.levelThree;
  const options_: string[] = [];
  const lacks: Lack[] = [];
  for (const id of options ?? []) {
    if (target?.options.some((o) => o.id === id) === true) options_.push(id);
    else lacks.push({ what: source?.options.find((o) => o.id === id)?.name ?? id, why: `${rulesetOf(targetEditionId).rules?.name ?? "The edition"} lists no such special equipment, so it is left off.` });
  }
  return { options: options_, lacks };
}

export interface InfantryCopy {
  record: InfantryRecord;
  lacks: Lack[];
}
export interface BattleArmorCopy {
  record: BaRecord;
  lacks: Lack[];
}

const WEAPON_NAMES: Record<PlatoonEntry["weapon"], string> = { rifle: "Rifle", "machine-gun": "Machine gun", flamer: "Flamer", laser: "Portable laser", srm: "SRM", lrm: "LRM" };

/** The fields a platoon is built with: a copy out of the edition sets every one from a fresh record, so nothing of an earlier build in the current rules (copied in, then a type chosen) is left. */
const INFANTRY_BUILD = ["motive", "formation", "squads", "perSquad", "primary", "secondary", "armor", "specializations", "paramedics", "tagTroops", "xct", "beast", "fieldGun", "fieldArtillery"] as const satisfies readonly (keyof InfantryRecord)[];
/** The same for a suit unit. */
const BA_BUILD = ["techBase", "weightClass", "body", "ground", "motive", "manipulators", "armor", "mounts"] as const satisfies readonly (keyof BaRecord)[];

function resetFrom<T extends object, K extends keyof T>(copy: T, fresh: T, keys: readonly K[]): void {
  for (const key of keys) copy[key] = structuredClone(fresh[key]);
}

/** A copy of the platoon under another edition, with a new id and "(copy)" after its model. Nothing is removed from a platoon the target can hold. */
/** A copy into an edition that gives its levels by list has no entry yet, and the entries the book prints are its first level (Level Two), so the copy starts there. */
function atFirstLevel(copy: { rulesLevel?: RulesLevel }, targetEditionId: string): void {
  const target = rulesetOf(targetEditionId);
  if (target.rules?.levels === "by-list" && target.levels[0] !== undefined) copy.rulesLevel = target.levels[0];
}

export function copyInfantryToEdition(record: InfantryRecord, targetEditionId: string): InfantryCopy {
  const copy: InfantryRecord = { ...structuredClone(record), id: crypto.randomUUID(), editionId: targetEditionId, name: { ...record.name, model: copyName(record.name.model) } };
  const lacks: Lack[] = [];
  const entry = platoonEntryOf(record);
  const targetUnits = listedUnits(rulesetOf(targetEditionId));
  const targetListed = targetUnits !== undefined;
  delete copy.listed;
  const kept = entry === undefined ? undefined : targetUnits?.platoons.entries.find((each) => each.id === entry.id);
  if (kept !== undefined) {
    // The target's book prints the same platoon: the copy names it, with the special equipment both books list.
    const carried = carriedEquipment(record.listed?.options, record.editionId, targetEditionId);
    copy.listed = { entry: kept.id, ...(carried.options.length > 0 ? { options: carried.options } : {}) };
    lacks.push(...carried.lacks);
  } else if (entry !== undefined && !targetListed) {
    // Out of the edition: the type's motive, the standard size of its tech base's affiliation, no weapon (no rulebook ties the book's weapon to a TechManual row). Everything else the platoon was built with is reset.
    resetFrom(copy, newInfantryRecord({ editionId: targetEditionId, techBase: record.techBase, motive: entry.motive }, copy.id), INFANTRY_BUILD);
    delete copy.sneakSystems;
    const { perSquad, squads } = copy;
    lacks.push({ what: WEAPON_NAMES[entry.weapon], why: `No current weapon row stands for the book's ${WEAPON_NAMES[entry.weapon].toLowerCase()}, so no weapon is set.` });
    if (entry.engineers === true) lacks.push({ what: "Combat engineers", why: "The current rules have no combat engineer platoon, so the copy is a motorized platoon with no weapon." });
    lacks.push(...equipmentLacks(record.listed?.options, record.editionId, "platoon"));
    const book = startingTroopers(entry, record.techBase);
    if (book !== perSquad * squads) lacks.push({ what: `${String(book)} troopers`, why: `The current rules' ${record.techBase === "clan" ? "Clan" : "Inner Sphere"} ${entry.motive} platoon is ${String(perSquad * squads)} troopers; the book's is ${String(book)}.` });
  }
  if (targetListed && entry === undefined) {
    // Into the edition: the book offers fifteen types and nothing else, so what the platoon was built with has no place.
    lacks.push({ what: "Platoon construction", why: `${rulesetOf(targetEditionId).rules?.name ?? "The edition"} lists fifteen platoon types and no other options; choose one in the editor.` });
    if (record.primary !== null) lacks.push({ what: "Primary weapon" });
    if (record.secondary.weapon !== null) lacks.push({ what: "Secondary weapon" });
    if (record.armor !== null) lacks.push({ what: "Armor kit" });
    if (record.specializations.length > 0) lacks.push({ what: "Specialties" });
    if (record.fieldGun.weapon !== null || record.fieldArtillery !== null) lacks.push({ what: "Field guns and artillery" });
    if (record.xct !== null || record.beast !== null || record.paramedics > 0 || record.tagTroops > 0) lacks.push({ what: "Advanced platoon options" });
    if (!["foot", "motorized", "jump"].includes(record.motive)) lacks.push({ what: "Platoon type", why: "The book's platoons are foot, motorized or jump." });
  }
  unclaim(copy as { official?: unknown });
  fitToEdition(copy);
  atFirstLevel(copy, targetEditionId);
  lacks.push(...datingLacks(record, targetEditionId), ...yearLack(copy, targetEditionId));
  return { record: copy, lacks };
}

/** The lightest weight class whose armor limit holds the suit's armor points (our reading: the book has no weight classes; the current rules need one). A suit too heavy for it goes up to the lightest class that holds its weight. */
const classesFrom = (armor: number): WeightClassRow[] => {
  const first = WEIGHT_CLASSES.findIndex((row) => row.maxArmor >= armor);
  return WEIGHT_CLASSES.slice(first === -1 ? WEIGHT_CLASSES.length - 1 : first);
};

/** The stealth armor of an entry in our words, for the lack that says the copy has none. */
const stealthWords = (stealth: readonly [number | null, number, number]): string => `${stealth[0] === null ? "" : `${String(stealth[0])} at short range, `}${String(stealth[1])} at medium range and ${String(stealth[2])} at long range`;

/** The catalog's battle armor row for one of a suit's weapons, by name within the record's tech base; undefined when the catalog has none. */
function weaponRow(catalog: Catalog, editionId: string, name: string, techBase: "inner-sphere" | "clan") {
  return catalog.match(`${name} (Battle Armor)`, techBase, editionId);
}

/** A copy of the suit unit under another edition, with a new id and "(copy)" after its model. */
export function copyBattleArmorToEdition(record: BaRecord, targetEditionId: string, catalog: Catalog): BattleArmorCopy {
  const copy: BaRecord = { ...structuredClone(record), id: crypto.randomUUID(), editionId: targetEditionId, name: { ...record.name, model: copyName(record.name.model) } };
  const lacks: Lack[] = [];
  const found = suitEntryOf(record);
  const targetUnits = listedUnits(rulesetOf(targetEditionId));
  const targetListed = targetUnits !== undefined;
  const targetSuit = found === undefined ? undefined : targetUnits?.suits?.entries.find((each) => each.id === found.suit.id);
  delete copy.listed;
  if (found !== undefined && targetSuit !== undefined) {
    // The target's book prints the same suit: the copy names it and the weapon set it chose where the target prints that set too.
    const chosen = found.option !== undefined && targetSuit.options.some((o) => o.id === found.option?.id) ? found.option : targetSuit.options.length === 1 ? targetSuit.options[0] : undefined;
    const carried = carriedEquipment(record.listed?.options, record.editionId, targetEditionId);
    copy.listed = { entry: targetSuit.id, ...(chosen === undefined ? {} : { option: chosen.id }), ...(carried.options.length > 0 ? { options: carried.options } : {}) };
    lacks.push(...carried.lacks);
  } else if (found !== undefined && targetListed) {
    // The target lists named suits and not this one: the copy keeps the suit it names, which a book that does not print it has only at Unlimited, and the dialog says so (plan 1998, task 13).
    copy.listed = { entry: found.suit.id, ...(found.option === undefined ? {} : { option: found.option.id }) };
    lacks.push({ what: found.suit.name, why: `${rulesetOf(targetEditionId).rules?.name ?? "The edition"} lists its own suits and not this one; choose one of them in the editor.` });
  } else if (found !== undefined && !targetListed) {
    const { suit, option } = found;
    const move = suit.move === undefined ? { jump: 3, ground: 1 } : suit.move;
    // The base the copy is built in: the record's, where the book gives the suit to it (The BattleTech Compendium's point, p. 46); else the suit's.
    const techBase = suitBases(suit).includes(record.techBase) ? record.techBase : suit.techBase;
    // Every construction field is set from a fresh record, so nothing of an earlier build in the current rules is left; the identity, the skills, the troopers present and the notes stay.
    resetFrom(copy, newBaRecord({ weightClass: "light", techBase, body: suit.quad === true ? "quad" : "humanoid", troopers: record.troopers }, targetEditionId), BA_BUILD);
    copy.armor = { type: "standard", points: suit.armor };
    copy.ground = move.ground ?? (copy.body === "quad" ? 2 : 1);
    if (move.mode === "vtol") lacks.push({ what: "VTOL movement", why: "The book prints no MP for it, so none is set." });
    lacks.push(...equipmentLacks(record.listed?.options, record.editionId, "suit"));
    if (suit.standardRowReading === true) lacks.push({ what: "Movement", why: "The book prints no MP for it, so the copy has the standard row of 3 Jump and 1 Ground (our reading of pp. 66 and 69)." });
    // The weapons: matched to the catalog's battle armor rows by name; each one that has none is a lack.
    copy.mounts = [];
    const chosen = option ?? (suit.options.length === 1 ? suit.options[0] : undefined);
    if (chosen === undefined) lacks.push({ what: "A weapon set", why: `The book gives the ${suit.name} several weapon sets and none is chosen.` });
    else {
      let placed = 0;
      for (const line of suitWeaponLines(suit, chosen, catalog, record.editionId, record.troopers, record.techBase)) {
        const row = weaponRow(catalog, targetEditionId, line.name, techBase);
        if (!row) {
          lacks.push({ what: line.name, why: "No current battle armor row stands for it, so it is left off." });
          continue;
        }
        for (let i = 0; i < line.count; i += 1) {
          copy.mounts.push({ id: `copy-${String(placed + 1)}`, equipmentId: row.id, name: row.name.replace(/ \(Battle Armor\)$/, ""), location: copy.body === "quad" ? "body" : placed === 0 ? "ra" : placed === 1 ? "la" : "body" });
          placed += 1;
        }
      }
    }
    // The class: the lightest one that holds the armor and then the weight of the suit as copied (its jump jets and weapons weigh by class); where none does, the heaviest, and the check's own words say what is over.
    const classes = classesFrom(suit.armor);
    const motionLacks: Lack[] = [];
    for (const row of classes) {
      copy.weightClass = row.id;
      motionLacks.length = 0;
      copy.motive = { kind: "none", mp: 0 };
      if (move.jump !== undefined) {
        copy.motive = { kind: "jump", mp: Math.min(move.jump, row.jump.maxMp) };
        if (move.jump > row.jump.maxMp) motionLacks.push({ what: `${String(move.jump)} jump MP`, why: `A ${row.label.toLowerCase()} suit jumps at most ${String(row.jump.maxMp)} in the current rules.` });
      }
      if (move.submerged !== undefined) {
        copy.motive = { kind: "umu", mp: Math.min(move.submerged, row.umu.maxMp) };
        if (move.submerged > row.umu.maxMp) motionLacks.push({ what: `${String(move.submerged)} submerged MP`, why: `A ${row.label.toLowerCase()} suit moves under water at most ${String(row.umu.maxMp)} in the current rules.` });
      }
      const built = build(copy, catalog);
      if (built.maxKg === undefined || built.totalKg <= built.maxKg) break;
    }
    lacks.push(...motionLacks);
    // What the current-rules readout prints and the edition's own entry does not (Technical Readout: 3058 Upgrade): its class, armor, manipulators and the items it fits.
    const current = suit.current;
    if (current?.weightClass !== undefined) copy.weightClass = current.weightClass;
    if (current?.armorType !== undefined) copy.armor = { ...copy.armor, type: current.armorType };
    if (current?.manipulators !== undefined) copy.manipulators = { ...current.manipulators };
    for (const id of current?.mounts ?? []) {
      const row = catalog.rowFor(id, targetEditionId) ?? catalog.byId(id);
      if (row === undefined) {
        lacks.push({ what: id, why: "No current row stands for it." });
        continue;
      }
      copy.mounts.push({ id: `copy-${String(copy.mounts.length + 1)}`, equipmentId: row.id, name: row.name.replace(/ \(Battle Armor\)$/, ""), location: "body" });
    }
    // What the copy cannot carry of the entry: its stealth or mimetic armor, and each special rule.
    if (suit.stealth === "mimetic") lacks.push({ what: "Mimetic armor", why: `${suit.name} armor changes the target movement modifier with the hexes it moved (p. ${String(suit.pages[0] ?? 71)}); the copy has standard armor.` });
    else if (suit.stealth !== undefined) lacks.push({ what: "Stealth armor", why: `${suit.name} armor adds to the to-hit number: ${stealthWords(suit.stealth)} (p. ${String(suit.pages[0] ?? 0)}). The copy has standard armor.` });
    for (const special of suit.uncarried ?? []) lacks.push({ what: special.what, why: `The current rules have no place for it (${suit.name}, p. ${String(special.page)}).` });
  }
  if (targetListed && found === undefined) {
    // Into the edition: the book builds no suit, so the design has no place; the unit's tech base, Gunnery and troopers (up to a Point or squad) come with it.
    const most = copy.techBase === "clan" ? 5 : 4;
    lacks.push({ what: "The suit's design", why: `${rulesetOf(targetEditionId).rules?.name ?? "The edition"} lists named suits and builds no others; choose one in the editor.` });
    if (record.troopers > most) {
      lacks.push({ what: `${String(record.troopers)} troopers`, why: `A ${copy.techBase === "clan" ? "Clan Point" : "squad"} has ${String(most)}; the copy has ${String(most)}.` });
      copy.troopers = most;
    }
  }
  unclaim(copy);
  fitToEdition(copy);
  atFirstLevel(copy, targetEditionId);
  // A suit the target's book does not print is a key its list has only at Unlimited, so the copy asks for that level and the check names the suit.
  if (found !== undefined && targetListed && targetSuit === undefined) copy.rulesLevel = "unlimited";
  // A readout rating the suit Experimental (the Infiltrator Mk. I's prototype stealth, TRO 3058 Upgrade p. 15) keeps that level.
  if (found?.suit.current?.rulesLevel !== undefined) copy.rulesLevel = found.suit.current.rulesLevel;
  // The checks of a current edition read a suit with no rules level as Standard, so the year they ask for is asked of the copy too.
  lacks.push(...datingLacks(record, targetEditionId), ...yearLack({ ...copy, rulesLevel: copy.rulesLevel ?? "standard" }, targetEditionId));
  // Whatever the target's own checks still raise on the copy, the dialog names: the weight a suit has over its class, a weapon that does not fit a location.
  if (found !== undefined && !targetListed) {
    for (const finding of checkBa(copy, catalog)) {
      if (finding.level !== "error" || finding.check === "year") continue;
      lacks.push({ what: finding.check.charAt(0).toUpperCase() + finding.check.slice(1), why: finding.message });
    }
  }
  return { record: copy, lacks };
}
