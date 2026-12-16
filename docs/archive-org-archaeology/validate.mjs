import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { regression } from './matcher-lib.mjs';

// Run from the repo root: node docs/archive-org-archaeology/validate.mjs
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, 'data');
const md = fs.readFileSync(path.resolve(HERE, '..', 'archive-org-archaeology-dig.md'), 'utf8');
const hs = JSON.parse(fs.readFileSync(`${ROOT}/hs-clean.json`, 'utf8'));
const st = JSON.parse(fs.readFileSync(`${ROOT}/hs-mordel-status.json`, 'utf8'));
const builds = JSON.parse(fs.readFileSync(`${ROOT}/builds-parsed.json`, 'utf8'));
const extra = JSON.parse(fs.readFileSync(`${ROOT}/extra-inventory.json`, 'utf8'));
const partials = JSON.parse(fs.readFileSync(`${ROOT}/partials.json`, 'utf8'));
const CHECK_DATE = '2026-12-15';
const validStatuses = new Set(['retained', 'excluded', 'type-not-covered']);
const ownAll = JSON.parse(fs.readFileSync(`${ROOT}/own-parsed.json`, 'utf8'));
const own = ownAll.filter((x) => x.mordel?.status !== 'excluded');
const ownExcluded = ownAll.filter((x) => x.mordel?.status === 'excluded');
const creative = JSON.parse(fs.readFileSync(`${ROOT}/creative-parsed.json`, 'utf8'));
const daAll = JSON.parse(fs.readFileSync(`${ROOT}/da-parsed.json`, 'utf8'));
const da = daAll.filter((x) => x.mordel?.status !== 'excluded');
const daExcluded = daAll.filter((x) => x.mordel?.status === 'excluded');
const jumpAll = JSON.parse(fs.readFileSync(`${ROOT}/jump-parsed.json`, 'utf8'));
const jumpKept = jumpAll.filter((x) => x.mordel?.status === 'retained');
const jumpExcluded = jumpAll.filter((x) => x.mordel?.status === 'excluded');
const equipment = JSON.parse(fs.readFileSync(`${ROOT}/equipment-inventory.json`, 'utf8'));
const siteChecks = JSON.parse(fs.readFileSync(`${ROOT}/site-checks.json`, 'utf8'));
const cin = JSON.parse(fs.readFileSync(`${ROOT}/cin-inventory.json`, 'utf8'));
const more = JSON.parse(fs.readFileSync(`${ROOT}/more-sites-inventory.json`, 'utf8'));
const moreUnits = more.units;
const moreEq = more.equipment;
const siteMetadataOwnerFail = [];
if ('siteDetails' in more) siteMetadataOwnerFail.push('top-level siteDetails');
if (moreUnits.some((u) => 'siteDetails' in u)) siteMetadataOwnerFail.push('unit siteDetails');
if (!siteChecks.every((s) => s.id && s.site && s.originalUrl && s.check)) siteMetadataOwnerFail.push('incomplete siteChecks');
check('site metadata single owner: site-checks.json only, no siteDetails copy in more inventory', siteMetadataOwnerFail.length === 0, siteMetadataOwnerFail.join(', '));
const moreRetained = moreUnits.filter((u) => u.mordel?.status === 'retained');
const moreExcluded = moreUnits.filter((u) => u.mordel?.status === 'excluded');
const moreNotCovered = moreUnits.filter((u) => u.mordel?.status === 'type-not-covered');
const moreOverlapRetained = moreRetained.filter((u) => u.mordel.overlapTotal > 0);
const moreEqExcluded = moreEq.filter((e) => e.mordel?.status === 'excluded');
const moreEqRetained = moreEq.filter((e) => e.mordel?.status === 'retained');
const cinUnits = cin.units;
const cinTro = cinUnits.filter((x) => x.sourceSet === 'TRO 3031');
const cinFasa = cinUnits.filter((x) => x.sourceSet !== 'TRO 3031');
const cinRetained = cinUnits.filter((x) => x.mordel?.status === 'retained');
const cinExcluded = cinUnits.filter((x) => x.mordel?.status === 'excluded');
const cinNotCovered = cinUnits.filter((x) => x.mordel?.status === 'type-not-covered');
const cinTroRetained = cinTro.filter((x) => x.mordel?.status === 'retained');
const cinTroExcluded = cinTro.filter((x) => x.mordel?.status === 'excluded');
const cinTroNotCovered = cinTro.filter((x) => x.mordel?.status === 'type-not-covered');
const cinFasaRetained = cinFasa.filter((x) => x.mordel?.status === 'retained');
const cinFasaExcluded = cinFasa.filter((x) => x.mordel?.status === 'excluded');
const cinEq = cin.equipment;
const cinEqExcluded = cinEq.filter((e) => e.mordel?.status === 'excluded').length;
const cinEqRetained = cinEq.filter((e) => e.mordel?.status === 'retained').length;
const cinEqNotSingle = cinEq.filter((e) => e.mordel?.status === 'not-a-single-item').length;
const deadChecks = siteChecks.filter((x) => x.status === 'dead');
const deadRecoverable = deadChecks.filter((x) => x.recoverable).length;
const equipmentSnapshot = JSON.parse(fs.readFileSync(`${ROOT}/mordel-equipment.json`, 'utf8'));
const eqSnapshotById = new Map(equipmentSnapshot.map((r) => [r.id, r]));
const unitIndex = zlib.gunzipSync(fs.readFileSync(`${ROOT}/mordel-index.jsonl.gz`)).toString('utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const unitById = new Map(unitIndex.map((u) => [`${u.unit_type}||${u.id}`, u]));
const eqExcluded = equipment.filter((e) => e.mordel?.status === 'excluded').length;
const eqRetained = equipment.filter((e) => e.mordel?.status === 'retained').length;
const eqCategory = equipment.filter((e) => e.mordel?.status === 'not-a-single-item').length;
const eqRetainedNames = equipment.filter((e) => e.mordel?.status === 'retained').map((e) => e.name).join(', ');

const base = hs.filter((x) => x.isBase);
const retained = st.filter((x) => x.status === 'none');
const hsExact = st.filter((x) => x.status === 'exact').length;
const hsModel = st.filter((x) => x.status === 'model').length;
const hsChassis = st.filter((x) => x.status === 'chassis').length;
const hsExcludedBases = hsExact + hsModel + hsChassis;
const retainedKeys = new Set(retained.map((s) => s.category + '||' + s.name));
const hsKeys = new Set(st.map((s) => s.category + '||' + s.name));
const hsBuilds = builds.filter((b) => b.hs && hsKeys.has(b.hs.category + '||' + b.hs.baseName));
const retainedBuilds = hsBuilds.filter((b) => b.buildStatus !== 'excluded' && retainedKeys.has(b.hs.category + '||' + b.hs.baseName));
const excludedBuilds = hsBuilds.filter((b) => b.buildStatus === 'excluded' || !retainedKeys.has(b.hs.category + '||' + b.hs.baseName));
const isSupportGeneric = (b) => b.hs && (b.hs.source === 'Human Sphere Support Units' || b.hs.source === 'Human Sphere Generic Military');
const additional = builds.filter((b) => !b.hs ? true : !hsKeys.has(b.hs.category + '||' + b.hs.baseName) && !isSupportGeneric(b));
const addRetained = additional.filter((b) => b.buildStatus === 'retained').length;
const addExcluded = additional.filter((b) => b.buildStatus === 'excluded').length;
const addNotCovered = additional.filter((b) => b.buildStatus === 'type-not-covered').length;
const basesWithFiles = new Set(retainedBuilds.map((b) => b.hs.category + '||' + b.hs.baseName)).size;
const withoutFiles = retained.length - basesWithFiles;
const unreadable = retainedBuilds.filter((b) => b.status === 'unreadable').length;
const empty = retainedBuilds.filter((b) => b.status !== 'unreadable' && !b.loadout).length;
const parsed = retainedBuilds.filter((b) => b.status !== 'unreadable' && b.loadout).length;

const refs = [...extra.supportRows, ...extra.genericRows, ...extra.retroAero, ...extra.retroVehicle, ...extra.trlAssault, ...extra.trlNonmech];
const refRetained = refs.filter((x) => x.status === 'retained').length;
const refExcluded = refs.filter((x) => x.status === 'excluded').length;
const refNotCovered = refs.length - refRetained - refExcluded;
const coreNew = own.length + creative.length + da.length + jumpKept.length + retained.length;
const coreExcluded = ownExcluded.length + daExcluded.length + jumpExcluded.length + hsExcludedBases;
const coreNonHs = [...own, ...creative, ...da, ...jumpKept];
const coreNotCovered = coreNonHs.filter((x) => x.mordel?.status === 'type-not-covered').length + retained.filter((s) => !['BattleMech', 'Combat Vehicle', 'ProtoMech'].includes(s.category)).length;
const coreRetainedCovered = coreNew - coreNotCovered;
const totalRows = coreNew + coreExcluded + refs.length + additional.length + cinUnits.length + moreUnits.length;
const totalRetained = coreRetainedCovered + refRetained + addRetained + cinRetained.length + moreRetained.length;
const totalExcluded = coreExcluded + refExcluded + addExcluded + cinExcluded.length + moreExcluded.length;
const totalNotCovered = coreNotCovered + refNotCovered + addNotCovered + cinNotCovered.length + moreNotCovered.length;
const hsRetainedNames = new Set(retained.map((s) => s.name));
const hsOverlapCount = Object.values(partials.hsByCat).flat().filter((n) => hsRetainedNames.has(n)).length;
const partialCount = own.filter((x) => x.mordel?.base?.length).length + creative.filter((x) => x.mordel?.base?.length).length + da.filter((x) => x.mordel?.base?.length).length + jumpKept.filter((x) => x.mordel?.base?.length).length + hsOverlapCount;

let fails = 0;
function check(name, ok, detail = '') { console.log((ok ? 'PASS' : 'FAIL'), name, detail); if (!ok) fails++; }
const section = (start, end) => { const i = md.indexOf(start); const j = end ? md.indexOf(end, i) : md.length; return i < 0 ? '' : md.slice(i, j); };
const countRows = (text, prefix = '| ') => text.split('\n').filter((l) => l.startsWith(prefix) && !l.startsWith('| ---') && !l.includes('| --- |') && !/^\| (Unit|Base design|Name|File|Case|Site|Source|Build format|Coverage measure) \|/.test(l)).length;
const fileCell = (f) => String(f).replace(/\s+/g, ' ').replace(/\|/g, '\\|');

check('title present', md.startsWith('# Archive.org BattleTech archaeology dig'));
check('one summary', (md.match(/^## 1\. Summary/gm) || []).length === 1);
check('one section 8', (md.match(/^## 8\./gm) || []).length === 1);
check('one section 10', (md.match(/^## 10\./gm) || []).length === 1);
check('one appendix', (md.match(/^## Appendix A/gm) || []).length === 1);
check('no replacement char', !/\uFFFD/.test(md));
check('no NaN', !/\bNaN\b/.test(md));
check('no object Object', !md.includes('[object Object]'));
check('no undefined', !/\bundefined\b/.test(md));
check('summary 767 build files', md.includes('**767** design files'));
check('summary bases with files', md.includes(`**${basesWithFiles} of ${retained.length}**`));
check('summary retained build rows', md.includes(`**${retainedBuilds.length}** retained build rows`));
check('summary parsed loadouts', md.includes(`${parsed} with recovered loadouts`));
check('summary unreadable', md.includes(`${unreadable} flagged unreadable`));
check('summary empty', md.includes(`${empty} parsed base chassis`));
check('summary without files', md.includes(`**${withoutFiles}** retained bases have no recovered build file`));
check('summary reference rows', md.includes(`**${refs.length}** rows`));
check('summary reference counts', md.includes(`**${refRetained} retained, ${refExcluded} excluded as Mordel duplicates, ${refNotCovered} type-not-covered.**`));
check('summary additional files', md.includes(`**${additional.length}** files (${addRetained} retained, ${addExcluded} excluded as Mordel duplicates, ${addNotCovered} type-not-covered)`));
check('summary total rows', md.includes(`**Catalog inventory rows (core + reference + additional builds + ci-n units + new dead-site units):** ${totalRows}; **${totalRetained} retained, ${totalExcluded} excluded as Mordel duplicates, ${totalNotCovered} type-not-covered.**`), `${totalRows}/${totalRetained}/${totalExcluded}/${totalNotCovered}`);
check('summary new dead-site unit counts', md.includes(`**New dead-site units (Moerdyk, Sampson, DBX Industries):** **${moreUnits.length}** rows: **${moreRetained.length} retained as new to Mordel, ${moreExcluded.length} excluded as Mordel duplicates, ${moreNotCovered.length} type-not-covered.**`) && md.includes('Moerdyk: 23 rows (4 retained, 15 excluded, 4 type-not-covered). Sampson: 29 rows (19 retained, 6 excluded, 4 type-not-covered). DBX Industries: 61 rows (56 retained, 5 excluded, 0 type-not-covered).'), `${moreUnits.length}/${moreRetained.length}/${moreExcluded.length}/${moreNotCovered.length}`);
check('summary new dead-site equipment counts', md.includes(`**New dead-site equipment and weapons (Sampson):** **${moreEq.length}** rows from the Sampson New Equipment page: **${moreEqRetained.length} retained as new to Mordel, ${moreEqExcluded.length} excluded (Heavy Flamer exact match).**`), `${moreEq.length}/${moreEqRetained.length}/${moreEqExcluded.length}`);
check('summary new dead-site overlap disclosure', md.includes(`New dead-site units: ${moreOverlapRetained.length} retained units share a chassis name with Mordel records; listed in section 13.5.`), String(moreOverlapRetained.length));
check('summary status totals sum to rows', totalRetained + totalExcluded + totalNotCovered === totalRows, `${totalRetained}+${totalExcluded}+${totalNotCovered}=${totalRows}`);
check('summary core counts split', md.includes(`**Core drafted units (base designs, after Mordel exclusions):** **${coreNew}** (${coreRetainedCovered} on Mordel-covered types, ${coreNotCovered} type-not-covered).`), `${coreNew}/${coreRetainedCovered}/${coreNotCovered}`);
check('summary equipment terms', md.includes(`**Equipment and weapon terms:** **${equipment.length}** named terms`) && md.includes(`${eqExcluded} excluded as already on Mordel, ${eqRetained} retained as new to Mordel (${eqRetainedNames}), ${eqCategory} sourcebook category labels`));
check('summary site checks', md.includes('Site status for every checked site is recorded in `data/site-checks.json`') && md.includes(`${deadChecks.length} (${deadRecoverable} had recoverable content or indexes; ${deadChecks.length - deadRecoverable} were splash/expired pages only)`));
check('summary ci-n unit counts', md.includes(`**ci-n.com recovered units:** **${cinUnits.length} unit stat pages**: **${cinRetained.length} retained as new to Mordel** (${cinTroRetained.length} TRO 3031 custom units and ${cinFasaRetained.length} FASA TRO 3025 unit), **${cinExcluded.length} excluded as Mordel duplicates, ${cinNotCovered.length} type-not-covered.**`), `${cinUnits.length}/${cinRetained.length}/${cinExcluded.length}/${cinNotCovered.length}`);
check('summary ci-n equipment terms', md.includes(`**ci-n.com weapon and equipment terms:** **${cinEq.length}** normalized terms`) && md.includes(`${cinEqExcluded} excluded as already on Mordel, ${cinEqRetained} retained as new to Mordel, ${cinEqNotSingle} cargo capacity annotations`), `${cinEq.length}/${cinEqExcluded}/${cinEqRetained}/${cinEqNotSingle}`);
check('summary partial overlaps', md.includes(`**Partial overlaps disclosed:** ${partialCount}`));
check('summary HS counts', md.includes(`**${retained.length}** retained base designs`) && md.includes(`${hsExcludedBases} base designs / `));

const s72 = section('### 7.2 Human Sphere full inventory', '### 7.3');
const s73 = section('### 7.3 Recovered HeavyMetal loadouts', '### 7.4');
const s74 = section('### 7.4 Additional recovered build files', '## 8.');
const s82 = section('### 8.2 Human Sphere exclusions', '### 8.3');
const s84 = section('### 8.4 Reference-list and additional-build exclusions', '### 8.5');
check('7.2 base rows 389', countRows(s72) === 389, String(countRows(s72)));
check('7.3 build rows match retained', countRows(s73) === retainedBuilds.length, `${countRows(s73)} vs ${retainedBuilds.length}`);
check('7.4 additional rows match', countRows(s74) === additional.length, `${countRows(s74)} vs ${additional.length}`);
check('all 389 base names in 7.2', base.every((b) => s72.includes(`| **${b.name}** |`)));
const catHeadings = [...s72.matchAll(/^#### .+ \((\d+) base designs; (\d+) retained, (\d+) excluded\)$/gm)];
check('7.2 category headings sum 389', catHeadings.reduce((a, m) => a + Number(m[1]), 0) === 389, String(catHeadings.reduce((a, m) => a + Number(m[1]), 0)));
check('all retained build files in 7.3', retainedBuilds.every((b) => s73.includes(`| ${fileCell(b.file)} |`)));
check('7.3 every row has loadout text', s73.split('\n').filter((l) => l.startsWith('| **')).every((l) => {
  const cells = l.split(/(?<!\\)\|/).map((x) => x.trim());
  return cells.length >= 8 && cells[5].length > 0;
}));
check('7.3 unreadable rows flagged', retainedBuilds.filter((b) => b.status === 'unreadable').every((b) => s73.includes(`| ${fileCell(b.file)} |`)));
check('7.3 empty rows flagged', retainedBuilds.filter((b) => b.status !== 'unreadable' && !b.loadout).every((b) => s73.includes(`| ${fileCell(b.file)} |`)));
check('7.3 no bare stubs', !s73.split('\n').some((l) => l.startsWith('| **') && l.split(/(?<!\\)\|/).length < 8));
const partialHmba = retainedBuilds.filter((b) => b.kind === 'hmba' && b.status !== 'unreadable').length;
check('7.3 partial HMBA rows match', (s73.match(/Partial \(numeric-coded/g) || []).length === partialHmba, `${(s73.match(/Partial \(numeric-coded/g) || []).length} vs ${partialHmba}`);
check('7.3 partial unresolved HMA/HMV rows present', /Partial \(unresolved HMA\/HMV codes\)/.test(s73));
check('7.3 type-not-covered status present', s73.includes('| Type not on Mordel - retained |'));

const s94 = section('### 9.4 Human Sphere Support Units', '### 9.5');
const s95 = section('### 9.5 Human Sphere Generic Military', '### 9.6');
const s96 = section('### 9.6 RetroTech aero and vehicle tables', '### 9.7');
const s97 = section('### 9.7 TRO Legends index rows', '## 10.');
const regCounts = (label, rows, text) => {
  const r = rows.filter((x) => x.status === 'retained').length;
  const e = rows.filter((x) => x.status === 'excluded').length;
  const n = rows.filter((x) => x.status === 'type-not-covered').length;
  check(`${label} rows ${rows.length}`, countRows(text) === rows.length, `${countRows(text)} vs ${rows.length}`);
  return { r, e, n };
};
const sc = regCounts('support', extra.supportRows, s94);
const gc = regCounts('generic', extra.genericRows, s95);
const aeroText = s96.slice(0, s96.indexOf('**Vehicles:'));
const vehText = s96.slice(s96.indexOf('**Vehicles:'));
const vc = regCounts('retro vehicle', extra.retroVehicle, vehText);
const tas = s97.slice(0, s97.indexOf('**Non-Mech:'));
const tnm = s97.slice(s97.indexOf('**Non-Mech:'));
const tac = regCounts('TRO assault', extra.trlAssault, tas);
const tnc = regCounts('TRO nonmech', extra.trlNonmech, tnm);
check('support counts match', s94.includes(`**${extra.supportRows.length} rows: ${sc.r} retained, ${sc.e} excluded, ${sc.n} type-not-covered.**`));
check('generic counts match', s95.includes(`**${extra.genericRows.length} rows: ${gc.r} retained, ${gc.e} excluded, ${gc.n} type-not-covered.**`));
check('retro aero counts match', aeroText.includes(`**Aerocraft: ${extra.retroAero.length} rows; all type-not-covered**`));
check('retro vehicle counts match', vehText.includes(`**Vehicles: ${extra.retroVehicle.length} rows; ${vc.r} retained, ${vc.e} excluded.**`));
check('TRO assault counts match', tas.includes(`**Assault BattleMechs: ${extra.trlAssault.length} rows; ${tac.r} retained, ${tac.e} excluded.**`));
check('TRO nonmech counts match', tnm.includes(`**Non-Mech: ${extra.trlNonmech.length} rows; ${tnc.r} retained, ${tnc.e} excluded, ${tnc.n} type-not-covered.**`));

const sum = (arr) => arr.reduce((a, x) => a + Number(x.match(/\((\d+)\)/)[1]), 0);
const exactM = s82.match(/- exact name matches \((\d+)\):/g) || [];
const modelM = s82.match(/- model-code matches \((\d+)\):/g) || [];
const chassisM = s82.match(/- chassis-level matches excluded conservatively \((\d+)\):/g) || [];
check('8.2 exact sum matches', sum(exactM) === hsExact, `${sum(exactM)} vs ${hsExact}`);
check('8.2 model sum matches', sum(modelM) === hsModel, `${sum(modelM)} vs ${hsModel}`);
check('8.2 chassis sum matches', sum(chassisM) === hsChassis, `${sum(chassisM)} vs ${hsChassis}`);
check('8.4 excluded HS build rows listed', excludedBuilds.every((b) => s84.includes(`| ${fileCell(b.file)} |`)));

// Core drafted entries, statuses, URLs and exclusion/type split.
const coreEntries = [
  ...ownAll.map((x) => ({ label: 'own/' + x.key, x })),
  ...creative.map((x) => ({ label: 'creative/' + x.key, x })),
  ...daAll.map((x) => ({ label: 'da/' + x.file, x })),
  ...jumpAll.map((x) => ({ label: 'jump/' + x.key, x })),
];
const badMordel = [];
for (const { label, x } of coreEntries) {
  const m = x.mordel;
  if (!m || !validStatuses.has(m.status) || m.checked !== CHECK_DATE || !Array.isArray(m.exact) || !Array.isArray(m.model) || !Array.isArray(m.base)) { badMordel.push(label + ' shape/date'); continue; }
  if (m.status === 'excluded' && !(m.exact.length || m.model.length)) badMordel.push(label + ' excluded without match');
  if (m.status === 'type-not-covered' && (m.exact.length || m.model.length || m.base.length)) badMordel.push(label + ' type-not-covered with match');
  if (m.status === 'retained' && (m.exact.length || m.model.length)) badMordel.push(label + ' retained with exact/model match');
}
check('every core item has recorded Mordel status', coreEntries.length === 74 && badMordel.length === 0, `${coreEntries.length} items; ${badMordel.join('; ')}`);
check('core status split 1/3/13 excluded', ownExcluded.length === 1 && daExcluded.length === 3 && jumpExcluded.length === 13, `${ownExcluded.length}/${daExcluded.length}/${jumpExcluded.length}`);
check('core non-HS type-not-covered split 2/1/2/0', own.filter((x) => x.mordel?.status === 'type-not-covered').length === 2 && creative.filter((x) => x.mordel?.status === 'type-not-covered').length === 1 && da.filter((x) => x.mordel?.status === 'type-not-covered').length === 2 && jumpKept.filter((x) => x.mordel?.status === 'type-not-covered').length === 0);
const badUrls = [];
for (const { label, x } of coreEntries) {
  const archived = typeof x.archiveUrl === 'string' && x.archiveUrl.startsWith('https://web.archive.org/web/');
  const original = typeof x.originalUrl === 'string' && /^https?:\/\//.test(x.originalUrl);
  if (x.mordel?.status === 'excluded') { if (x.archiveUrl && !archived) badUrls.push(label + ' bad archiveUrl'); continue; }
  if (!archived || !original) badUrls.push(label + ' missing/bad URL');
}
check('every drafted core item has source and archive URLs', badUrls.length === 0, badUrls.join('; '));
const coreStatusFail = [];
for (const { label, x } of coreEntries) {
  if (x.mordel?.status !== 'type-not-covered') continue;
  const name = x.title || x.unit;
  const rows = md.slice(md.indexOf('## 3.'), md.indexOf('## 7.')).split('\n').filter((l) => l.startsWith(`| **${name}**`));
  if (!rows.length || !rows.some((l) => /Mordel:.*type not covered/i.test(l))) coreStatusFail.push(label + ' ' + name);
}
check('type-not-covered core rows match doc labels', coreStatusFail.length === 0, coreStatusFail.join('; '));

// Site checks.
const deadSites = siteChecks.filter((x) => x.status === 'dead');
const liveSites = siteChecks.filter((x) => x.status === 'live-or-restricted');
const notExcavatedSites = siteChecks.filter((x) => x.status === 'dead-not-excavated');
check('site checks include 14 dead excavated sites', deadSites.length === 14, String(deadSites.length));
check('site checks statuses valid and complete', siteChecks.length === 21 && liveSites.length === 7 && notExcavatedSites.length === 0 && deadSites.length === 14 && siteChecks.every((x) => x.id && x.site && x.originalUrl && x.status && x.checked === CHECK_DATE && x.check), `${siteChecks.length}/${liveSites.length}/${notExcavatedSites.length}`);
check('dead site recoverable flags 11 yes / 3 no', deadSites.every((x) => typeof x.recoverable === 'boolean') && deadSites.filter((x) => x.recoverable).length === 11 && deadSites.filter((x) => !x.recoverable).length === 3, `${deadSites.filter((x) => x.recoverable).length}/${deadSites.filter((x) => !x.recoverable).length}`);
const ciSite = siteChecks.find((x) => x.id === 'ci-n');
check('ci-n site check records excavation and live mirror evidence', !!ciSite && ciSite.status === 'dead' && ciSite.excavated === true && ciSite.recoverable === true && ciSite.alternateUrl === 'http://www.ci-n.com/~jcampbel/rpgs/battletech/' && /no A record|DNS/i.test(ciSite.check) && /www\.ci-n\.com/.test(ciSite.check) && /Wayback/.test(ciSite.capture) && /324/.test(ciSite.recovered), ciSite ? ciSite.status : 'missing');
const s2 = section('## 2. Link trail', '## 3.');
const missingSites = siteChecks.filter((s) => !s2.includes(s.originalUrl.replace(/^https?:\/\//, '')) || (s.alternateUrl && !s2.includes(s.alternateUrl.replace(/^https?:\/\//, ''))));
check('every checked site URL appears in section 2', missingSites.length === 0, missingSites.map((s) => s.id).join(','));
const deadLines = s2.split('\n').filter((l) => l.startsWith('|'));
const badDeadRows = deadSites.filter((s) => !deadLines.some((l) => /dead/i.test(l) && l.includes(s.originalUrl.replace(/^https?:\/\//, ''))));
check('dead site rows show confirmed dead status', badDeadRows.length === 0, badDeadRows.map((s) => s.id).join(','));
const siteHosts = new Set(deadSites.flatMap((s) => [s.originalUrl, s.alternateUrl].filter(Boolean).map((u) => new URL(u).hostname.replace(/^www\./, ''))));
const sourceHosts = [...ownAll, ...creative, ...daAll, ...jumpAll].flatMap((x) => [x.originalUrl].filter(Boolean)).map((u) => new URL(u).hostname.replace(/^www\./, ''));
const unconfirmedHosts = [...new Set(sourceHosts)].filter((h) => !siteHosts.has(h));
check('every core source host has a dead-site check', unconfirmedHosts.length === 0, unconfirmedHosts.join(','));

// Equipment and weapon inventory checks against the full Mordel equipment snapshot.
const validEquipmentStatuses = new Set(['excluded', 'retained', 'not-a-single-item']);
const equipmentMatchFail = [];
const badEquipment = equipment.filter((e) => {
  const m = e.mordel;
  if (!e.name || !e.kind || !m || !validEquipmentStatuses.has(m.status) || m.checked !== CHECK_DATE || !m.reason) { equipmentMatchFail.push(e.name + ': shape/status'); return true; }
  for (const key of ['exact', 'model', 'base']) if (!Array.isArray(m[key])) { equipmentMatchFail.push(e.name + ': ' + key); return true; }
  const matches = [...m.exact, ...m.model, ...m.base];
  if (m.status === 'excluded') {
    if (!matches.length) { equipmentMatchFail.push(e.name + ': excluded without match'); return true; }
    for (const s of matches) {
      const mm = String(s).match(/^Equipment id (\d+) "(.*?)"(?: \[.*\])?$/);
      const r = mm ? eqSnapshotById.get(Number(mm[1])) : null;
      if (!r || r.title !== mm[2]) { equipmentMatchFail.push(e.name + ': bad match ' + s); return true; }
    }
  } else if (matches.length) { equipmentMatchFail.push(e.name + ': non-excluded with match'); return true; }
  if (m.status === 'retained') {
    const stem = e.name.toLowerCase().replace(/ ?armor$/i, '');
    if (equipmentSnapshot.some((r) => r.title.toLowerCase().includes(stem))) { equipmentMatchFail.push(e.name + ': retained term appears in snapshot'); return true; }
  }
  return false;
});
check('equipment inventory complete with recorded Mordel status', equipmentSnapshot.length === 690 && equipment.length === 47 && badEquipment.length === 0, `${equipment.length} terms; snapshot=${equipmentSnapshot.length}; bad=${equipmentMatchFail.join('; ')}`);
check('equipment status split 43 excluded / 2 retained / 2 category labels', eqExcluded === 43 && eqRetained === 2 && eqCategory === 2, `${eqExcluded}/${eqRetained}/${eqCategory}`);
const s91 = section('## 9. Rules, equipment, weapons', '### 9.2');
const equipLineOk = (e) => {
  const m = e.mordel;
  if (m.status === 'excluded') return s91.includes(`- ${e.name} (${e.kind}): Excluded - `);
  if (m.status === 'retained') return s91.includes(`- ${e.name} (${e.kind}): Retained - no Mordel equipment record (new to Mordel).`);
  return s91.includes(`- ${e.name} (${e.kind}): Category label - not a single equipment record.`);
};
check('9.1 equipment terms each carry Mordel status', s91.includes('full 690-record mordel.net Weapons & Equipment database') && equipment.every(equipLineOk), '');

// ci-n.com excavated inventory: units, equipment, doc rows and source evidence.
const cinValidStatuses = new Set(['retained', 'excluded', 'type-not-covered']);
const cinTypeMap = { BattleMech: 'bm', 'Land AirMech': 'bm', 'Combat Vehicle': 'cv' };
const cinUncovered = new Set(['Aerospace Fighter', 'Conventional Fighter', 'Naval Vessel']);
const cinCats = new Set(['BattleMech', 'Combat Vehicle', 'Land AirMech', 'Aerospace Fighter', 'Conventional Fighter', 'Naval Vessel']);
const cinSets = new Set(['TRO 3031', 'FASA TRO 3025', 'FASA TRO 3060']);
const cinBaseUrl = 'http://www.ci-n.com/~jcampbel/rpgs/battletech/';
const cinArchivePattern = /^https:\/\/web\.archive\.org\/web\/(\d{14})\/http:\/\/www\.ci-n\.com\/~jcampbel\/rpgs\/battletech\//;
const cinArchiveOk = (url, originalUrl) => {
  const m = typeof url === 'string' ? url.match(cinArchivePattern) : null;
  return !!m && url === `https://web.archive.org/web/${m[1]}/${originalUrl}`;
};
const cinShapeFail = [];
const cinMatchFail = [];
const cinCanon = (s) => {
  let x = String(s || '').toLowerCase().replace(/[’']/g, '');
  x = x.replace(/[a-z0-9]+/g, (seg) => seg.replace(/^([a-z]+)(\d+)$/, '$1-$2'));
  return x.replace(/[^a-z0-9]+/g, ' ').trim();
};
const cinSorted = (s) => cinCanon(s).split(' ').filter(Boolean).sort().join(' ');
const cinCodes = (s) => (String(s || '').match(/\b[a-z0-9]+(?:-[a-z0-9]+)+\b/gi) || []).map((c) => cinCanon(c).split(' ').join('-')).filter((c) => /[a-z]/.test(c) && /\d/.test(c) && c.length >= 3);
const cinGeneric = new Set(['base', 'standard', 'prime', 'a', 'b', 'c', 'd', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'x', 'omni', 'custom', 'none', 'prototype']);
const cinIndexByType = { bm: [], cv: [] };
for (const u of unitIndex) {
  if (!['bm', 'cv'].includes(u.unit_type_short)) continue;
  const np = u.name_parts || {};
  const base = String(np.name || '').replace(/^\([^)]*\)\s*/, '');
  const alt = String(np.alternate_name || '').replace(/^\([^)]*\)\s*/, '');
  const bases = [...new Set([base, alt, base.replace(/\([^)]*\)/g, ' '), alt.replace(/\([^)]*\)/g, ' ')].map(cinCanon).filter(Boolean))];
  const mk = String(np.model || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
  const modelCanon = mk ? cinCanon(mk).split(' ').join('-') : '';
  const modelUsable = !!mk && /[a-z]/i.test(mk) && /\d/.test(mk) && modelCanon.length >= 3 && !cinGeneric.has(cinCanon(mk).replace(/ /g, '-'));
  cinIndexByType[u.unit_type_short].push({ id: u.id, unit_type: u.unit_type, name: u.name, full: cinCanon(u.name), sorted: cinSorted(u.name), bases, modelCanon, modelUsable });
}
const cinIndependentHits = (u) => {
  const t = cinTypeMap[u.category];
  if (!t) return { exact: [], model: [], base: [] };
  const names = [...new Set([u.name, u.pageName].filter(Boolean))];
  const nms = names.map(cinCanon);
  const ss = names.map(cinSorted);
  const codes = [...new Set(names.flatMap(cinCodes))];
  const exact = [], model = [], base = [];
  for (const r of cinIndexByType[t]) {
    if (nms.includes(r.full) || ss.includes(r.sorted)) exact.push(r.name);
    if (r.modelUsable && codes.includes(r.modelCanon)) model.push(r.name);
    if (!codes.length && (r.full === nms[0] || r.bases.includes(nms[0]))) base.push(r.name);
  }
  return { exact, model, base };
};
const cinStatusSplit = {};
for (const u of cinUnits) {
  const m = u.mordel || {};
  const matches = [...(m.exact || []), ...(m.model || []), ...(m.base || [])];
  cinStatusSplit[m.status] = (cinStatusSplit[m.status] || 0) + 1;
  const orig = cinBaseUrl + u.sourceFile;
  const urlOk = u.originalUrl === orig && typeof u.waybackCaptured === 'boolean' && (u.waybackCaptured ? cinArchiveOk(u.archiveUrl, orig) : u.archiveUrl === null);
  const t = cinTypeMap[u.category];
  const overlapArr = Array.isArray(m.overlap) ? m.overlap : null;
  const overlapTot = Number.isInteger(m.overlapTotal) && m.overlapTotal >= 0;
  const overlapOk = overlapArr && overlapTot && (m.status === 'retained' ? (m.overlapTotal > 0 ? overlapArr.length === Math.min(3, m.overlapTotal) && overlapArr.every((s) => { const mm = String(s).match(/^(BattleMech|Combat Vehicle|IndustrialMech|ProtoMech) id (\d+) "/); const r = mm ? unitById.get(`${mm[1]}||${Number(mm[2])}`) : null; return !!r && !!t && r.unit_type_short === t && String(s).startsWith(`${r.unit_type} id ${r.id} "${r.name}"`); }) : overlapArr.length === 0) : (overlapArr.length === 0 && m.overlapTotal === 0));
  if (!u.key || !u.name || !u.pageName || u.chassis == null || !cinSets.has(u.sourceSet) || !cinCats.has(u.category) || !u.categoryRaw || !(Number.isFinite(u.tons) && u.tons > 0) || !(typeof u.techLevel === 'number' || u.techLevel === 'Clan') || typeof u.loadout !== 'string' || !u.loadout || !urlOk || !overlapOk || !cinValidStatuses.has(m.status) || m.checked !== CHECK_DATE || !m.reason || !Array.isArray(m.exact) || !Array.isArray(m.model) || !Array.isArray(m.base)) {
    cinShapeFail.push(u.name + ': shape/status/url/overlap');
    continue;
  }
  if (m.status === 'type-not-covered') {
    if (!cinUncovered.has(u.category) || matches.length) cinMatchFail.push(u.name + ': type-not-covered mismatch');
    continue;
  }
  if (!t) { cinMatchFail.push(u.name + ': covered status on uncovered type'); continue; }
  const hits = cinIndependentHits(u);
  if (m.status === 'retained' && (matches.length || hits.exact.length || hits.model.length || hits.base.length)) cinMatchFail.push(u.name + ': retained hit ' + JSON.stringify(hits));
  if (m.status === 'excluded') {
    if (!matches.length) { cinMatchFail.push(u.name + ': excluded without match'); continue; }
    for (const s of matches) {
      const mm = String(s).match(/^(BattleMech|Combat Vehicle|IndustrialMech|ProtoMech) id (\d+) "/);
      const r = mm ? unitById.get(`${mm[1]}||${Number(mm[2])}`) : null;
      if (!r || r.unit_type_short !== t || !String(s).startsWith(`${r.unit_type} id ${r.id} "${r.name}"`)) cinMatchFail.push(u.name + ': bad recorded match ' + s);
    }
  }
}
check('ci-n inventory has 324 unique units with recorded Mordel status', cinUnits.length === 324 && new Set(cinUnits.map((x) => x.key)).size === 324 && cinShapeFail.length === 0 && cinMatchFail.length === 0, `${cinUnits.length}; shape=${cinShapeFail.slice(0, 3).join('; ')}; match=${cinMatchFail.slice(0, 3).join('; ')}`);
check('ci-n unit status split 125 retained / 182 excluded / 17 type-not-covered', cinRetained.length === 125 && cinExcluded.length === 182 && cinNotCovered.length === 17, JSON.stringify(cinStatusSplit));
check('ci-n TRO 3031 split 172 = 124/31/17 and FASA split 152 = 1/151', cinTro.length === 172 && cinTroRetained.length === 124 && cinTroExcluded.length === 31 && cinTroNotCovered.length === 17 && cinFasa.length === 152 && cinFasaRetained.length === 1 && cinFasaExcluded.length === 151 && cinFasaRetained[0].name === 'CTF-2C Cataphract', `${cinTroRetained.length}/${cinTroExcluded.length}/${cinTroNotCovered.length}; ${cinFasaRetained.length}/${cinFasaExcluded.length}`);
check('ci-n conservative model-code exclusions present', ['CAT-1A Manx', 'CAT-4B Siamese', 'CRD-3L Crusader LAM'].every((n) => { const u = cinUnits.find((x) => x.name === n); return u && u.mordel.status === 'excluded' && u.mordel.model.length > 0; }));
const cinCaptured = cinUnits.filter((u) => u.waybackCaptured);
const cinMirrorOnly = cinUnits.filter((u) => !u.waybackCaptured);
const cinTroCaptured = cinTro.filter((u) => u.waybackCaptured).length;
const cinFasa3025Captured = cinFasa.filter((u) => u.sourceSet === 'FASA TRO 3025' && u.waybackCaptured).length;
const cinFasa3060Captured = cinFasa.filter((u) => u.sourceSet === 'FASA TRO 3060' && u.waybackCaptured).length;
const cinMirrorTro = cinMirrorOnly.filter((u) => u.sourceSet === 'TRO 3031').map((u) => u.sourceFile).sort();
const cinMirrorTroExpected = ['techreadout/DTH-2S-DeathHawk-stats.html', 'techreadout/PLD-2N-Paladin-stats.html', 'techreadout/S-UH8-Storm-stats.html', 'techreadout/SHD-2K-ShadowHawk-stats.html', 'techreadout/TRT-1E-Turtle-stats.html', 'techreadout/Tarawa-stats.html'].sort();
const cinFasaCapturedNames = cinFasa.filter((u) => u.waybackCaptured).map((u) => u.name).sort();
const cinWb = cin.site?.wayback || {};
check('ci-n Wayback provenance 176 captured / 148 mirror-only with recorded mirror-only pages', cinCaptured.length === 176 && cinMirrorOnly.length === 148 && cinTroCaptured === 166 && cinFasa3025Captured === 4 && cinFasa3060Captured === 6 && JSON.stringify(cinMirrorTro) === JSON.stringify(cinMirrorTroExpected) && cinFasaCapturedNames.length === 10 && cinWb.unitStatPages && cinWb.unitStatPages.total === 324 && cinWb.unitStatPages.captured === 176 && cinWb.unitStatPages.mirrorOnly === 148 && cinWb.unitStatPages.bySet['TRO 3031'].captured === 166 && cinWb.unitStatPages.bySet['TRO 3031'].mirrorOnly === 6 && cinWb.unitStatPages.bySet['FASA TRO 3025'].captured === 4 && cinWb.unitStatPages.bySet['FASA TRO 3025'].mirrorOnly === 53 && cinWb.unitStatPages.bySet['FASA TRO 3060'].captured === 6 && cinWb.unitStatPages.bySet['FASA TRO 3060'].mirrorOnly === 89 && cinWb.equipmentExamplePages?.captured === 50 && cinWb.equipmentExamplePages?.mirrorOnly === 2 && cinWb.houseRulesCaptured === false && /\[\]/.test(cinWb.houseRulesEvidence || '') && /Wayback CDX/.test(cinWb.source || '') && cin.stats?.wayback?.unitsCaptured === 176 && cin.stats.wayback.unitsMirrorOnly === 148 && cin.stats.wayback.equipmentCaptured === 50 && cin.stats.wayback.equipmentMirrorOnly === 2 && Array.isArray(cinWb.mirrorOnlyTroStats) && cinWb.mirrorOnlyTroStats.length === 6 && Array.isArray(cinWb.capturedFasaStats) && cinWb.capturedFasaStats.length === 10 && cin.site.mirrorLive === true && cin.site.mirrorHttpStatus === 200, `${cinCaptured.length}/${cinMirrorOnly.length}; sets=${cinTroCaptured}/${cinFasa3025Captured}/${cinFasa3060Captured}`);
check('ci-n data table stats match inventory', cin.stats?.units?.total === 324 && cin.stats.units.retained === 125 && cin.stats.units.excluded === 182 && cin.stats.units.typeNotCovered === 17 && cin.stats.equipment.total === 52 && cin.stats.equipment.excluded === 50 && cin.stats.equipment.retained === 0 && cin.stats.equipment.notSingle === 2);

const cinValidEq = new Set(['excluded', 'retained', 'not-a-single-item']);
const cinEqFail = [];
for (const e of cinEq) {
  const m = e.mordel || {};
  const matches = [...(m.exact || []), ...(m.model || []), ...(m.base || [])];
  const eqUrlOk = e.sourceUrl === cinBaseUrl + e.sourceUrl.split('/battletech/')[1] && typeof e.waybackCaptured === 'boolean' && (e.waybackCaptured ? cinArchiveOk(e.archiveUrl, e.sourceUrl) : e.archiveUrl === null);
  if (!e.name || !e.kind || !cinValidEq.has(m.status) || m.checked !== CHECK_DATE || !m.reason || !Array.isArray(m.exact) || !Array.isArray(m.model) || !Array.isArray(m.base) || !eqUrlOk) { cinEqFail.push(e.name + ': shape'); continue; }
  if (m.status === 'excluded') {
    if (!matches.length) { cinEqFail.push(e.name + ': excluded without match'); continue; }
    for (const s of matches) {
      const mm = String(s).match(/^Equipment id (\d+) "(.*?)"(?: \[.*\])?$/);
      const r = mm ? eqSnapshotById.get(Number(mm[1])) : null;
      if (!r || r.title !== mm[2]) cinEqFail.push(e.name + ': bad match');
    }
  } else if (matches.length) cinEqFail.push(e.name + ': non-excluded with match');
  if (m.status === 'not-a-single-item' && !/^Cargo \(/.test(e.name)) cinEqFail.push(e.name + ': unexpected category label');
  if (m.status === 'retained' && equipmentSnapshot.some((r) => r.title.toLowerCase() === e.name.toLowerCase())) cinEqFail.push(e.name + ': retained in snapshot');
}
const cinEqCaptured = cinEq.filter((e) => e.waybackCaptured);
const cinEqMirrorOnly = cinEq.filter((e) => !e.waybackCaptured).map((e) => e.name).sort();
check('ci-n equipment 52 terms with recorded Mordel status 50/0/2', cinEq.length === 52 && cinEqExcluded === 50 && cinEqRetained === 0 && cinEqNotSingle === 2 && new Set(cinEq.map((e) => e.name)).size === 52 && cinEqFail.length === 0, `${cinEq.length}; ${cinEqFail.slice(0, 3).join('; ')}`);
check('ci-n equipment Wayback provenance 50 captured / 2 mirror-only', cinEqCaptured.length === 50 && JSON.stringify(cinEqMirrorOnly) === JSON.stringify(['Cargo (150 tons)', 'Laser Anti-Missile System']), `${cinEqCaptured.length}/${cinEqMirrorOnly.length}`);

const s12 = section('## 12. ', '## Appendix A');
const s121 = section('### 12.1 ', '### 12.2');
const s122 = section('### 12.2 ', '### 12.3');
const s123 = section('### 12.3 ', '### 12.4');
const s124 = section('### 12.4 ', '### 12.5');
const s125 = section('### 12.5 ', '## Appendix A');
const vesc = (s) => String(s ?? '').replace(/\uFFFD/g, "'").replace(/\|/g, '\\|').replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim();
const cinRowLabel = (u) => {
  const m = u.mordel || {};
  const matches = [...(m.exact || []), ...(m.model || []), ...(m.base || [])];
  if (m.status === 'excluded') return `Excluded - ${vesc(matches[0] || 'Mordel match')}${matches.length > 1 ? ` (+${matches.length - 1} more)` : ''}`;
  if (m.status === 'type-not-covered') return `Type not on Mordel - retained (${u.category} absent from index)`;
  return 'Not on Mordel - retained';
};
const cinEqRowLabel = (e) => {
  const m = e.mordel || {};
  const matches = [...(m.exact || []), ...(m.model || []), ...(m.base || [])];
  if (m.status === 'excluded') return `Excluded - ${vesc(matches[0] || 'Mordel equipment match')}${matches.length > 1 ? ` (+${matches.length - 1} more)` : ''}`;
  if (m.status === 'not-a-single-item') return 'Not a single equipment record - cargo annotation';
  return 'Not on Mordel - retained';
};
const cinDocFail = [];
for (const u of cinUnits) {
  const text = u.sourceSet === 'TRO 3031' ? s121 : s122;
  const row = text.split('\n').find((l) => l.startsWith(`| **${vesc(u.name)}** |`));
  const expectedLink = u.waybackCaptured ? `| [archive](${u.archiveUrl}) |` : `| [mirror](${u.originalUrl}) |`;
  const wrongLink = u.waybackCaptured ? '[mirror](' : '[archive](';
  if (!row || !row.includes(`| ${cinRowLabel(u)} |`) || !row.includes(expectedLink) || row.includes(wrongLink)) cinDocFail.push(u.name);
}
const cinEqDocFail = [];
for (const e of cinEq) {
  const row = s123.split('\n').find((l) => l.startsWith(`| ${vesc(e.name)} |`));
  const expectedLink = e.waybackCaptured ? `| [archive](${e.archiveUrl}) |` : `| [mirror](${e.sourceUrl}) |`;
  const wrongLink = e.waybackCaptured ? '[mirror](' : '[archive](';
  if (!row || !row.includes(`| ${cinEqRowLabel(e)} |`) || !row.includes(expectedLink) || row.includes(wrongLink)) cinEqDocFail.push(e.name);
}
const cinRowCount = (text) => text.split('\n').filter((l) => l.startsWith('| **')).length;
const cinEqRows = s123.split('\n').filter((l) => l.startsWith('| ') && !l.startsWith('| ---') && !l.startsWith('| Term |'));
check('12.1 TRO rows 172 with status labels matching JSON', cinRowCount(s121) === cinTro.length && cinDocFail.filter((n) => cinTro.some((u) => u.name === n)).length === 0, `${cinRowCount(s121)} vs ${cinTro.length}; bad=${cinDocFail.slice(0, 3).join(',')}`);
check('12.2 FASA rows 152 with status labels matching JSON', cinRowCount(s122) === cinFasa.length && cinDocFail.filter((n) => cinFasa.some((u) => u.name === n)).length === 0, `${cinRowCount(s122)} vs ${cinFasa.length}; bad=${cinDocFail.slice(0, 3).join(',')}`);
check('12.3 equipment rows 52 with status labels matching JSON', cinEqRows.length === cinEq.length && cinEqDocFail.length === 0 && cinEqRows.every((l) => /(Excluded -|Not on Mordel - retained|Not a single equipment record)/.test(l)), `${cinEqRows.length} vs ${cinEq.length}; bad=${cinEqDocFail.slice(0, 3).join(',')}`);
check('12 ci-n section counts and text match JSON', s12.includes(`**Inventory:** ${cinUnits.length} unit stat pages`) && s12.includes(`**${cinRetained.length} retained as new to Mordel (${cinTroRetained.length} TRO 3031 custom units and ${cinFasaRetained.length} FASA TRO 3025 unit), ${cinExcluded.length} excluded as Mordel duplicates, ${cinNotCovered.length} type-not-covered.**`) && s12.includes(`${cin.site.pages.totalHtml} recovered HTML pages`) && s121.includes(`**${cinTro.length} rows: ${cinTroRetained.length} retained, ${cinTroExcluded.length} excluded, ${cinTroNotCovered.length} type-not-covered.**`) && s122.includes(`**${cinFasa.length} rows: ${cinFasaRetained.length} retained, ${cinFasaExcluded.length} excluded.**`) && s123.includes(`**${cinEq.length} rows: ${cinEqExcluded} excluded, ${cinEqRetained} retained, ${cinEqNotSingle} not-a-single-item.**`));
check('12.4 records Wayback coverage, House Rules gap, PNT-9S page, mirror, 528 pages and rights', s124.includes(`- **Wayback coverage:** ${cinCaptured.length} of ${cinUnits.length} unit stat pages have Wayback captures`) && s124.includes('House Rules capture gap') && s124.includes('CDX query') && s124.includes('returned `[]`') && s124.includes('PNT-9S-Panther-stats.html') && s124.includes('www.ci-n.com') && s12.includes('528 recovered HTML pages') && s124.includes('141 stats-page URLs') && s124.includes('32 additional variants') && s124.includes('Wayback evidence') && s124.includes('not granted') && s124.includes('construction notes') && s124.includes('House Rules'));
const cinOverlapRetained = cinRetained.filter((u) => u.mordel.overlapTotal > 0);
check('12.5 discloses shared-chassis overlaps for 93 retained ci-n units', cinOverlapRetained.length === 93 && s125.includes(`These ${cinOverlapRetained.length} retained units share a chassis name or leading chassis word`) && s125.includes('**TRO 3031 (92):**') && s125.includes('**FASA TRO 3025 (1):**') && cinOverlapRetained.every((u) => s125.includes(`${vesc(u.name)} (${u.mordel.overlapTotal} records)`)), `count=${cinOverlapRetained.length}`);
check('summary ci-n wayback and overlap disclosures', md.includes(`Wayback captures cover ${cinCaptured.length} of ${cinUnits.length} stat pages; ${cinMirrorOnly.length} are mirror-only (section 12.4).`) && md.includes(`ci-n.com: ${cinOverlapRetained.length} retained units share a chassis name or leading chassis word with Mordel records; listed in section 12.5.`));

// Additional dead-site inventory (Moerdyk, Sampson, DBX Industries) and section 13.
const moreKeys = new Set(['moerdyk', 'sampson', 'dbx']);
const moreSiteSets = new Set(['Calbrig Tech Readout', 'Vanguard Tech Readout', 'Vanguard Naval Group', 'Sampson design pages', 'Sampson NetMechs', 'DBX Spring 3061 catalog']);
const moreCats = new Set(['BattleMech', 'Combat Vehicle', 'WarShip', 'DropShip', 'JumpShip', 'Aerospace Fighter']);
const moreShapeFail = [];
const moreMatchFail = [];
const wbStrict = /^https:\/\/web\.archive\.org\/web\/\d{14}\//;
const dbxRowsV = moreUnits.filter((u) => u.sourceSite === 'dbx');
const dbxRecoveredV = dbxRowsV.filter((u) => u.statPageRecovered).length;
const dbxCatalogOnlyV = dbxRowsV.length - dbxRecoveredV;
const morePlaceholderRe = /Catalog index only|stat page not recovered|not available|placeholder|\bTBD\b|\bTODO\b|lorem ipsum/i;
for (const u of moreUnits) {
  const m = u.mordel || {};
  const t = m.type;
  const matches = [...(m.exact || []), ...(m.model || []), ...(m.base || [])];
  const overlapArr = Array.isArray(m.overlap) ? m.overlap : [];
  const extraUrlsOk = !Array.isArray(u.statPageUrls) || (u.statPageUrls.length > 0 && u.statPageUrls.every((x) => typeof x === 'string' && wbStrict.test(x)));
  const shapeOk = u.key && u.name && u.pageName && u.chassis != null && moreKeys.has(u.sourceSite) && moreSiteSets.has(u.sourceSet) && moreCats.has(u.category) && (u.tons === null || (Number.isFinite(u.tons) && u.tons > 0)) && typeof u.tech === 'string' && typeof u.loadout === 'string' && u.loadout && typeof u.originalUrl === 'string' && /^https?:\/\//.test(u.originalUrl) && typeof u.archiveUrl === 'string' && wbStrict.test(u.archiveUrl) && (!u.statPageArchiveUrl || wbStrict.test(u.statPageArchiveUrl)) && (!u.statPageRecovered || !u.statPage || (typeof u.statPageArchiveUrl === 'string' && wbStrict.test(u.statPageArchiveUrl))) && extraUrlsOk && typeof u.waybackCaptured === 'boolean' && u.statPageRecovered === true && typeof u.statPageRecovered === 'boolean' && validStatuses.has(m.status) && m.checked === CHECK_DATE && typeof m.reason === 'string' && Array.isArray(m.exact) && Array.isArray(m.model) && Array.isArray(m.base) && Array.isArray(m.overlap) && Number.isInteger(m.overlapTotal) && m.overlapTotal >= 0;
  if (!shapeOk) { moreShapeFail.push(u.name + ': shape/url'); continue; }
  const overlapOk = m.status === 'retained' ? (m.overlapTotal > 0 ? overlapArr.length === Math.min(3, m.overlapTotal) : overlapArr.length === 0) : (overlapArr.length === 0 && m.overlapTotal === 0);
  if (!overlapOk) moreShapeFail.push(u.name + ': overlap');
  const badOverlap = overlapArr.filter((s) => { const mm = String(s).match(/^(BattleMech|Combat Vehicle|IndustrialMech|ProtoMech) id (\d+) "/); const r = mm ? unitById.get(`${mm[1]}||${Number(mm[2])}`) : null; return !r || !String(s).startsWith(`${r.unit_type} id ${r.id} "${r.name}"`); });
  if (badOverlap.length) moreMatchFail.push(u.name + ': bad overlap');
  for (const key of ['exact', 'model', 'base']) for (const s of m[key] || []) {
    const mm = String(s).match(/^(BattleMech|Combat Vehicle|IndustrialMech|ProtoMech) id (\d+) "/);
    const r = mm ? unitById.get(`${mm[1]}||${Number(mm[2])}`) : null;
    if (!r || r.unit_type_short !== t || !String(s).startsWith(`${r.unit_type} id ${r.id} "${r.name}"`)) moreMatchFail.push(u.name + ': bad recorded match');
  }
  if (m.status === 'retained') {
    if (matches.length) moreMatchFail.push(u.name + ': retained with match');
    if (!u.model && m.overlapTotal > 0) moreMatchFail.push(u.name + ': retained no-code with base overlap');
    if (!['bm', 'cv'].includes(t) && (overlapArr.length || m.overlapTotal)) moreMatchFail.push(u.name + ': type-not-covered-like overlap');
  } else if (m.status === 'excluded') {
    if (!matches.length) moreMatchFail.push(u.name + ': excluded without match');
    if (t !== 'bm' && t !== 'cv') moreMatchFail.push(u.name + ': excluded on uncovered type');
  } else {
    if (matches.length) moreMatchFail.push(u.name + ': type-not-covered with match');
    if (t !== null) moreMatchFail.push(u.name + ': type-not-covered has covered type');
  }
}
check('additional dead-site unit rows 113 with valid shape and recorded matches', moreUnits.length === 113 && new Set(moreUnits.map((u) => u.key)).size === 113 && moreShapeFail.length === 0 && moreMatchFail.length === 0, `${moreUnits.length}; shape=${moreShapeFail.slice(0, 3).join('; ')}; match=${moreMatchFail.slice(0, 3).join('; ')}`);
const morePlaceholderFail = moreUnits.filter((u) => {
  if (!u.statPageRecovered || !u.loadout || !u.loadout.trim()) return true;
  const status = u.mordel?.status;
  if (status === 'retained' || status === 'excluded') return morePlaceholderRe.test(`${u.loadout} ${u.notes || ''}`);
  if (/Catalog index only|stat page not recovered|placeholder|\bTBD\b|\bTODO\b|lorem ipsum/i.test(`${u.loadout} ${u.notes || ''}`)) return true;
  return false;
}).map((u) => u.name);
check('additional dead-site units all stat-backed and no placeholders/catalog-only rows', moreUnits.every((u) => u.statPageRecovered === true) && morePlaceholderFail.length === 0, morePlaceholderFail.slice(0, 5).join(', '));
const marauderV = moreUnits.find((u) => u.name === 'MAD-O-1X Marauder OmniMech');
check('DBX Marauder recovered from five archived configuration pages', !!marauderV && marauderV.statPageRecovered === true && Array.isArray(marauderV.statPageUrls) && marauderV.statPageUrls.length === 5 && marauderV.statPageUrls.every((x) => wbStrict.test(x)) && marauderV.configs?.length === 5 && /Primary Configuration/.test(marauderV.loadout) && /BV 1615/.test(marauderV.loadout) && /Delta Configuration/.test(marauderV.loadout) && /BV 1407/.test(marauderV.loadout) && /Recovered stat pages/.test(marauderV.notes || ''));
const moreSiteCount = (site, status) => moreUnits.filter((u) => u.sourceSite === site && u.mordel.status === status).length;
check('additional dead-site split 113 = 79/26/8 and site splits', moreRetained.length === 79 && moreExcluded.length === 26 && moreNotCovered.length === 8 && moreSiteCount('moerdyk', 'retained') === 4 && moreSiteCount('moerdyk', 'excluded') === 15 && moreSiteCount('moerdyk', 'type-not-covered') === 4 && moreSiteCount('sampson', 'retained') === 19 && moreSiteCount('sampson', 'excluded') === 6 && moreSiteCount('sampson', 'type-not-covered') === 4 && moreSiteCount('dbx', 'retained') === 56 && moreSiteCount('dbx', 'excluded') === 5 && moreSiteCount('dbx', 'type-not-covered') === 0, `${moreUnits.length} = ${moreRetained.length}/${moreExcluded.length}/${moreNotCovered.length}`);
const moreName = (n) => moreUnits.find((u) => u.name === n);
check('additional dead-site key spot checks', !!moreName('HUD-5Q Hudson') && moreName('HUD-5Q Hudson').mordel.status === 'retained' && !!moreName('LCT-6F Flyswatter') && moreName('LCT-6F Flyswatter').mordel.status === 'retained' && !!moreName('Halifax Exploratory Cruiser') && moreName('Halifax Exploratory Cruiser').mordel.status === 'type-not-covered' && !!moreName('STR-SCR2 Star Scream') && moreName('STR-SCR2 Star Scream').mordel.status === 'type-not-covered' && !!moreName('STR-FR3 Star Fire') && moreName('STR-FR3 Star Fire').mordel.status === 'type-not-covered' && !!moreName('AV-RO3 Arrow II') && moreName('AV-RO3 Arrow II').mordel.status === 'type-not-covered' && /Stealth Cloak/.test(moreName('AV-RO3 Arrow II').loadout) && !!moreName('BSK-1X Blue Streak') && moreName('BSK-1X Blue Streak').statPageRecovered === true && !!moreName('The Brick') && moreName('The Brick').statPageRecovered === true && !!moreName('The Wings of Doom (VTOLs)') && /SkyEye/.test(moreName('The Wings of Doom (VTOLs)').loadout) && !!moreName('Vandal') && moreName('Vandal').category === 'JumpShip' && /not currently available/i.test(moreName('Vandal').loadout) && !!moreName('PTL-O-1X Petrel OmniMech') && moreName('PTL-O-1X Petrel OmniMech').statPageRecovered === true && /Large Pulse Laser/.test(moreName('PTL-O-1X Petrel OmniMech').loadout) && !!moreName('ELF-1X Elf') && moreName('ELF-1X Elf').statPageRecovered === true && /ER PPC/.test(moreName('ELF-1X Elf').loadout) && !!moreName('UR-1 Urchin') && moreName('UR-1 Urchin').statPageRecovered === true && /Hatchet/.test(moreName('UR-1 Urchin').loadout) && !!moreName('Mamba') && moreName('Mamba').mordel.status === 'retained' && moreName('Mamba').mordel.overlapTotal === 0);
const moreExactChecks = ['HBK-1X Hunchback', 'BCT-1X Bobcat', 'RFL-6X Rifleman', 'BLR-1X BattleMaster', 'CPLT-C5 Catapult'];
check('additional dead-site exact exclusions recorded', moreExactChecks.every((n) => { const u = moreName(n); return u && u.mordel.status === 'excluded' && u.mordel.exact.length > 0; }));
check('additional dead-site conservative model/base exclusions recorded', ['CPLT-C7 Catapult AIV', 'Black Wolf', 'Bull Dog', 'Night Wolf', 'SL-Black Widow'].every((n) => { const u = moreName(n); return u && u.mordel.status === 'excluded' && [...u.mordel.exact, ...u.mordel.model, ...u.mordel.base].length > 0; }));
const noCodeExcl = ['Akuma Y', 'Pillager-2', 'Stone Rhino I2', 'LRM Carrier II'];
check('additional dead-site four no-code base overlaps excluded conservatively', noCodeExcl.every((n) => { const u = moreName(n); return u && u.model === '' && u.mordel.status === 'excluded' && u.mordel.exact.length === 0 && u.mordel.model.length === 0 && u.mordel.base.length > 0 && u.mordel.overlapTotal === 0 && /Conservative same-type base-chassis match without a distinct new code/.test(u.mordel.reason); }), noCodeExcl.map((n) => moreName(n)?.mordel.status).join(','));
check('additional dead-site 34 retained overlaps disclosed', moreOverlapRetained.length === 34 && moreOverlapRetained.every((u) => u.model) && moreSiteCount('moerdyk', 'retained') === 4);
const moreEqShapeFail = [];
for (const e of moreEq) {
  const m = e.mordel || {};
  const shapeOk = e.name && (e.kind === 'weapon' || e.kind === 'equipment') && e.stats && e.originalUrl && e.sourceUrl && e.archiveUrl && e.archiveUrl.startsWith('https://web.archive.org/web/') && typeof e.waybackCaptured === 'boolean' && (m.status === 'retained' || m.status === 'excluded') && m.checked === CHECK_DATE && m.reason && Array.isArray(m.exact) && Array.isArray(m.model) && Array.isArray(m.base);
  if (!shapeOk) { moreEqShapeFail.push(e.name + ': shape'); continue; }
  const matches = [...(m.exact || []), ...(m.model || []), ...(m.base || [])];
  if (m.status === 'excluded') {
    if (!matches.length) moreEqShapeFail.push(e.name + ': excluded without match');
    for (const s of matches) { const mm = String(s).match(/^Equipment id (\d+) "(.*?)"(?: \[.*\])?$/); const r = mm ? eqSnapshotById.get(Number(mm[1])) : null; if (!r || r.title !== mm[2]) moreEqShapeFail.push(e.name + ': bad match'); }
  } else {
    if (matches.length) moreEqShapeFail.push(e.name + ': retained with match');
    if (equipmentSnapshot.some((r) => r.title.toLowerCase() === e.name.toLowerCase())) moreEqShapeFail.push(e.name + ': retained title in snapshot');
    for (const s of m.related || []) { const mm = String(s).match(/^Equipment id (\d+) "(.*?)"(?: \[.*\])?$/); const r = mm ? eqSnapshotById.get(Number(mm[1])) : null; if (!r || r.title !== mm[2]) moreEqShapeFail.push(e.name + ': bad related'); }
  }
}
check('additional dead-site equipment 19 = 18 retained / 1 excluded and Heavy Flamer excluded', moreEq.length === 19 && moreEqRetained.length === 18 && moreEqExcluded.length === 1 && moreEqExcluded[0].name === 'Heavy Flamer' && moreEqShapeFail.length === 0, `${moreEq.length}; ${moreEqShapeFail.slice(0, 3).join('; ')}`);
check('additional dead-site equipment spot checks (Medium Flamer retained, Heavy Flamer exact)', (() => { const mf = moreEq.find((e) => e.name === 'Medium Flamer'); const hf = moreEq.find((e) => e.name === 'Heavy Flamer'); return mf && mf.mordel.status === 'retained' && (mf.mordel.related || []).some((s) => /"Flamer"/.test(s)) && (mf.mordel.related || []).some((s) => /"Heavy Flamer"/.test(s)) && hf && hf.mordel.status === 'excluded' && (hf.mordel.exact || []).some((s) => /"Heavy Flamer"/.test(s)); })());
const moreSiteIds = ['moerdyk', 'sampson', 'dbx', 'david-low', 'tech-factory', 'company-store'];
check('new site-check rows present dead and excavated', moreSiteIds.every((id) => { const s = siteChecks.find((x) => x.id === id); return s && s.status === 'dead' && s.excavated === true && s.recoverable === true && s.checked === CHECK_DATE; }));
const s13 = section('## 13. Additional dead-site dig', '## Appendix A');
const s131 = section('### 13.1 ', '### 13.2');
const s132 = section('### 13.2 ', '### 13.3');
const s133 = section('### 13.3 ', '### 13.4');
const s134 = section('### 13.4 ', '### 13.5');
const s135 = section('### 13.5 ', '## Appendix A');
const moreRows = (text) => text.split('\n').filter((l) => l.startsWith('| **'));
const moreDocFail = [];
for (const [site, text, expected] of [['moerdyk', s131, 23], ['sampson', s132, 29], ['dbx', s134, 61]]) {
  const rows = moreUnits.filter((u) => u.sourceSite === site);
  if (moreRows(text).length !== expected) moreDocFail.push(`${site} rows ${moreRows(text).length}/${expected}`);
  for (const u of rows) {
    const row = text.split('\n').find((l) => l.startsWith(`| **${u.name}** |`));
    if (!row) { moreDocFail.push(`${site} missing ${u.name}`); continue; }
    const urls = Array.isArray(u.statPageUrls) && u.statPageUrls.length ? u.statPageUrls : [u.statPageRecovered ? (u.statPageArchiveUrl || u.archiveUrl) : u.archiveUrl];
    for (const url of urls) if (!row.includes(url)) moreDocFail.push(`${site} url ${u.name}`);
    const statusOk = u.mordel.status === 'type-not-covered' ? /Type not on Mordel - retained/.test(row) : u.mordel.status === 'excluded' ? /Excluded - /.test(row) : /Retained - /.test(row);
    if (!statusOk) moreDocFail.push(`${site} status ${u.name}`);
  }
}
check('section 13 unit rows and source links match JSON', !!s13 && s13.includes(`**Inventory (new dead-site units):** ${moreUnits.length} unit rows: **${moreRetained.length} retained as new to Mordel, ${moreExcluded.length} excluded as Mordel duplicates, ${moreNotCovered.length} type-not-covered.**`) && moreDocFail.length === 0, moreDocFail.slice(0, 5).join('; '));
check('section 13 subsections and counts present', s13.includes('### 13.1 Moerdyk') && s13.includes('### 13.2 Sampson') && s13.includes('### 13.3 Sampson') && s13.includes('### 13.4 DBX Industries') && s13.includes('### 13.5 Reference-only sites') && s13.includes('26 of 28 design links') && s13.includes('22 single-design stat pages and 4 NetMechs compilation pages') && s13.includes('56 BattleMechs and 5 vehicle entries') && s13.includes(`${dbxRecoveredV} of 61 catalog entries have recovered stat content`) && s13.includes(`${dbxCatalogOnlyV} catalog-index-only rows remain.`) && s135.includes('All 61 DBX catalog entries have recovered stat content') && s135.includes('no catalog-index-only rows remain') && s135.includes('Four no-code variants with shared base chassis (Akuma Y, Pillager-2, Stone Rhino I2 and LRM Carrier II) are excluded conservatively as base-chassis matches') && s13.includes('blwd-03.html') && s13.includes('conquer.htm') && s13.includes('STR-FR3 Star Fire') && s13.includes('AV-RO3 Arrow II') && s13.includes('no specifications on its archived page'));
const s13PlaceholderFail = s13.split('\n').filter((l) => l.startsWith('| **') && !/Type not on Mordel - retained/.test(l)).filter((l) => /Catalog index only|stat page not recovered|not available|placeholder|\bTBD\b|\bTODO\b/i.test(l)).map((l) => l.slice(0, 80));
check('section 13 rows have no placeholder or catalog-only text', s13PlaceholderFail.length === 0 && !s13.includes('Catalog index only; stat page not recovered'), s13PlaceholderFail.slice(0, 3).join('; '));
check('section 13.3 equipment rows 19 match JSON and Heavy Flamer excluded', moreRows(s133).length === moreEq.length && moreEq.every((e) => { const row = s133.split('\n').find((l) => l.startsWith(`| **${e.name}** |`)); return row && row.includes(e.archiveUrl) && (e.mordel.status === 'excluded' ? /Excluded - exact match/.test(row) : /Retained - no exact title match/.test(row)); }) && moreEqExcluded.every((e) => s133.includes(`**${e.name}**`) && /Excluded - exact match/.test(s133.split('\n').find((l) => l.startsWith(`| **${e.name}** |`)) || '')), `${moreRows(s133).length}/${moreEq.length}`);
check('section 13.5 reference-only sites, archived links and gaps present', ['david-low', 'tech-factory', 'company-store'].every((id) => { const d = siteChecks.find((x) => x.id === id); return d && Array.isArray(d.archivedLinks) && d.archivedLinks.length > 0 && s135.includes(d.site) && s135.includes(d.originalUrl) && s135.includes(d.check) && d.archivedLinks.every((l) => s135.includes(l.url) && /^https:\/\/web\.archive\.org\/web\/\d{14}\//.test(l.url)); }) && s135.includes('**Gaps and qualifications.**'));
check('section 13.5 shared-chassis overlaps 34 listed with counts', s135.includes(`**Shared-chassis overlaps.** ${moreOverlapRetained.length} retained units share a chassis name with Mordel records`) && s135.includes('Overlap counts use full normalized base-chassis name equality against Mordel records.') && moreOverlapRetained.every((u) => s135.includes(`${u.name} (${u.mordel.overlapTotal})`)) && s135.includes(`**Moerdyk (${moreOverlapRetained.filter((u) => u.sourceSite === 'moerdyk').length}):**`) && s135.includes(`**Sampson (${moreOverlapRetained.filter((u) => u.sourceSite === 'sampson').length}):**`) && s135.includes(`**DBX Industries (${moreOverlapRetained.filter((u) => u.sourceSite === 'dbx').length}):**`), String(moreOverlapRetained.length));

// Spot checks: J-27, Mobile HQ and P.R.I. Aerospace reference rows.
const j27Generic = extra.genericRows.find((x) => x.name === 'J-27 Ordnance Transport Tractor / Trailer');
const j27Matches = j27Generic ? [...(j27Generic.exact || []), ...(j27Generic.model || []), ...(j27Generic.base || [])] : [];
const j27Doc = s95.split('\n').find((l) => l.startsWith('| J-27 Ordnance Transport Tractor / Trailer |')) || '';
check('spot-check J-27 row excluded with Combat Vehicle 208 and 211', !!j27Generic && j27Generic.status === 'excluded' && j27Matches.some((s) => s.startsWith('Combat Vehicle id 208 "J-27 Ordnance Transport"')) && j27Matches.some((s) => s.startsWith('Combat Vehicle id 211 "J-27 Ordnance Transport (Trailer)"')) && /Excluded - Combat Vehicle id 208/.test(j27Doc), j27Doc.slice(0, 120));
const mhqMatch = (x) => x.name === 'Mobile Headquarters' || /^Mobile HQ\b/.test(x.name);
const mhqRowsWithDoc = [
  ...extra.genericRows.filter(mhqMatch).map((x) => ({ x, doc: s95 })),
  ...extra.retroVehicle.filter(mhqMatch).map((x) => ({ x, doc: s96 })),
  ...extra.trlNonmech.filter(mhqMatch).map((x) => ({ x, doc: s97 })),
];
const mhqFail = mhqRowsWithDoc.filter(({ x, doc }) => {
  const row = doc.split('\n').find((l) => l.startsWith(`| ${vesc(x.name)} |`)) || '';
  return x.status !== 'excluded' || !['exact', 'model', 'base'].some((k) => (x[k] || []).some((s) => /^Combat Vehicle id 388 "Mobile Headquarters"/.test(s))) || !row || !/Excluded - Combat Vehicle id 388/.test(row);
}).map(({ x }) => x.name);
check('spot-check Mobile HQ rows excluded with Combat Vehicle 388 record', mhqRowsWithDoc.length === 7 && mhqFail.length === 0, `${mhqRowsWithDoc.length} rows; fail=${mhqFail.join(',')}`);
const priAero = ownAll.filter((x) => ['Hellcat III HCT-PR1', 'Mako HCT-MA1'].includes(x.title));
const priRows = md.slice(md.indexOf('## 3.'), md.indexOf('## 4.')).split('\n');
const priFail = priAero.filter((x) => { const row = priRows.find((l) => l.startsWith(`| **${vesc(x.title)}** |`)); return x.mordel?.status !== 'type-not-covered' || !row || !/Mordel:.*type not covered \(Aerospace Fighter absent from index\)/i.test(row); });
check('spot-check P.R.I. Aerospace rows type-not-covered', priAero.length === 2 && priFail.length === 0, `${priAero.length} rows; bad=${priFail.map((x) => x.title).join(',')}`);

// Every table row in the catalog sections carries a Mordel status.
const coreRows = md.slice(md.indexOf('## 3.'), md.indexOf('## 7.')).split('\n').filter((l) => l.startsWith('| **'));
check('core inventory rows 57', coreRows.length === 57, String(coreRows.length));
check('every core inventory row has Mordel status', coreRows.every((l) => /Mordel:/.test(l)));
const s71 = section('### 7.1 ', '### 7.2');
const rows71 = s71.split('\n').filter((l) => l.startsWith('| **'));
check('7.1 rows 9 with Mordel status', rows71.length === 9 && rows71.every((l) => /Mordel:/.test(l)), String(rows71.length));
const statusRows = (label, text, expected) => {
  const rows = text.split('\n').filter((l) => l.startsWith('| ') && !l.includes('| --- |') && !/^\|\s*(Name|Unit|Base design|File|Source|Case)\b/.test(l));
  check(`${label} rows ${expected} with Mordel status`, rows.length === expected && rows.every((l) => /(Mordel|Type not on Mordel|\bretained\b|\bexcluded\b|type-not-covered)/i.test(l)), String(rows.length));
};
statusRows('7.2', s72, 389);
statusRows('7.3', s73, retainedBuilds.length);
statusRows('7.4', s74, additional.length);
statusRows('9.4', s94, extra.supportRows.length);
statusRows('9.5', s95, extra.genericRows.length);
statusRows('9.6', s96, extra.retroAero.length + extra.retroVehicle.length);
statusRows('9.7', s97, extra.trlAssault.length + extra.trlNonmech.length);
check('all reference rows have valid status', refs.every((x) => validStatuses.has(x.status)));
const badRefMatches = [];
for (const x of refs.filter((r) => r.status === 'excluded')) {
  for (const s of [...(x.exact || []), ...(x.model || []), ...(x.base || [])]) {
    const mm = String(s).match(/^(BattleMech|Combat Vehicle|IndustrialMech|ProtoMech) id (\d+) "/);
    const u = mm ? unitById.get(`${mm[1]}||${Number(mm[2])}`) : null;
    if (!u || u.unit_type_short !== x.type || !String(s).startsWith(`${u.unit_type} id ${u.id} "${u.name}"`)) badRefMatches.push(`${x.name}: ${s}`);
  }
}
check('all excluded reference rows have recorded match', refs.filter((x) => x.status === 'excluded').every((x) => (x.exact && x.exact.length) || (x.model && x.model.length) || (x.base && x.base.length)) && badRefMatches.length === 0, badRefMatches.slice(0, 3).join('; '));
check('all build rows have valid status', builds.every((b) => validStatuses.has(b.buildStatus)));
check('excluded build rows have recorded match', builds.filter((b) => b.buildStatus === 'excluded').every((b) => Array.isArray(b.buildMatches) ? b.buildMatches.length > 0 : true));
check('8.5 regression PASS rows 5', (section('### 8.5', '## 9.').match(/\| PASS -/g) || []).length === 5);
for (const r of regression()) check('regression ' + r.names.join('/'), r.hit === r.expectHit, r.matches.join('; '));

// Table pipe consistency: each contiguous table block must have a constant number of unescaped pipes.
let badTables = 0;
const lines = md.split('\n');
let block = [];
const flush = () => {
  if (block.length >= 2) {
    const counts = block.map((l) => (l.text.match(/(?<!\\)\|/g) || []).length);
    if (new Set(counts).size > 1) { badTables++; console.log('TABLE MISMATCH at line', block[0].line, counts.join(','), block[0].text.slice(0, 100)); }
  }
  block = [];
};
for (let i = 0; i < lines.length; i++) {
  if (lines[i].startsWith('|')) block.push({ line: i + 1, text: lines[i] });
  else flush();
}
flush();
check('all markdown table blocks consistent', badTables === 0, 'bad=' + badTables);

// Links must be valid absolute URLs and every Wayback URL must use the strict 14-digit form.
let badLinks = 0;
for (const m of md.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)) {
  try { const u = new URL(m[2]); if (!/^https?:$/.test(u.protocol)) throw new Error('protocol'); } catch { badLinks++; if (badLinks < 5) console.log('BAD LINK', m[2]); }
}
check('all links valid absolute URLs', badLinks === 0, 'bad=' + badLinks);
const wbUrls = [...new Set([...md.matchAll(/https?:\/\/web\.archive\.org\/web\/[^\s)\]<>"'`]+/g)].map((m) => m[0].replace(/[.,;]+$/, '')))];
const badWbUrls = wbUrls.filter((u) => !/^https:\/\/web\.archive\.org\/web\/\d{14}\//.test(u));
check('all Wayback links use /web/<14-digit>/ form', wbUrls.length > 0 && badWbUrls.length === 0 && !md.includes('web.archive.org/web/2016id_'), `${wbUrls.length} unique; bad=${badWbUrls.slice(0, 3).join(',')}`);
check('no retained/excluded dead-site placeholder rows remain in doc', !md.includes('Catalog index only; stat page not recovered.') && !md.includes('Only 1 of 61 catalog rows remain catalog-index only'));

console.log(fails === 0 ? 'ALL CHECKS PASS' : `${fails} CHECKS FAILED`);
process.exitCode = fails ? 1 : 0;
