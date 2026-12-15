"""Crawl textfiles.com index pages and find files about BattleTech / MechWarrior.

Usage: python search_textfiles.py <workdir>
Caches index pages in <workdir>/tfidx and writes <workdir>/tf_matches.json
"""
import os, re, sys, json, time, urllib.request, urllib.error, html
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urljoin, urlparse

WORK = sys.argv[1]
IDX = os.path.join(WORK, 'tfidx')
os.makedirs(IDX, exist_ok=True)
UA = 'Mozilla/5.0 (compatible; BattleTech archive research)'
BASE = 'http://www.textfiles.com/'

TERMS = [
    ('battletech', r'battletech|battle\s*tech'),
    ('mechwarrior', r'mech\s*warrior|mechwarrior'),
    ('battlemech', r'battle\s*mech|battlemech'),
    ('aerotech', r'aerotech|aero\s*tech'),
    ('alpha strike', r'alpha\s*strike'),
    ('battleforce', r'battleforce|battle\s*force'),
    ('citytech', r'citytech|city\s*tech'),
    ('fasa', r'\bfasa\b'),
    ('omnimech', r'omni\s*mech|omnimech'),
    ('clan mech', r'clan\s+(wolf|jade falcon|ghost bear|smoke jaguar|nova cat|star adder|blood spirit|steel viper|diamond shark|hell\'?s horses|snow raven|ice hellion|fire mandrill|coyote|goliath scorpion|burrock|cloud cobra|snow raven)'),
    ('dropship', r'dropship|drop\s*ship'),
    ('mech rpg', r'\bmech\b.{0,40}\b(rpg|role.?play|character|stats?|design|rules?)\b|\b(rpg|character|stats?|design|rules?)\b.{0,40}\bmech\b'),
    ('btech', r'\bbtech\b'),
    ('mech', r"\bmechs?\b|'mech|\bmech\b"),
]
TERM_RE = [(n, re.compile(p, re.I)) for n, p in TERMS]
ANCHOR_RE = re.compile(r'<A\s+HREF="([^"]+)"[^>]*>(.*?)</A>(.*?)(?=<TR|<A\s+HREF=|$)', re.I | re.S)


def clean(s):
    s = re.sub(r'<[^>]+>', ' ', s)
    return re.sub(r'\s+', ' ', html.unescape(s)).strip()


def get(url):
    fn = os.path.join(IDX, re.sub(r'[^A-Za-z0-9]+', '_', url.replace(BASE, ''))[:150] or 'root')
    if os.path.exists(fn):
        return open(fn, encoding='utf-8', errors='replace').read()
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': UA})
            with urllib.request.urlopen(req, timeout=30) as r:
                ct = r.headers.get('Content-Type', '')
                data = r.read(3_000_000)
            if 'html' not in ct and not url.endswith('/') and not data.lstrip()[:100].lower().find(b'<html') >= 0:
                return ''
            text = data.decode('latin-1', errors='replace')
            open(fn, 'w', encoding='utf-8', errors='replace').write(text)
            return text
        except urllib.error.HTTPError as e:
            if e.code in (429, 503, 502, 504):
                time.sleep(2 * (attempt + 1))
                continue
            return ''
        except Exception:
            time.sleep(1.5 * (attempt + 1))
    return ''


def is_index_candidate(url):
    p = urlparse(url)
    if p.netloc and 'textfiles.com' not in p.netloc:
        return False
    path = p.path
    if path in ('', '/'):
        return True
    if path.endswith('/'):
        return True
    base = path.rsplit('/', 1)[-1].lower()
    if base.startswith('index') or base.startswith('wdirectory') or base.startswith('directory'):
        return False
    if '.' in base:
        return False
    return True


seen = set()
queue = [BASE + 'directory.html']
seen.add(queue[0])
index_pages = []
matches = []
lock_err = []


def crawl_one(url):
    txt = get(url)
    if not txt or '<a ' not in txt.lower() and '<html' not in txt.lower():
        return url, [], []
    subdirs = []
    found = []
    for m in ANCHOR_RE.finditer(txt):
        href, label, rest = m.group(1), clean(m.group(2)), clean(m.group(3))
        full = urljoin(url, href)
        if 'textfiles.com' not in urlparse(full).netloc:
            continue
        # description is between anchor and next row
        desc = (label + ' ' + rest)[:600]
        text_all = label + ' ' + rest
        hit = set()
        for name, rx in TERM_RE:
            if rx.search(text_all):
                hit.add(name)
        if hit:
            found.append({'index_url': url, 'url': full, 'filename': label or os.path.basename(urlparse(full).path),
                          'description': desc, 'terms': sorted(hit)})
        if is_index_candidate(full):
            subdirs.append(full)
    return url, subdirs, found


rounds = 0
while queue and len(seen) < 6000:
    rounds += 1
    batch = queue[:50]
    queue = queue[50:]
    with ThreadPoolExecutor(max_workers=10) as ex:
        results = list(ex.map(crawl_one, batch))
    new = 0
    for url, subdirs, found in results:
        index_pages.append(url)
        matches.extend(found)
        for s in subdirs:
            s = s.split('#')[0]
            if s not in seen:
                seen.add(s)
                queue.append(s)
                new += 1
    print('round', rounds, 'fetched', len(batch), 'new dirs', new, 'queue', len(queue), 'matches', len(matches), flush=True)

# dedupe by file url
uniq = {}
for m in matches:
    key = m['url']
    if key not in uniq:
        uniq[key] = m
    else:
        uniq[key]['terms'] = sorted(set(uniq[key]['terms']) | set(m['terms']))
out = sorted(uniq.values(), key=lambda x: x['url'])
json.dump({'index_pages_crawled': len(index_pages), 'matches': out},
          open(os.path.join(WORK, 'tf_matches.json'), 'w', encoding='utf-8'), indent=1)
print('index pages', len(index_pages), 'matches', len(out))
for m in out:
    print(m['filename'], '|', ','.join(m['terms']), '|', m['description'][:140])
