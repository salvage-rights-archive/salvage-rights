import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const MORDEL_FILE = process.env.MORDEL_UNITS || path.join(HERE, 'data', 'mordel-index.jsonl.gz');
const rawMordel = fs.readFileSync(MORDEL_FILE);
const mordelText = MORDEL_FILE.endsWith('.gz') ? zlib.gunzipSync(rawMordel).toString('utf8') : rawMordel.toString('utf8');
const mordel = mordelText.split('\n').filter(Boolean).map((l) => JSON.parse(l));
export const norm = (s) => String(s || '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const sorted = (s) => norm(s).split(' ').filter(Boolean).sort().join(' ');
const typeByShort = {};
for (const u of mordel) (typeByShort[u.unit_type_short] ||= []).push(u);
const genericModels = new Set(['base', 'standard', 'prime', 'a', 'b', 'c', 'd', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'x', 'omni', 'custom', 'none', 'prototype']);
function prep(u) {
  const m = u.name_parts?.model;
  const nm = norm(m);
  const rawModel = String(m || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
  const full = norm(u.name);
  const rawName = String(u.name_parts?.name || '');
  const rawAlt = String(u.name_parts?.alternate_name || '');
  const baseCandidates = [
    rawName, rawAlt,
    rawName.replace(/^\([^)]*\)\s*/, ''),
    rawName.replace(/\([^)]*\)/g, ' '),
    rawAlt.replace(/^\([^)]*\)\s*/, ''),
  ].map(norm).filter(Boolean);
  const codeLike = !!m && /[a-z]/i.test(m) && /\d/.test(m) && nm.length >= 3 && !genericModels.has(nm);
  return { ...u, _full: full, _sorted: sorted(u.name), _baseCandidates: [...new Set(baseCandidates)], _model: nm, _modelRaw: rawModel, _modelUsable: codeLike };
}
const M = Object.fromEntries(Object.entries(typeByShort).map(([k, v]) => [k, v.map(prep)]));
function hasPhrase(hayNorm, phrase) { return (` ${hayNorm} `).includes(` ${phrase} `); }
function modelMatch(nn, u) {
  if (!u._modelUsable) return false;
  if (!u._baseCandidates.some((c) => hasPhrase(nn, c))) return false;
  if (nn.endsWith(' ' + u._model)) return true;
  if (nn.startsWith(u._model + ' ')) {
    const rest = nn.slice(u._model.length + 1).trim();
    if (u._baseCandidates.some((c) => rest === c || rest.startsWith(c + ' '))) return true;
  }
  return false;
}
const cleanBuildName = (s) => String(s || '')
  .replace(/\((?:human sphere|human_sphere)\)/ig, ' ')
  .replace(/\[(?:human sphere|human_sphere)\]/ig, ' ')
  .replace(/\b(?:base|prime)\b/ig, ' ')
  .replace(/\s+/g, ' ')
  .trim();
const rawCode = (s) => (String(s || '').match(/\b([a-z]{2,}\d+(?:-[a-z0-9]+)*)\b/i)?.[1] || '').toLowerCase();
function modelOnlyMatch(nn, u) {
  if (!u._modelUsable) return false;
  const code = rawCode(nn);
  if (!code) return false;
  if (code === u._modelRaw) return true;
  return u._modelRaw.startsWith(code + '-');
}
export function findBuildMatches(type, names) {
  if (!type || !M[type]) return { exact: [], model: [] };
  const rawNames = [...new Set(names.flatMap((n) => [n, cleanBuildName(n)]).filter(Boolean))];
  const cleaned = rawNames.map(norm).filter(Boolean);
  const r = findMatches(type, cleaned);
  const model = new Map(r.model.map((u) => [u.id, u]));
  for (const u of M[type]) {
    if (r.exact.some((x) => x.id === u.id)) continue;
    if (rawNames.some((nn) => modelOnlyMatch(nn, u))) model.set(u.id, u);
  }
  return { exact: r.exact, model: [...model.values()] };
}
const baseNameOf = (s) => cleanBuildName(String(s || '').replace(/\([^)]*\)/g, ' ').replace(/\s+\/\s+.*$/, ' ').replace(/\s+/g, ' ').trim());
export function findReferenceMatches(type, names) {
  const r = findBuildMatches(type, names);
  if (!type || !M[type]) return { ...r, base: [] };
  const bases = [...new Set(names.map(baseNameOf).map(norm).filter(Boolean))];
  const base = new Map();
  for (const u of M[type]) {
    if (r.exact.some((x) => x.id === u.id) || r.model.some((x) => x.id === u.id)) continue;
    if (bases.some((b) => b === u._full || u._baseCandidates.includes(b))) base.set(u.id, u);
  }
  return { ...r, base: [...base.values()] };
}
export function findMatches(type, names) {
  if (!type || !M[type]) return { exact: [], model: [] };
  const normNames = names.map(norm).filter(Boolean);
  const sortedNames = names.map(sorted).filter(Boolean);
  const exact = new Map(), model = new Map();
  for (const u of M[type]) {
    if (normNames.includes(u._full) || sortedNames.includes(u._sorted)) exact.set(u.id, u);
    for (const nn of normNames) if (modelMatch(nn, u)) model.set(u.id, u);
  }
  for (const id of exact.keys()) model.delete(id);
  return { exact: [...exact.values()], model: [...model.values()] };
}
export const short = (u) => `${u.unit_type} id ${u.id} "${u.name}"${u.designer ? ' [' + u.designer + ']' : ''}${u.tons != null ? ' ' + u.tons + 't' : ''}`;
export const show = (arr) => arr.map(short).join('; ');
export const mordelTypes = Object.fromEntries(Object.entries(typeByShort).map(([k, v]) => [k, v.length]));
export function regression() {
  const cases = [
    ['bm', ['Hatchetman HCT-6D'], true],
    ['bm', ['Jenner JR7-R'], true],
    ['bm', ['JagerMech IV JM7-D'], true],
    ['bm', ['JagerMech IV JM7-N'], false],
    ['bm', ['Tundra Wolf TDWF-1A'], false],
  ];
  const out = [];
  for (const [type, names, expectHit] of cases) {
    const r = findMatches(type, names);
    const hit = r.exact.length + r.model.length > 0;
    out.push({ names, expectHit, hit, matches: [...r.exact, ...r.model].map(short) });
  }
  return out;
}
if (process.argv[1]?.endsWith('matcher-lib.mjs')) {
  console.log('mordel types', mordelTypes);
  for (const r of regression()) console.log(r.hit === r.expectHit ? 'PASS' : 'FAIL', r.names.join(' / '), 'hit=' + r.hit, r.matches.join('; '));
}
