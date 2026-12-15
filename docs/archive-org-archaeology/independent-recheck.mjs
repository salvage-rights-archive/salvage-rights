import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

// Run from the repo root: node docs/archive-org-archaeology/independent-recheck.mjs
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, 'data');
const builds = JSON.parse(fs.readFileSync(path.join(ROOT, 'builds-parsed.json'), 'utf8'));
const st = JSON.parse(fs.readFileSync(path.join(ROOT, 'hs-mordel-status.json'), 'utf8'));
const extra = JSON.parse(fs.readFileSync(path.join(ROOT, 'extra-inventory.json'), 'utf8'));
const ownAll = JSON.parse(fs.readFileSync(path.join(ROOT, 'own-parsed.json'), 'utf8'));
const creative = JSON.parse(fs.readFileSync(path.join(ROOT, 'creative-parsed.json'), 'utf8'));
const daAll = JSON.parse(fs.readFileSync(path.join(ROOT, 'da-parsed.json'), 'utf8'));
const jumpAll = JSON.parse(fs.readFileSync(path.join(ROOT, 'jump-parsed.json'), 'utf8'));
const equipment = JSON.parse(fs.readFileSync(path.join(ROOT, 'equipment-inventory.json'), 'utf8'));
const equipmentSnapshot = JSON.parse(fs.readFileSync(path.join(ROOT, 'mordel-equipment.json'), 'utf8'));
const siteChecks = JSON.parse(fs.readFileSync(path.join(ROOT, 'site-checks.json'), 'utf8'));
const more = JSON.parse(fs.readFileSync(path.join(ROOT, 'more-sites-inventory.json'), 'utf8'));
const rawMordel = fs.readFileSync(path.join(ROOT, 'mordel-index.jsonl.gz'));
const mordel = zlib.gunzipSync(rawMordel).toString('utf8').trim().split('\n').map((l) => JSON.parse(l));

const cleanHs = (s) => String(s || '').replace(/\((?:human sphere|human_sphere)\)/ig, ' ').replace(/\[(?:human sphere|human_sphere)\]/ig, ' ').replace(/\s+/g, ' ').trim();
const norm = (s) => String(s || '').toLowerCase().replace(/&/g, ' and ').replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const sorted = (s) => norm(s).split(' ').filter(Boolean).sort().join(' ');
const codeTokens = (s) => String(s || '').toLowerCase().match(/[a-z0-9]+(?:-[a-z0-9]+)*/g)?.filter((t) => /[a-z]/.test(t) && /\d/.test(t)) || [];
const generic = new Set(['base', 'standard', 'prime', 'a', 'b', 'c', 'd', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'x', 'omni', 'custom', 'none', 'prototype']);
const byType = {};
for (const u of mordel) {
  const m = u.name_parts?.model;
  const modelRaw = String(m || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
  const full = norm(u.name);
  const nParts = String(u.name_parts?.name || '').replace(/^\s*\([^)]*\)\s*/, '');
  const alt = String(u.name_parts?.alternate_name || '').replace(/^\s*\([^)]*\)\s*/, '');
  const bases = [...new Set([nParts, alt, nParts.replace(/\([^)]*\)/g, ' '), alt.replace(/\([^)]*\)/g, ' ')].map(norm).filter(Boolean))];
  const codeLike = !!modelRaw && /[a-z]/i.test(modelRaw) && /\d/.test(modelRaw) && modelRaw.length >= 3 && !generic.has(modelRaw);
  (byType[u.unit_type_short] ||= []).push({ id: u.id, name: u.name, full, sorted: sorted(u.name), modelRaw, codeLike, bases });
}
const typeMap = { BattleMech: 'bm', 'Combat Vehicle': 'cv', IndustrialMech: 'im', ProtoMech: 'pm' };
const checkNames = (type, names) => {
  const list = byType[type] || [];
  const ns = names.map(norm).filter(Boolean);
  const ss = names.map(sorted).filter(Boolean);
  const codes = [...new Set(names.flatMap(codeTokens))];
  const exact = list.filter((u) => ns.includes(u.full) || ss.includes(u.sorted));
  const model = list.filter((u) => u.codeLike && u.bases.some((b) => b.length >= 3 && ns.some((n) => (` ${n} `).includes(` ${b} `))) && codes.some((c) => u.modelRaw === c || u.modelRaw.startsWith(c + '-')));
  return { exact, model };
};
let fail = 0;
const report = (label, rows) => {
  console.log(label, rows.length);
  if (rows.length) { fail += rows.length; console.log(rows.slice(0, 12).map((x) => JSON.stringify(x)).join('\n')); }
};

// 1. Every retained Human Sphere base design (st.status none).
const retainedBases = st.filter((x) => x.status === 'none');
const baseHits = [];
for (const x of retainedBases) {
  const t = typeMap[x.category];
  if (!t) continue;
  const n = norm(x.name);
  const r = checkNames(t, [x.name]);
  const chassis = (byType[t] || []).filter((u) => n.length >= 3 && u.bases.some((b) => b === n));
  if (r.exact.length || r.model.length || chassis.length) baseHits.push({ base: x.name, type: t, exact: r.exact.map((u) => u.name), model: r.model.map((u) => u.name), chassis: chassis.map((u) => u.name) });
}
report('retained HS bases with independent same-type exact/model/chassis hit:', baseHits);

// 2. Every retained build row shown in 7.3 and 7.4.
const hsKeys = new Set(st.map((s) => s.category + '||' + s.name));
const hsRetainedKeys = new Set(st.filter((s) => s.status === 'none').map((s) => s.category + '||' + s.name));
const hsBuilds = builds.filter((b) => b.hs && hsKeys.has(b.hs.category + '||' + b.hs.baseName));
const retainedHsBuilds = hsBuilds.filter((b) => b.buildStatus !== 'excluded' && hsRetainedKeys.has(b.hs.category + '||' + b.hs.baseName));
const isSupportGeneric = (b) => b.hs && (b.hs.source === 'Human Sphere Support Units' || b.hs.source === 'Human Sphere Generic Military');
const extraBuilds = builds.filter((b) => !b.hs || !hsKeys.has(b.hs.category + '||' + b.hs.baseName));
const additionalBuilds = extraBuilds.filter((b) => !isSupportGeneric(b));
const retainedAdditional = additionalBuilds.filter((b) => b.buildStatus === 'retained');
const retainedBuilds = [...retainedHsBuilds, ...retainedAdditional];
const buildHits = [];
for (const b of retainedBuilds) {
  const cat = b.hs?.category || (b.kind === 'hmp' ? 'BattleMech' : b.kind === 'hmv' ? 'Combat Vehicle' : b.kind === 'hml' ? 'ProtoMech' : null);
  const t = typeMap[cat];
  if (!t) continue;
  const stem = cleanHs(b.file.replace(/\.[^.]+$/, ''));
  const full = cleanHs([b.name, b.model].filter(Boolean).join(' '));
  const names = [stem, full].filter(Boolean);
  const r = checkNames(t, names);
  if (r.exact.length || r.model.length) buildHits.push({ file: b.file, type: t, names, exact: r.exact.map((u) => u.name), model: r.model.map((u) => u.name) });
}
report('retained build configurations with independent same-type exact/model-code hit:', buildHits);

// 3. Every retained reference row (support/generic/retrotech/TRO).
const refGroups = [['supportRows', extra.supportRows], ['genericRows', extra.genericRows], ['retroAero', extra.retroAero], ['retroVehicle', extra.retroVehicle], ['trlAssault', extra.trlAssault], ['trlNonmech', extra.trlNonmech]];
const enhancedRefGroups = new Set(['retroVehicle', 'trlAssault', 'trlNonmech']);
const refRows = refGroups.flatMap(([group, rows]) => rows.filter((x) => x.status === 'retained').map((x) => ({ x, group })));
const refs = refRows.map((r) => r.x);
const refConfig = new Set(['prime', 'primary', 'pri', 'standard', 'base', 'omni', 'custom', 'prototype', 'variant', 'refit', 'mod', 'mk', 'mark', 'old', 'new', 'i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x']);
const refPrefixes = new Set(['cmv', 'ecv', 'fotv']);
const refAliases = { heli: 'helicopter', reconnaisance: 'reconnaissance', navel: 'naval', transpo: 'transport', trans: 'transport', spotte: 'spotter', assaul: 'assault', supp: 'support', carr: 'carrier', fig: 'fighting', med: 'medium', hvy: 'heavy', lt: 'light', tan: 'tank', harraser: 'harasser', glave: 'glaive', miss: 'missile', plat: 'platform', veh: 'vehicle', schreck: 'schrek', hq: 'headquarters' };
const refGeneric = new Set(['heavy', 'light', 'medium', 'large', 'assault', 'transport', 'tank', 'combat', 'vehicle', 'support', 'mobile', 'artillery', 'artill', 'carrier', 'hover', 'hovertank', 'tracked', 'wheeled', 'vtol', 'scout', 'drone', 'laser', 'aerospace', 'fighter', 'infantry', 'attack', 'gun', 'gunship', 'submarine', 'hydrofoil', 'troop', 'truck', 'trailer', 'tractor', 'recovery', 'command', 'machine', 'rocket', 'srm', 'lrm', 'mrm', 'mml', 'ac', 'lbx', 'ppc', 'armored', 'personnel', 'vessel', 'helicopter', 'reconnaissance', 'fire', 'fire-support', 'engineer', 'supply', 'repair', 'ambulance', 'cargo', 'passenger', 'salvage', 'construction']);
const stripRefCodes = (name) => String(name || '').replace(/[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*/g, (tok) => (/[A-Za-z]/.test(tok) && /\d/.test(tok) && tok.length >= 3 ? ' ' : tok));
const refBaseTokens = (name) => {
  const raw = String(name || '');
  const initials = new Set([...raw.matchAll(/\b([A-Za-z])\./g)].map((m) => m[1].toLowerCase()));
  const noParen = raw.replace(/\bb\s*['’]?\s*mech\b/gi, 'battlemech').replace(/\([^)]*\)/g, ' ');
  const noSingle = noParen.replace(/(^|[^A-Za-z0-9.])([A-Za-z])(?![A-Za-z0-9.])/g, '$1 ');
  return norm(stripRefCodes(noSingle)).split(' ').map((t) => refAliases[t] ?? t).filter((t) => (t.length > 1 || initials.has(t)) && !refConfig.has(t) && !refPrefixes.has(t));
};
const refFullTokens = (name) => norm(String(name || '').replace(/\bb\s*['’]?\s*mech\b/gi, 'battlemech').replace(/\([^)]*\)/g, ' ')).split(' ').map((t) => refAliases[t] ?? t).filter(Boolean);
const refTokenMatch = (a, b) => a === b || (a.length >= 4 && b.length >= 4 && (a.startsWith(b) || b.startsWith(a)));
const refSortedKey = (arr) => [...new Set(arr)].sort().join(' ');
const refInfos = {};
for (const u of mordel) {
  const t = u.unit_type_short;
  if (!typeMap || !['bm', 'cv', 'im', 'pm'].includes(t)) continue;
  const baseRaw = String(u.name_parts?.name || '').replace(/\([^)]*\)/g, ' ');
  const altRaw = String(u.name_parts?.alternate_name || '').replace(/\([^)]*\)/g, ' ');
  const baseToks = [...new Set([...norm(baseRaw).split(' '), ...norm(altRaw).split(' ')].filter(Boolean))];
  const fullToks = [...new Set(norm(u.name).split(' ').filter(Boolean))];
  const parens = [...String(u.name || '').matchAll(/\(([^)]+)\)/g)].map((m) => norm(m[1]));
  (refInfos[t] ||= []).push({ u, mr: String(u.name_parts?.model || '').toLowerCase().replace(/[^a-z0-9-]/g, ''), baseToks, fullToks, parens, firstBase: norm(baseRaw).split(' ').filter(Boolean)[0] || '', firstAlt: norm(altRaw).split(' ').filter(Boolean)[0] || '' });
}
const refBaseHit = (t, name) => {
  const toks = refBaseTokens(name);
  if (!toks.length) return null;
  const distinctive = toks.filter((x) => !refGeneric.has(x));
  const exactKey = refSortedKey(toks);
  for (const info of refInfos[t] || []) {
    if (refSortedKey(info.baseToks) === exactKey || refSortedKey(info.fullToks) === exactKey) return info;
  }
  if (!distinctive.length) return null;
  for (const info of refInfos[t] || []) {
    const firsts = new Set([info.firstBase, info.firstAlt].filter(Boolean));
    if (!firsts.has(toks[0])) continue;
    if (distinctive.every((x) => info.baseToks.some((b) => refTokenMatch(x, b)))) return info;
    if (toks.length >= 2 && distinctive.every((x) => info.fullToks.some((b) => refTokenMatch(x, b)))) return info;
  }
  if (distinctive.length >= 2) {
    for (const info of refInfos[t] || []) {
      if (info.parens.includes(toks.join(' '))) return info;
      if (distinctive.every((x) => info.fullToks.some((b) => refTokenMatch(x, b)))) return info;
    }
  }
  return null;
};
const refCodeInName = (info, codes) => {
  const chunks = codes.flatMap((c) => c.split('-').filter(Boolean));
  return chunks.length > 0 && chunks.every((c) => info.fullToks.some((w) => w === c || (c.length >= 4 && w.length >= 4 && (c.startsWith(w) || w.startsWith(c)))));
};
const refHits = [];
for (const { x, group } of refRows) {
  const t = x.type;
  if (!t || !refInfos[t]) continue;
  const baseName = norm(x.name.replace(/\([^)]*\)/g, ' ').replace(/\s+\/\s+.*$/, ' '));
  const r = checkNames(t, [x.name]);
  const chassis = (byType[t] || []).filter((u) => baseName.length >= 3 && (baseName === u.full || u.bases.includes(baseName)));
  const codes = [...new Set(codeTokens(x.name).filter((c) => c.length >= 3))];
  const aliasKey = refSortedKey(refFullTokens(x.name));
  const exactAlias = refInfos[t].filter((info) => refSortedKey(info.fullToks) === aliasKey || refSortedKey(info.baseToks) === aliasKey);
  const modelHits = [];
  for (const tok of codes) {
    for (const info of refInfos[t]) {
      if (!info.mr) continue;
      const sortedMr = info.mr.split('-').filter(Boolean).sort().join('-');
      const sortedTok = tok.split('-').filter(Boolean).sort().join('-');
      if (info.mr === tok || info.mr.startsWith(tok + '-') || (tok.includes('-') && tok.length >= 4 && sortedMr === sortedTok)) {
        if (tok.length >= 4 || refBaseHit(t, x.name)) modelHits.push(info);
      }
    }
  }
  const bh = exactAlias.length || modelHits.length ? null : refBaseHit(t, x.name);
  const isJ27 = /^j-27 ordnance transport\b/i.test(x.name);
  const baseOk = (enhancedRefGroups.has(group) || isJ27) && bh && (codes.length === 0 || refCodeInName(bh, codes)) ? bh : null;
  if (r.exact.length || r.model.length || chassis.length || exactAlias.length || modelHits.length || baseOk) {
    refHits.push({ name: x.name, source: x.source, type: t, exact: [...r.exact, ...exactAlias.map((i) => i.u)].map((u) => u.name), model: [...r.model, ...modelHits.map((i) => i.u)].map((u) => u.name), chassis: chassis.map((u) => u.name), base: baseOk ? [baseOk.u.name] : [] });
  }
}
report('retained reference rows with independent same-type exact/model/chassis hit:', refHits);
const refMatchFail = [];
const mordelByKey = new Map(mordel.map((u) => [`${u.unit_type_short}||${u.id}`, u]));
for (const { x } of refGroups.flatMap(([group, rows]) => rows.map((row) => ({ x: row, group })))) {
  if (x.status !== 'excluded') continue;
  for (const s of [...(x.exact || []), ...(x.model || []), ...(x.base || [])]) {
    const mm = String(s).match(/^(BattleMech|Combat Vehicle|IndustrialMech|ProtoMech) id (\d+) "/);
    const u = mm ? mordelByKey.get(`${typeMap[mm[1]] || mm[1]}||${Number(mm[2])}`) : null;
    if (!u || u.unit_type !== mm[1] || u.unit_type_short !== x.type || !String(s).startsWith(`${u.unit_type} id ${u.id} "${u.name}"`)) refMatchFail.push({ name: x.name, match: s });
  }
}
report('excluded reference rows with invalid recorded match:', refMatchFail);

// 4. Every core drafted/excluded/type-not-covered item and equipment/site status.
const cleanCat = (c) => String(c || '').replace(/\s*\([^)]*\)\s*/g, ' ').trim();
const coreType = (cat, daMode = false) => {
  const c = cleanCat(cat);
  if (c === 'BattleMech' || c === 'Land AirMech') return 'bm';
  if (c === 'Combat Vehicle') return 'cv';
  if (c === 'IndustrialMech') return 'im';
  if (c === 'ProtoMech') return 'pm';
  if (daMode && (c === 'Vehicle' || c === 'Unknown')) return 'cv';
  return null;
};
const coreSets = [
  { label: 'own', rows: ownAll, type: (x) => coreType(x.category), names: (x) => [x.title, x.typeModel].filter(Boolean) },
  { label: 'creative', rows: creative, type: (x) => coreType(x.category), names: (x) => [x.title, x.typeModel].filter(Boolean) },
  { label: 'da', rows: daAll, type: (x) => coreType(x.category, true), names: (x) => [x.designation] },
  { label: 'jump', rows: jumpAll, type: () => 'bm', names: (x) => [x.title] },
];
let coreChecked = 0;
const coreFail = [];
for (const set of coreSets) {
  for (const x of set.rows) {
    coreChecked++;
    const key = x.key || x.file;
    const status = x.mordel?.status;
    if (!['retained', 'excluded', 'type-not-covered'].includes(status)) { coreFail.push({ set: set.label, key, issue: 'missing/invalid mordel status' }); continue; }
    const t = set.type(x);
    if (status === 'type-not-covered') {
      if (t) coreFail.push({ set: set.label, key, issue: 'type-not-covered but type is covered: ' + t });
      continue;
    }
    if (!t) { coreFail.push({ set: set.label, key, issue: status + ' on uncovered type' }); continue; }
    const r = checkNames(t, set.names(x));
    const matches = [...r.exact, ...r.model].map((u) => u.name);
    if (status === 'excluded') {
      if (!matches.length) coreFail.push({ set: set.label, key, issue: 'excluded but no independent match' });
    } else if (matches.length) {
      coreFail.push({ set: set.label, key, issue: 'retained but independent same-type exact/model hit', matches });
    }
  }
}
report('core rows with independent status/Mordel failure:', coreFail);
const siteFail = siteChecks.filter((s) => !s.id || !s.site || !s.originalUrl || !s.status || s.checked !== '2026-12-15' || !s.check);
report('site check rows incomplete:', siteFail);
const eqSnapshotById = new Map(equipmentSnapshot.map((r) => [r.id, r]));
const equipStatuses = new Set(['excluded', 'retained', 'not-a-single-item']);
const equipFail = equipment.filter((e) => {
  const m = e.mordel || {};
  if (!e.name || !e.kind || !equipStatuses.has(m.status) || m.checked !== '2026-12-15' || !m.reason) return true;
  if (!Array.isArray(m.exact) || !Array.isArray(m.model) || !Array.isArray(m.base)) return true;
  const matches = [...m.exact, ...m.model, ...m.base];
  if (m.status === 'excluded') {
    if (!matches.length) return true;
    for (const s of matches) {
      const mm = String(s).match(/^Equipment id (\d+) "(.*?)"(?: \[.*\])?$/);
      const r = mm ? eqSnapshotById.get(Number(mm[1])) : null;
      if (!r || r.title !== mm[2]) return true;
    }
  } else if (matches.length) return true;
  if (m.status === 'retained') {
    const stem = norm(e.name.replace(/ ?armor$/i, ''));
    if (equipmentSnapshot.some((r) => norm(r.title).includes(stem))) return true;
  }
  return false;
});
report('equipment rows without valid independent status/match:', equipFail);
const equipCounts = equipment.reduce((a, e) => { a[e.mordel?.status] = (a[e.mordel?.status] || 0) + 1; return a; }, {});
console.log('equipment statuses', equipCounts, 'snapshot', equipmentSnapshot.length, 'site statuses', siteChecks.reduce((a, s) => { a[s.status] = (a[s.status] || 0) + 1; return a; }, {}));

// 5. ci-n.com excavated units and equipment, checked independently against the index and snapshot.
const cin = JSON.parse(fs.readFileSync(path.join(ROOT, 'cin-inventory.json'), 'utf8'));
const cinUnits = cin.units;
const cinEq = cin.equipment;
const cinBaseUrl = 'http://www.ci-n.com/~jcampbel/rpgs/battletech/';
const cinArchivePattern = /^https:\/\/web\.archive\.org\/web\/(\d{14})\/http:\/\/www\.ci-n\.com\/~jcampbel\/rpgs\/battletech\//;
const cinArchiveOk = (url, originalUrl) => {
  const m = typeof url === 'string' ? url.match(cinArchivePattern) : null;
  return !!m && url === `https://web.archive.org/web/${m[1]}/${originalUrl}`;
};
const cinCanon = (s) => {
  let x = String(s || '').toLowerCase().replace(/[’']/g, '');
  x = x.replace(/[a-z0-9]+/g, (seg) => seg.replace(/^([a-z]+)(\d+)$/, '$1-$2'));
  return x.replace(/[^a-z0-9]+/g, ' ').trim();
};
const cinSorted = (s) => cinCanon(s).split(' ').filter(Boolean).sort().join(' ');
const cinCodes = (s) => (String(s || '').match(/\b[a-z0-9]+(?:-[a-z0-9]+)+\b/gi) || []).map((c) => cinCanon(c).split(' ').join('-')).filter((c) => /[a-z]/.test(c) && /\d/.test(c) && c.length >= 3);
const cinGeneric = new Set(['base', 'standard', 'prime', 'a', 'b', 'c', 'd', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'x', 'omni', 'custom', 'none', 'prototype']);
const cinType = (cat) => cat === 'BattleMech' || cat === 'Land AirMech' ? 'bm' : cat === 'Combat Vehicle' ? 'cv' : null;
const cinUncovered = new Set(['Aerospace Fighter', 'Conventional Fighter', 'Naval Vessel']);
const cinIndex = { bm: [], cv: [] };
for (const u of mordel) {
  if (!['bm', 'cv'].includes(u.unit_type_short)) continue;
  const np = u.name_parts || {};
  const base = String(np.name || '').replace(/^\([^)]*\)\s*/, '');
  const alt = String(np.alternate_name || '').replace(/^\([^)]*\)\s*/, '');
  const bases = [...new Set([base, alt, base.replace(/\([^)]*\)/g, ' '), alt.replace(/\([^)]*\)/g, ' ')].map(cinCanon).filter(Boolean))];
  const mk = String(np.model || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
  const modelCanon = mk ? cinCanon(mk).split(' ').join('-') : '';
  const modelUsable = !!mk && /[a-z]/i.test(mk) && /\d/.test(mk) && modelCanon.length >= 3 && !cinGeneric.has(cinCanon(mk).replace(/ /g, '-'));
  cinIndex[u.unit_type_short].push({ id: u.id, unit_type_short: u.unit_type_short, unit_type: u.unit_type, name: u.name, full: cinCanon(u.name), sorted: cinSorted(u.name), bases, modelCanon, modelUsable });
}
const cinAliases = (u) => {
  const n = u.name || u.pageName || '';
  if (n === 'Gladius Medium Tank') return ['Gladius Medium Hovertank'];
  if (n === 'Huitzilopochtli Assault Tank') return ['Huitzilopochtli Assault Tank "Huey"'];
  if (n.startsWith('Epona ')) return ['Epona Pursuit Tank ' + n.slice(6)];
  if (n.startsWith('Schiltron ')) return ['Schiltron Mobile Fire-Support Platform ' + n.slice(10), 'Schiltron Mobile Fire Support Platform ' + n.slice(10)];
  return [];
};
const cinHits = (u) => {
  const t = cinType(u.category);
  if (!t) return { exact: [], model: [], base: [] };
  const names = [...new Set([u.name, u.pageName, ...cinAliases(u)].filter(Boolean))];
  const nms = names.map(cinCanon);
  const ss = names.map(cinSorted);
  const codes = [...new Set(names.flatMap(cinCodes))];
  const exact = [], model = [], base = [];
  for (const r of cinIndex[t]) {
    if (nms.includes(r.full) || ss.includes(r.sorted)) exact.push(r);
    if (r.modelUsable && codes.includes(r.modelCanon)) model.push(r);
    if (!codes.length && (r.full === nms[0] || r.bases.includes(nms[0]))) base.push(r);
  }
  return { exact, model, base };
};
const cinFail = [];
const cinCounts = {};
for (const u of cinUnits) {
  const m = u.mordel || {};
  const matches = [...(m.exact || []), ...(m.model || []), ...(m.base || [])];
  cinCounts[m.status] = (cinCounts[m.status] || 0) + 1;
  const orig = cinBaseUrl + u.sourceFile;
  const urlOk = u.originalUrl === orig && typeof u.waybackCaptured === 'boolean' && (u.waybackCaptured ? cinArchiveOk(u.archiveUrl, orig) : u.archiveUrl === null);
  const overlapArr = Array.isArray(m.overlap) ? m.overlap : null;
  const overlapTot = Number.isInteger(m.overlapTotal) && m.overlapTotal >= 0;
  const overlapOk = overlapArr && overlapTot && (m.status === 'retained' ? (m.overlapTotal > 0 ? overlapArr.length === Math.min(3, m.overlapTotal) : overlapArr.length === 0) : (overlapArr.length === 0 && m.overlapTotal === 0));
  if (!['retained', 'excluded', 'type-not-covered'].includes(m.status) || m.checked !== '2026-12-15' || !Array.isArray(m.exact) || !Array.isArray(m.model) || !Array.isArray(m.base) || !urlOk || !overlapOk) { cinFail.push({ name: u.name, issue: 'invalid status/url/overlap shape' }); continue; }
  const t = cinType(u.category);
  if (m.status === 'type-not-covered') {
    if (t || !cinUncovered.has(u.category) || matches.length) cinFail.push({ name: u.name, issue: 'type-not-covered on covered/wrong type' });
    continue;
  }
  if (!t) { cinFail.push({ name: u.name, issue: 'covered status on uncovered type' }); continue; }
  const h = cinHits(u);
  const hitNames = [...h.exact, ...h.model, ...h.base].map((x) => x.name);
  if (m.status === 'retained') {
    if (matches.length || hitNames.length) cinFail.push({ name: u.name, issue: 'retained but independent match', matches: hitNames });
  } else {
    if (!matches.length) cinFail.push({ name: u.name, issue: 'excluded without recorded match' });
    if (!hitNames.length) cinFail.push({ name: u.name, issue: 'excluded without independent match' });
    for (const s of matches) {
      const mm = String(s).match(/^(BattleMech|Combat Vehicle|IndustrialMech|ProtoMech) id (\d+) "/);
      const r = mm ? mordelByKey.get(`${typeMap[mm[1]] || mm[1]}||${Number(mm[2])}`) : null;
      if (!r || r.unit_type_short !== t || !String(s).startsWith(`${r.unit_type} id ${r.id} "${r.name}"`)) cinFail.push({ name: u.name, issue: 'invalid recorded match', match: s });
    }
  }
}
report('ci-n unit rows with independent status/Mordel failure:', cinFail);
const cinCountFail = [];
if (cinUnits.length !== 324 || cinCounts.retained !== 125 || cinCounts.excluded !== 182 || cinCounts['type-not-covered'] !== 17) cinCountFail.push({ total: cinUnits.length, counts: cinCounts });
const cinTro = cinUnits.filter((u) => u.sourceSet === 'TRO 3031');
const cinFasa = cinUnits.filter((u) => u.sourceSet !== 'TRO 3031');
if (cinTro.length !== 172 || cinTro.filter((u) => u.mordel.status === 'retained').length !== 124 || cinTro.filter((u) => u.mordel.status === 'excluded').length !== 31 || cinTro.filter((u) => u.mordel.status === 'type-not-covered').length !== 17) cinCountFail.push({ tro: cinTro.length });
if (cinFasa.length !== 152 || cinFasa.filter((u) => u.mordel.status === 'retained').length !== 1 || cinFasa.filter((u) => u.mordel.status === 'excluded').length !== 151) cinCountFail.push({ fasa: cinFasa.length });
for (const n of ['CAT-1A Manx', 'CAT-4B Siamese', 'CRD-3L Crusader LAM']) { const u = cinUnits.find((x) => x.name === n); if (!u || u.mordel.status !== 'excluded' || !u.mordel.model.length) cinCountFail.push({ modelExclusion: n }); }
const cinCaptured = cinUnits.filter((u) => u.waybackCaptured);
const cinMirrorOnly = cinUnits.filter((u) => !u.waybackCaptured);
const cinTroCaptured = cinTro.filter((u) => u.waybackCaptured).length;
const cin3025Captured = cinFasa.filter((u) => u.sourceSet === 'FASA TRO 3025' && u.waybackCaptured).length;
const cin3060Captured = cinFasa.filter((u) => u.sourceSet === 'FASA TRO 3060' && u.waybackCaptured).length;
const cinMirrorTro = cinMirrorOnly.filter((u) => u.sourceSet === 'TRO 3031').map((u) => u.sourceFile).sort();
const cinMirrorTroExpected = ['techreadout/DTH-2S-DeathHawk-stats.html', 'techreadout/PLD-2N-Paladin-stats.html', 'techreadout/S-UH8-Storm-stats.html', 'techreadout/SHD-2K-ShadowHawk-stats.html', 'techreadout/TRT-1E-Turtle-stats.html', 'techreadout/Tarawa-stats.html'].sort();
const cinFasaCaptured = cinFasa.filter((u) => u.waybackCaptured).map((u) => u.name).sort();
const cinFasaCapturedExpected = ['AS7-D Atlas', 'LCT-1V Locust', 'VND-1R Vindicator', 'WHM-6R Warhammer', 'Ares Medium Tank', 'Epona Prime', 'Ku Wheeled Assault Tank', 'Mars Assault Vehicle', 'Odin Scout Tank', 'Oro Heavy Tank'].sort();
const wb = cin.site?.wayback || {};
if (cinCaptured.length !== 176 || cinMirrorOnly.length !== 148 || cinTroCaptured !== 166 || cin3025Captured !== 4 || cin3060Captured !== 6 || JSON.stringify(cinMirrorTro) !== JSON.stringify(cinMirrorTroExpected) || JSON.stringify(cinFasaCaptured) !== JSON.stringify(cinFasaCapturedExpected)) cinCountFail.push({ wayback: { captured: cinCaptured.length, mirrorOnly: cinMirrorOnly.length, tro: cinTroCaptured, y3025: cin3025Captured, y3060: cin3060Captured } });
if (wb.unitStatPages?.total !== 324 || wb.unitStatPages.captured !== 176 || wb.unitStatPages.mirrorOnly !== 148 || wb.unitStatPages.bySet?.['TRO 3031']?.captured !== 166 || wb.unitStatPages.bySet?.['TRO 3031']?.mirrorOnly !== 6 || wb.unitStatPages.bySet?.['FASA TRO 3025']?.captured !== 4 || wb.unitStatPages.bySet?.['FASA TRO 3025']?.mirrorOnly !== 53 || wb.unitStatPages.bySet?.['FASA TRO 3060']?.captured !== 6 || wb.unitStatPages.bySet?.['FASA TRO 3060']?.mirrorOnly !== 89 || wb.equipmentExamplePages?.captured !== 50 || wb.equipmentExamplePages?.mirrorOnly !== 2 || wb.houseRulesCaptured !== false || !/\[\]/.test(wb.houseRulesEvidence || '') || !/Wayback CDX/.test(wb.source || '') || cin.stats?.wayback?.unitsCaptured !== 176 || cin.stats.wayback.unitsMirrorOnly !== 148 || cin.stats.wayback.equipmentCaptured !== 50 || cin.stats.wayback.equipmentMirrorOnly !== 2 || cin.site.mirrorLive !== true || cin.site.mirrorHttpStatus !== 200) cinCountFail.push({ waybackSite: wb });
report('ci-n unit count/model-exclusion/Wayback provenance failures:', cinCountFail);
const cinOverlapFail = [];
const cinRetainedOverlap = cinUnits.filter((u) => u.mordel.status === 'retained' && u.mordel.overlapTotal > 0);
if (cinRetainedOverlap.length !== 93) cinOverlapFail.push({ count: cinRetainedOverlap.length });
for (const u of cinUnits.filter((x) => x.mordel.status === 'retained' && x.mordel.overlapTotal > 0)) {
  const t = cinType(u.category);
  for (const s of u.mordel.overlap) {
    const mm = String(s).match(/^(BattleMech|Combat Vehicle|IndustrialMech|ProtoMech) id (\d+) "/);
    const r = mm ? mordelByKey.get(`${typeMap[mm[1]] || mm[1]}||${Number(mm[2])}`) : null;
    if (!r || r.unit_type_short !== t || !String(s).startsWith(`${r.unit_type} id ${r.id} "${r.name}"`)) cinOverlapFail.push({ name: u.name, match: s });
  }
}
report('ci-n shared-chassis overlap disclosure failures:', cinOverlapFail);

const cinEqStatuses = new Set(['excluded', 'retained', 'not-a-single-item']);
const cinEqFail = [];
for (const e of cinEq) {
  const m = e.mordel || {};
  const matches = [...(m.exact || []), ...(m.model || []), ...(m.base || [])];
  const eqUrlOk = e.sourceUrl === cinBaseUrl + String(e.sourceUrl || '').split('/battletech/')[1] && typeof e.waybackCaptured === 'boolean' && (e.waybackCaptured ? cinArchiveOk(e.archiveUrl, e.sourceUrl) : e.archiveUrl === null);
  if (!e.name || !e.kind || !cinEqStatuses.has(m.status) || m.checked !== '2026-12-15' || !m.reason || !Array.isArray(m.exact) || !Array.isArray(m.model) || !Array.isArray(m.base) || !eqUrlOk) { cinEqFail.push({ name: e.name, issue: 'shape' }); continue; }
  if (m.status === 'excluded') {
    if (!matches.length) { cinEqFail.push({ name: e.name, issue: 'excluded without match' }); continue; }
    for (const s of matches) {
      const mm = String(s).match(/^Equipment id (\d+) "(.*?)"(?: \[.*\])?$/);
      const r = mm ? eqSnapshotById.get(Number(mm[1])) : null;
      if (!r || r.title !== mm[2]) cinEqFail.push({ name: e.name, issue: 'invalid equipment match', match: s });
    }
  } else if (matches.length) cinEqFail.push({ name: e.name, issue: 'non-excluded with match' });
  if (m.status === 'not-a-single-item' && !/^Cargo \(/.test(e.name)) cinEqFail.push({ name: e.name, issue: 'unexpected category annotation' });
  if (m.status === 'retained' && equipmentSnapshot.some((r) => r.title.toLowerCase() === e.name.toLowerCase())) cinEqFail.push({ name: e.name, issue: 'retained term in snapshot' });
}
const cinEqCounts = cinEq.reduce((a, e) => { a[e.mordel?.status] = (a[e.mordel?.status] || 0) + 1; return a; }, {});
if (cinEq.length !== 52 || cinEqCounts.excluded !== 50 || (cinEqCounts.retained || 0) !== 0 || cinEqCounts['not-a-single-item'] !== 2) cinEqFail.push({ issue: 'counts', counts: cinEqCounts });
const cinEqCaptured = cinEq.filter((e) => e.waybackCaptured);
const cinEqMirrorOnly = cinEq.filter((e) => !e.waybackCaptured).map((e) => e.name).sort();
if (cinEqCaptured.length !== 50 || JSON.stringify(cinEqMirrorOnly) !== JSON.stringify(['Cargo (150 tons)', 'Laser Anti-Missile System'])) cinEqFail.push({ issue: 'wayback provenance', captured: cinEqCaptured.length, mirrorOnly: cinEqMirrorOnly });
report('ci-n equipment rows without valid independent status/match:', cinEqFail);

const ciSiteCheck = siteChecks.find((s) => s.id === 'ci-n');
const ciSiteFail = [];
if (!ciSiteCheck || ciSiteCheck.status !== 'dead' || ciSiteCheck.excavated !== true || ciSiteCheck.recoverable !== true || ciSiteCheck.checked !== '2026-12-15' || !ciSiteCheck.alternateUrl || !/www\.ci-n\.com/.test(ciSiteCheck.check || '') || !/Wayback/.test(ciSiteCheck.capture || '') || !/176/.test(ciSiteCheck.capture || '') || !/148/.test(ciSiteCheck.capture || '') || !/mirror-only/.test(ciSiteCheck.capture || '') || !/324/.test(ciSiteCheck.recovered || '') || ciSiteCheck.mirrorLive !== true || ciSiteCheck.mirrorHttpStatus !== 200 || ciSiteCheck.waybackCapturedStats !== 176 || ciSiteCheck.waybackMirrorOnlyStats !== 148 || ciSiteCheck.waybackHouseRulesCaptured !== false) ciSiteFail.push(ciSiteCheck || 'missing ci-n site check');
report('ci-n site check status/evidence failures:', ciSiteFail);
const spotFail = [];
const j27 = extra.genericRows.find((x) => x.name === 'J-27 Ordnance Transport Tractor / Trailer');
if (!j27 || j27.status !== 'excluded' || !(j27.base || []).some((s) => s.startsWith('Combat Vehicle id 208 "J-27 Ordnance Transport"')) || !(j27.base || []).some((s) => s.startsWith('Combat Vehicle id 211 "J-27 Ordnance Transport (Trailer)"'))) spotFail.push('J-27');
const mhq = [...extra.genericRows, ...extra.retroVehicle, ...extra.trlNonmech].filter((x) => x.name === 'Mobile Headquarters' || /^Mobile HQ\b/.test(x.name));
const mhqMatch = (x) => [...(x.exact || []), ...(x.model || []), ...(x.base || [])].some((s) => s.startsWith('Combat Vehicle id 388 "Mobile Headquarters"'));
if (mhq.length !== 7 || mhq.some((x) => x.status !== 'excluded' || !mhqMatch(x))) spotFail.push('Mobile HQ');
const pri = ownAll.filter((x) => ['Hellcat III HCT-PR1', 'Mako HCT-MA1'].includes(x.title));
if (pri.length !== 2 || pri.some((x) => x.mordel?.status !== 'type-not-covered')) spotFail.push('P.R.I. Aerospace');
report('J-27 / Mobile HQ / P.R.I. Aerospace spot-check failures:', spotFail);

// Additional dead-site inventory (Moerdyk, Sampson, DBX Industries) and site/equipment counts.
const moreFail = [];
const moreCounts = {};
const wbStrict = /^https:\/\/web\.archive\.org\/web\/\d{14}\//;
for (const u of more.units) {
  const m = u.mordel || {};
  moreCounts[m.status] = (moreCounts[m.status] || 0) + 1;
  const statusOk = ['retained', 'excluded', 'type-not-covered'].includes(m.status) && m.checked === '2026-12-15' && Array.isArray(m.exact) && Array.isArray(m.model) && Array.isArray(m.base) && Array.isArray(m.overlap) && Number.isInteger(m.overlapTotal) && m.overlapTotal >= 0;
  const urlOk = typeof u.originalUrl === 'string' && /^https?:\/\//.test(u.originalUrl) && typeof u.archiveUrl === 'string' && wbStrict.test(u.archiveUrl) && (!u.statPageArchiveUrl || wbStrict.test(u.statPageArchiveUrl)) && (!u.statPageRecovered || !u.statPage || (typeof u.statPageArchiveUrl === 'string' && wbStrict.test(u.statPageArchiveUrl))) && typeof u.waybackCaptured === 'boolean' && typeof u.statPageRecovered === 'boolean';
  if (!u.key || !u.name || !statusOk || !urlOk || (u.tons !== null && !(Number.isFinite(u.tons) && u.tons > 0)) || typeof u.loadout !== 'string' || !u.loadout) { moreFail.push({ name: u.name, issue: 'bad shape/url' }); continue; }
  const matches = [...(m.exact || []), ...(m.model || []), ...(m.base || [])];
  for (const key of ['exact', 'model', 'base']) for (const s of m[key] || []) {
    const mm = String(s).match(/^(BattleMech|Combat Vehicle|IndustrialMech|ProtoMech) id (\d+) "/);
    const r = mm ? mordelByKey.get(`${typeMap[mm[1]] || mm[1]}||${Number(mm[2])}`) : null;
    if (!r || r.unit_type !== mm[1] || !String(s).startsWith(`${r.unit_type} id ${r.id} "${r.name}"`)) moreFail.push({ name: u.name, issue: 'bad recorded match', match: s });
  }
  for (const s of m.overlap || []) {
    const mm = String(s).match(/^(BattleMech|Combat Vehicle|IndustrialMech|ProtoMech) id (\d+) "/);
    const r = mm ? mordelByKey.get(`${typeMap[mm[1]] || mm[1]}||${Number(mm[2])}`) : null;
    if (!r || !String(s).startsWith(`${r.unit_type} id ${r.id} "${r.name}"`)) moreFail.push({ name: u.name, issue: 'bad overlap match', match: s });
  }
  const t = typeMap[u.category];
  if (m.status === 'type-not-covered') {
    if (t || matches.length || m.overlapTotal) moreFail.push({ name: u.name, issue: 'type-not-covered mismatch' });
    continue;
  }
  if (!t) { moreFail.push({ name: u.name, issue: 'covered status on uncovered category' }); continue; }
  const r = checkNames(t, [u.name]);
  const base = norm(u.name);
  const baseVariants = [base];
  if (!u.model) {
    const stripped = base.replace(/\s+(?:[a-z]|[ivx]+|\d+|[a-z]\d+)$/i, '');
    if (stripped && stripped !== base) baseVariants.push(stripped);
  }
  const codes = codeTokens(u.name).filter((c) => c.length >= 3 && /[a-z]/i.test(c) && /\d/.test(c) && !baseVariants.includes(c.replace(/-/g, ' ')));
  const baseHits = (byType[t] || []).filter((x) => baseVariants.some((b) => x.full === b || x.bases.includes(b) || x.bases.some((c) => c.split(' ').length >= 2 && (` ${b} `).includes(` ${c} `))));
  if (m.status === 'retained') {
    if (matches.length || r.exact.length || r.model.length) moreFail.push({ name: u.name, issue: 'retained but independent exact/model hit', matches: [...r.exact, ...r.model].map((x) => x.name) });
    if (!u.model && (m.overlapTotal > 0 || baseHits.length)) moreFail.push({ name: u.name, issue: 'retained no-code with base overlap', hits: baseHits.slice(0, 3).map((x) => x.name) });
    if (m.overlapTotal > 0 ? m.overlap.length !== Math.min(3, m.overlapTotal) : m.overlap.length !== 0) moreFail.push({ name: u.name, issue: 'overlap shape' });
  } else if (m.status === 'excluded') {
    if (!matches.length) moreFail.push({ name: u.name, issue: 'excluded without recorded match' });
    if (!(r.exact.length || r.model.length || (!codes.length && baseHits.length))) moreFail.push({ name: u.name, issue: 'excluded without independent match' });
  } else moreFail.push({ name: u.name, issue: 'invalid status' });
}
report('additional dead-site unit rows with independent status/Mordel failure:', moreFail);
const moreEqFail = [];
for (const e of more.equipment) {
  const m = e.mordel || {};
  const matches = [...(m.exact || []), ...(m.model || []), ...(m.base || [])];
  if (!e.name || !['weapon', 'equipment'].includes(e.kind) || !e.stats || !e.originalUrl || !e.sourceUrl || !e.archiveUrl || !wbStrict.test(e.archiveUrl) || typeof e.waybackCaptured !== 'boolean' || !['retained', 'excluded'].includes(m.status) || m.checked !== '2026-12-15' || !m.reason) { moreEqFail.push({ name: e.name, issue: 'shape' }); continue; }
  if (m.status === 'excluded') {
    if (!matches.length || e.name !== 'Heavy Flamer') moreEqFail.push({ name: e.name, issue: 'excluded mismatch' });
    for (const s of matches) { const mm = String(s).match(/^Equipment id (\d+) "(.*?)"(?: \[.*\])?$/); const r = mm ? eqSnapshotById.get(Number(mm[1])) : null; if (!r || r.title !== mm[2]) moreEqFail.push({ name: e.name, issue: 'bad snapshot match' }); }
  } else {
    if (matches.length) moreEqFail.push({ name: e.name, issue: 'retained with match' });
    if (equipmentSnapshot.some((r) => r.title.toLowerCase() === e.name.toLowerCase())) moreEqFail.push({ name: e.name, issue: 'retained title in snapshot' });
    for (const s of m.related || []) { const mm = String(s).match(/^Equipment id (\d+) "(.*?)"(?: \[.*\])?$/); const r = mm ? eqSnapshotById.get(Number(mm[1])) : null; if (!r || r.title !== mm[2]) moreEqFail.push({ name: e.name, issue: 'bad related match' }); }
  }
}
report('additional dead-site equipment rows with independent status/match failure:', moreEqFail);
const moreOverlapRetained = more.units.filter((u) => u.mordel?.status === 'retained' && u.mordel.overlapTotal > 0);
const moreCountFail = [];
const moreSite = (site, status) => more.units.filter((u) => u.sourceSite === site && u.mordel?.status === status).length;
if (more.units.length !== 113 || moreCounts.retained !== 79 || moreCounts.excluded !== 26 || moreCounts['type-not-covered'] !== 8) moreCountFail.push({ units: more.units.length, counts: moreCounts });
if (moreSite('moerdyk', 'retained') !== 4 || moreSite('moerdyk', 'excluded') !== 15 || moreSite('moerdyk', 'type-not-covered') !== 4 || moreSite('sampson', 'retained') !== 19 || moreSite('sampson', 'excluded') !== 6 || moreSite('sampson', 'type-not-covered') !== 4 || moreSite('dbx', 'retained') !== 56 || moreSite('dbx', 'excluded') !== 5 || moreSite('dbx', 'type-not-covered') !== 0) moreCountFail.push({ split: { moer: moreSite('moerdyk', 'retained'), samp: moreSite('sampson', 'retained'), dbx: moreSite('dbx', 'retained') } });
if (moreOverlapRetained.length !== 34) moreCountFail.push({ overlaps: moreOverlapRetained.length });
for (const n of ['Akuma Y', 'Pillager-2', 'Stone Rhino I2', 'LRM Carrier II']) { const u = more.units.find((x) => x.name === n); if (!u || u.model || u.mordel.status !== 'excluded' || !u.mordel.base.length) moreCountFail.push({ noCodeExclusion: n }); }
for (const n of ['PTL-O-1X Petrel OmniMech', 'ELF-1X Elf', 'UR-1 Urchin', 'HBK-1X Hunchback']) { const u = more.units.find((x) => x.name === n); if (!u || !u.statPageRecovered || !u.statPageArchiveUrl || u.loadout.length < 20) moreCountFail.push({ recoveredPage: n }); }
if (more.equipment.length !== 19 || more.equipment.filter((e) => e.mordel.status === 'retained').length !== 18 || more.equipment.filter((e) => e.mordel.status === 'excluded').length !== 1) moreCountFail.push({ equipment: more.equipment.length });
const siteStatusCounts = siteChecks.reduce((a, s) => { a[s.status] = (a[s.status] || 0) + 1; return a; }, {});
if (siteChecks.length !== 21 || siteStatusCounts.dead !== 14 || siteStatusCounts['live-or-restricted'] !== 7 || siteChecks.filter((s) => s.status === 'dead' && s.recoverable).length !== 11 || siteChecks.filter((s) => s.status === 'dead' && !s.recoverable).length !== 3) moreCountFail.push({ sites: siteChecks.length, siteStatusCounts });
for (const id of ['moerdyk', 'sampson', 'dbx', 'david-low', 'tech-factory', 'company-store']) { const s = siteChecks.find((x) => x.id === id); if (!s || s.status !== 'dead' || s.excavated !== true || s.recoverable !== true || s.checked !== '2026-12-15') moreCountFail.push({ site: id }); }
for (const id of ['david-low', 'tech-factory', 'company-store']) { const s = siteChecks.find((x) => x.id === id); if (!s || !Array.isArray(s.archivedLinks) || s.archivedLinks.length === 0 || !s.archivedLinks.every((l) => l.label && typeof l.url === 'string' && wbStrict.test(l.url))) moreCountFail.push({ archivedLinks: id }); }
report('additional dead-site counts/site-check failures:', moreCountFail);
console.log('additional dead-site statuses', moreCounts, 'equipment', more.equipment.length, 'site statuses', siteStatusCounts);
console.log('ci-n statuses', cinCounts, 'ci-n equipment', cinEqCounts, 'ci-n total', cinUnits.length);

console.log(`independent recheck: retained bases=${retainedBases.length}, retained build rows=${retainedBuilds.length}, retained refs=${refs.length}, core items=${coreChecked}, equipment terms=${equipment.length}, ci-n units=${cinUnits.length}, ci-n equipment terms=${cinEq.length}, additional dead-site units=${more.units.length}, additional dead-site equipment=${more.equipment.length}, site checks=${siteChecks.length}, failures=${fail}`);
process.exitCode = fail ? 1 : 0;
