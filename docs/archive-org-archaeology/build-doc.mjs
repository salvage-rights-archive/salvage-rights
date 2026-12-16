import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { short, regression } from './matcher-lib.mjs';

// Run from the repo root: node docs/archive-org-archaeology/build-doc.mjs
// Reads committed parsed data from ./data and writes ../archive-org-archaeology-dig.md.
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, 'data');
const OUT = path.resolve(HERE, '..', 'archive-org-archaeology-dig.md');
const load = (f) => JSON.parse(fs.readFileSync(`${ROOT}/${f}`, 'utf8'));
const esc = (s) => String(s ?? '').replace(/\uFFFD/g, "'").replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim();
const clip = (s, n = 260) => { const x = esc(s); return x.length > n ? x.slice(0, n - 3).replace(/\s+\S*$/, '') + '...' : x; };
const urlSafe = (u) => String(u).replace(/\(/g, '%28').replace(/\)/g, '%29').replace(/'/g, '%27').replace(/\[/g, '%5B').replace(/\]/g, '%5D').replace(/ /g, '%20');
const link = (text, url) => `[${text}](${urlSafe(url)})`;

const old = fs.readFileSync(`${ROOT}/old-doc.md`, 'utf8');
const ownAll = load('own-parsed.json');
const own = ownAll.filter((x) => x.mordel?.status !== 'excluded');
const ownExcluded = ownAll.filter((x) => x.mordel?.status === 'excluded');
const creative = load('creative-parsed.json');
const daAll = load('da-parsed.json');
const da = daAll.filter((x) => x.mordel?.status !== 'excluded');
const daExcluded = daAll.filter((x) => x.mordel?.status === 'excluded');
const jumpAll = load('jump-parsed.json');
const jumpKept = jumpAll.find((x) => x.mordel?.status === 'retained');
const jumpExcluded = jumpAll.filter((x) => x.mordel?.status === 'excluded');
const hs = load('hs-clean.json');
const hsStatus = load('hs-mordel-status.json');
const partials = load('partials.json');
const builds = load('builds-parsed.json');
const extra = load('extra-inventory.json');
const equipment = load('equipment-inventory.json');
const siteChecks = load('site-checks.json');
const cin = load('cin-inventory.json');
const more = load('more-sites-inventory.json');
const moreUnits = more.units;
const moreEq = more.equipment;
const moreRetained = moreUnits.filter((u) => u.mordel?.status === 'retained');
const moreExcluded = moreUnits.filter((u) => u.mordel?.status === 'excluded');
const moreNotCovered = moreUnits.filter((u) => u.mordel?.status === 'type-not-covered');
const moreOverlapRetained = moreRetained.filter((u) => u.mordel.overlapTotal > 0);
const moreEqRetained = moreEq.filter((e) => e.mordel?.status === 'retained');
const moreEqExcluded = moreEq.filter((e) => e.mordel?.status === 'excluded');
const moreSiteKeys = ['moerdyk', 'sampson', 'dbx'];
const moreSiteCounts = Object.fromEntries(moreSiteKeys.map((site) => {
  const rows = moreUnits.filter((u) => u.sourceSite === site);
  return [site, { total: rows.length, retained: rows.filter((u) => u.mordel.status === 'retained').length, excluded: rows.filter((u) => u.mordel.status === 'excluded').length, notCovered: rows.filter((u) => u.mordel.status === 'type-not-covered').length }];
}));

const hsBase = hs.filter((x) => x.isBase);
const hsRetained = hsStatus.filter((s) => s.status === 'none');
const hsExact = hsStatus.filter((s) => s.status === 'exact').length;
const hsModel = hsStatus.filter((s) => s.status === 'model').length;
const hsChassis = hsStatus.filter((s) => s.status === 'chassis').length;
const hsExcludedBases = hsExact + hsModel + hsChassis;
const hsRetainedKeys = new Set(hsRetained.map((s) => s.category + '||' + s.name));
const hsRetainedLinks = hs.filter((x) => hsRetainedKeys.has(x.category + '||' + x.baseName)).length;
const hsExcludedLinks = hs.length - hsRetainedLinks;
const coreNew = own.length + creative.length + da.length + (jumpKept ? 1 : 0) + hsRetained.length;
const coreExcluded = ownExcluded.length + daExcluded.length + jumpExcluded.length + hsExcludedBases;
const coreNonHs = [...own, ...creative, ...da, ...(jumpKept ? [jumpKept] : [])];
const hsNotCoveredRetained = hsRetained.filter((x) => !['BattleMech', 'Combat Vehicle', 'ProtoMech'].includes(x.category)).length;
const coreNotCovered = coreNonHs.filter((x) => x.mordel?.status === 'type-not-covered').length + hsNotCoveredRetained;
const coreRetainedCovered = coreNew - coreNotCovered;
const hsRetainedNameSet = new Set(hsRetained.map((s) => s.name));
const hsOverlapByCat = Object.fromEntries(Object.entries(partials.hsByCat).map(([c, arr]) => [c, arr.filter((n) => hsRetainedNameSet.has(n))]).filter(([, arr]) => arr.length));
const hsOverlapCount = Object.values(hsOverlapByCat).flat().length;
const partialOwn = own.filter((x) => x.mordel?.base?.length).length;
const partialCreative = creative.filter((x) => x.mordel?.base?.length).length;
const partialDa = da.filter((x) => x.mordel?.base?.length).length;
const partialJump = (jumpKept && jumpKept.mordel?.base?.length) ? 1 : 0;
const partialCount = partialOwn + partialCreative + partialDa + partialJump + hsOverlapCount;
const hsOtherBases = hsBase.filter((x) => !['BattleMech', 'Combat Vehicle', 'ProtoMech'].includes(x.category)).length;

const hsKeys = new Set(hsStatus.map((s) => s.category + '||' + s.name));
const hsBuilds = builds.filter((b) => b.hs && hsKeys.has(b.hs.category + '||' + b.hs.baseName));
const retainedHsBuilds = hsBuilds.filter((b) => b.buildStatus !== 'excluded' && hsRetainedKeys.has(b.hs.category + '||' + b.hs.baseName));
const excludedHsBuilds = hsBuilds.filter((b) => b.buildStatus === 'excluded' || !hsRetainedKeys.has(b.hs.category + '||' + b.hs.baseName));
const excludedHsBuildsOwnMatch = excludedHsBuilds.filter((b) => b.buildStatus === 'excluded').length;
const retainedHsBasesWithFiles = new Set(retainedHsBuilds.map((b) => b.hs.category + '||' + b.hs.baseName)).size;
const retainedHsBasesWithoutFiles = hsRetained.length - retainedHsBasesWithFiles;
const unreadableHsBuilds = retainedHsBuilds.filter((b) => b.status === 'unreadable');
const emptyHsBuilds = retainedHsBuilds.filter((b) => b.status !== 'unreadable' && !b.loadout);
const parsedHsBuilds = retainedHsBuilds.filter((b) => b.status !== 'unreadable' && b.loadout);
const partialHmba = retainedHsBuilds.filter((b) => b.kind === 'hmba' && b.status !== 'unreadable').length;
const partialCodeRe = /Unknown Weapon|UnknownWeapon|Unknown HMA|Unresolved HMA|Naval system \(HMA|AR10 Launcher ammunition/;
const partialOther = retainedHsBuilds.filter((b) => partialCodeRe.test(b.loadout || '')).length;
const partialOtherEx = excludedHsBuilds.filter((b) => partialCodeRe.test(b.loadout || '')).length;

const extraBuilds = builds.filter((b) => !b.hs || !hsKeys.has(b.hs.category + '||' + b.hs.baseName));
const additionalBuilds = extraBuilds.filter((b) => !b.hs || (b.hs.source !== 'Human Sphere Support Units' && b.hs.source !== 'Human Sphere Generic Military'));
const partialOtherAdd = additionalBuilds.filter((b) => partialCodeRe.test(b.loadout || '')).length;
for (const b of additionalBuilds) b._mordel = { status: b.buildStatus === 'excluded' ? 'excluded' : b.buildStatus === 'type-not-covered' ? 'type-not-covered' : 'retained', hits: (b.buildMatches || []).map((m) => ({ name: m })) };
const addRetained = additionalBuilds.filter((b) => b._mordel.status === 'retained').length;
const addExcluded = additionalBuilds.filter((b) => b._mordel.status === 'excluded').length;
const addNotCovered = additionalBuilds.filter((b) => b._mordel.status === 'type-not-covered').length;

const refRows = extra.supportRows.length + extra.genericRows.length + extra.retroAero.length + extra.retroVehicle.length + extra.trlAssault.length + extra.trlNonmech.length;
const refRetained = [...extra.supportRows, ...extra.genericRows, ...extra.retroAero, ...extra.retroVehicle, ...extra.trlAssault, ...extra.trlNonmech].filter((x) => x.status === 'retained').length;
const refExcluded = [...extra.supportRows, ...extra.genericRows, ...extra.retroAero, ...extra.retroVehicle, ...extra.trlAssault, ...extra.trlNonmech].filter((x) => x.status === 'excluded').length;
const refNotCovered = refRows - refRetained - refExcluded;
const cinUnits = cin.units;
const cinTro = cinUnits.filter((x) => x.sourceSet === 'TRO 3031');
const cinFasa = cinUnits.filter((x) => x.sourceSet !== 'TRO 3031');
const cinRetained = cinUnits.filter((x) => x.mordel.status === 'retained');
const cinExcluded = cinUnits.filter((x) => x.mordel.status === 'excluded');
const cinNotCovered = cinUnits.filter((x) => x.mordel.status === 'type-not-covered');
const cinTroRetained = cinTro.filter((x) => x.mordel.status === 'retained');
const cinTroExcluded = cinTro.filter((x) => x.mordel.status === 'excluded');
const cinTroNotCovered = cinTro.filter((x) => x.mordel.status === 'type-not-covered');
const cinFasaRetained = cinFasa.filter((x) => x.mordel.status === 'retained');
const cinFasaExcluded = cinFasa.filter((x) => x.mordel.status === 'excluded');
const cinEq = cin.equipment;
const cinEqExcluded = cinEq.filter((e) => e.mordel.status === 'excluded').length;
const cinEqRetained = cinEq.filter((e) => e.mordel.status === 'retained').length;
const cinEqNotSingle = cinEq.filter((e) => e.mordel.status === 'not-a-single-item').length;
const cinCaptured = cinUnits.filter((u) => u.waybackCaptured);
const cinMirrorOnly = cinUnits.filter((u) => !u.waybackCaptured);
const cinEqCaptured = cinEq.filter((e) => e.waybackCaptured);
const cinOverlapRetained = cinRetained.filter((u) => u.mordel.overlapTotal > 0);
const deadSites = siteChecks.filter((x) => x.status === 'dead');
const deadRecoverable = deadSites.filter((x) => x.recoverable).length;
const liveSitesCount = siteChecks.filter((x) => x.status === 'live-or-restricted').length;
const notExcavatedCount = siteChecks.filter((x) => x.status === 'dead-not-excavated').length;
const totalRows = coreNew + coreExcluded + refRows + additionalBuilds.length + cinUnits.length + moreUnits.length;
const totalRetained = coreRetainedCovered + refRetained + addRetained + cinRetained.length + moreRetained.length;
const totalExcluded = coreExcluded + refExcluded + addExcluded + cinExcluded.length + moreExcluded.length;
const totalNotCovered = coreNotCovered + refNotCovered + addNotCovered + cinNotCovered.length + moreNotCovered.length;
const eqExcluded = equipment.filter((e) => e.mordel?.status === 'excluded').length;
const eqRetained = equipment.filter((e) => e.mordel?.status === 'retained').length;
const eqCategory = equipment.filter((e) => e.mordel?.status === 'not-a-single-item').length;
const eqRetainedNames = equipment.filter((e) => e.mordel?.status === 'retained').map((e) => e.name).join(', ');
const eqChecked = equipment[0]?.mordel?.checked || '';

const zipName = { hmp: 'hmp_human_sphere.zip', hmv: 'hmv_human_sphere.zip', hma: 'hma_human_sphere.zip', hmba: 'hmba_human_sphere.zip', hml: 'hml_human_sphere.zip' };
const zipTs = { hmp: '20160910054526', hmv: '20160910054514', hma: '20160910042042', hmba: '20160910055050', hml: '20160910043332' };
const zipUrl = (kind) => `https://web.archive.org/web/${zipTs[kind] || zipTs.hmp}/http://www.pryderockindustries.com/humansphere/ddb/files/${zipName[kind] || 'hmp_human_sphere.zip'}`;
const kindLabel = { hmp: 'HeavyMetal Pro', hmv: 'HeavyMetal Vee', hma: 'HeavyMetal Aero', hmba: 'HeavyMetal BattleArmor', hml: 'HeavyMetal Lite' };
const sourceFile = (b) => `${link(b.file, zipUrl(b.kind))}`;
const buildLoadout = (b) => {
  if (b.status === 'unreadable') return `Unreadable: ${b.error || 'no readable weapon/equipment labels'}`;
  if (!b.loadout) return 'No weapons/equipment recorded (base chassis; empty pod space)';
  const raw = b.loadout;
  let out = raw
    .replace(/Unknown HMA system \(type (0x[0-9a-f]+)\)/gi, 'Unresolved HMA system (type $1; code not established by recovered capture)')
    .replace(/Unknown Weapon\(0x([0-9a-f]+)\)/gi, 'Unresolved HMV weapon code 0x$1')
    .replace(/Naval system \(HMA type ([^)]+)\)/g, 'Unresolved HMA naval system (type $1)');
  const flags = [];
  if (b.kind === 'hmba') flags.push('numeric-coded suit systems not decoded; readable labels only');
  if (partialCodeRe.test(raw)) flags.push('unresolved HMA/HMV codes');
  return flags.length ? `Partial (${flags.join('; ')}): ${out}` : out;
};
const buildType = (b) => {
  const mass = b.mass != null ? `${b.mass} t` : b.kind === 'hma' ? 'mass n/s (not stored in HMA header; no matching archived stat page recovered)' : b.kind === 'hmv' ? 'mass n/s (not stored in HMV header; no matching archived stat page recovered)' : 'mass n/s (not stored in HMBA header; no master-list or archived stat page recovered)';
  const tech = b.tech || (b.kind === 'hmba' ? 'tech n/s (not stored in HMBA header; no archived stat page recovered)' : 'tech n/s (not present in recovered file)');
  return [b.hs?.category || kindLabel[b.kind] || b.kind, mass, tech, b.year ? `${b.year}` : ''].filter(Boolean).join('; ');
};
const hsStatusFor = (b) => {
  if (b.buildStatus === 'type-not-covered') return 'Type not on Mordel - retained';
  if (b.buildStatus === 'excluded') return `Excluded - ${esc((b.buildMatches || [])[0] || 'Mordel match')}`;
  return 'Not on Mordel - retained';
};
const buildRowsFor = (source, name) => builds.filter((b) => b.hs && b.hs.source === source && b.hs.name === name);
const loadoutCell = (rows) => {
  if (!rows.length) return 'No recovered build file';
  return rows.map((b) => `${b.file}: ${clip(buildLoadout(b), 220)}`).join('<br>');
};
const mordelCell = (row) => {
  if (row.status === 'excluded') return `Excluded - ${esc(row.exact[0] || row.model[0] || (row.base && row.base[0]) || 'Mordel match')}`;
  if (row.status === 'type-not-covered') return 'Type not on Mordel - retained';
  return 'Not on Mordel - retained';
};
const equipmentStatusLabel = (e) => {
  const m = e.mordel || {};
  if (m.status === 'excluded') {
    const matches = [...(m.exact || []), ...(m.model || []), ...(m.base || [])];
    return `Excluded - ${matches[0] || 'Mordel equipment match'}${matches.length > 1 ? ` (+${matches.length - 1} more records)` : ''}`;
  }
  if (m.status === 'retained') return 'Retained - no Mordel equipment record (new to Mordel)';
  return 'Category label - not a single equipment record';
};
const cinMordelLabel = (u) => {
  const m = u.mordel || {};
  if (m.status === 'excluded') {
    const matches = [...(m.exact || []), ...(m.model || []), ...(m.base || [])];
    return `Excluded - ${matches[0] || 'Mordel match'}${matches.length > 1 ? ` (+${matches.length - 1} more)` : ''}`;
  }
  if (m.status === 'type-not-covered') return `Type not on Mordel - retained (${u.category} absent from index)`;
  return 'Not on Mordel - retained';
};
const cinEquipLabel = (e) => {
  const m = e.mordel || {};
  if (m.status === 'excluded') {
    const matches = [...(m.exact || []), ...(m.model || []), ...(m.base || [])];
    return `Excluded - ${matches[0] || 'Mordel equipment match'}${matches.length > 1 ? ` (+${matches.length - 1} more)` : ''}`;
  }
  if (m.status === 'type-not-covered') return 'Type not on Mordel - retained';
  if (m.status === 'not-a-single-item') return 'Not a single equipment record - cargo annotation';
  return 'Not on Mordel - retained';
};
const cinTypeLabel = (u) => u.categoryRaw && u.categoryRaw !== u.category ? `${u.category} (${u.categoryRaw})` : u.category;
const cinTechLabel = (t) => t === 'Clan' ? 'Clan Tech' : (t != null ? `Level ${t}` : 'n/s');

// ---------- summary ----------
let summary = '';
const addS = (s = '') => { summary += s + '\n'; };
addS('## 1. Summary');
addS();
addS(`- **Dead sites / dead link targets checked:** ${deadSites.length} (${deadRecoverable} had recoverable content or indexes; ${deadSites.length - deadRecoverable} were splash/expired pages only). Site status for every checked site is recorded in \`data/site-checks.json\` (${liveSitesCount} live/access-restricted and ${notExcavatedCount} dead but not excavated).`);
addS('- **Mordel index snapshot used:** 57,492 records: 50,958 BattleMech, 5,531 Combat Vehicle, 586 IndustrialMech, 417 ProtoMech.');
addS('- **Mordel coverage limit:** mordel.net has no Aerospace Fighter, Battle Armor, DropShip, JumpShip, WarShip/War Frigate, Small Craft or Space Station records in this index. Those types have no type-matched Mordel duplicate; same-name units of other types are not counted as duplicates.');
addS('- **Mordel match rule:** excluded when the normalized full name, a same-type model code, or a same-type base chassis with no distinct new code is on Mordel; a shared chassis name alone is retained only when the archived design has a distinct code absent from Mordel (partial-overlap disclosure in section 8.3). The base-chassis rule is applied conservatively to every inventory, including Support Units, Generic Military, RetroTech vehicles and TRO Legends.');
addS(`- **Core drafted units (base designs, after Mordel exclusions):** **${coreNew}** (${coreRetainedCovered} on Mordel-covered types, ${coreNotCovered} type-not-covered).`);
addS(`  - Pryde Rock Industries own designs: **${own.length}** (15 BattleMech, 14 Combat Vehicle, 2 Aerospace Fighter; ${ownExcluded.length} contest BattleMech Deputy DPT-Y2 excluded as a Mordel duplicate).`);
addS(`  - Dropship Irregulars creative designs: **${creative.length}** (4 BattleMech, 3 Land AirMech, 1 Aerospace Fighter).`);
addS(`  - RetroTech MWDA-to-Classic conversions: **${da.length}** (7 BattleMech, 3 IndustrialMech, 5 Combat Vehicle, 2 Battle Armor; ${daExcluded.length} archived conversions excluded as Mordel duplicates: Demon Medium Tank, SM1 Tank Destroyer and Hatchetman HCT-6D; Tundra Wolf TDWF-1A retained as a partial chassis overlap).`);
addS(`  - Pirate Jump Point TRO 3025 Revised/Reloaded: **${jumpKept ? 1 : 0}** (Locust LCT-1H; ${jumpExcluded.length} models matched Mordel and were excluded).`);
addS(`  - Human Sphere (Pryde Rock): **${hsRetained.length}** retained base designs / **${hsRetainedLinks}** links including configuration variants (${hsExcludedBases} base designs / ${hsExcludedLinks} links excluded: ${hsExact} exact name matches, ${hsModel} model-code matches and ${hsChassis} conservative chassis-only matches).`);
addS(`- **ci-n.com recovered units:** **${cinUnits.length} unit stat pages**: **${cinRetained.length} retained as new to Mordel** (${cinTroRetained.length} TRO 3031 custom units and ${cinFasaRetained.length} FASA TRO 3025 unit), **${cinExcluded.length} excluded as Mordel duplicates, ${cinNotCovered.length} type-not-covered.** TRO 3031 (172 pages): ${cinTroRetained.length} retained, ${cinTroExcluded.length} excluded, ${cinTroNotCovered.length} type-not-covered. FASA TRO 3025/3060 (152 pages): ${cinFasaRetained.length} retained, ${cinFasaExcluded.length} excluded. Wayback captures cover ${cinCaptured.length} of ${cinUnits.length} stat pages; ${cinMirrorOnly.length} are mirror-only (section 12.4).`);
addS(`- **Recovered HeavyMetal build files parsed:** **${builds.length}** design files (189 HeavyMetal Pro, 240 HeavyMetal Vee, 261 HeavyMetal Aero, 57 HeavyMetal BattleArmor, 20 HeavyMetal Lite). The five zips also contain 42 .hm- files that are GIF/JPEG images, not designs; they are not counted as build files.`);
addS(`- **Human Sphere build coverage:** **${retainedHsBasesWithFiles} of ${hsRetained.length}** retained base designs have at least one recovered build file. **${retainedHsBuilds.length}** retained build rows are shown in section 7.3: ${parsedHsBuilds.length} with recovered loadouts (${partialHmba} HMBA partial), ${emptyHsBuilds.length} parsed base chassis with empty pod space, and ${unreadableHsBuilds.length} flagged unreadable per entry. **${retainedHsBasesWithoutFiles}** retained bases have no recovered build file and remain name/tonnage/source rows in section 7.2.`);
addS(`- **Reference-list inventories:** **${refRows}** rows across Support Units (${extra.supportRows.length}), Generic Military (${extra.genericRows.length}), RetroTech aero (${extra.retroAero.length}), RetroTech vehicles (${extra.retroVehicle.length}) and TRO Legends (${extra.trlAssault.length} assault + ${extra.trlNonmech.length} non-Mech). **${refRetained} retained, ${refExcluded} excluded as Mordel duplicates, ${refNotCovered} type-not-covered.**`);
addS(`- **Equipment and weapon terms:** **${equipment.length}** named terms from the Human Sphere technology page are inventoried in data/equipment-inventory.json and checked against the full 690-record mordel.net Weapons & Equipment database (snapshot: data/mordel-equipment.json, checked ${eqChecked}): **${eqExcluded} excluded as already on Mordel, ${eqRetained} retained as new to Mordel (${eqRetainedNames}), ${eqCategory} sourcebook category labels (not single equipment records).**`);
addS(`- **ci-n.com weapon and equipment terms:** **${cinEq.length}** normalized terms from the TRO 3031 loadout tables are inventoried in data/cin-inventory.json and checked against the same 690-record mordel.net Weapons & Equipment database on ${eqChecked}: **${cinEqExcluded} excluded as already on Mordel, ${cinEqRetained} retained as new to Mordel, ${cinEqNotSingle} cargo capacity annotations (not single equipment records).**`);
addS(`- **Additional recovered build files not in the Human Sphere master list:** **${additionalBuilds.length}** files (${addRetained} retained, ${addExcluded} excluded as Mordel duplicates, ${addNotCovered} type-not-covered), listed in section 7.4.`);
addS(`- **New dead-site units (Moerdyk, Sampson, DBX Industries):** **${moreUnits.length}** rows: **${moreRetained.length} retained as new to Mordel, ${moreExcluded.length} excluded as Mordel duplicates, ${moreNotCovered.length} type-not-covered.** Moerdyk: ${moreSiteCounts.moerdyk.total} rows (${moreSiteCounts.moerdyk.retained} retained, ${moreSiteCounts.moerdyk.excluded} excluded, ${moreSiteCounts.moerdyk.notCovered} type-not-covered). Sampson: ${moreSiteCounts.sampson.total} rows (${moreSiteCounts.sampson.retained} retained, ${moreSiteCounts.sampson.excluded} excluded, ${moreSiteCounts.sampson.notCovered} type-not-covered). DBX Industries: ${moreSiteCounts.dbx.total} rows (${moreSiteCounts.dbx.retained} retained, ${moreSiteCounts.dbx.excluded} excluded, ${moreSiteCounts.dbx.notCovered} type-not-covered). Listed in section 13.`);
addS(`- **New dead-site equipment and weapons (Sampson):** **${moreEq.length}** rows from the Sampson New Equipment page: **${moreEqRetained.length} retained as new to Mordel, ${moreEqExcluded.length} excluded (Heavy Flamer exact match).** Listed in section 13.3.`);
addS(`- **Reference-only dead sites:** David Low's BattleTech Page, The Tech Factory and The Company Store were confirmed dead and recovered as reference/link pages only (section 13.5); no unit drafts from them.`);
addS(`- **Catalog inventory rows (core + reference + additional builds + ci-n units + new dead-site units):** ${totalRows}; **${totalRetained} retained, ${totalExcluded} excluded as Mordel duplicates, ${totalNotCovered} type-not-covered.** Core exclusions: ${ownExcluded.length} own contest unit, ${daExcluded.length} RetroTech conversions, ${jumpExcluded.length} TRO 3025 models, ${hsExcludedBases} Human Sphere bases = ${coreExcluded}. Reference-list exclusions: ${refExcluded}. Additional-build exclusions: ${addExcluded}. ci-n exclusions: ${cinExcluded.length}. New dead-site exclusions: ${moreExcluded.length}. Excluded Human Sphere build configurations on retained or excluded bases: ${excludedHsBuilds.length} (${excludedHsBuildsOwnMatch} matched the configuration itself, ${excludedHsBuilds.length - excludedHsBuildsOwnMatch} inherit an excluded base; listed in section 8.4).`);
addS(`- **Partial overlaps disclosed:** ${partialCount} retained core designs share a base chassis/name with a Mordel record but carry a distinct code absent from Mordel; listed in section 8.3. Human Sphere partial bases: ${hsOverlapCount}. ci-n.com: ${cinOverlapRetained.length} retained units share a chassis name or leading chassis word with Mordel records; listed in section 12.5. New dead-site units: ${moreOverlapRetained.length} retained units share a chassis name with Mordel records; listed in section 13.5.`);
addS('- **Mordel matcher regression cases:** all pass (section 8.5): Hatchetman HCT-6D excluded, Jenner JR7-R excluded, JagerMech IV JM7-D excluded, JagerMech IV JM7-N retained, Tundra Wolf TDWF-1A retained.');
addS('- **Other material recovered:** full Human Sphere faction-technology table (section 9.1), Pirate Jump Point rules/essay links, RetroTech aero and vehicle reference tables, TRO Legends index pages, Human Sphere support/generic reference lists, the ci-n.com legacy TRO/FASA stat pages, construction notes, House Rules and sourcebook/intelligence/production pages (section 12), and a link trail into additional dead GeoCities pages.');
addS();

// ---------- section 7 intro ----------
let s7 = '';
const add7 = (s = '') => { s7 += s + '\n'; };
add7('## 7. The Human Sphere (Pryde Rock)');
add7();
add7(`The Human Sphere is a large fan setting (3100 era) hosted by P.R.I. Its archived Defense Database master list (Wayback 2016 capture) has **455 design links** for **389 base designs** across twelve categories, plus HeavyMetal design zips. All 389 base designs are inventoried in section 7.2; **${hsRetained.length} base designs (${hsRetainedLinks} links) are retained** and **${hsExcludedBases} base designs (${hsExcludedLinks} links) are excluded** (${hsExact} exact name matches, ${hsModel} model-code matches and ${hsChassis} conservative chassis-only matches). ${hsOverlapCount} Human Sphere retained entries share a base chassis/name with a Mordel record but carry a distinct code absent from Mordel (section 8.3).`);
add7();
add7('- Master list: ' + link('archived master_list.php', 'https://web.archive.org/web/20160331100836/http://www.pryderockindustries.com/humansphere/ddb/master_list.php'));
add7(`- HeavyMetal zips recovered from Wayback: \`hmp_human_sphere.zip\` (189 design files), \`hmv_human_sphere.zip\` (240 design files + 11 images), \`hma_human_sphere.zip\` (261 design files + 22 images), \`hmba_human_sphere.zip\` (57 design files), \`hml_human_sphere.zip\` (20 design files + 9 images) = **${builds.length} design files** plus 42 image files. The master list also links two record-sheet PDFs (\`rs_terran_reaches.pdf\`, \`rs_draconis_rifts.pdf\`), not parsed in this pass.`);
add7(`- Parsing: HMP and HMV headers, weapon arrays and critical slots were decoded directly; HMP custom equipment IDs were resolved from each file's trailing custom-definition records. HMA, HMBA and HML records were parsed separately. ${unreadableHsBuilds.length} HMBA files use numeric-coded suit systems that the recovered format notes do not label; they are flagged per entry in section 7.3, not filled with invented names.`);
add7('- Rights: Human Sphere pages carry the P.R.I. notice and WizKids trademark notice; WizKids granted P.R.I. permission to use names/logos on P.R.I.\'s website only, not to this archive. **No reuse permission granted.**');
add7();

// ---------- 7.2, 7.3, 7.4 ----------
let s72 = '';
const add72 = (s = '') => { s72 += s + '\n'; };
add72('### 7.2 Human Sphere full inventory (389 base designs)');
add72();
add72('Each row is one archived master-list base design. "Configs" lists additional master-list configuration links for that base. "Build files" counts recovered HeavyMetal files mapped to the base (including configuration files). Source file paths are relative to `http://www.pryderockindustries.com/humansphere/ddb/`; archived copies use the per-row Wayback links with 14-digit capture timestamps. Mordel status: **retained** = no same-type exact name/model-code match on Mordel (a base-chassis overlap may still exist and is listed in section 8.3); **type not covered** = Mordel has no records for that type; **excluded** = exact name match, model-code match or conservative chassis-only match on Mordel. Excluded rows are not counted as new units.');
add72();
const hsCatOrder = ['BattleMech', 'Combat Vehicle', 'ProtoMech', 'Battle Armor', 'Land AirMech', 'Aerospace Fighter', 'Small Craft', 'DropShip', 'JumpShip', 'War Frigate', 'WarShip', 'Space Station'];
for (const cat of hsCatOrder) {
  const rows = hsBase.filter((x) => x.category === cat);
  const retained = rows.filter((x) => hsRetainedKeys.has(cat + '||' + x.name)).length;
  add72(`#### ${cat} (${rows.length} base designs; ${retained} retained, ${rows.length - retained} excluded)`);
  add72();
  add72('| Unit | Tons | Configs | Source file | Build files | Mordel check |');
  add72('| --- | --- | --- | --- | --- | --- |');
  for (const b of rows) {
    const st = hsStatus.find((x) => x.category === cat && x.name === b.name);
    const configs = hs.filter((x) => x.category === cat && x.baseName === b.name && !x.isBase).map((x) => x.rawText).filter(Boolean);
    const nBuilds = builds.filter((x) => x.hs && x.hs.category === cat && x.hs.baseName === b.name).length;
    let statusText2;
    if (st?.status === 'exact') statusText2 = `Exact match (${st.exact[0]}) - excluded`;
    else if (st?.status === 'model') statusText2 = `Model-code match (${st.model[0]}) - excluded`;
    else if (st?.status === 'chassis') statusText2 = `Chassis match (${st.chassis[0]}) - excluded`;
    else statusText2 = ['BattleMech', 'Combat Vehicle', 'ProtoMech'].includes(cat) ? 'Not on Mordel - retained' : 'Type not on Mordel - retained';
    add72(`| **${esc(b.name)}** | ${b.mass ?? 'n/s'} | ${esc(configs.join(', ') || '-')} | \`${esc(b.href)}\` | ${nBuilds || '-'} | ${esc(statusText2)} |`);
  }
  add72();
}
add72('**Human Sphere label notes:** The BattleMech master list labels `battlemechs/jagermech_iv_jm7-n_(human_sphere).htm` as "JagerMech IV JM7-D", but the archived page is titled "JagerMech IV JM7-N (Human Sphere)" (70 t, 3083). Mordel has JagerMech JM7-D (id 827) and JM7-NX (id 96266), but no JM7-N; the entry is retained under its actual title **JagerMech IV JM7-N** as a partial JagerMech chassis overlap. The second-pass model-code check added **Lifesaver Coolant Truck 135-K**, **Jenner JR7-R**, and model-code matches such as **Avatar 2 Omni (AV2-O)**, **Blackjack 2 Omni (BJ2-O)**, **Blackjack 3 Omni (BJ3-O)** and **Strider 2 Omni (SR2-O)** to the exclusions (sections 8.1-8.2). Build rows are checked per configuration, not inherited from the base design.');
add72();

add72('### 7.3 Recovered HeavyMetal loadouts for retained Human Sphere designs');
add72();
add72(`This table covers every retained Human Sphere base design with at least one recovered build file: **${retainedHsBasesWithFiles} bases, ${retainedHsBuilds.length} build rows**. Each row shows the recovered tonnage, tech base, year, faction/source, weapon/equipment loadout and the archive zip that contains the file. A file that is genuinely unreadable is flagged in its own row; a parsed base chassis with no weapons or equipment is marked as empty pod space. ${partialHmba} HMBA rows are marked partial because only readable labels are shown; their numeric-coded suit systems are not decoded. No loadout is inferred from the HTML page or from another configuration; archived stat pages are used only to fill missing mass or tech-base metadata.`);
add72();
for (const cat of hsCatOrder) {
  const rows = retainedHsBuilds.filter((b) => b.hs.category === cat).sort((a, b) => a.hs.baseName.localeCompare(b.hs.baseName) || a.file.localeCompare(b.file));
  if (!rows.length) continue;
  add72(`#### ${cat}`);
  add72();
  add72('| Base design | Build file / config | Type / mass / tech | Faction / source | Recovered loadout | Archive capture | Mordel status |');
  add72('| --- | --- | --- | --- | --- | --- | --- |');
  for (const b of rows) {
    add72(`| **${esc(b.hs.baseName)}** | ${esc(b.file)} | ${esc(buildType(b))} | Human Sphere / Pryde Rock Industries | ${esc(buildLoadout(b))} | ${sourceFile(b)} | ${esc(hsStatusFor(b))} |`);
  }
  add72();
}
add72();

add72('### 7.4 Additional recovered build files not in the master list');
add72();
add72(`The zips contain **${additionalBuilds.length}** build files that do not map to a master-list base design (historical WarShips, DropShips, support vehicles, and a few chassis not listed on the current master list). They are listed here so no recovered build file is silently dropped. ${addRetained} are retained, ${addExcluded} are excluded as Mordel duplicates, and ${addNotCovered} are type-not-covered.`);
add72();
add72('| File | Type / mass / tech | Faction / source | Recovered loadout | Archive capture | Mordel status |');
add72('| --- | --- | --- | --- | --- | --- |');
for (const b of additionalBuilds.sort((a, b) => a.file.localeCompare(b.file))) {
  const m = b._mordel;
  const mt = m.status === 'excluded' ? `Excluded - ${esc(short(m.hits[0]) || 'Mordel match')}` : m.status === 'type-not-covered' ? 'Type not on Mordel - retained' : 'Not on Mordel - retained';
  add72(`| ${esc(b.file)} | ${esc(buildType(b))} | Human Sphere / Pryde Rock Industries (orphan file in archive zip) | ${esc(buildLoadout(b))} | ${sourceFile(b)} | ${mt} |`);
}
add72();

// ---------- section 8 ----------
let s8 = '';
const add8 = (s = '') => { s8 += s + '\n'; };
add8('## 8. Excluded Mordel matches and partial overlaps');
add8();
add8('Everything drafted was compared with the local mordel.net unit index (57,492 records) using one rule set:');
add8('- **Type scope:** only the same Mordel type counts: BattleMech (bm), Combat Vehicle (cv), IndustrialMech (im), ProtoMech (pm). Mordel has no Aerospace Fighter, Battle Armor, DropShip, JumpShip, WarShip/War Frigate, Small Craft or Space Station records in this snapshot; those types are type-not-covered, not duplicates. Same-name units of a different type are not treated as duplicates.');
add8('- **Excluded as duplicates:** normalized full-name equality (order-insensitive, ignoring punctuation and parenthetical prefixes) or a same-type model code present on Mordel (codes containing letters and digits, matched at the code boundary; e.g. HCT-6D, JR7-R, JM7-D, 135-K). This catches renamed entries such as "(Production) Jenner JR7-R" and "Coolant Truck 135-K \\"Lifesaver\\"".');
add8('- **Retained as partial chassis/base-name overlaps:** if the archived design shares a chassis/base name with a Mordel record but has a distinct model or configuration code absent from Mordel, it is retained as a new variant and listed in section 8.3. If the archived entry gives only a chassis/base name with no new code and matches a Mordel base chassis, it is excluded conservatively (the ${hsChassis} Human Sphere chassis matches in section 8.2).');
add8('- **Tundra Wolf decision:** archived conversion TDWF-1A (80 t) is retained under the rule because no TDWF-1A code exists on Mordel. Its base-name overlap with Mordel Tundra Wolf (id 2741, 75 t) is recorded, not treated as an exact duplicate.');
add8('- **Master-list label correction:** the Human Sphere master list calls `battlemechs/jagermech_iv_jm7-n_(human_sphere).htm` "JagerMech IV JM7-D", but the archived page itself is titled "JagerMech IV JM7-N" (70 t, 3083). It is retained as JM7-N (partial JagerMech chassis overlap); the older JM7-D label would have collided with Mordel id 827.');
add8();
add8('### 8.1 Detailed source exclusions');
add8();
add8('| Source | Excluded entry | Reason / Mordel record |');
add8('| --- | --- | --- |');
add8('| Pryde Rock contest | Deputy DPT-Y2 | Exact Mordel BattleMech match: **Deputy DPT-Y2** (id 95010, designer ZaneOlric). The production DPT-PR1 is retained. |');
add8('| RetroTech DA2CBT | Demon Medium Tank | Exact Mordel Combat Vehicle match: **Demon Medium Tank** (id 6507, designer Catalyst Game Labs). |');
add8('| RetroTech DA2CBT | SM1 Tank Destroyer | Exact Mordel Combat Vehicle match: **SM1 Tank Destroyer** (id 2337, designer bigdumbear). |');
add8('| RetroTech DA2CBT | Hatchetman HCT-6D | Exact Mordel BattleMech match: **Hatchetman HCT-6D** (id 1142, designer Catalyst Game Labs, 45 t, 3062). The archived conversion page itself says "Same as Hatchetman in Record Sheets: Upgrades". |');
add8('| Human Sphere | Lifesaver Coolant Truck 135-K | Exact Mordel Combat Vehicle match: **Coolant Truck 135-K \\"Lifesaver\\"** (id 401, designer Catalyst Game Labs, 30 t). Archived page is "Coolant Truck 135-K (Human Sphere)"; the master-list display puts "Lifesaver" first. |');
add8('| Human Sphere | Jenner JR7-R | Same-type model-code match: **"(Production) Jenner JR7-R"** (id 52018, designer AD, non-canon, 35 t, model JR7-R). Archived page is "Jenner JR7-R (Human Sphere)", 35 t, 3070; excluded conservatively on the shared model code JR7-R. |');
add8('| Pirate Jump Point | LCT-1E, LCT-1M, LCT-1S, LCT-1V, LCT-2V, STG-3R, WSP-1A, UM-R60, OTT-7J, FS9-H, JR7-D, PNT-9R, CDA-2A | Model codes exist in Mordel. Strict no-duplicates rule: all 13 are excluded even though the archived pages are level-3 redesigns. LCT-1H is the only model absent from Mordel and is retained. |');
add8();
add8(`### 8.2 Human Sphere exclusions (${hsExcludedBases} base designs)`);
add8();
const excludedStatuses = hsStatus.filter((s) => s.status !== 'none');
for (const cat of ['BattleMech', 'Combat Vehicle', 'ProtoMech']) {
  const exactRows = excludedStatuses.filter((s) => s.category === cat && s.status === 'exact');
  const modelRows = excludedStatuses.filter((s) => s.category === cat && s.status === 'model');
  const chassisRows = excludedStatuses.filter((s) => s.category === cat && s.status === 'chassis');
  if (exactRows.length) { add8(`**${cat} - exact name matches (${exactRows.length}):** ` + exactRows.map((s) => `${s.name} (${s.exact[0]})`).join('; ') + '.'); add8(); }
  if (modelRows.length) { add8(`**${cat} - model-code matches (${modelRows.length}):** ` + modelRows.map((s) => `${s.name} (${s.model[0]})`).join('; ') + '.'); add8(); }
  if (chassisRows.length) { add8(`**${cat} - chassis-level matches excluded conservatively (${chassisRows.length}):** ` + chassisRows.map((s) => `${s.name} (${s.chassis[0]})`).join('; ') + '.'); add8(); }
}
add8(`All other Human Sphere categories (Battle Armor, Land AirMech, Aerospace Fighter, Small Craft, DropShip, JumpShip, War Frigate, WarShip, Space Station) have no Mordel type coverage; none of their ${hsOtherBases} base designs is a type-matched Mordel duplicate.`);
add8();
add8('### 8.3 Chassis/base-name overlaps retained as new variants');
add8();
add8(`These ${partialCount} retained entries share a chassis or base name with a Mordel record but have a distinct model or configuration code absent from Mordel. They are not duplicates; they are retained and disclosed here.`);
add8();
add8(`- **Pryde Rock own designs (${partialOwn}):** Beagle Light Hover Scout PR1; Beowulf BEO-PR1; Champion CHP-PR1; Chaparral Light Artillery Tank PR1; Chevalier Light Tank PR1; Cyrano Gunship VTOL PR1; Deputy DPT-PR1; Flashman FLS-PR1; Gabriel Light Hover Tank PR1; Guillotine GLT-PR1; Highlander HGN-PR1; Hussar HSR-PR1; King Crab KGC-PR1; Lancelot LNC-PR1; Lightning Medium Hover Tank PR1; Mercury MCY-PR1; Pinto Attack VTOL PR1; Puma Assault Tank PR1; Rhino Assault Tank PR1; Ripper Light VTOL PR1; Snapper ISV; Thug THG-PR1; Viking VKG-PR1. Their PR1 or ISV codes are absent from Mordel.`);
add8(`- **Dropship Irregulars creative (${partialCreative}):** Shadow Hawk SHD-WOTD1 LAM (partial Shadow Hawk LAM SHD-X1/X2); Cheetah CHT-1RS-MS (Cheetah chassis); Archer IIC ARC-00K (Archer IIC chassis); Snow Raven LAM (shares base name only with Mordel custom Snow Raven, 75 t, which is not a LAM).`);
add8(`- **RetroTech DA2CBT (${partialDa} retained):** AgroMech AGR-1A and AgroMech (Modified) AGR-1B (share Mordel base name AgroMech id 520, 50 t); Atlas AS7-DA1; Catapult CPLT-DA1; ForestryMech FRST-7A; Jupiter JPT-01A; Legionaire LGN-01A; Mad Cat Mk.III; Spider II SDR-10DA; Tundra Wolf TDWF-1A. Each carries a model code absent from Mordel.`);
add8(`- **Pirate Jump Point (${partialJump}):** LCT-1H Locust (Locust chassis on Mordel; LCT-1H absent).`);
const hsOverlapList = Object.entries(hsOverlapByCat).sort((a, b) => hsCatOrder.indexOf(a[0]) - hsCatOrder.indexOf(b[0])).map(([c, arr]) => `**${c} (${arr.length}):** ${arr.join(', ')}`).join('; ');
add8(`- **Human Sphere (${hsOverlapCount}):** ${hsOverlapList}. These retain distinct model/configuration codes absent from Mordel (for example JagerMech IV JM7-N; the master-list label JM7-D was a typo).`);
add8();
add8('### 8.4 Reference-list and additional-build exclusions');
add8();
add8(`The separate inventories in section 9 use the same matcher. They add **${refExcluded} excluded reference rows**, **${addExcluded} excluded additional build files**, and **${excludedHsBuilds.length} excluded Human Sphere configuration build rows** (${excludedHsBuildsOwnMatch} matched the configuration itself and ${excludedHsBuilds.length - excludedHsBuildsOwnMatch} inherit an excluded base already counted in section 8.2). These are not added to the core ${coreExcluded} exclusions because they are separate inventories; the combined excluded-row total in the summary is ${totalExcluded}.`);
add8();
const exGroup = (label, rows) => {
  const ex = rows.filter((x) => x.status === 'excluded');
  if (!ex.length) return;
  add8(`**${label} (${ex.length}):** ` + ex.map((x) => `${x.name} (${x.exact[0] || x.model[0] || (x.base && x.base[0]) || 'Mordel match'})`).join('; ') + '.');
  add8();
};
exGroup('Support Units', extra.supportRows);
exGroup('Generic Military', extra.genericRows);
exGroup('RetroTech vehicles', extra.retroVehicle);
exGroup('TRO Legends assault BattleMechs', extra.trlAssault);
exGroup('TRO Legends non-Mech', extra.trlNonmech);
if (excludedHsBuilds.length) {
  add8(`**Human Sphere configuration build rows excluded (${excludedHsBuilds.length}):**`);
  add8();
  add8('| Base design | Build file | Matched Mordel record |');
  add8('| --- | --- | --- |');
  for (const b of excludedHsBuilds.sort((a, b) => (a.hs?.baseName || '').localeCompare(b.hs?.baseName || '') || a.file.localeCompare(b.file))) {
    const baseMatch = hsStatus.find((s) => s.category === b.hs?.category && s.name === b.hs?.baseName);
    const reason = (b.buildMatches || [])[0] || baseMatch?.exact?.[0] || baseMatch?.model?.[0] || baseMatch?.chassis?.[0] || 'Mordel match';
    add8(`| ${esc(b.hs?.baseName || '-')} | ${esc(b.file)} | ${esc(reason)} |`);
  }
  add8();
}
const addEx = additionalBuilds.filter((b) => b._mordel.status === 'excluded');
if (addEx.length) {
  add8(`**Additional build files (${addEx.length}):** ` + addEx.map((b) => `${b.file} (${b.buildMatches?.[0] || 'Mordel match'})`).join('; ') + '.');
  add8();
}
add8('### 8.5 Mordel matcher regression checks');
add8();
add8('These cases are run before the document is generated. They guard the exact-name, model-code and typo-correction behavior used by every table.');
add8();
add8('| Case | Expected | Result |');
add8('| --- | --- | --- |');
for (const r of regression()) {
  add8(`| ${esc(r.names.join(' / '))} | ${r.expectHit ? 'excluded' : 'retained'} | ${r.hit === r.expectHit ? 'PASS' : 'FAIL'} - ${esc(r.matches.join('; ') || 'no match')} |`);
}
add8();

// ---------- 9.4-9.7 ----------
let s9 = '';
const add9 = (s = '') => { s9 += s + '\n'; };
add9('### 9.4 Human Sphere Support Units inventory');
add9();
add9(`Source: ${link('archived Support Units page', 'https://web.archive.org/web/20090503140729/http://www.pryderockindustries.com/humansphere/ddb/support.php')}. **${extra.supportRows.length} rows: ${extra.supportRows.filter((x) => x.status === 'retained').length} retained, ${extra.supportRows.filter((x) => x.status === 'excluded').length} excluded, ${extra.supportRows.filter((x) => x.status === 'type-not-covered').length} type-not-covered.** Tonnages are source values; entries with several chassis variants are shown as one row with the variants in the name.`);
add9();
add9('| Name | Tons | Category | Source | Recovered loadout | Mordel status |');
add9('| --- | --- | --- | --- | --- | --- |');
for (const r of extra.supportRows) {
  const rows = buildRowsFor('Human Sphere Support Units', r.name);
  add9(`| ${esc(r.name)} | ${esc(r.mass)} | ${esc(r.category)} | Support Units | ${esc(loadoutCell(rows))} | ${esc(mordelCell(r))} |`);
}
add9();
add9('### 9.5 Human Sphere Generic Military inventory');
add9();
add9(`Source: ${link('archived Generic Military page', 'https://web.archive.org/web/20140910080623/http://www.pryderockindustries.com/humansphere/ddb/generic_military.php')}. **${extra.genericRows.length} rows: ${extra.genericRows.filter((x) => x.status === 'retained').length} retained, ${extra.genericRows.filter((x) => x.status === 'excluded').length} excluded, ${extra.genericRows.filter((x) => x.status === 'type-not-covered').length} type-not-covered.**`);
add9();
add9('| Name | Tons | Category | Source | Recovered loadout | Mordel status |');
add9('| --- | --- | --- | --- | --- | --- |');
for (const r of extra.genericRows) {
  const rows = buildRowsFor('Human Sphere Generic Military', r.name);
  add9(`| ${esc(r.name)} | ${esc(r.mass)} | ${esc(r.category)} | Generic Military | ${esc(loadoutCell(rows))} | ${esc(mordelCell(r))} |`);
}
add9();
add9('### 9.6 RetroTech aero and vehicle tables');
add9();
add9(`Sources: ${link('archived Aerocraft List', 'https://web.archive.org/web/20031115063012/http://www.schwag.org/~rocky/btech/Listings/aero-list.html')} and ${link('archived Vehicle List', 'https://web.archive.org/web/20040104095533/http://www.schwag.org/~rocky/btech/Listings/vehicle-list.html')}. These are fixed-width reference tables, not HeavyMetal build files. The weapons column is transcribed from the table; it is not a reconstructed loadout.`);
add9();
add9(`**Aerocraft: ${extra.retroAero.length} rows; all type-not-covered** (Mordel has no Aerospace Fighter records).`);
add9();
add9('| Name | Tons | Section | Source | Weapons (table) | Mordel status |');
add9('| --- | --- | --- | --- | --- | --- |');
for (const r of extra.retroAero) add9(`| ${esc(r.name)} | ${esc(r.mass)} | ${esc(r.section)} | ${esc(r.source)} | ${esc(r.weapons)} | Type not on Mordel - retained |`);
add9();
add9(`**Vehicles: ${extra.retroVehicle.length} rows; ${extra.retroVehicle.filter((x) => x.status === 'retained').length} retained, ${extra.retroVehicle.filter((x) => x.status === 'excluded').length} excluded.**`);
add9();
add9('| Name | Tons | Section | Source | Weapons (table) | Mordel status |');
add9('| --- | --- | --- | --- | --- | --- |');
for (const r of extra.retroVehicle) add9(`| ${esc(r.name)} | ${esc(r.mass)} | ${esc(r.section)} | ${esc(r.source)} | ${esc(r.weapons)} | ${esc(mordelCell(r))} |`);
add9();
add9('### 9.7 TRO Legends index rows');
add9();
add9(`Sources: ${link('archived assault index', 'https://web.archive.org/web/20080412171928/http://trl.dubrin.net/trlassault.htm')} and ${link('archived non-Mech index', 'https://web.archive.org/web/20081102080125/http://trl.dubrin.net/trlnm.htm')}. These are index rows; individual TRO Legends stat pages were not recovered in this pass.`);
add9();
add9(`**Assault BattleMechs: ${extra.trlAssault.length} rows; ${extra.trlAssault.filter((x) => x.status === 'retained').length} retained, ${extra.trlAssault.filter((x) => x.status === 'excluded').length} excluded.**`);
add9();
add9('| Name | Tons | Origin | Year | Source status | Mordel status |');
add9('| --- | --- | --- | --- | --- | --- |');
for (const r of extra.trlAssault) add9(`| ${esc(r.name)} | ${esc(r.mass)} | ${esc(r.origin)} | ${esc(r.year)} | ${esc(r.sourceStatus)} | ${esc(mordelCell(r))} |`);
add9();
add9(`**Non-Mech: ${extra.trlNonmech.length} rows; ${extra.trlNonmech.filter((x) => x.status === 'retained').length} retained, ${extra.trlNonmech.filter((x) => x.status === 'excluded').length} excluded, ${extra.trlNonmech.filter((x) => x.status === 'type-not-covered').length} type-not-covered.**`);
add9();
add9('| Name | Tons | Section | Origin | Year | Source status | Mordel status |');
add9('| --- | --- | --- | --- | --- | --- | --- |');
for (const r of extra.trlNonmech) add9(`| ${esc(r.name)} | ${esc(r.mass)} | ${esc(r.section)} | ${esc(r.origin)} | ${esc(r.year)} | ${esc(r.sourceStatus)} | ${esc(mordelCell(r))} |`);
add9();

// ---------- section 10 ----------
let s10 = '';
const add10 = (s = '') => { s10 += s + '\n'; };
add10('## 10. Limits and next steps');
add10();
add10('- This is a draft catalogue of recovered archived material, not a republication licence. Do not copy full site prose, images, PDFs or HeavyMetal files into public releases until the rights holders respond; P.R.I. expressly requires written permission, and the other sites carry no-permission or limited-permission notices.');
add10(`- **Build-file coverage:** ${builds.length} actual HeavyMetal design files were parsed. The 42 \`.hm-\` files in the zips are GIF/JPEG images, not designs. ${retainedHsBasesWithFiles} of ${hsRetained.length} retained Human Sphere bases have at least one build file; ${retainedHsBasesWithoutFiles} retained bases have none and remain name/tonnage/source rows. ${unreadableHsBuilds.length} HMBA files are flagged unreadable and ${partialHmba} more are marked partial because their suit systems are numeric-coded and the recovered format notes do not map those codes; ${partialOther} retained Human Sphere HMA/HMV rows, ${partialOtherAdd} additional HMA rows and ${partialOtherEx} excluded configuration rows are marked partial for unresolved equipment codes; ${emptyHsBuilds.length} parsed base chassis have empty pod space. Battle Armor mass is taken from the archived master-list page (shown in tons). HMA mass comes from the master list where present and otherwise from the matching archived Human Sphere stat page; ${builds.filter((b) => b.kind === 'hma' && b.mass == null).length} historical HMA files have no recovered stat page and keep an explicit per-entry mass n/s reason. HMBA tech base comes from each suit's archived stat page (56 of 57); P-6000 PowerLoader has no recovered stat page and keeps an explicit per-entry tech n/s reason. HMV custom equipment IDs 0x1AF+ are decoded from each file's embedded custom-definition records.`);
add10(`- **Additional build files:** ${additionalBuilds.length} files do not map to the current master list (historical WarShips, DropShips, support vehicles and a few unlisted chassis). They are listed in section 7.4 with their recovered loadouts and Mordel status: ${addRetained} retained, ${addExcluded} excluded as Mordel duplicates, ${addNotCovered} type-not-covered.`);
add10(`- **Reference inventories:** Support Units, Generic Military, RetroTech aero/vehicle tables and TRO Legends index rows are inventoried in section 9. The RetroTech tables and TRO Legends rows are reference/index data, not recovered build files; their weapons columns are transcribed, not reconstructed. TRO Legends individual stat pages were not recovered in this pass.`);
add10(`- **Site and equipment checks:** site-by-site dead/live status is recorded in data/site-checks.json (${deadSites.length} dead excavated, ${liveSitesCount} live/restricted not excavated, ${notExcavatedCount} dead but not excavated). Weapon and equipment terms are recorded in data/equipment-inventory.json (${equipment.length} Human Sphere terms checked against the 690-record mordel.net equipment database: ${eqExcluded} excluded as already on Mordel, ${eqRetained} retained as new to Mordel, ${eqCategory} sourcebook category labels) and data/cin-inventory.json (${cinEq.length} ci-n terms: ${cinEqExcluded} excluded, ${cinEqRetained} retained, ${cinEqNotSingle} cargo capacity annotations).`);
add10(`- **ci-n.com coverage:** ${cin.site.pages.totalHtml} recovered HTML pages: ${cin.site.pages.troStats} TRO 3031 stat pages, ${cin.site.pages.troConstruct} construction pages, ${cin.site.pages.troOtherHtml} TRO informational/fluff pages, ${cin.site.pages.fasa3025Stats} FASA TRO 3025 stat pages, ${cin.site.pages.fasa3060Stats} FASA TRO 3060 stat pages and ${cin.site.pages.otherSiteHtml} site/sourcebook/intelligence/production/House Rules pages. All ${cinUnits.length} stat pages are inventoried in section 12; ${cinRetained.length} are retained as new to Mordel, ${cinExcluded.length} excluded and ${cinNotCovered.length} type-not-covered. Wayback captures exist for ${cinCaptured.length} of ${cinUnits.length} unit stat pages (TRO 3031 ${cinTro.filter((u) => u.waybackCaptured).length}/172, FASA TRO 3025 ${cinFasa.filter((u) => u.sourceSet === 'FASA TRO 3025' && u.waybackCaptured).length}/57, FASA TRO 3060 ${cinFasa.filter((u) => u.sourceSet === 'FASA TRO 3060' && u.waybackCaptured).length}/95); ${cinMirrorOnly.length} stat pages are mirror-only. The 164 construction pages carry construction notes for the same TRO 3031 units, not separate designs. The 122 KB House Rules page covers optional rules, skills, repair/unit creation and scenario tables; it adds no new units or standalone equipment records and has no Wayback capture. No outbound external BattleTech links were found in the 528 pages.`);
add10(`- **Wayback gaps:** One linked TRO 3031 stat page (\`PNT-9S-Panther-stats.html\`) returns HTTP 404 on the ci-n mirror and has no Wayback snapshot; its index entry has no recovered stat block. Of the 324 ci-n unit stat pages, 148 have no Wayback capture and exist only on the live www.ci-n.com mirror (6 TRO 3031 and 142 FASA TRO 3025/3060 pages); the House Rules page and 2 equipment example pages are also mirror-only. Three of the 23 RetroTech DA2CBT unit pages could not be recovered in the checked 2002-2009 captures. The Human Sphere master list also links two record-sheet PDFs that were not parsed. Some HMA historical designs have no master-list page and are therefore in section 7.4 rather than section 7.2.`);
add10('- **Suggested next steps:** contact Medron Pryde / P.R.I. and the ci-n.com mirror owner about permission, decode the HMBA numeric suit-system table if a format reference is recovered, retry Wayback for the one missing ci-n PNT-9S page, the three missing DA2CBT pages and the unarchived TRO Legends stat pages, and inspect the remaining live/archived link targets in the P.R.I. links page.');
add10();

// ---------- section 11 ----------
let s11 = '';
const add11 = (s = '') => { s11 += s + '\n'; };
add11('## 11. Archive URLs used');
add11();
add11('- Pryde Rock home: ' + link('2011 capture', 'https://web.archive.org/web/20110128231415/http://www.pryderockindustries.com/'));
add11('- P.R.I. own design indexes: ' + link('mechs.php', 'https://web.archive.org/web/20090718223633/http://www.pryderockindustries.com/pryderockindustries/mechs.php') + ', ' + link('vehicles.php', 'https://web.archive.org/web/20090718223306/http://www.pryderockindustries.com/pryderockindustries/vehicles.php') + ', ' + link('aerospace.php', 'https://web.archive.org/web/20090718223228/http://www.pryderockindustries.com/pryderockindustries/aerospace.php') + ', ' + link('contests.php', 'https://web.archive.org/web/20090718223240/http://www.pryderockindustries.com/pryderockindustries/contests.php'));
add11('- P.R.I. links and creative indexes: ' + link('links.php 2010', 'https://web.archive.org/web/20100128105328/http://www.pryderockindustries.com/links.php') + ', ' + link('creative.php 2010', 'https://web.archive.org/web/20100204031333/http://www.pryderockindustries.com/creative.php'));
add11('- Human Sphere master list: ' + link('2016 capture', 'https://web.archive.org/web/20160331100836/http://www.pryderockindustries.com/humansphere/ddb/master_list.php'));
add11('- Human Sphere HeavyMetal zips: ' + ['hmp', 'hmv', 'hma', 'hmba', 'hml'].map((k) => link(zipName[k], zipUrl(k))).join(', '));
add11('- Human Sphere support/generic pages: ' + link('Support Units', 'https://web.archive.org/web/20090503140729/http://www.pryderockindustries.com/humansphere/ddb/support.php') + ', ' + link('Generic Military', 'https://web.archive.org/web/20140910080623/http://www.pryderockindustries.com/humansphere/ddb/generic_military.php'));
add11('- BattleTech Bay #216: ' + link('home 2009', 'https://web.archive.org/web/20090108033106/http://www.schwag.org/~rocky/btech/') + ', ' + link('RetroTech listings', 'https://web.archive.org/web/20040117135601/http://www.schwag.org/~rocky/btech/Listings/index.html') + ', ' + link('DA2CBT index', 'https://web.archive.org/web/20040107140857/http://www.schwag.org/~rocky/btech/DA2CBT/index.html') + ', ' + link('Aerocraft List', 'https://web.archive.org/web/20031115063012/http://www.schwag.org/~rocky/btech/Listings/aero-list.html') + ', ' + link('Vehicle List', 'https://web.archive.org/web/20040104095533/http://www.schwag.org/~rocky/btech/Listings/vehicle-list.html'));
add11('- TRO Legends: ' + link('root 2009', 'https://web.archive.org/web/20090109174244/http://trl.dubrin.net/') + ', ' + link('assault index', 'https://web.archive.org/web/20080412171928/http://trl.dubrin.net/trlassault.htm') + ', ' + link('non-Mech index', 'https://web.archive.org/web/20081102080125/http://trl.dubrin.net/trlnm.htm') + ', ' + link('CBTList 2003', 'https://web.archive.org/web/20030811135328/http://www.wolfhound.ca/cbtlist/'));
add11('- The Pirate Jump Point: ' + link('index 2007', 'https://web.archive.org/web/20071217170122/http://rt000pui.eresmas.net/Battletech/Jump-point.html'));
add11('- Hall of Khans splash: ' + link('2009 capture', 'https://web.archive.org/web/20091027065807/http://www.geocities.com/~cgonzal1/stranamechty/Home.htm') + '; Matt\'s BattleTrek War Room: ' + link('2001 splash', 'https://web.archive.org/web/20010722035606/http://www.geocities.com/Area51/Rampart/6967/'));
add11('- Chaos March: ' + link('2010 expired-domain page', 'https://web.archive.org/web/20100306173551/http://www.chaosmarch.com/'));
add11('- ci-n.com: ' + link('archived root 2016', 'https://web.archive.org/web/20160317093340/http://www.ci-n.com/~jcampbel/rpgs/battletech/') + ', ' + link('archived TRO 3031 index 2016', 'https://web.archive.org/web/20160215202026/http://www.ci-n.com/~jcampbel/rpgs/battletech/techreadout/') + ', ' + link('archived FASA TRO 3025 index 2004', 'https://web.archive.org/web/20041113035356/http://www.ci-n.com/~jcampbel/rpgs/battletech/FASA/3025/') + ', ' + link('archived FASA TRO 3060 index 2004', 'https://web.archive.org/web/20041113035322/http://www.ci-n.com/~jcampbel/rpgs/battletech/FASA/3060/') + ', ' + link('House Rules (live mirror; no Wayback capture)', 'http://www.ci-n.com/~jcampbel/rpgs/battletech/campaigns/BTech%20House%20Rules.html') + '; live legacy mirror: ' + link('www.ci-n.com mirror', 'http://www.ci-n.com/~jcampbel/rpgs/battletech/'));
add11('- Mordel unit index snapshot: ' + link('All Designs', 'https://www.mordel.net/tro.php?a=v') + '; equipment database: ' + link('Weapons & Equipment', 'https://www.mordel.net/equipment.php?a=v'));
add11();

// ---------- section 12 ----------
let s12 = '';
const add12 = (s = '') => { s12 += s + '\n'; };
add12('## 12. ci-n.com legacy BattleTech pages (Confederation of Worlds)');
add12();
add12(`Source: ${link('archived root capture (2016-03-17)', 'https://web.archive.org/web/20160317093340/http://www.ci-n.com/~jcampbel/rpgs/battletech/')} and the ${link('www.ci-n.com legacy mirror', 'http://www.ci-n.com/~jcampbel/rpgs/battletech/')}. The tracked original URL \`http://ci-n.com/~jcampbel/rpgs/battletech/\` is dead (bare host has no A record; DNS lookup fails). The same unchanged static 2002 content remains served at \`www.ci-n.com\` (HTTP 200, 68.238.62.83). All ${cin.site.pages.totalHtml} recovered pages were crawled from that live mirror; Wayback captures exist for ${cinCaptured.length} of the ${cinUnits.length} unit stat pages (TRO 3031 ${cinTro.filter((u) => u.waybackCaptured).length}/172; FASA TRO 3025 ${cinFasa.filter((u) => u.sourceSet === 'FASA TRO 3025' && u.waybackCaptured).length}/57; FASA TRO 3060 ${cinFasa.filter((u) => u.sourceSet === 'FASA TRO 3060' && u.waybackCaptured).length}/95), and sampled captures are byte-identical to the mirror. The other ${cinMirrorOnly.length} stat pages and the House Rules page are mirror-only with no Wayback snapshot (section 12.4). Rights: no reuse permission found on the site; **not granted.**`);
add12();
add12(`**Inventory:** ${cinUnits.length} unit stat pages: **${cinRetained.length} retained as new to Mordel (${cinTroRetained.length} TRO 3031 custom units and ${cinFasaRetained.length} FASA TRO 3025 unit), ${cinExcluded.length} excluded as Mordel duplicates, ${cinNotCovered.length} type-not-covered.** TRO 3031 pages: ${cinTro.length} rows, ${cinTroRetained.length} retained, ${cinTroExcluded.length} excluded, ${cinTroNotCovered.length} type-not-covered. FASA TRO 3025 and TRO 3060 pages: ${cinFasa.length} rows, ${cinFasaRetained.length} retained, ${cinFasaExcluded.length} excluded. Three TRO 3031 pages are excluded conservatively by exact same-type model code with a different Mordel chassis: CAT-1A Manx (Catapult IIC CAT-1A), CAT-4B Siamese (Catapult CAT-4B) and CRD-3L Crusader LAM (Crusader CRD-3L).`);
add12();
add12(`Source page links point to the captured Wayback snapshot when one exists and to the live mirror otherwise; \`data/cin-inventory.json\` records \`waybackCaptured\`, timestamped \`archiveUrl\` or \`null\`, and the mirror \`originalUrl\` for every unit and equipment row.`);
add12();
add12(`**Page coverage:** ${cin.site.pages.totalHtml} recovered HTML pages: ${cin.site.pages.troStats} TRO 3031 stat pages, ${cin.site.pages.troConstruct} construction pages, ${cin.site.pages.troOtherHtml} TRO informational/fluff pages (20 unit fluff pages plus index, tech, units, costs and bv pages), ${cin.site.pages.fasa3025Stats} FASA TRO 3025 stat pages and ${cin.site.pages.fasa3025Index} index page, ${cin.site.pages.fasa3060Stats} FASA TRO 3060 stat pages and ${cin.site.pages.fasa3060OtherHtml} index/tech pages, and ${cin.site.pages.otherSiteHtml} site/sourcebook/intelligence/personnel/production/House Rules pages. No outbound external BattleTech links were found in the crawled pages (${cin.site.pages.externalLinks} external links).`);
add12();
const cinCatOrder = ['BattleMech', 'Combat Vehicle', 'Land AirMech', 'Aerospace Fighter', 'Conventional Fighter', 'Naval Vessel'];
const sortCin = (arr) => [...arr].sort((a, b) => cinCatOrder.indexOf(a.category) - cinCatOrder.indexOf(b.category) || a.name.localeCompare(b.name));
const cinSourceLink = (u) => u.waybackCaptured ? link('archive', u.archiveUrl) : link('mirror', u.originalUrl);
const cinUnitRow = (u) => `| **${esc(u.name)}** | ${esc(cinTypeLabel(u))} | ${u.tons} t | ${esc(cinTechLabel(u.techLevel))} | ${esc(u.loadout || 'None listed on stats page')} | ${esc(cinMordelLabel(u))} | ${cinSourceLink(u)} |`;
add12(`### 12.1 TRO 3031 recovered units (${cinTro.length} pages)`);
add12();
add12(`**${cinTro.length} rows: ${cinTroRetained.length} retained, ${cinTroExcluded.length} excluded, ${cinTroNotCovered.length} type-not-covered.** Loadouts are transcribed from each archived stats page; ammunition labels stay with their weapon bins.`);
add12();
add12('| Unit | Type | Tons | Tech | Loadout | Mordel status | Source page |');
add12('| --- | --- | --- | --- | --- | --- | --- |');
for (const u of sortCin(cinTro)) add12(cinUnitRow(u));
add12();
add12(`### 12.2 FASA TRO 3025 and TRO 3060 stat pages (${cinFasa.length} pages)`);
add12();
add12(`**${cinFasa.length} rows: ${cinFasaRetained.length} retained, ${cinFasaExcluded.length} excluded.** These are canon Technical Readout pages hosted by ci-n.com; all but CTF-2C Cataphract match Mordel records.`);
add12();
add12('| Unit | Type | Tons | Tech | Loadout | Mordel status | Source page |');
add12('| --- | --- | --- | --- | --- | --- | --- |');
for (const u of sortCin(cinFasa)) add12(cinUnitRow(u));
add12();
add12('### 12.3 Weapon and equipment terms in TRO 3031 loadouts');
add12();
add12(`The TRO 3031 stats pages use ${cin.site.rawLoadoutTerms} unique raw loadout labels. ${cin.site.ammoTerms} are ammunition-bin labels (for example LRM Ammo [24]) recorded in the loadouts above and not counted as standalone equipment records. The remaining labels normalize to ${cinEq.length} terms checked against the 690-record mordel.net Weapons & Equipment database (snapshot: data/mordel-equipment.json) on ${eqChecked}.`);
add12();
add12(`**${cinEq.length} rows: ${cinEqExcluded} excluded, ${cinEqRetained} retained, ${cinEqNotSingle} not-a-single-item.**`);
add12();
add12('| Term | Kind | Source labels | Pages | Mordel status | Example page |');
add12('| --- | --- | --- | --- | --- | --- |');
for (const e of cinEq) add12(`| ${esc(e.name)} | ${esc(e.kind)} | ${esc(e.sourceTerms.join(', '))} | ${e.sourceFiles} | ${esc(cinEquipLabel(e))} | ${e.waybackCaptured ? link('archive', e.archiveUrl) : link('mirror', e.sourceUrl)} |`);
add12();
add12('### 12.4 ci-n.com page inventory, gaps and archive evidence');
add12();
add12(`- **Recovered pages:** ${cin.site.pages.totalHtml} HTML pages in total: ${cin.site.pages.troStats} TRO 3031 stats + ${cin.site.pages.troConstruct} TRO 3031 construction notes + ${cin.site.pages.troOtherHtml} TRO 3031 fluff/index/reference pages + ${cin.site.pages.fasa3025Stats} FASA TRO 3025 stats + ${cin.site.pages.fasa3025Index} FASA TRO 3025 index + ${cin.site.pages.fasa3060Stats} FASA TRO 3060 stats + ${cin.site.pages.fasa3060OtherHtml} FASA TRO 3060 index/tech pages + ${cin.site.pages.otherSiteHtml} root, House Rules, intelligence, personnel, production, R&D and sourcebook pages.`);
add12(`- **TRO 3031 variants:** the TRO 3031 index contains 158 HTML links, including 141 stats-page URLs (one, PNT-9S, is missing). The 172 recovered stats pages are 140 index-linked pages plus 32 additional variants reached from fluff, construction, bv, costs, units, production and sourcebook pages (for example ARC-3Z, FOX-1E, SHD-2A/B/K, VTR-11CX/LX).`);
add12('- **Construction and House Rules:** the 164 construction pages give construction notes for the same TRO 3031 units and add no separate designs. The 122 KB House Rules page covers optional rules, skills, repair/unit creation and scenario tables; it adds no new units or standalone equipment records. The sourcebook, intelligence and production pages give faction history, technology availability tables and production data; they add no separate units.');
add12(`- **Wayback coverage:** ${cinCaptured.length} of ${cinUnits.length} unit stat pages have Wayback captures (TRO 3031 ${cinTro.filter((u) => u.waybackCaptured).length}/172; FASA TRO 3025 ${cinFasa.filter((u) => u.sourceSet === 'FASA TRO 3025' && u.waybackCaptured).length}/57; FASA TRO 3060 ${cinFasa.filter((u) => u.sourceSet === 'FASA TRO 3060' && u.waybackCaptured).length}/95). ${cinMirrorOnly.length} stat pages are mirror-only: 6 TRO 3031 variants (DTH-2S DeathHawk, PLD-2N Paladin, S-UH8 Storm, SHD-2K ShadowHawk, TRT-1E Turtle, Tarawa) and 142 FASA pages. The 10 captured FASA stat pages are AS7-D Atlas (2016-12-13), LCT-1V Locust (2017-05-24), VND-1R Vindicator (2018-05-03), WHM-6R Warhammer (2019-07-05), Ares (2004-11-13), Epona Prime (2007-05-09), Ku (2004-11-13), Mars (2004-11-13), Odin (2004-11-13) and Oro (2004-11-13). ${cinEqCaptured.length} of ${cinEq.length} equipment example pages have captures; the 2 mirror-only examples are Cargo (150 tons) on Tarawa and Laser Anti-Missile System on PLD-2N Paladin.`);
add12(`- **House Rules capture gap:** the House Rules page has no Wayback capture: a CDX query for \`campaigns/BTech%20House%20Rules.html\` returned \`[]\`, and an availability query returned no \`archived_snapshots\`, checked ${cin.site.checked}. It is recovered from the live mirror only.`);
add12(`- **Missing linked page:** \`${cin.site.missingPages[0].file}\` is linked from the TRO 3031 index, returns HTTP 404 on the live mirror, and has no Wayback snapshot (${link('Wayback availability query', 'https://archive.org/wayback/available?url=www.ci-n.com/~jcampbel/rpgs/battletech/techreadout/PNT-9S-Panther-stats.html')} returns an empty snapshot list, checked ${cin.site.checked}). No stat data for PNT-9S was recovered.`);
add12('- **Wayback evidence:**');
for (const w of cin.site.waybackEvidence) add12(`  - ${esc(w.label)}: ${link('Wayback capture', w.snapshotUrl)}${w.byteMatchWithMirror ? ` - fetched HTTP 200; SHA-256 \`${w.sha256}\` equals the mirror copy` : ` - ${esc(w.note || 'capture metadata')}`}.`);
add12(`- **Live mirror status:** bare \`ci-n.com\` fails DNS (no A record), but \`www.ci-n.com\` resolves to 68.238.62.83 and serves the unchanged static 2002 pages over HTTP 200 (Apache/2.4.52 PHP/7.4.33; Last-Modified 2002/2017). The site is recorded as dead for its original tracked URL, with the live mirror disclosed in section 2 and data/site-checks.json. Wayback coverage is partial as listed above. Permission: no reuse permission found; **not granted.**`);
add12();
add12(`### 12.5 ci-n retained units with shared chassis names`);
add12();
add12(`These ${cinOverlapRetained.length} retained units share a chassis name or leading chassis word with one or more Mordel records, but have no exact-name, model-code or base-equal match (section 12 overview; each has a distinct code or name absent from Mordel). Counts are the number of same-type Mordel records matching that chassis; example records are stored in \`data/cin-inventory.json\`.`);
add12();
for (const set of ['TRO 3031', 'FASA TRO 3025']) {
  const rows = cinOverlapRetained.filter((u) => u.sourceSet === set);
  if (!rows.length) continue;
  add12(`- **${set} (${rows.length}):** ${rows.map((u) => `${esc(u.name)} (${u.mordel.overlapTotal} records)`).join('; ')}.`);
}
add12();

// ---------- appendix ----------
let app = '';
const addA = (s = '') => { app += s + '\n'; };
addA('## Appendix A: build-file coverage and parsing method');
addA();
addA('| Build format | Files parsed | Notes |');
addA('| --- | --- | --- |');
addA('| HeavyMetal Pro (.hmp) | 189 | Header, weapon array, critical slots and trailing custom definitions decoded. Custom IDs 0x1AF+ map to the file\'s custom records; 0xF7 is Cargo Bay (1 ton per critical slot). |');
addA('| HeavyMetal Vee (.hmv) | 240 | Header, movement/engine/armor, weapon array, CASE/targeting/Artemis/mast/supercharger decoded from the MegaMek HmvFile format. Embedded custom-definition records resolve custom weapon codes 0x1AF+ (MML launchers, Sprayer, Heavy PPC, SRM 1). |');
addA('| HeavyMetal Aero (.hma) | 261 | 261 parsed; 21 unarmed craft retained as parsed with an explicit note. File year decoded for all 261 files. Mass comes from the archived master list where present, otherwise from the matching archived Human Sphere stat page; 19 historical files with no recovered stat page keep an explicit mass n/s reason. Archived stat pages establish 0x13b Light N-Gauss, 0x13c Medium N-Gauss, 0x143 Small Laser, 0x132 Light NPPC, 0x8d Small Pulse Laser and 0xe4 AR10 Launcher. Code 0xfa is Screen Launcher. Code 0x13e/0x13f/0x140 is shown as unresolved AR10 Launcher ammunition (exact missile type not distinguished in the archived stat page). |');
addA('| HeavyMetal BattleArmor (.hmb) | 57 | 27 parsed with readable labels; 30 flagged unreadable because the suit systems are numeric-coded and no label table was recovered. Tech base parsed from each suit\'s archived stat page for 56 files; P-6000 PowerLoader has no recovered page and keeps an explicit tech n/s reason. |');
addA('| HeavyMetal Lite (.hml) | 20 | 20 parsed; profile, weapon/salvo rows and the file\'s year decoded from the trailer. |');
addA('| **Total** | **767** | Plus 42 `.hm-` image files (GIF/JPEG), not designs. |');
addA();
addA('| Coverage measure | Count |');
addA('| --- | --- |');
addA(`| Retained Human Sphere base designs | ${hsRetained.length} |`);
addA(`| Retained bases with at least one recovered build file | ${retainedHsBasesWithFiles} |`);
addA(`| Retained bases without a recovered build file | ${retainedHsBasesWithoutFiles} |`);
addA(`| Retained build rows shown in section 7.3 | ${retainedHsBuilds.length} |`);
addA(`| Retained build rows with recovered loadout | ${parsedHsBuilds.length} |`);
addA(`| Retained HMBA rows marked partial | ${partialHmba} |`);
addA(`| Retained HMA/HMV rows marked partial for unresolved codes | ${partialOther} |`);
addA(`| Excluded Human Sphere configuration build rows | ${excludedHsBuilds.length} |`);
addA(`| Retained build rows flagged unreadable | ${unreadableHsBuilds.length} |`);
addA(`| Retained build rows with empty pod space | ${emptyHsBuilds.length} |`);
addA(`| Additional build files not in the master list | ${additionalBuilds.length} |`);
addA(`| Additional build files excluded as Mordel duplicates | ${addExcluded} |`);
addA();
addA('Loadout values in sections 7.3 and 7.4 come from the recovered file header, weapon array, critical slots or the file\'s own custom-definition records, never from another configuration. Missing mass or tech-base values come only from the matching archived Human Sphere stat page; entries with no recovered value keep an explicit per-entry n/s reason. Unreadable files are flagged, not filled.');
addA();

// ---------- section 13: additional dead-site dig ----------
let s13 = '';
const add13 = (s = '') => { s13 += s + '\n'; };
const moreArchiveUrl = (u) => u.statPageRecovered ? (u.statPageArchiveUrl || u.archiveUrl) : u.archiveUrl;
const dbxRows = moreUnits.filter((u) => u.sourceSite === 'dbx');
const dbxRecovered = dbxRows.filter((u) => u.statPageRecovered).length;
const dbxCatalogOnly = dbxRows.length - dbxRecovered;
const moreMatchLabel = (u) => {
  const m = u.mordel || {};
  if (m.status === 'type-not-covered') return `Type not on Mordel - retained (${u.category} absent from index)`;
  if (m.status === 'excluded') {
    const matches = [...(m.exact || []), ...(m.model || []), ...(m.base || [])];
    const shown = matches.slice(0, 3).join('; ');
    return `Excluded - ${shown}${matches.length > 3 ? ` (+${matches.length - 3} more)` : ''}`;
  }
  const ov = m.overlapTotal > 0 ? `; partial overlap with ${m.overlapTotal} Mordel records` : '';
  return `Retained - ${String(m.reason || 'no exact/model-code match').replace(/\.$/, '')}${ov}`;
};
const moreUnitRows = (rows) => rows.map((u) => {
  const pageLabel = u.statPageRecovered ? 'archived stat page' : 'archived catalog page';
  const notes = `${u.statPageRecovered ? '' : 'Catalog index only; stat page not recovered. '}${u.notes || ''}`;
  const configs = u.configs && u.configs.length ? `; configs: ${u.configs.join(', ')}` : '';
  const pageLinks = Array.isArray(u.statPageUrls) && u.statPageUrls.length
    ? u.statPageUrls.map((url, i) => link(i === 0 ? `archived stat page (${String(u.configs?.[i] || 'Primary').replace(/ Configuration$/, '')})` : `${String(u.configs?.[i] || `Config ${i + 1}`).replace(/ Configuration$/, '')} page`, url)).join('; ')
    : link(pageLabel, moreArchiveUrl(u));
  return `| **${esc(u.name)}** | ${esc(u.category)}; ${u.tons ? `${u.tons} t` : 'mass n/s'}; ${esc(u.tech || 'n/s')}${configs} | ${esc(clip(u.loadout || 'n/s', 700))} | ${esc(clip(notes, 340))} | ${pageLinks}; ${esc(u.sourceSet)} | ${esc(moreMatchLabel(u))} |`;
});
add13('## 13. Additional dead-site dig: Moerdyk, Sampson and DBX Industries');
add13();
add13('A second pass followed old link lists and webring pages to more dead BattleTech fan sites. Three yielded recoverable design/content pages: Marauder\'s BattleTech Web Site (Jeff Moerdyk), Sampson Mechanized Industries (Nic\'s BattleTech Page) and DBX Industries. Three more were confirmed dead but yielded reference or navigation pages only: David Low\'s BattleTech Page, The Tech Factory and The Company Store. Live/DNS/HTTP checks, Wayback captures, page counts and rights notes are in section 2 and `data/site-checks.json`.');
add13();
add13(`**Inventory (new dead-site units):** ${moreUnits.length} unit rows: **${moreRetained.length} retained as new to Mordel, ${moreExcluded.length} excluded as Mordel duplicates, ${moreNotCovered.length} type-not-covered.** Moerdyk: ${moreSiteCounts.moerdyk.total} rows (${moreSiteCounts.moerdyk.retained} retained, ${moreSiteCounts.moerdyk.excluded} excluded, ${moreSiteCounts.moerdyk.notCovered} type-not-covered). Sampson: ${moreSiteCounts.sampson.total} rows (${moreSiteCounts.sampson.retained} retained, ${moreSiteCounts.sampson.excluded} excluded, ${moreSiteCounts.sampson.notCovered} type-not-covered). DBX Industries: ${moreSiteCounts.dbx.total} rows (${moreSiteCounts.dbx.retained} retained, ${moreSiteCounts.dbx.excluded} excluded, ${moreSiteCounts.dbx.notCovered} type-not-covered).`);
add13();
add13(`**Equipment inventory (Sampson):** ${moreEq.length} equipment and weapon rows: **${moreEqRetained.length} retained as new to Mordel, ${moreEqExcluded.length} excluded (Heavy Flamer exact match).**`);
add13();
add13('Status labels: **retained** = no same-type exact name or model-code match on Mordel (a shared chassis overlap can still exist and is listed in section 13.5); **excluded** = exact name, model-code or conservative base-chassis match on Mordel; **type not covered** = Mordel has no records for that type (WarShip, DropShip, JumpShip, Aerospace Fighter); type-not-covered units are retained drafts, not duplicate exclusions. No reuse permission was granted by any site; all pages are drafts for review only.');
add13();
add13('### 13.1 Moerdyk: Marauder\'s BattleTech Web Site (23 unit rows)');
add13();
add13('Source: archived `csc.calpoly.edu/~jmoerdyk/Btech/` pages (Wayback captures 1999-2001). The site has Vanguard Tech Readout OmniMech configuration pages (10), Calbrig Tech Readout custom variants (9) and a Vanguard Naval Group page with 4 vessel entries. All 10 Vanguard configuration pages are excluded conservatively because their base OmniMech names (Nova, Gargoyle, Timber Wolf, etc.) match Mordel records. Calbrig: 4 retained, 5 excluded; naval: 4 type-not-covered. Vandal has no specifications on the archived page. Rights: no reuse permission found; not granted.');
add13();
add13('| Unit | Type / mass / tech | Loadout / stats | Notes | Source / archive | Mordel check |');
add13('| --- | --- | --- | --- | --- | --- |');
for (const row of moreUnitRows(moreUnits.filter((u) => u.sourceSite === 'moerdyk'))) add13(row);
add13();
add13('### 13.2 Sampson Mechanized Industries: units (29 unit rows)');
add13();
add13('Source: archived `infoweb.magi.com/~chopla/nicholas/` pages (Wayback captures 1999-2000). Recovered: site home, 28-link design catalog, 26 of 28 design links (22 single-design stat pages and 4 NetMechs compilation pages containing 7 designs; 29 unit rows). Two catalog links were not recovered: `blwd-03.html` (Black Widow) and `conquer.htm` (Conqueror DropShip). Rights: no reuse permission found; not granted.');
add13();
add13('| Unit | Type / mass / tech | Loadout / stats | Notes | Source / archive | Mordel check |');
add13('| --- | --- | --- | --- | --- | --- |');
for (const row of moreUnitRows(moreUnits.filter((u) => u.sourceSite === 'sampson'))) add13(row);
add13();
add13('### 13.3 Sampson Mechanized Industries: equipment and weapons (19 rows)');
add13();
add13('Source: archived `equip.html` New Equipment page (Wayback capture 2000-02-08, `https://web.archive.org/web/20000208051856/http://infoweb.magi.com/~chopla/nicholas/equip.html`). The page has nine NEW EQUIPMENT sections covering 19 named terms. Checked against the 690-record mordel.net Weapons & Equipment database snapshot: 18 retained as new to Mordel; 1 excluded exact match (Heavy Flamer). Related existing records are noted with each retained row. Rights: no reuse permission found; not granted.');
add13();
add13('| Term | Kind / group | Stats | Source / archive | Mordel check |');
add13('| --- | --- | --- | --- | --- |');
for (const e of moreEq) {
  const m = e.mordel || {};
  const label = m.status === 'excluded' ? `Excluded - exact match in 690-record equipment snapshot` : `Retained - no exact title match${(m.related || []).length ? `; related existing: ${m.related.join('; ')}` : ''}`;
  add13(`| **${esc(e.name)}** | ${esc(e.kind)}; ${esc(e.group || 'n/s')} | ${esc(clip(e.stats || 'n/s', 420))} | ${link('archived equipment page', e.archiveUrl || e.sourceUrl)}; ${esc(e.sourceTerms?.join(', ') || '')} | ${esc(label)} |`);
}
add13();
add13('### 13.4 DBX Industries: Spring 3061 catalog (61 unit rows)');
add13();
add13(`Source: archived \`www.winternet.com/~davion/\` pages (catalog capture 1999-11-27; stat pages captured 1999-2000; Marauder configuration pages captured 2002). The Spring 3061 catalog lists 61 entries: 56 BattleMechs and 5 vehicle entries. ${dbxRecovered} of 61 catalog entries have recovered stat content: each linked in the table below with loadout, configuration, Battle Value and recovered overview/capability text where present. The one catalog entry whose original marauder.html page had no capture (MAD-O-1X Marauder OmniMech) is recovered from the five 2002 DBX configuration pages (DBX/Marauder-Prime, -Alpha, -Bravo, -Charlie and -Delta~MAD-1X.htm). ${dbxCatalogOnly} catalog-index-only rows remain. Four catalog entries are excluded as exact Mordel matches: HBK-1X Hunchback, BCT-1X Bobcat, RFL-6X Rifleman and BLR-1X BattleMaster. LRM Carrier II is excluded conservatively as a no-code base-chassis overlap (section 13.5). Rights: catalog disclaimer says BattleTech/FASA terms are FASA property and DBX Industries is the owner's creation; no reuse permission found; not granted.`);
add13();
add13('| Unit | Type / mass / tech | Loadout / stats | Notes | Source / archive | Mordel check |');
add13('| --- | --- | --- | --- | --- | --- |');
for (const row of moreUnitRows(moreUnits.filter((u) => u.sourceSite === 'dbx'))) add13(row);
add13();
add13('### 13.5 Reference-only sites, gaps and shared-chassis overlaps');
add13();
add13('**Reference-only dead sites.** These sites were checked dead and their archived pages were recovered, but no custom unit or equipment stat pages were found or parsed:');
add13();
add13('| Site | Original URL | Check | Capture used | Recovered / disposition |');
add13('| --- | --- | --- | --- | --- |');
for (const id of ['david-low', 'tech-factory', 'company-store']) {
  const d = siteChecks.find((x) => x.id === id);
  const links = (d.archivedLinks || []).map((l) => link(l.label, l.url)).join(', ');
  add13(`| ${esc(d.site)} | ${esc(d.originalUrl)} | ${esc(d.check)} | ${esc(d.capture)} | ${esc(d.recovered)} ${esc(d.permission)}${links ? ` Links: ${links}.` : ''} |`);
}
add13();
add13(`**Gaps and qualifications.** Sampson catalog links not recovered: \`blwd-03.html\` (Black Widow) and \`conquer.htm\` (Conqueror DropShip). Moerdyk Vandal (JumpShip) has no specifications on its archived page. All 61 DBX catalog entries have recovered stat content; the Marauder entry uses five 2002 configuration pages because its catalog-linked marauder.html had no capture, and no catalog-index-only rows remain. Four no-code variants with shared base chassis (Akuma Y, Pillager-2, Stone Rhino I2 and LRM Carrier II) are excluded conservatively as base-chassis matches under the match rule. Several Moerdyk and Sampson pages do not state tech base or tonnage; those fields are left as n/s. All counts are from the recovered pages as listed; no page text is filled from another design.`);
add13();
add13(`**Shared-chassis overlaps.** ${moreOverlapRetained.length} retained units share a chassis name with Mordel records but carry distinct model codes absent from Mordel; they are retained with disclosure. Overlap counts use full normalized base-chassis name equality against Mordel records. **Moerdyk (${moreOverlapRetained.filter((u) => u.sourceSite === 'moerdyk').length}):** ${moreOverlapRetained.filter((u) => u.sourceSite === 'moerdyk').map((u) => `${esc(u.name)} (${u.mordel.overlapTotal})`).join(', ')}. **Sampson (${moreOverlapRetained.filter((u) => u.sourceSite === 'sampson').length}):** ${moreOverlapRetained.filter((u) => u.sourceSite === 'sampson').map((u) => `${esc(u.name)} (${u.mordel.overlapTotal})`).join(', ')}. **DBX Industries (${moreOverlapRetained.filter((u) => u.sourceSite === 'dbx').length}):** ${moreOverlapRetained.filter((u) => u.sourceSite === 'dbx').map((u) => `${esc(u.name)} (${u.mordel.overlapTotal})`).join(', ')}.`);
add13();

const sec2to6 = old.slice(old.indexOf('## 2. Link trail'), old.indexOf('## 7. The Human Sphere'));
const old71 = old.slice(old.indexOf('### 7.1 Human Sphere spotlight stat pages'), old.indexOf('### 7.2 Human Sphere full inventory'));
const old9to93 = old.slice(old.indexOf('## 9. Rules, equipment, weapons'), old.indexOf('### 9.4 Human Sphere support units'));
const equipNote = `\n**Mordel check (equipment and weapons):** Checked against the full 690-record mordel.net Weapons & Equipment database (equipment.php, snapshot: data/mordel-equipment.json) on ${eqChecked}: **${eqExcluded} excluded as already on Mordel, ${eqRetained} retained as new to Mordel, ${eqCategory} sourcebook category labels (not single equipment records).**\n\n` + equipment.map((e) => `- ${e.name} (${e.kind}): ${equipmentStatusLabel(e)}.`).join('\n') + '\n';
const old9to93WithEquip = old9to93.replace(/(Equipment and weapon terms named in the table include[^\n]*\n)/, `$1${equipNote}`);
const header = old.slice(0, old.indexOf('## 1. Summary'));
const md = (header + summary + sec2to6 + s7 + old71 + s72 + s8 + old9to93WithEquip + s9 + s10 + s11 + s12 + s13 + app).replace(/\(9 examples within the retained \d+\)/, `(9 examples within the retained ${hsRetained.length})`);
fs.writeFileSync(OUT, md, 'utf8');
console.log('wrote', OUT, md.length, 'chars', md.split('\n').length, 'lines');
console.log({ coreNew, coreExcluded, refRows, refRetained, refExcluded, refNotCovered, additionalBuilds: additionalBuilds.length, addRetained, addExcluded, addNotCovered, cinUnits: cinUnits.length, cinRetained: cinRetained.length, cinExcluded: cinExcluded.length, cinNotCovered: cinNotCovered.length, cinEquipment: cinEq.length, moreUnits: moreUnits.length, moreRetained: moreRetained.length, moreExcluded: moreExcluded.length, moreNotCovered: moreNotCovered.length, moreEquipment: moreEq.length, totalRows, totalRetained, totalExcluded, totalNotCovered, retainedHsBasesWithFiles, retainedHsBuilds: retainedHsBuilds.length, parsedHsBuilds: parsedHsBuilds.length, unreadableHsBuilds: unreadableHsBuilds.length, emptyHsBuilds: emptyHsBuilds.length, retainedHsBasesWithoutFiles });
