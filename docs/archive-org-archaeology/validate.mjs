import fs from 'node:fs';
import path from 'node:path';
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
const own = JSON.parse(fs.readFileSync(`${ROOT}/own-parsed.json`, 'utf8')).filter((x) => x.key !== 'deputy_dpt_y2');
const creative = JSON.parse(fs.readFileSync(`${ROOT}/creative-parsed.json`, 'utf8'));
const daAll = JSON.parse(fs.readFileSync(`${ROOT}/da-parsed.json`, 'utf8'));
const daExcludedNames = new Set(['Demon Medium Tank', 'SM1 Tank Destroyer', 'Hatchetman']);
const da = daAll.filter((x) => !daExcludedNames.has(x.unit));
const daExcluded = daAll.filter((x) => daExcludedNames.has(x.unit));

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
const coreNew = own.length + creative.length + da.length + 1 + retained.length;
const coreExcluded = 1 + daExcluded.length + 13 + hsExcludedBases;
const totalRows = coreNew + coreExcluded + refs.length + additional.length;
const totalRetained = coreNew + refRetained + addRetained;
const totalExcluded = coreExcluded + refExcluded + addExcluded;
const totalNotCovered = refNotCovered + addNotCovered;
const hsRetainedNames = new Set(retained.map((s) => s.name));
const hsOverlapCount = Object.values(partials.hsByCat).flat().filter((n) => hsRetainedNames.has(n)).length;
const partialCount = 23 + 4 + 10 + 1 + hsOverlapCount;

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
check('summary total rows', md.includes(`**Rows in all tables:** ${totalRows}; **${totalRetained} retained, ${totalExcluded} excluded as Mordel duplicates, ${totalNotCovered} type-not-covered.**`), `${totalRows}/${totalRetained}/${totalExcluded}/${totalNotCovered}`);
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
const ac = regCounts('retro aero', extra.retroAero, aeroText);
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

// Links must be valid absolute URLs.
let badLinks = 0;
for (const m of md.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)) {
  try { const u = new URL(m[2]); if (!/^https?:$/.test(u.protocol)) throw new Error('protocol'); } catch { badLinks++; if (badLinks < 5) console.log('BAD LINK', m[2]); }
}
check('all links valid absolute URLs', badLinks === 0, 'bad=' + badLinks);

console.log(fails === 0 ? 'ALL CHECKS PASS' : `${fails} CHECKS FAILED`);
process.exitCode = fails ? 1 : 0;
