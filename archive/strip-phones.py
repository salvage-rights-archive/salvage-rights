"""Take phone numbers out of the archive's text files.

  python archive/strip-phones.py          list what is left, change nothing (exit code 1 if any)
  python archive/strip-phones.py --apply  replace each digit of each number with "x"

A phone number is a phone word (phone, tel, fax, mobile, cell, call, h/p and the like) right before a number shaped like one:
7 to 13 digits, not a date or a capture time. Each digit becomes "x", so a file keeps its length and the manifests' byte
sizes hold. With --apply, each number, the file it stood in and the words around it are first added to
.superpowers/archive-phones-PRIVATE.csv, which git ignores. Never commit that file. The material is published; the file
keeps it in case it is needed.

Left as they are: the insides of zip and PDF files. Run it after any archive rebuild, with strip-addresses.py.
"""
import csv
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
PRIVATE = ROOT + '.superpowers/archive-phones-PRIVATE.csv'
PATHS = ['archive', 'docs/archive-org-archaeology', 'docs/archive-org-archaeology-dig.md']
TEXT = {'.txt', '.html', '.htm', '.md', '.csv', '.tsv', '.json', '.log', '.xml', '.readme', ''}

PHONE = re.compile(
    rb'(?i)(?<![a-z])(?:phone|tel|telephone|telefon|telefone|fax|mobile|cell|cellphone|handphone|h/p|hp|call(?: me)?(?: at| on)?|tlf)(?:\s*/\s*fax)?'
    rb'(?:\s*(?:no\.?|number|nr\.?|#|is|on|at))?\s*[:.]{0,2}\s*'
    rb'(\+?\(?\d[\d \-./()]{5,20}\d)')
# (555) 123-4567 and 555-123-4567 need no phone word: the shape alone is a North American number
# (01234 567890): a British number in brackets
UK = re.compile(rb'(?<=\()0\d{3,4}[ -]?\d{6,7}(?=\))')
# also with the area code already masked, a dash that is not ASCII (or lost in extraction), or a number spelled out ("-EXPO")
NANP = re.compile(rb'(?<![\d\-/.])(?:\((?:\d{3}|xxx)\) ?|\d{3}-)\d{3}(?:-|\xe2\x80[\x90-\x95]|\xef\xbf\xbd)(?:\d{4}|EXPO)(?![\d\-])')
DATE = re.compile(rb'(19|20)\d{6}(\d{4,6})?')


def find(b):
    """(start, end) of each phone number in b."""
    out = []
    for m in PHONE.finditer(b):
        n = m[1]
        d = re.sub(rb'\D', b'', n)
        if 7 <= len(d) <= 13 and not DATE.fullmatch(d):
            out.append((m.start(1), m.end(1)))
    taken = {x for s, e in out for x in range(s, e)}
    out += [(m.start(), m.end()) for m in (*NANP.finditer(b), *UK.finditer(b)) if m.start() not in taken]
    return sorted(out)


def mask(b, spans):
    a = bytearray(b)
    for s, e in spans:
        for i in range(s, e):
            if 48 <= a[i] <= 57:
                a[i] = 120  # x
    return bytes(a)


def context(b, s, e):
    t = re.sub(r'<[^>]*>', ' ', b[max(0, s - 110):e + 70].decode('utf8', 'replace'))
    return re.sub(r'\s+', ' ', t).strip()


def listing():
    r = subprocess.run(['git', '-C', ROOT, 'ls-files', '-z', '--', *PATHS], capture_output=True, check=True)
    return sorted(f for f in r.stdout.decode('utf8').split('\0') if f and not f.endswith('strip-phones.py'))


def main():
    apply = '--apply' in sys.argv
    rows, files, todo = [], 0, []
    for f in listing():
        if os.path.splitext(f)[1].lower() not in TEXT:
            continue
        try:
            b = open(ROOT + f, 'rb').read()
        except OSError:
            continue
        spans = find(b)
        if not spans:
            continue
        files += 1
        rows += [(b[s:e].decode('utf8', 'replace'), f, context(b, s, e)) for s, e in spans]
        todo.append((f, b, spans))
    print(f'{len(rows)} numbers in {files} files' + ('; masked' if apply and rows else ''))
    if apply and rows:
        # The private record first, so no number is lost if the masking stops halfway.
        new = not os.path.exists(PRIVATE)
        with open(PRIVATE, 'a', encoding='utf8', newline='') as o:
            w = csv.writer(o)
            if new:
                w.writerow(['number', 'file', 'context'])
            w.writerows(rows)
        for f, b, spans in todo:
            open(ROOT + f, 'wb').write(mask(b, spans))
    sys.exit(1 if rows and not apply else 0)


if __name__ == '__main__':
    main()
