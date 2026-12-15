"""Build the readable extracts and manifests from the raw Wayback files.

Run from the folder that holds the downloaded raw files:
    python build_archive.py
The output is written to the archive/geocities folder of this repository.
"""
import os, re, glob, html, json, io, shutil, csv

ROOT = 'C:/repo/salvage-rights/archive/geocities'
os.makedirs(ROOT, exist_ok=True)
for d in ['pages', 'extracted/pages', 'images', 'data', 'collection-search']:
    os.makedirs(os.path.join(ROOT, d), exist_ok=True)

SITES = {
    'bofh_tk': 'Krystopher Destraa BattleTech Archives (geocities.com/bofh_tk)',
    'tgsofgc': 'The Great Slayer of Gelatinous Cubes (geocities.com/tgsofgc)',
    'kioshii': 'Koichi Ishitandai and Jason Caesar / Kioshi Net (geocities.com/kioshii and Tokyo/Flats/3025/koichi)',
    'lordjim13': 'LordJim13 links and BattleTech pages (geocities.com/lordjim13)',
    'aw0l': 'AWOL / AJ Quest painted miniatures (aw0l.homestead.com)',
    'hyperaviator': 'Hyperaviator BattleTech picture gallery (hyperaviator.com)',
    'crossmanfsc2003': 'Esskay Industries Mech Warehouse / crossmanfsc2003 (geocities.com/crossmanfsc2003)',
    'evermore_campaign': 'MERC-NET / Battletech-Mercenaries 3069 (geocities.com/evermore_campaign)',
    'timesquare_7105': 'Greg Hansen TimesSquare/Hangar/7105 (geocities.com/TimesSquare/Hangar/7105)',
}

meta = {}
for qf in glob.glob('queue*.txt'):
    for l in open(qf, encoding='utf-8', errors='replace'):
        p = l.strip().split('|')
        if len(p) == 3:
            meta[p[0]] = (p[1], p[2])

pman = {
    'p1.html': ('http://geocities.com/bofh_tk/', '20090726022328'),
    'p2.html': ('http://geocities.com/tgsofgc/custommechs.html', '20090829101018'),
    'p3.html': ('http://geocities.com/Tokyo/Flats/3025/koichi/index.html', '20090805082258'),
    'p4.html': ('http://www.geocities.com/lordjim13/btlinks.html', '20090810060517'),
    'p5.html': ('http://aw0l.homestead.com/', '20050210171957'),
    'p6.html': ('http://www.hyperaviator.com/battletechpicsframe.htm', '20051226080350'),
    'p7.html': ('http://geocities.com/crossmanfsc2003/battletech.html', '20090807113410'),
    'p8.html': ('http://geocities.com/evermore_campaign/mechwarrior_database.html', '20091027102124'),
    'p9.html': ('http://geocities.com/TimesSquare/Hangar/7105/battletech.html', '20090805053047'),
    'p10.html': ('https://web.archive.org/collection-search/geocities/battletech', 'n/a (live search)'),
}
meta.update(pman)
meta['k_leveliii.htm'] = ('http://geocities.com/kioshii/koichi/Level_III.htm', '20090809182845')
meta['k_mpbtweapons.htm'] = ('http://geocities.com/kioshii/koichi/MPBT_Weapons.htm', '20090809182850')
meta['tg_battletech.html'] = ('http://geocities.com/tgsofgc/battletech.html', '20090829101017')

krows = json.load(io.open('cdx_kioshii.json', encoding='utf-8'))
for f in glob.glob('k_*'):
    if f not in meta:
        suf = f[2:].lower()
        for r in krows[1:]:
            if r[1].lower().endswith(suf):
                meta[f] = (r[1], r[0])
                break

xrows = json.load(io.open('cdx_crossman.json', encoding='utf-8'))
for f in glob.glob('x_*'):
    if f not in meta:
        suf = f[2:].lower()
        for r in xrows[1:]:
            if r[1].lower().endswith(suf):
                meta[f] = (r[1], r[0])
                break


def site_of(fn):
    if fn.startswith('p1.') or fn.startswith('bofh_') or fn.startswith('img_bofh_'):
        return 'bofh_tk'
    if fn.startswith('p2.') or fn.startswith('tg_') or fn.startswith('img_tgsofgc_'):
        return 'tgsofgc'
    if fn.startswith('p3.') or fn.startswith(('k_', 'q2_', 'nsda_')) or fn.startswith('img_koichi_'):
        return 'kioshii'
    if fn.startswith('p4.') or fn.startswith('lj_'):
        return 'lordjim13'
    if fn.startswith('p5.') or fn.startswith('img_aw0l_'):
        return 'aw0l'
    if fn.startswith(('p6.', 'h_', 'hy_', 'hyanim_', 'hyprog_')) or fn.startswith('img_hyper_'):
        return 'hyperaviator'
    if fn.startswith(('p7.', 'x_')):
        return 'crossmanfsc2003'
    if fn.startswith(('p8.', 'ev_', 'BTM_')) or fn.startswith('img_evermore_'):
        return 'evermore_campaign'
    if fn.startswith(('p9.', 'ts_')) or fn.startswith('img_greg_'):
        return 'timesquare_7105'
    if fn.startswith(('p10.','tr_')):
        return 'collection-search'
    return None


def html_text(s):
    s = re.sub(r'<(script|style|head)[^>]*>.*?</\1>', '', s, flags=re.S | re.I)
    s = re.sub(r'<!--.*?-->', '', s, flags=re.S)
    s = re.sub(r'</t[dh]>', ' | ', s, flags=re.I)
    s = re.sub(r'<br\s*/?>', '\n', s, flags=re.I)
    s = re.sub(r'</(p|div|tr|li|h[1-6]|table|blockquote|pre|dt|dd)>', '\n', s, flags=re.I)
    s = re.sub(r'<(p|div|tr|li|h[1-6]|table|blockquote|pre)[^>]*>', '\n', s, flags=re.I)
    s = re.sub(r'<[^>]+>', ' ', s)
    s = html.unescape(s).replace('\xa0', ' ')
    lines = []
    for ln in s.splitlines():
        ln = re.sub(r'[ \t]+', ' ', ln).strip()
        ln = re.sub(r'^(\| *)+', '', ln)
        ln = re.sub(r'( *\|)+ *$', '', ln)
        if ln:
            lines.append(ln)
    return '\n'.join(lines)


page_manifest = []
img_manifest = []
for fn in sorted(os.listdir('.')):
    site = site_of(fn)
    if not site or not os.path.isfile(fn):
        continue
    if fn in ('h_btpics.html', 'h_main.htm'):
        continue
    low = fn.lower()
    if fn.startswith('img_') or low.endswith(('.gif', '.jpg', '.jpeg', '.png', '.wav')):
        orig, ts = meta.get(fn, ('', ''))
        destdir = os.path.join(ROOT, 'images', site)
        os.makedirs(destdir, exist_ok=True)
        base = os.path.basename(orig.split('?')[0]) or fn
        if not base or '.' not in base:
            base = fn.split('_', 2)[-1]
        local = os.path.join('images', site, base)
        dest = os.path.join(ROOT, local)
        if os.path.exists(dest) and os.path.getsize(fn) != os.path.getsize(dest):
            pref = {'bofh_tk': 'bofh_', 'tgsofgc': 'tgsofgc_', 'kioshii': 'koichi_',
                    'evermore_campaign': 'evermore_', 'hyperaviator': 'hyper_',
                    'aw0l': 'aw0l_', 'timesquare_7105': 'greg_'}.get(site, 'x_')
            base = fn[len('img_' + pref):] if fn.startswith('img_' + pref) else fn
            local = os.path.join('images', site, base)
            dest = os.path.join(ROOT, local)
        shutil.copyfile(fn, dest)
        img_manifest.append({'site': site, 'local_path': local, 'source_url': orig,
                             'capture_timestamp': ts, 'bytes': os.path.getsize(fn)})
        continue
    orig, ts = meta.get(fn, ('', ''))
    destdir = os.path.join(ROOT, 'pages', site)
    os.makedirs(destdir, exist_ok=True)
    local = os.path.join('pages', site, fn)
    shutil.copyfile(fn, os.path.join(ROOT, local))
    low = fn.lower()
    kind = 'html'
    if low.endswith('.txt'):
        kind = 'text'
        txt = open(fn, encoding='utf-8', errors='replace').read()
    elif low.endswith('.xls'):
        kind = 'spreadsheet'
        txt = None
    elif low.endswith('.doc'):
        kind = 'word'
        txt = None
    elif low.endswith('.zip'):
        kind = 'zip'
        txt = None
    else:
        raw = open(fn, encoding='utf-8', errors='replace').read()
        txt = html_text(raw)
    out = ''
    if txt is not None:
        outdir = os.path.join(ROOT, 'extracted', 'pages', site)
        os.makedirs(outdir, exist_ok=True)
        outrel = 'extracted/pages/' + site + '/' + fn + '.txt'
        hdr = f'SOURCE: {orig}\nWAYBACK CAPTURE: {ts}\nFILE: pages/{site}/{fn}\n\n'
        open(os.path.join(ROOT, outrel), 'w', encoding='utf-8', newline='\n').write(hdr + txt + '\n')
        out = outrel
    page_manifest.append({'site': site, 'kind': kind, 'local_path': local, 'source_url': orig,
                          'capture_timestamp': ts, 'bytes': os.path.getsize(fn), 'extracted_text': out})

for fn, url, ts, kind in [
    ('BTM_Weapon_Chart.xls', 'http://geocities.com/evermore_campaign/BTM_Weapon_Chart.xls', '20091027101902', 'spreadsheet'),
    ('BTM_Logistic_Manual_V2.3.doc', 'http://geocities.com/evermore_campaign/BTM_Logistic_Manual_V2.3.doc', '20091027101907', 'word'),
]:
    if os.path.exists(fn) and not any(x['local_path'].endswith(fn) for x in page_manifest):
        destdir = os.path.join(ROOT, 'pages', 'evermore_campaign')
        os.makedirs(destdir, exist_ok=True)
        local = os.path.join('pages', 'evermore_campaign', fn)
        shutil.copyfile(fn, os.path.join(ROOT, local))
        page_manifest.append({'site': 'evermore_campaign', 'kind': kind, 'local_path': local,
                              'source_url': url, 'capture_timestamp': ts,
                              'bytes': os.path.getsize(fn), 'extracted_text': ''})

fields = ['site', 'kind', 'local_path', 'source_url', 'capture_timestamp', 'bytes', 'extracted_text']
with open(os.path.join(ROOT, 'data', 'manifest_pages.csv'), 'w', encoding='utf-8', newline='') as f:
    w = csv.DictWriter(f, fieldnames=fields)
    w.writeheader()
    w.writerows(sorted(page_manifest, key=lambda x: (x['site'], x['local_path'])))

img_manifest = list({x['local_path']: x for x in img_manifest}.values())
fields = ['site', 'local_path', 'source_url', 'capture_timestamp', 'bytes']
with open(os.path.join(ROOT, 'data', 'manifest_images.csv'), 'w', encoding='utf-8', newline='') as f:
    w = csv.DictWriter(f, fieldnames=fields)
    w.writeheader()
    w.writerows(sorted(img_manifest, key=lambda x: (x['site'], x['local_path'])))

for site in SITES:
    outdir = os.path.join(ROOT, 'extracted', 'pages', site)
    parts = []
    if os.path.isdir(outdir):
        for fn in sorted(os.listdir(outdir)):
            if not fn.endswith('.txt'):
                continue
            parts.append(f'\n\n# FILE: {fn[:-4]}\n\n' + open(os.path.join(outdir, fn), encoding='utf-8').read())
    open(os.path.join(ROOT, 'extracted', site + '.md'), 'w', encoding='utf-8', newline='\n').write(
        '# ' + SITES[site] + '\n' + ''.join(parts))

if os.path.exists('cs_all_hits.json'):
    shutil.copyfile('cs_all_hits.json', os.path.join(ROOT, 'collection-search', 'raw_search_hits.json'))

print('pages', len(page_manifest), 'images', len(img_manifest))
from collections import Counter
print(Counter(x['site'] for x in page_manifest))
