import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

// Run from the repo root: node docs/archive-org-archaeology/independent-recheck.mjs
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, 'data');
const builds = JSON.parse(fs.readFileSync(path.join(ROOT, 'builds-parsed.json'), 'utf8'));
const hs = JSON.parse(fs.readFileSync(path.join(ROOT, 'hs-clean.json'), 'utf8'));
const st = JSON.parse(fs.readFileSync(path.join(ROOT, 'hs-mordel-status.json'), 'utf8'));
const extra = JSON.parse(fs.readFileSync(path.join(ROOT, 'extra-inventory.json'), 'utf8'));
const rawMordel = fs.readFileSync(path.join(ROOT, 'mordel-index.jsonl.gz'));
const mordel = zlib.gunzipSync(rawMordel).toString('utf8').trim().split('\n').map((l) => JSON.parse(l));

const cleanHs = (s) => String(s || '').replace(/\((?:human sphere|human_sphere)\)/ig, ' ').replace(/\[(?:human sphere|human_sphere)\]/ig, ' ').replace(/\s+/g, ' ').trim();
const norm = (s) => String(s || '').toLowerCase().replace(/&/g, ' and ').replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const sorted = (s) => norm(s).split(' ').filter(Boolean).sort().join(' ');
const codeOf = (s) => (String(s || '').match(/\b([a-z]{2,}\d+(?:-[a-z0-9]+)*)\b/i)?.[1] || '').toLowerCase();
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
  const codes = [...new Set(names.map(codeOf).filter(Boolean))];
  const exact = list.filter((u) => ns.includes(u.full) || ss.includes(u.sorted));
  const model = list.filter((u) => u.codeLike && codes.some((c) => u.modelRaw === c || u.modelRaw.startsWith(c + '-')));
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
const refs = [...extra.supportRows, ...extra.genericRows, ...extra.retroAero, ...extra.retroVehicle, ...extra.trlAssault, ...extra.trlNonmech].filter((x) => x.status === 'retained');
const refHits = [];
for (const x of refs) {
  const t = x.type;
  if (!t) continue;
  const baseName = norm(x.name.replace(/\([^)]*\)/g, ' ').replace(/\s+\/\s+.*$/, ' '));
  const r = checkNames(t, [x.name]);
  const chassis = (byType[t] || []).filter((u) => baseName.length >= 3 && (baseName === u.full || u.bases.includes(baseName)));
  if (r.exact.length || r.model.length || chassis.length) refHits.push({ name: x.name, source: x.source, type: t, exact: r.exact.map((u) => u.name), model: r.model.map((u) => u.name), chassis: chassis.map((u) => u.name) });
}
report('retained reference rows with independent same-type exact/model/chassis hit:', refHits);

console.log(`independent recheck: retained bases=${retainedBases.length}, retained build rows=${retainedBuilds.length}, retained refs=${refs.length}, failures=${fail}`);
process.exitCode = fail ? 1 : 0;
