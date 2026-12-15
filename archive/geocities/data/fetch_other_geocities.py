"""Fetch the 47 other Geocities pages listed in collection-search/other-pages.md.

Usage: python fetch_other_geocities.py <workdir>
Reads other-pages.md, downloads raw Wayback copies into <workdir>, writes meta.json.
"""
import os, re, sys, json, time, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor

ROOT = 'C:/repo/salvage-rights/archive/geocities'
WORK = sys.argv[1]
os.makedirs(WORK, exist_ok=True)
md = open(os.path.join(ROOT, 'collection-search', 'other-pages.md'), encoding='utf-8').read()

rows = []
for line in md.splitlines():
    m = re.match(r'^\|\s*([^|]+?)\s*\|\s*(\d{14})\s*\|\s*(https://web\.archive\.org/web/\d+/http[^ |]+)\s*\|\s*([^|]+?)\s*\|\s*$', line)
    if m:
        title, ts, link, desc = m.groups()
        rows.append({'title': title, 'capture': ts, 'link': link, 'desc': desc})
print('parsed rows:', len(rows))


def slugify(s):
    s = re.sub(r'[^a-zA-Z0-9]+', '_', s).strip('_').lower()
    return s[:60] or 'page'


for i, r in enumerate(rows, 1):
    orig = r['link'].split('/web/', 1)[1].split('/', 1)[1]
    r['original_url'] = orig
    host = re.sub(r'^https?://(www\.)?', '', orig).split('/')[0]
    r['file'] = f"og{i:02d}_{host}_{slugify(r['title'])}.html"
    r['raw_url'] = r['link'].replace(f"/web/{r['capture']}/", f"/web/{r['capture']}id_/")

UA = 'Mozilla/5.0 (compatible; BattleTech archive research)'


def fetch(r):
    dest = os.path.join(WORK, r['file'])
    if os.path.exists(dest) and os.path.getsize(dest) > 0:
        r['status'] = 'cached'
        r['bytes'] = os.path.getsize(dest)
        return r
    err = ''
    for attempt in range(7):
        try:
            req = urllib.request.Request(r['raw_url'], headers={'User-Agent': UA})
            with urllib.request.urlopen(req, timeout=60) as resp:
                data = resp.read()
                r['status'] = str(resp.status)
                r['content_type'] = resp.headers.get('Content-Type', '')
            open(dest, 'wb').write(data)
            r['bytes'] = len(data)
            return r
        except urllib.error.HTTPError as e:
            err = f'HTTP {e.code}'
            if e.code in (429, 503, 502, 504, 500, 408):
                time.sleep(min(60, 3 * (attempt + 1) + (i % 5) * 2))
                continue
            r['status'] = f'ERR {e.code}'
            break
        except Exception as e:
            err = str(e)
            time.sleep(4 * (attempt + 1))
    r['status'] = r.get('status') or 'ERR'
    r['error'] = err
    r['bytes'] = 0
    return r


# fetch in two waves to reduce Wayback rate limiting
with ThreadPoolExecutor(max_workers=4) as ex:
    rows = list(ex.map(fetch, rows))
    time.sleep(2)
    failed = [r for r in rows if str(r.get('status', '')).startswith('ERR') or r.get('bytes', 0) == 0]
    if failed:
        print('retrying', len(failed))
        time.sleep(10)
        with ThreadPoolExecutor(max_workers=2) as ex2:
            retried = list(ex2.map(fetch, failed))
        byfile = {r['file']: r for r in retried}
        rows = [byfile.get(r['file'], r) for r in rows]

json.dump(rows, open(os.path.join(WORK, 'meta.json'), 'w', encoding='utf-8'), indent=1)
ok = [r for r in rows if r.get('bytes', 0) > 0]
print('ok', len(ok), 'failed', len(rows) - len(ok))
for r in rows:
    if r.get('bytes', 0) == 0:
        print('FAIL', r['file'], r.get('status'), r.get('error'), r['raw_url'])
