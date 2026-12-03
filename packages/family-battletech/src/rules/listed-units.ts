// Infantry and battle armor under an edition whose book offers fixed entries instead of construction (BattleTech Master Rules, Revised Edition, printed pp. 61-73, 150, 155): which entry a record
// names, what an entry deals, costs and is worth, and the check of the choice. The records keep their one shape; they carry the choice in `listed` and every reader here, the screens, the sheets,
// the cost and the Battle Value read the entry, never the construction fields (which are filled only when the unit is copied to an edition that builds: rules/copy-edition.ts).
import { listedUnits, rulesetOf } from "../data/rulesets";
import type { DamageColumn, EditionUnits, PlatoonEntry, PlatoonWeapon, SuitEntry, SuitOption } from "../data/master-rules-units";
import { newBaRecord } from "./battlearmor/record";
import type { BaRecord } from "./battlearmor/record";
import { newInfantryRecord } from "./infantry/platoon";
import type { InfantryRecord, InfantryTechBase } from "./infantry/platoon";

/** The entries of the record's edition, or undefined where it builds these families. */
const unitsOf = (record: { editionId: string }): EditionUnits | undefined => listedUnits(rulesetOf(record.editionId));

/** The platoon type a record names, under an edition that lists them. */
export function platoonEntryOf(record: InfantryRecord): PlatoonEntry | undefined {
  const units = unitsOf(record);
  return record.listed === undefined ? undefined : units?.platoons.entries.find((e) => e.id === record.listed?.entry);
}

/** The suit a record names and the weapon option it chose (undefined when it has chosen none). */
export function suitEntryOf(record: BaRecord): { suit: SuitEntry; option: SuitOption | undefined } | undefined {
  const units = unitsOf(record);
  const suit = record.listed === undefined ? undefined : units?.suits.entries.find((e) => e.id === record.listed?.entry);
  if (!suit) return undefined;
  return { suit, option: record.listed?.option === undefined ? undefined : suit.options.find((o) => o.id === record.listed?.option) };
}

/** The troopers a platoon starts with: the entry's count for the record's tech base (p. 61). */
export const startingTroopers = (entry: PlatoonEntry, techBase: InfantryTechBase): number => entry.troopers[techBase];

/** The damage table's column a platoon weapon is read from (p. 62): the SRM platoon uses the laser column. */
export const damageColumnOf = (weapon: PlatoonWeapon): DamageColumn => (weapon === "rifle" ? "rifle" : weapon === "laser" || weapon === "srm" ? "laser-srm" : "mg-flamer");

/** The damage a platoon with `troopers` left deals (p. 62): the first band that holds that many troopers; none left, none dealt. */
export function platoonDamage(units: EditionUnits, entry: PlatoonEntry, troopers: number): number {
  if (troopers <= 0) return 0;
  const bands = units.platoons.damage[damageColumnOf(entry.weapon)];
  const at = bands.findIndex((most) => troopers <= most);
  return at === -1 ? bands.length : at + 1;
}

/** A new platoon of a book type. Every construction field keeps its default: nothing under the edition reads them. */
export function newListedInfantry(editionId: string, entry: PlatoonEntry, techBase: InfantryTechBase, antiMech: boolean): InfantryRecord {
  return { ...newInfantryRecord({ editionId, techBase, motive: entry.motive }), antiMech, listed: { entry: entry.id } };
}

/** A new suit unit of a book suit, with the troopers of the suit's full Point or squad. A suit with one weapon set has it chosen; any other waits for the player's choice. */
export function newListedBattleArmor(editionId: string, suit: SuitEntry, option: SuitOption | undefined): BaRecord {
  const chosen = option ?? (suit.options.length === 1 ? suit.options[0] : undefined);
  return { ...newBaRecord({ weightClass: "light", techBase: suit.techBase, troopers: suit.troopers, chassis: suit.name }, editionId), listed: { entry: suit.id, ...(chosen === undefined ? {} : { option: chosen.id }) } };
}
