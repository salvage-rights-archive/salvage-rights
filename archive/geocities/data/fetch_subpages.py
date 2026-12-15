"""Fetch key linked subpages of the 47 other Geocities pages.

Usage: python fetch_subpages.py <workdir>
Uses the raw og*.html files and meta.json in <workdir>. Writes extras/meta_subs.json.
"""
import os, re, sys, json, time, urllib.request, urllib.error, html
from urllib.parse import urljoin, urlparse
from concurrent.futures import ThreadPoolExecutor

ROOT = 'C:/repo/salvage-rights/archive/geocities'
W = sys.argv[1]
OUT = os.path.join(W, 'extras')
os.makedirs(OUT, exist_ok=True)
meta = json.load(open(os.path.join(W, 'meta.json'), encoding='utf-8'))

SELECT = {
    1: r'main\.html$',
    3: r'frames\.html$',
    4: r'.*',
    5: r'notes\.html$',
    7: r'battletechNA-001\.html$',
    9: r'BattleScenarios\.html$|MiscStuff\.html$',
    10: r'scenario1\.html$|droidvariants\.html$',
    11: r'Comstar\.htm$|Davion\.htm$|Steiner\.htm$|Kurita\.htm$|Liao\.htm$|WiE\.htm$|GhostBear\.htm$|BattleTech\.htm$',
    13: r'BTlist\.html$|claymore\.html$|buffalo\.html$|excelsior\.html$|churla\.html$|czar\.html$|rifle-II\.html$|springheel\.html$|skywalker\.html$|comet\.html$|sorceress\.html$|elf\.html$|leprechaun\.html$|rat\.html$',
    15: r'rulesofwarfare\.html$|unitsandpositions\.html$|downloads\.html$',
    16: r'Inside\.html$|Mechs\.html$|techno\.html$|aerobuild\.txt$|aeroclass1\.txt$|index2\.html$',
    17: r'gall\d+\.html$',
    18: r'masakari\.html$|commando\.html$',
    19: r'ninyukeraihk/(MPBTmec1|MPBTmec2|3050mec1|3050mec2|clanmec1|clanmec2|PersMechs)\.html$',
    20: r'map\.html$',
    24: r'aristkcl\.html$|contrccl\.html$|omnipdcl\.html$|battech\.html$',
    26: r'nightmare_legion_dropship\.htm$|mechwarrior_role_playing_\.htm$|index\.htm$',
    30: r'TOCFrame\.htm$|Personal_Web_Page\.htm$',
    32: r'index\.htm$|schedule\.htm$|events\.htm$|groups\.htm$|archives\.htm$|tools\.htm$',
    35: r'Downloads\.htm$|History\.htm$|Command\.htm$|AttackAlpha\.htm$|AttackBeta\.htm$|AttackGamma\.htm$|Supernova\.htm$|Recon\.htm$|BattleTech\.htm$',
    38: r'/jade_rogue/.*(maps|bthistory\d|clancrests|iscrests|cheats|editors|patches|sitemap)\.html$',
    39: r'battlemech\.html$|dark_knights\.html$|rules\.html$',
    41: r'Rookies\.htm$',
    44: r'/bt/index\.html$|/bt/mechs/index\.html$',
    45: r'BT-AGinhalt\.html$|BT-AGlogo\.htm$|BTLinks\.html$|BTmain\.html$|Ordnung\.html$|bt-ag-home\.html$',
    46: r'Battle_W\.htm$|index\.html$|phil1\.htm$',
}

urls = []
seen = set()
for idx, pat in SELECT.items():
    r = meta[idx - 1]
    raw = open(os.path.join(W, r['file']), encoding='utf-8', errors='replace').read()
    orig = r['original_url']
    rx = re.compile(pat, re.I)
    for m in re.finditer(r'href\s*=\s*["\']?([^"\'\s>]+)', raw, re.I):
        href = m.group(1)
        if href.startswith(('#', 'mailto:', 'javascript:')):
            continue
        full = urljoin(orig, href).split('#')[0]
        if idx == 19:
            if 'ninyukeraihk' not in full:
                continue
        elif idx == 38:
            if '/jade_rogue/' not in full:
                continue
        if not rx.search(full):
            continue
        if full in seen:
            continue
        seen.add(full)
        urls.append({'source_page': idx, 'url': full})

print('selected subpages:', len(urls))
for i, u in enumerate(urls, 1):
    path = urlparse(u['url']).path
    base = path.rstrip('/').rsplit('/', 1)[-1] or 'index'
    ext = ''
    if '.' in base:
        ext = '.' + base.rsplit('.', 1)[-1].lower()
        base = base.rsplit('.', 1)[0]
    base = re.sub(r'[^A-Za-z0-9_-]+', '_', base)[:50] or 'page'
    u['file'] = f"sub{i:03d}_{base}{ext or '.html'}"

UA = 'Mozilla/5.0 (compatible; BattleTech archive research)'


def fetch(u):
    dest = os.path.join(OUT, u['file'])
    if os.path.exists(dest) and os.path.getsize(dest) > 0:
        u['status'] = 'cached'
        u['bytes'] = os.path.getsize(dest)
        return u
    src = f"https://web.archive.org/web/2009id_/{u['url']}"
    err = ''
    for attempt in range(7):
        try:
            req = urllib.request.Request(src, headers={'User-Agent': UA})
            with urllib.request.urlopen(req, timeout=60) as resp:
                data = resp.read()
                final = resp.geturl()
                u['status'] = str(resp.status)
                u['content_type'] = resp.headers.get('Content-Type', '')
            mt = re.search(r'/web/(\d{14})id_/(.*)$', final)
            if mt:
                u['capture'] = mt.group(1)
                u['fetched_url'] = mt.group(2)
            if data.lstrip()[:15].lower().startswith(b'<!doctype html') and len(data) > 10000 and b'Wayback Machine' in data:
                u['status'] = 'ERR not-archived-page'
                time.sleep(3)
                continue
            open(dest, 'wb').write(data)
            u['bytes'] = len(data)
            return u
        except urllib.error.HTTPError as e:
            err = f'HTTP {e.code}'
            if e.code in (429, 503, 502, 504, 500, 408):
                time.sleep(min(60, 3 * (attempt + 1) + (i % 5) * 2))
                continue
            u['status'] = f'ERR {e.code}'
            break
        except Exception as e:
            err = str(e)
            time.sleep(4 * (attempt + 1))
    u['status'] = u.get('status') if str(u.get('status', '')).startswith('ERR') else 'ERR'
    u['error'] = err
    u['bytes'] = 0
    return u


with ThreadPoolExecutor(max_workers=6) as ex:
    results = list(ex.map(fetch, urls))
    failed = [u for u in results if u.get('bytes', 0) == 0]
    if failed:
        print('retrying', len(failed), flush=True)
        time.sleep(10)
        with ThreadPoolExecutor(max_workers=3) as ex2:
            retried = list(ex2.map(fetch, failed))
        byf = {u['file']: u for u in retried}
        results = [byf.get(u['file'], u) for u in results]

json.dump(results, open(os.path.join(OUT, 'meta_subs.json'), 'w', encoding='utf-8'), indent=1)
ok = [u for u in results if u.get('bytes', 0) > 0]
print('ok', len(ok), 'failed', len(results) - len(ok))
for u in results:
    if u.get('bytes', 0) == 0:
        print('FAIL', u['file'], u.get('status'), u.get('error'), u['url'])
