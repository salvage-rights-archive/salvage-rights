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
import { fighterArmor, locationsOf, vessel } from "./aero";
import type { AeroRecord } from "./aero";
import { copyAeroToEdition } from "./aero-copy";
import { aeroSpecRecord, fourFacings } from "./aero-ready-made";
import { bsBuiltBay } from "./battlespace-bays";
import { bsFromAero, bsLacksIn } from "./battlespace-copy";
import { bsFighterMpv } from "./battlespace-fighter";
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
    // The page prints no Combat Value for its fighters, and we found none in any errata; the Rulebook's own approximation (p. 57) stands in for it.
    const { mpv } = bsFighterMpv(record, record.bs);
    if (mpv !== null)
      record.notes.mpv = `Maintenance Point Value ${mpv.toLocaleString("en-US")} (ours): BattleSpace's approximation of a fighter's Combat Value (Rulebook p. 57), worked from the converted record. The page prints no Combat Value, the Mercenary's Handbook 3055 that prints them for canon fighters cannot hold a fan design, and no errata gives one. Weapons the Master Weapons Table lacks add no Fire Factors.`;
    return record;
  }
  const record = aeroSpecRecord({ ...spec, edition: editionId, book: BOOK, page: ARCHAEOLOGY_SAMPSON_BOOK.page }, catalog);
  delete record.official;
  record.id = sampsonFighterId(spec);
  levelFor(record, editionId, spec.rulesLevel ?? "fan-made");
  if ("FU" in record.armor.points && !locationsOf(record).armor.includes("FU")) record.armor.points = fitFacings(record, fourFacings(record.armor.points));
  record.notes = { ...record.notes, ...notes };
  return record;
}

/** Our correction of the six printed areas carried onto four facings: where they come to more points than the armor's tons buy, every
 * facing is cut in proportion (the largest remainders keep the odd points), so the fighter carries exactly what its tons buy. */
function fitFacings(record: AeroRecord, points: AeroRecord["armor"]["points"]): AeroRecord["armor"]["points"] {
  const available = fighterArmor({ ...record, armor: { ...record.armor, points } }).available;
  return available === null ? points : scaledTo(points, available);
}

/** Points cut in proportion to `available` when they come to more (the largest remainders keep the odd points); unchanged when they fit. */
function scaledTo(points: AeroRecord["armor"]["points"], available: number): AeroRecord["armor"]["points"] {
  const have = Object.values(points).reduce((sum, n) => sum + n, 0);
  if (have <= available) return points;
  const scaled = Object.entries(points).map(([facing, n]) => ({ facing, exact: (n * available) / have }));
  const kept = scaled.map(({ facing, exact }) => ({ facing, n: Math.floor(exact), left: exact - Math.floor(exact) }));
  let spare = available - kept.reduce((sum, one) => sum + one.n, 0);
  for (const one of [...kept].sort((a, b) => b.left - a.left)) {
    if (spare <= 0) break;
    one.n += 1;
    spare -= 1;
  }
  return Object.fromEntries(kept.map(({ facing, n }) => [facing, n]));
}

/** Our correction of a large craft's armor: where the points read from the page weigh more than the structure lets it carry, the armor is cut to that limit and every facing
 * in proportion to what the limit buys. */
function fitVesselArmor(record: AeroRecord, catalog: Catalog): void {
  const armor = vessel(record, catalog)?.armor;
  if (!armor || armor.limitTons === null || armor.tonsOver === null || armor.tonsOver <= 0) return;
  record.armor = { ...record.armor, tons: armor.limitTons };
  const available = vessel(record, catalog)?.armor?.available;
  if (available !== null && available !== undefined) record.armor.points = scaledTo(record.armor.points, available);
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
  for (const mount of record.mounts) {
    const swapped = mount.equipmentId === null ? undefined : spec.convert.swap?.[mount.equipmentId];
    if (swapped !== undefined) {
      mount.equipmentId = swapped;
      mount.name = (catalog.rowFor(swapped, editionId) ?? catalog.byId(swapped))?.name ?? swapped;
    }
  }
  if (spec.convert.crew !== undefined) record.crew = spec.convert.crew;
  for (const [arc, equipmentId, tons] of spec.convert.ammo ?? []) {
    const row = catalog.rowFor(equipmentId, editionId) ?? catalog.byId(equipmentId);
    record.mounts.push({ id: `ammo-${String(record.mounts.length + 1)}`, equipmentId, name: row?.name ?? equipmentId, arc, amount: tons });
  }
  fitVesselArmor(record, catalog);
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
  "Copied out of BattleSpace, where the page's figures are: the weapon lines built from single weapons become those weapons, and the AR-10 lines, printed with no figures, are not carried. The armor, bays and ship systems are read from the page (the record's conversion note says how); the later book's construction checks the rest (the weights, the crew, the quarters), and where the page goes over one of its limits, our correction is in the notes that follow.";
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
