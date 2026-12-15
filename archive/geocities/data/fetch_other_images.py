"""Fetch images from the 47 other Geocities pages and their linked subpages.

Usage: python fetch_other_images.py [--dry-run] [--retry-nocapture]
Reads the raw pages under pages/other_geocities/ and their linked subpages.
Uses the Wayback availability API to find a capture for each image link, then downloads
the raw (id_) image. Saves files under images/other_geocities/<group>/, writes
data/other-images.csv, and adds saved files to data/manifest_images.csv.
"""
import os, re, sys, csv, json, time, html, urllib.request, urllib.error, urllib.parse
from concurrent.futures import ThreadPoolExecutor

ROOT = 'C:/repo/salvage-rights/archive/geocities'
PDIR = os.path.join(ROOT, 'pages', 'other_geocities')
UA = 'Mozilla/5.0 (compatible; BattleTech archive research)'
DRY = '--dry-run' in sys.argv
RETRY_NOCAP = '--retry-nocapture' in sys.argv
IMG_RE = re.compile(r'(?i)(?:href|src|background|data-src)\s*=\s*["\']?([^"\'\s>]+)')
IMG_EXT = re.compile(r'\.(?:jpg|jpeg|gif|png|bmp|webp)(?:$|\?)', re.I)

# Pages whose gallery/miniature/model/CCG images were deferred in the second pass.
TARGET_PAGES = {
    17: ('art_galleries', "Titan O'Connell art galleries"),
    18: ('lego_mechs', 'Lego BattleTech models'),
    24: ('ccg', 'BattleTech CCG card images'),
    25: ('miniatures', 'Battletech Miniatures gallery'),
    26: ('miniatures_tiny', 'tiny battletech photo gallery'),
    28: ('uniforms', '3D Battletech Uniforms gallery'),
}
NEW_CAT_LABELS = {
    'content_pictures': 'Unit pictures, maps, covers and content art',
    'page_graphics': 'Page graphics (backgrounds, logos, buttons, icons, borders)',
}


def read_csv(rel):
    with open(os.path.join(ROOT, rel), encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def page_sources():
    pages = {}
    for r in read_csv('data/other-pages.csv'):
        pages[int(r['number'])] = [(r['local_file'], r['original_url'])]
    for r in read_csv('data/other-pages-linked.csv'):
        fn = 'linked/' + os.path.basename(r['local_path'])
        pages.setdefault(int(r['source_page']), []).append((fn, r['source_url']))
    return pages


def image_refs(fn, base):
    path = os.path.join(PDIR, fn)
    raw = open(path, encoding='utf-8', errors='replace').read()
    seen = []
    for m in IMG_RE.finditer(raw):
        href = html.unescape(m.group(1)).strip()
        if href.startswith(('#', 'mailto:', 'javascript:', 'data:')):
            continue
        full = urllib.parse.urljoin(base, href).split('#')[0]
        if not IMG_EXT.search(full):
            continue
        if 'visit.geocities' in full or 'geo.yahoo.com' in full or 'webcounter' in full:
            continue
        if full not in seen:
            seen.append(full)
    return seen


def is_ignored_asset(url):
    low = url.lower()
    return any(x in low for x in (
        'visit.geocities', 'geo.yahoo.com', 'webcounter',
        'visit.webhosting.yahoo.com', 'nerdtests.com', 'stupidtester.com',
    ))


def is_content_picture(page_no, url):
    """Separate unit/map/cover pictures from page layout graphics."""
    path = urllib.parse.unquote(urllib.parse.urlparse(url).path).lower()
    name = os.path.basename(path)
    if page_no == 4:
        return name in ('timbermech.jpg', 'shad1.jpg', 'shad2.jpg')
    if page_no == 10:
        return True
    if page_no == 13:
        return name == 'asteroidmechs.jpg'
    if page_no == 14:
        return name == 'lct-1xa.jpg'
    if page_no == 15:
        return name in ('btechdiplomacy.jpg', 'centermap.jpg', 'comstarwarshipflt.jpg')
    if page_no == 16:
        return '/timessquare/maze/8509/' in path and name not in ('email.png', 'brown-st.jpg')
    if page_no == 19:
        return name == 'stonemech.jpg'
    if page_no == 20:
        return name == 'ismap1a.gif'
    if page_no == 21:
        return name in ('battle.jpg', 'btech.jpg')
    if page_no == 22:
        return name in ('wh.gif', 'btech.jpg', 'hdavion.gif', 'davionun.gif', 'serv.gif')
    if page_no == 26:
        return name in ('union.jpg', 'warrior.jpg', 'nightm2.gif', 'deltasni7.gif') or name.startswith('mech')
    if page_no == 31:
        return name in ('catapult.jpg', 'hunchback.jpg', 'wolverine.jpg', 'thor.jpg', 'madcat.jpg',
                        'griffin.jpg', 'puma.jpg', 'lusgust.jpg', 'raven.jpg', 'cougar.jpg',
                        'bushwacker.jpg', 'battlemaste.jpg', 'warhammer.jpg', 'mauler.jpg',
                        'awesome.jpg', 'atlas.jpg')
    if page_no == 32:
        return name in ('atlas.gif', 'catapult.gif', 'rifileman.gif', 'artillery.gif',
                        'mechbay.gif', 'mechbay2.gif', 'shore.gif')
    if page_no == 35:
        return True
    if page_no == 36:
        return name in ('mecht.gif', '7_off.jpg')
    if page_no == 38:
        return name in ('falcon2.jpg', 'title4.jpg', 'ccg109.jpg', 'btlogo3.gif', 'ccg74.jpg')
    if page_no == 39:
        return name in ('thedarkknights.jpg', 'knights.jpg', 'rules.jpg')
    if page_no == 40:
        return name == 'lords.jpg'
    if page_no == 41:
        return name in ('citytech.jpg', 'masterrules.jpg', 'shatteredsphere.jpg', 'tro3050.jpg',
                        'fourthedition.jpg', 'firststrike.jpg', 'fourthwar.jpg')
    if page_no == 43:
        return name in ('trueborn_small.gif', 'timberwolf.gif', 'fasa_logo.gif')
    if page_no == 44:
        return name not in ('corner_l.gif', 'blank.gif', 'corner_r.gif', 'corner_lb.gif', 'corner_rb.gif')
    if page_no == 46:
        return name == 'behemoth.jpg' or name.startswith('ca_')
    return False


def build_items():
    sources = page_sources()
    old_by_url = {}
    if os.path.exists(os.path.join(ROOT, 'data', 'other-images.csv')):
        for r in read_csv('data/other-images.csv'):
            old_by_url[r['source_url']] = r
    items = []
    used_paths = {r['local_path'].lower() for r in old_by_url.values()}
    seen_urls = set()
    for page_no in sorted(sources):
        for fn, base in sources[page_no]:
            for url in image_refs(fn, base):
                if url in seen_urls or is_ignored_asset(url):
                    continue
                seen_urls.add(url)
                prev = old_by_url.get(url)
                if prev:
                    items.append({
                        'source_page': int(prev['source_page']),
                        'source_file': prev['source_file'],
                        'category': prev['category'],
                        'category_label': prev['category_label'],
                        'local_path': prev['local_path'],
                        'source_url': url,
                        'capture_timestamp': '',
                        'bytes': 0,
                        'status': '',
                        'error': '',
                    })
                    continue
                cat = 'content_pictures' if is_content_picture(page_no, url) else 'page_graphics'
                label = NEW_CAT_LABELS[cat]
                parts = urllib.parse.urlsplit(url)
                host = parts.netloc.lower().split(':')[0]
                if host.startswith('www.'):
                    host = host[4:]
                host = re.sub(r'[^a-z0-9.-]+', '_', host)
                comps = [re.sub(r'[^A-Za-z0-9._-]+', '_', urllib.parse.unquote(c))
                         for c in parts.path.split('/') if c]
                if not comps:
                    comps = ['image']
                rel_dir = f'other_geocities/{cat}/{host}/' + '/'.join(comps[:-1])
                dest_rel = f"images/{rel_dir.rstrip('/')}/{comps[-1]}"
                n = 2
                while dest_rel.lower() in used_paths:
                    stem, ext = os.path.splitext(comps[-1])
                    dest_rel = f"images/{rel_dir.rstrip('/')}/{stem}_{n}{ext}"
                    n += 1
                used_paths.add(dest_rel.lower())
                items.append({
                    'source_page': page_no,
                    'source_file': fn,
                    'category': cat,
                    'category_label': label,
                    'local_path': dest_rel,
                    'source_url': url,
                    'capture_timestamp': '',
                    'bytes': 0,
                    'status': '',
                    'error': '',
                })
    for url, prev in old_by_url.items():
        if url in seen_urls:
            continue
        seen_urls.add(url)
        items.append({
            'source_page': int(prev['source_page']),
            'source_file': prev['source_file'],
            'category': prev['category'],
            'category_label': prev['category_label'],
            'local_path': prev['local_path'],
            'source_url': url,
            'capture_timestamp': '',
            'bytes': 0,
            'status': '',
            'error': '',
        })
    return items


def is_image(data, content_type=''):
    if len(data) < 12:
        return False
    if data[:2] == b'\xff\xd8' or data[:8] == b'\x89PNG\r\n\x1a\n':
        return True
    if data[:6] in (b'GIF87a', b'GIF89a') or data[:2] == b'BM':
        return True
    if data[:4] == b'RIFF' and data[8:12] == b'WEBP':
        return True
    return content_type.lower().startswith('image/')


def lookup(url):
    """Ask the Wayback availability API for the nearest 200 capture."""
    api = ('https://archive.org/wayback/available?url='
           + urllib.parse.quote(url, safe='') + '&timestamp=2009')
    err = ''
    for attempt in range(2):
        try:
            req = urllib.request.Request(api, headers={'User-Agent': UA})
            with urllib.request.urlopen(req, timeout=8) as resp:
                data = json.loads(resp.read().decode('utf-8', 'replace'))
            closest = (data.get('archived_snapshots') or {}).get('closest') or {}
            if closest.get('available') and str(closest.get('status', '')) == '200':
                return closest, ''
            return None, ''
        except Exception as e:
            err = str(e)
            time.sleep(1 + attempt)
    return None, err


def resolve_one(item):
    """Find a capture for the linked URL, also trying the www/non-www host variant."""
    closest, err = lookup(item['source_url'])
    used_url = item['source_url']
    if closest is None and not err:
        parts = urllib.parse.urlsplit(item['source_url'])
        host = parts.netloc.lower()
        alt = None
        if host == 'geocities.com':
            alt = urllib.parse.urlunsplit(parts._replace(netloc='www.geocities.com'))
        elif host == 'www.geocities.com':
            alt = urllib.parse.urlunsplit(parts._replace(netloc='geocities.com'))
        if alt:
            closest, err = lookup(alt)
            if closest is not None:
                used_url = alt
    if closest is None:
        item['error'] = f'availability error: {err}' if err else 'no Wayback capture'
        return item
    snap = closest.get('url', '')
    mt = re.search(r'/web/(\d{14})/(.*)$', snap)
    if mt:
        item['capture_timestamp'] = mt.group(1)
        item['_snapshot'] = f"https://web.archive.org/web/{mt.group(1)}id_/{mt.group(2)}"
    else:
        ts = closest.get('timestamp', '20090101000000')
        item['capture_timestamp'] = ts
        item['_snapshot'] = f"https://web.archive.org/web/{ts}id_/{used_url}"
    return item


def cdx_captures(url):
    """List 200 image captures from the CDX index, oldest first."""
    api = ('https://web.archive.org/cdx/search/cdx?url='
           + urllib.parse.quote(url, safe='')
           + '&output=json&filter=statuscode:200&filter=mimetype:image/.*&collapse=digest&limit=20')
    try:
        req = urllib.request.Request(api, headers={'User-Agent': UA})
        with urllib.request.urlopen(req, timeout=15) as resp:
            data = json.loads(resp.read().decode('utf-8', 'replace'))
        return data[1:] if len(data) > 1 else []
    except Exception:
        return []


def fetch_one(item):
    dest = os.path.join(ROOT, item['local_path'].replace('/', os.sep))
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    if os.path.exists(dest) and os.path.getsize(dest) > 0:
        item['bytes'] = os.path.getsize(dest)
        item['status'] = 'cached'
        return item
    if not item.get('_snapshot'):
        item['status'] = 'failed'
        item['error'] = item.get('error') or 'no Wayback capture'
        return item
    err = ''
    for attempt in range(3):
        try:
            req = urllib.request.Request(item['_snapshot'], headers={'User-Agent': UA})
            with urllib.request.urlopen(req, timeout=30) as resp:
                data = resp.read()
                ctype = resp.headers.get('Content-Type', '')
            if not is_image(data, ctype):
                err = f'not-image ({ctype or "no type"})'
                break
            with open(dest, 'wb') as f:
                f.write(data)
            item['bytes'] = len(data)
            item['status'] = 'ok'
            item['error'] = ''
            return item
        except urllib.error.HTTPError as e:
            err = f'HTTP {e.code}'
            if e.code in (429, 500, 502, 503, 504, 408) and attempt < 2:
                time.sleep(2 + attempt * 3)
                continue
            break
        except Exception as e:
            err = str(e)
            if attempt < 2:
                time.sleep(2 + attempt * 3)
    item['status'] = 'failed'
    item['error'] = err
    return item


def main():
    items = build_items()
    print('target images:', len(items), flush=True)
    from collections import Counter
    print('by category:', dict(Counter(i['category'] for i in items)), flush=True)
    if DRY:
        for i in items[:10]:
            print(i['category'], i['local_path'], i['source_url'])
        return

    # Keep successful rows from an earlier run; only retry unresolved or failed downloads.
    prev = {}
    prev_path = os.path.join(ROOT, 'data', 'other-images.csv')
    if os.path.exists(prev_path):
        for r in read_csv('data/other-images.csv'):
            prev[r['source_url']] = r
    pending = []
    to_resolve = []
    for i in items:
        p = prev.get(i['source_url'])
        dest = os.path.join(ROOT, i['local_path'].replace('/', os.sep))
        if p and p.get('status') in ('ok', 'cached') and os.path.exists(dest) and os.path.getsize(dest) > 0:
            i['capture_timestamp'] = p.get('capture_timestamp', '')
            i['bytes'] = os.path.getsize(dest)
            i['status'] = 'cached'
            i['error'] = ''
            pending.append(i)
        elif p and p.get('status') == 'failed' and p.get('error') == 'no Wayback capture' and not RETRY_NOCAP:
            i['status'] = 'failed'
            i['error'] = 'no Wayback capture'
        else:
            to_resolve.append(i)

    def work_res(pair):
        n, item = pair
        res = resolve_one(item)
        if n % 25 == 0:
            print(f'resolved {n}/{len(to_resolve)} (latest error: {res.get("error") or "none"})', flush=True)
        return res
    if to_resolve:
        with ThreadPoolExecutor(max_workers=2) as ex:
            to_resolve = list(ex.map(work_res, enumerate(to_resolve, 1)))
    resolved_ok = [i for i in to_resolve if i.get('_snapshot')]
    pending.extend(resolved_ok)
    have = len(pending)
    print('availability: found', have, 'no capture/error', len(items) - have, flush=True)

    todo = [i for i in pending if not (os.path.exists(os.path.join(ROOT, i['local_path'].replace('/', os.sep))) and os.path.getsize(os.path.join(ROOT, i['local_path'].replace('/', os.sep))) > 0)]
    print('download: to fetch', len(todo), 'cached', len(pending) - len(todo), flush=True)

    done = {}
    for i in pending:
        dest = os.path.join(ROOT, i['local_path'].replace('/', os.sep))
        if os.path.exists(dest) and os.path.getsize(dest) > 0:
            i['bytes'] = os.path.getsize(dest)
            i['status'] = 'cached'
            done[i['source_url']] = i

    def work(pair):
        n, item = pair
        res = fetch_one(item)
        if n % 10 == 0 or res['status'] == 'failed':
            print(f"{n}/{len(todo)} {res['status']} {res['local_path']} {res.get('error', '')}", flush=True)
        return res

    if todo:
        with ThreadPoolExecutor(max_workers=3) as ex:
            for res in ex.map(work, enumerate(todo, 1)):
                done[res['source_url']] = res
        failed = [i for i in todo if done[i['source_url']]['status'] == 'failed']
        if failed:
            print('retrying failed downloads:', len(failed), flush=True)
            for i in failed:
                err = i.get('error', '')
                if '410' in err or 'not-image' in err or 'HTTP 404' in err:
                    cur = i.get('capture_timestamp', '')
                    for cap in cdx_captures(i['source_url']):
                        if cap[1] != cur:
                            i['capture_timestamp'] = cap[1]
                            i['_snapshot'] = f"https://web.archive.org/web/{cap[1]}id_/{cap[2]}"
                            i['error'] = ''
                            break
            time.sleep(5)
            with ThreadPoolExecutor(max_workers=2) as ex:
                for res in ex.map(fetch_one, failed):
                    done[res['source_url']] = res

    for i in items:
        if i['source_url'] in done:
            d = done[i['source_url']]
            i.update({k: d.get(k, '') for k in ('capture_timestamp', 'bytes', 'status', 'error')})
        elif i.get('status') != 'failed':
            i['status'] = 'failed'
            i['error'] = i.get('error') or 'no Wayback capture'

    fields = ['source_page', 'source_file', 'category', 'category_label', 'local_path',
              'source_url', 'capture_timestamp', 'bytes', 'status', 'error']
    with open(os.path.join(ROOT, 'data', 'other-images.csv'), 'w', encoding='utf-8', newline='') as f:
        w = csv.DictWriter(f, fieldnames=fields)
        w.writeheader()
        w.writerows({k: i.get(k, '') for k in fields} for i in items)

    mpath = os.path.join(ROOT, 'data', 'manifest_images.csv')
    old = [r for r in read_csv('data/manifest_images.csv') if r['site'] != 'other_geocities']
    new = [{
        'site': 'other_geocities',
        'local_path': i['local_path'].replace('/', os.sep),
        'source_url': i['source_url'],
        'capture_timestamp': i['capture_timestamp'],
        'bytes': i['bytes'],
    } for i in items if i['status'] in ('ok', 'cached') and i['bytes'] > 0]
    allrows = old + new
    allrows.sort(key=lambda r: (r['site'], r['local_path']))
    fields_m = ['site', 'local_path', 'source_url', 'capture_timestamp', 'bytes']
    with open(mpath, 'w', encoding='utf-8', newline='') as f:
        w = csv.DictWriter(f, fieldnames=fields_m)
        w.writeheader()
        w.writerows({k: r.get(k, '') for k in fields_m} for r in allrows)
    ok = [i for i in items if i['status'] in ('ok', 'cached')]
    print('saved', len(ok), 'failed', len(items) - len(ok), flush=True)
    for i in items:
        if i['status'] == 'failed':
            print('FAILED', i['source_page'], i['local_path'], i.get('error', ''), i['source_url'], flush=True)


if __name__ == '__main__':
    main()
