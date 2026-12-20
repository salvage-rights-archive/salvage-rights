"""Take e-mail addresses out of the archive's text files.

  python archive/strip-addresses.py          list what is left, change nothing (exit code 1 if any)
  python archive/strip-addresses.py --apply  replace each address with "e-mail-removed"

Run it after any archive rebuild: the builders read raw files kept outside git, which still hold
addresses. With --apply, who each address belonged to and where it stood is first added to
.superpowers/archive-contacts-PRIVATE.csv, which git ignores. Never commit that file.

Left as they are: Usenet message IDs in header lines, Wix error-tracker keys, and the insides of
zip and PDF files. Addresses inside zip files are listed in the private file, with the zip's path.
"""
import collections
import csv
import html
import io
import json
import os
import re
import subprocess
import sys
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
PRIVATE = ROOT + '.superpowers/archive-contacts-PRIVATE.csv'
PATHS = ['archive', 'docs/archive-org-archaeology', 'docs/archive-org-archaeology-dig.md']
TAG = b'e-mail-removed'
TEXT = {'.txt', '.html', '.htm', '.md', '.csv', '.tsv', '.json', '.log', '.readme', '.mtf', '.blk', '.py', '.sh', ''}
MASK = {'.doc', '.gif'}  # same-length x's, so the file's layout holds

SEP = re.compile(rb'@|%40|&#0*64;|&#x0*40;|&commat;', re.I)
LOCAL = re.compile(rb'[A-Za-z0-9._+%\-]+$')
DOMAIN = re.compile(rb'[A-Za-z0-9\-]+(?:\.[A-Za-z0-9\-]+)*\.[A-Za-z]{2,}')
SPELLED = re.compile(rb'(?i)\b([a-z0-9._\-]{2,30}) ?[\[\(] ?at ?[\]\)] ?([a-z0-9\-]{2,40}\.(?:com|net|org|de|uk))\b')
# e-mail-removed, e-mail-removed: a gap or a stray mark before the @, at the common mail hosts
SPACED = re.compile(rb'(?i)\b([a-z0-9._\-]{2,30})(?: ?! ?@ ?| @ ?|@ )((?:hotmail|aol|yahoo|gmail|msn|compuserve|earthlink|mindspring|juno|prodigy|netscape|excite|lycos|usa)\.(?:com|net|co\.uk|de))\b')
HASHED = re.compile(rb'(?i)\b([a-z0-9._\-]*nospam)#([a-z0-9\-]+\.(?:com|net|org))\b')
ID_LINE = re.compile(rb'(?i)^\s*(?:original-message-id|message-id|references|in-reply-to|supersedes|xref)\b')
NOT_TLD = {b'jpg', b'jpeg', b'png', b'webp', b'avif', b'gif', b'svg', b'zip', b'js', b'css'}
GLUED = re.compile(rb'^(com|net|org|edu)(?=[a-z])')
ESCAPES = re.compile(rb'^(?:u[0-9A-Fa-f]{4}|[nrt])')


def find(b):
    """Every address in b as (start, end, address)."""
    found = []
    for m in SEP.finditer(b):
        base = max(0, m.start() - 64)
        lm = LOCAL.search(b[base:m.start()])
        dm = DOMAIN.match(b, m.end(), m.end() + 120)
        if not lm or not dm:
            continue
        s, e, local, domain = base + lm.start(), dm.end(), lm[0], dm[0]
        pct = re.match(rb'.*%[0-9A-Fa-f]{2}', local, re.S)  # %3Cname: keep the escape
        if pct:
            s, local = s + pct.end(), local[pct.end():]
        if s and b[s - 1:s] == b'\\':  # \nname in JSON and scripts: keep the escape
            esc = ESCAPES.match(local)
            if esc:
                s, local = s + esc.end(), local[esc.end():]
        last = domain.rsplit(b'.', 1)[-1]
        if GLUED.match(last.lower()):  # "x.comNext word" in extracted text
            cut = len(last) - 3
            e, domain, last = e - cut, domain[:-cut], last[:3]
        if not local.strip(b'._-+%') or last.lower() in NOT_TLD or b'sentry' in domain.lower():
            continue
        line = b.rfind(b'\n', 0, s) + 1
        if ID_LINE.match(b[line:line + 40]):
            continue
        found.append((s, e, local + b'@' + domain))
    for p in (SPELLED, HASHED, SPACED):
        found += [(m.start(), m.end(), m[1] + b'@' + m[2]) for m in p.finditer(b)]
    out, end = [], -1
    for x in sorted(found):
        if x[0] >= end:
            out.append(x)
            end = x[1]
    return out


def names(b, s, e):
    """Names printed with an address: Name <address>, address (Name), or a mailto link's text."""
    pre = html.unescape(b[max(0, s - 160):s].decode('utf8', 'replace'))
    post = html.unescape(b[e:e + 160].decode('utf8', 'replace'))
    got = [re.search(r'"?([^"<>\n:;,]{2,50}?)"?\s*<\s*$', pre), re.match(r'>?\s*\(([^()\n]{2,50})\)', post)]
    if re.search(r'mailto:$', pre, re.I):
        got.append(re.match(r'[^>]{0,120}>\s*(?:<[^>]+>\s*)*([^<\n]{2,60})', post))
    return {re.sub(r'\s+', ' ', m[1]).strip(' \'"') for m in got if m and '@' not in m[1]}


def context(b, s, e):
    t = html.unescape(re.sub(r'<[^>]*>', ' ', b[max(0, s - 110):e + 70].decode('utf8', 'replace')))
    return re.sub(r'\s+', ' ', t).strip()


def listing():
    out = set()
    for extra in ([], ['-o', '--exclude-standard']):
        r = subprocess.run(['git', '-C', ROOT, 'ls-files', '-z', *extra, '--', *PATHS], capture_output=True, check=True)
        out |= set(r.stdout.decode('utf8').split('\0'))
    return sorted(f for f in out if f and not f.endswith('strip-addresses.py'))


def main():
    apply = '--apply' in sys.argv
    people = collections.defaultdict(lambda: [collections.Counter(), collections.Counter(), ''])
    changed, total = {}, 0

    def note(b, hits, where):
        for s, e, a in hits:
            p = people[a.decode('latin1').lower()]
            p[0].update(names(b, s, e))
            p[1][where] += 1
            p[2] = p[2] or context(b, s, e)

    zips = 0
    for f in listing():
        try:
            b = open(ROOT + f, 'rb').read()
        except OSError:
            continue
        ext = os.path.splitext(f)[1].lower()
        if ext == '.zip':
            try:
                with zipfile.ZipFile(io.BytesIO(b)) as z:
                    inside = False
                    for i in z.infolist():
                        if i.file_size < 5_000_000 and not i.flag_bits & 1:
                            m = z.read(i)
                            if b'\0' not in m[:8000]:
                                h = find(m)
                                note(m, h, f + ' (inside: ' + i.filename + ')')
                                inside = inside or bool(h)
                    zips += inside
            except Exception:  # a damaged old zip: nothing to read
                pass
            continue
        if ext not in TEXT | MASK:
            continue
        hits = find(b)
        if ext == '.gif':  # picture data can look like an address: only plain-text comments count
            hits = [h for h in hits if len(h[2]) > 9 and b[h[0] - 6:h[1] + 6].isascii() and b[h[0] - 6:h[1] + 6].decode().isprintable()]
        if not hits:
            continue
        note(b, hits, f)
        total += len(hits)
        out, pos = bytearray(), 0
        for s, e, _ in hits:
            out += b[pos:s] + (b'x' * (e - s) if ext in MASK else TAG)
            pos = e
        out += b[pos:]
        if ext == '.json':
            json.loads(bytes(out).decode('utf-8-sig'))
        changed[f] = bytes(out)

    print(f'{total} addresses in {len(changed)} files; {len(people)} different; {zips} zip files hold some inside')
    if not apply:
        for f in list(changed)[:40]:
            print(' ', f)
        sys.exit(1 if changed else 0)

    rows = {}
    if os.path.exists(PRIVATE):
        with open(PRIVATE, newline='', encoding='utf-8-sig') as i:
            rows = {r['address']: r for r in csv.DictReader(i)}

    def join(old, new):
        return ' | '.join(dict.fromkeys([x for x in old.split(' | ') if x] + new))

    for a, (n, where, ctx) in people.items():
        r = rows.setdefault(a, dict(address=a, names='', sites='', mentions='0', context=ctx, files=''))
        r['names'] = join(r['names'], [x for x, _ in n.most_common(6)])
        r['sites'] = join(r['sites'], sorted({p.split(' (inside')[0].split('/')[1] + '/' + p.split(' (inside')[0].split('/')[-2] for p in where}))
        r['mentions'] = max(int(r['mentions']), sum(where.values()))
        r['files'] = join(r['files'], list(where))
    os.makedirs(os.path.dirname(PRIVATE), exist_ok=True)
    with open(PRIVATE, 'w', newline='', encoding='utf-8-sig') as o:
        w = csv.DictWriter(o, ['address', 'names', 'sites', 'mentions', 'context', 'files'])
        w.writeheader()
        w.writerows(sorted(rows.values(), key=lambda r: (-int(r['mentions']), r['address'])))
    for f, b in changed.items():
        with open(ROOT + f, 'wb') as o:
            o.write(b)
    print(f'stripped; {len(rows)} contacts in {PRIVATE}')


if __name__ == '__main__':
    csv.field_size_limit(10**9)
    main()
