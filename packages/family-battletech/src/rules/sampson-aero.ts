// Sampson Mechanized Industries' aerospace designs (data/sampson-aero.ts) as units of each AeroTech edition that offers them: the book in force when the page was published
// (BattleSpace, in December 1998) and every later one (data/sampson-editions.ts). The fighters are built from the page's AeroTech statistics under each book, BattleSpace converting
// them by its own rules; the Conqueror and the Halifax are held as printed on the BattleSpace section, and the later books take the copy out of BattleSpace with the armor, bays and
// systems the spec's `convert` gives. Custom designs: Fan-made (the heavy assault Arrow II Unlimited, for the site's Ultra PPC), never OFFICIAL; the book is the Archaeology-TRO entry.
import { ARCHAEOLOGY_SAMPSON_BOOK } from "../data/archaeology-tro";
import { DEFAULT_AERO_EDITION, capitalArmorPointsPerTon, craftArmorPointsPerTon } from "../data/aero";
import type { ReadyMadeDesign } from "../data/master-rules";
import { SAMPSON_FIGHTERS, SAMPSON_LARGE, sampsonFighterId, sampsonLargeId, sampsonLargeName } from "../data/sampson-aero";
import type { SampsonFighterSpec, SampsonLargeLine, SampsonLargeSpec } from "../data/sampson-aero";
import { sampsonAeroEditions, sampsonPublished } from "../data/sampson-editions";
import type { BsBay } from "../data/battlespace-types";
import { bsWeaponById } from "../data/battlespace-weapons";
import { locationsOf } from "./aero";
import type { AeroRecord } from "./aero";
import { copyAeroToEdition } from "./aero-copy";
import { aeroSpecRecord, fourFacings } from "./aero-ready-made";
import { bsBuiltBay } from "./battlespace-bays";
import { bsFromAero, bsLacksIn } from "./battlespace-copy";
import { bsRecordOf } from "./battlespace-ready-made";
import { BATTLESPACE } from "./battlespace-section";
import type { Catalog } from "./catalog";

const BOOK = ARCHAEOLOGY_SAMPSON_BOOK.book;
/** The AeroTech book whose statistics the fighters' pages print (six armor areas, the cockpit's free points): the base BattleSpace converts from, as for the magazine's fighters. */
const AEROTECH_BASE = "compendium-1990";

export { sampsonFighterId, sampsonLargeId, sampsonLargeName };

/** The AeroTech editions a design of the entry is offered by: the book in force when its page was published and every later one. */
export const sampsonAeroEditionsOf = (entry: string): string[] => sampsonAeroEditions(sampsonPublished(entry)?.year ?? 1998);

/** Rules levels belong to the current edition only (AeroRecord.rulesLevel); the other books have none. */
const levelFor = (record: AeroRecord, editionId: string, level: AeroRecord["rulesLevel"]): void => {
  if (editionId === DEFAULT_AERO_EDITION) record.rulesLevel = level;
  else delete record.rulesLevel;
};

/** A fighter as a unit of `editionId`: the later books take its six armor areas as four facings; BattleSpace converts its AeroTech statistics (Rulebook pp. 78-79). */
export function sampsonFighterRecord(spec: SampsonFighterSpec, catalog: Catalog, editionId: string = DEFAULT_AERO_EDITION): AeroRecord {
  const notes = { credit: `${BOOK}: ${spec.sitePage}.`, ...(spec.slips === undefined || spec.slips.length === 0 ? {} : { slips: spec.slips.join(" ") }) };
  if (editionId === BATTLESPACE) {
    const base = aeroSpecRecord({ ...spec, edition: AEROTECH_BASE, book: BOOK, page: ARCHAEOLOGY_SAMPSON_BOOK.page }, catalog);
    const record: AeroRecord = { ...structuredClone(base), id: sampsonFighterId(spec), editionId: BATTLESPACE };
    delete record.official;
    delete record.rulesLevel;
    record.bs = bsFromAero(base, catalog);
    record.mounts = [];
    record.armor = { type: "standard", tons: 0, points: {} };
    const lacks = bsLacksIn(base, catalog);
    record.notes = { ...record.notes, ...notes, conversion: `Converted by BattleSpace pp. 78-79, from the AeroTech statistics the page prints. ${lacks.map((lack) => `${lack.what}${lack.why === undefined ? "" : ` (${lack.why})`}`).join("; ")}` };
    return record;
  }
  const record = aeroSpecRecord({ ...spec, edition: editionId, book: BOOK, page: ARCHAEOLOGY_SAMPSON_BOOK.page }, catalog);
  delete record.official;
  record.id = sampsonFighterId(spec);
  levelFor(record, editionId, spec.rulesLevel ?? "fan-made");
  if ("FU" in record.armor.points && !locationsOf(record).armor.includes("FU")) record.armor.points = fourFacings(record.armor.points);
  record.notes = { ...record.notes, ...notes };
  return record;
}

/** One line of a large craft as BattleSpace builds it from the Master Weapons Table; a line of AR10 launchers, which take the figures of the missile they fire and stand in no
 * built bay, is kept as a printed line with no figures, as the Sourcebook's own tables print theirs. */
function bayOf(line: SampsonLargeLine): BsBay {
  if (line.parts.every((part) => bsWeaponById(part.weapon)?.asMissile === true)) return { arc: line.arc, weaponClass: "AR10", heat: null, s: null, m: null, l: null, e: null };
  return bsBuiltBay(line.arc, line.parts.map((part) => ({ ...part })));
}

/** A large craft as BattleSpace holds it: the page's figures, its weapon lines built from the Master Weapons Table, fan-made. */
function bsLargeRecord(spec: SampsonLargeSpec): AeroRecord {
  const { sitePage, lines, si, slips } = spec;
  const design: Partial<SampsonLargeSpec> = { ...spec };
  delete design.family;
  delete design.sitePage;
  delete design.entry;
  delete design.lines;
  delete design.si;
  delete design.slips;
  delete design.convert;
  const record = bsRecordOf({ ...(design as Omit<SampsonLargeSpec, "family" | "sitePage" | "entry" | "lines" | "si" | "slips" | "convert">), page: ARCHAEOLOGY_SAMPSON_BOOK.page, weapons: lines.map(bayOf), slips: [...slips] });
  delete record.official;
  record.id = sampsonLargeId(spec);
  record.si = si;
  record.notes = { ...record.notes, credit: `${BOOK}: ${sitePage}.`, lines: `The page's weapon lines: ${lines.map((line) => line.printed).join("; ")}.` };
  return record;
}

/** A large craft as a unit of `editionId`: as printed on the BattleSpace section, or, for a later book, the copy out of BattleSpace (the lines built from single weapons become
 * those weapons) with the armor, bays, ship systems and heat sinks the spec's `convert` gives. */
export function sampsonLargeRecord(spec: SampsonLargeSpec, catalog?: Catalog, editionId: string = BATTLESPACE): AeroRecord {
  const bs = bsLargeRecord(spec);
  if (editionId === BATTLESPACE) return bs;
  if (catalog === undefined) throw new Error(`${sampsonLargeId(spec)}: the copy into ${editionId} needs the catalog`);
  const { record, lacks } = copyAeroToEdition(bs, editionId, catalog);
  record.id = sampsonLargeId(spec);
  record.name = structuredClone(bs.name);
  const { points, armorNote, bays, systems, heatSinkType } = spec.convert;
  const total = Object.values(points).reduce((sum, n) => sum + n, 0);
  const techBase = "inner-sphere";
  const perTon = record.unitType === "warship" ? capitalArmorPointsPerTon("standard", editionId, record.tons, techBase) : craftArmorPointsPerTon("standard", editionId, record.shape ?? "aerodyne", record.tons, techBase);
  record.armor = { type: "standard", tons: perTon === undefined ? 0 : Math.ceil((total / perTon) * 2) / 2, points: { ...points } };
  record.heatSinks = { type: heatSinkType, count: spec.heatSinks ?? 0 };
  record.bays = [...bays.map((bay) => ({ ...bay })), ...(spec.cargoTons === undefined ? [] : [{ kind: "cargo", capacity: spec.cargoTons, doors: 1 }])];
  if (systems !== undefined) record.systems = { ...systems };
  for (const [arc, equipmentId, tons] of spec.convert.ammo ?? []) {
    const row = catalog.rowFor(equipmentId, editionId) ?? catalog.byId(equipmentId);
    record.mounts.push({ id: `ammo-${String(record.mounts.length + 1)}`, equipmentId, name: row?.name ?? equipmentId, arc, amount: tons });
  }
  levelFor(record, editionId, "fan-made");
  const carried = lacks.filter((lack) => lack.what !== "The OFFICIAL mark" && lack.what !== "The armor values");
  record.notes = {
    ...record.notes,
    conversion: `Copied out of BattleSpace (the page's figures). ${armorNote} The bays are the page's 'Mech, fighter and small craft cubicles and its cargo; the doors are ours, as the page prints none. ${carried.map((lack) => `${lack.what}${lack.why === undefined ? "" : ` (${lack.why})`}`).join("; ")}`,
  };
  return record;
}

const fighterRow = (spec: SampsonFighterSpec): ReadyMadeDesign => ({
  id: sampsonFighterId(spec), name: spec.name, sheet: 1, book: BOOK, section: "Fighters", ...(spec.year === undefined ? {} : { year: spec.year }), official: false, fanMade: true,
  ...(spec.slips === undefined ? {} : { slips: spec.slips }),
});
/** The conversion slip a large craft carries in a later book, after the page's own. */
const CONVERTED =
  "Copied out of BattleSpace, where the page's figures are: the weapon lines built from single weapons become those weapons, and the AR-10 lines, printed with no figures, are not carried. The armor, bays and ship systems are read from the page (the record's conversion note says how); the check reports what the later book's construction makes of the rest (the weights, the crew, the quarters). The print is kept.";
const largeRow = (spec: SampsonLargeSpec, editionId: string): ReadyMadeDesign => ({
  id: sampsonLargeId(spec), name: sampsonLargeName(spec), sheet: 1, book: BOOK, section: spec.kind === "dropship" ? "DropShips" : "WarShips", ...(spec.introduced === undefined ? {} : { year: spec.introduced }),
  official: false, fanMade: true, slips: editionId === BATTLESPACE ? spec.slips : [...spec.slips, CONVERTED, ...spec.convert.slips],
});

/** The Sampson designs an AeroTech edition offers: each design whose page was published while the edition's book was in force, or before it was printed. */
export function sampsonAeroListFor(editionId: string): readonly ReadyMadeDesign[] {
  return [
    ...SAMPSON_FIGHTERS.filter((spec) => sampsonAeroEditionsOf(spec.entry).includes(editionId)).map(fighterRow),
    ...SAMPSON_LARGE.filter((spec) => sampsonAeroEditionsOf(spec.entry).includes(editionId)).map((spec) => largeRow(spec, editionId)),
  ];
}

/** The unit of a Sampson aerospace design by its id, under `editionId` (absent: the fighters under the current rules, the large craft as printed on the BattleSpace section), or
 * undefined where the id is not one of them. */
export function sampsonAeroOf(designId: string, catalog: Catalog, editionId?: string): AeroRecord | undefined {
  const fighter = SAMPSON_FIGHTERS.find((spec) => sampsonFighterId(spec) === designId);
  if (fighter !== undefined) return sampsonFighterRecord(fighter, catalog, editionId ?? DEFAULT_AERO_EDITION);
  const large = SAMPSON_LARGE.find((spec) => sampsonLargeId(spec) === designId);
  return large === undefined ? undefined : sampsonLargeRecord(large, catalog, editionId ?? BATTLESPACE);
}
